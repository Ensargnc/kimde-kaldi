-- 1) HOCA ---------------------------------------------------------------

alter table public.kisiler
  add column rol text not null default 'ogrenci' check (rol in ('ogrenci', 'hoca'));

-- Siteye giren kişi hoca mı?
create function public.hoca_mi() returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.kisiler where id = auth.uid() and rol = 'hoca')
$$;
revoke all on function public.hoca_mi() from public, anon;
grant execute on function public.hoca_mi() to authenticated;

-- Rolü yalnızca hoca değiştirir. Kendi hocalığını da kaldıramaz, atölye hocasız kalmasın.
create function gizli.rol_kontrol() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.rol is distinct from old.rol and auth.uid() is not null then
    if not exists (select 1 from public.kisiler where id = auth.uid() and rol = 'hoca') then
      raise exception 'Bunu yalnızca hoca yapabilir';
    end if;
    if new.id = auth.uid() then
      raise exception 'Kendi rolünü değiştiremezsin';
    end if;
  end if;
  return new;
end $$;
create trigger rol_kontrol before update on public.kisiler
  for each row execute function gizli.rol_kontrol();

grant update (rol) on public.kisiler to authenticated;
drop policy "Herkes kendi adini degistirir" on public.kisiler;
create policy "Kisi kendini, hoca herkesi duzenler" on public.kisiler for update to authenticated
  using (id = (select auth.uid()) or (select public.hoca_mi()))
  with check (id = (select auth.uid()) or (select public.hoca_mi()));

-- 2) PARÇALAR: hoca ekler ve düzenler -------------------------------------

alter table public.parcalar
  add column yer text not null default '' check (char_length(yer) <= 60),
  add column arsiv boolean not null default false,
  add constraint parcalar_id_yazimi check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(id) <= 60),
  add constraint parcalar_ad_uzunlugu check (char_length(ad) between 1 and 60),
  add constraint parcalar_aciklama_uzunlugu check (char_length(aciklama) <= 120),
  add constraint parcalar_toplam_siniri check (toplam <= 999);

grant insert (id, ad, aciklama, toplam, sekil, sira, yer) on public.parcalar to authenticated;
grant update (ad, aciklama, toplam, sekil, yer, arsiv) on public.parcalar to authenticated;
create policy "Hoca parca ekler" on public.parcalar for insert to authenticated
  with check ((select public.hoca_mi()));
create policy "Hoca parca duzenler" on public.parcalar for update to authenticated
  using ((select public.hoca_mi())) with check ((select public.hoca_mi()));

-- 3) ARIZALAR: açık her arıza raftan bir parça düşürür ----------------------

create table public.arizalar (
  id bigint generated always as identity primary key,
  parca_id text not null references public.parcalar (id),
  kisi_id uuid default auth.uid() references public.kisiler (id) on delete set null,
  aciklama text not null check (char_length(aciklama) between 1 and 300),
  bildirildi timestamptz not null default now(),
  kapandi timestamptz,
  sonuc text check (sonuc in ('tamir', 'hurda')),
  check ((kapandi is null) = (sonuc is null))
);
create index arizalar_parca on public.arizalar (parca_id);
create index arizalar_kisi on public.arizalar (kisi_id);

-- Bir parçadan rafta kaç tane verilebilir durumda?
-- Satırı kilitler: iki kişi aynı anda son parçayı alamaz.
create function gizli.rafta_kac(p_parca text, p_haric bigint default null) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  kac integer;
begin
  select toplam into kac from public.parcalar where id = p_parca for update;
  return kac
    - (select count(*) from public.oduncler
       where parca_id = p_parca and geri_verildi is null and id is distinct from p_haric)
    - (select count(*) from public.arizalar where parca_id = p_parca and kapandi is null);
end $$;

create or replace function gizli.odunc_kontrol() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  bugun date := (now() at time zone 'Europe/Istanbul')::date;
  parca public.parcalar;
begin
  if tg_op = 'INSERT' then
    new.alindi := now();
    new.geri_verildi := null;
    if new.donus < bugun or new.donus > bugun + 14 then
      raise exception 'Dönüş tarihi en fazla 2 hafta sonrası olabilir';
    end if;
  elsif new.geri_verildi is not null then
    new.geri_verildi := now();
    return new;
  end if;

  select * into parca from public.parcalar where id = new.parca_id;
  if parca.arsiv then
    raise exception '% artık ödünç verilmiyor', parca.ad;
  end if;
  if gizli.rafta_kac(new.parca_id, new.id) < 1 then
    raise exception 'Rafta % kalmadı', parca.ad;
  end if;
  return new;
end $$;

create function gizli.ariza_kontrol() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.bildirildi := now();
  new.kapandi := null;
  new.sonuc := null;
  if gizli.rafta_kac(new.parca_id) < 1 then
    raise exception 'Rafta bu parçadan yok, bozuk olan başka birinde olabilir';
  end if;
  return new;
end $$;
create trigger ariza_kontrol before insert on public.arizalar
  for each row execute function gizli.ariza_kontrol();

-- Toplam, dışarıdakiler ve arızalılardan az olamaz
create function gizli.toplam_kontrol() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  dolu integer;
begin
  if new.toplam < old.toplam or (new.arsiv and not old.arsiv) then
    dolu := (select count(*) from public.oduncler where parca_id = new.id and geri_verildi is null)
          + (select count(*) from public.arizalar where parca_id = new.id and kapandi is null);
    if new.toplam < dolu then
      raise exception 'Bu parçadan % tanesi dışarıda ya da arızalı, toplam bundan az olamaz', dolu;
    end if;
    if new.arsiv and dolu > 0 then
      raise exception 'Önce dışarıdaki ve arızalı olanlar kapanmalı';
    end if;
  end if;
  return new;
end $$;
create trigger toplam_kontrol before update on public.parcalar
  for each row execute function gizli.toplam_kontrol();

alter table public.arizalar enable row level security;
revoke all on public.arizalar from anon, authenticated;
grant select on public.arizalar to authenticated;
grant insert (parca_id, aciklama) on public.arizalar to authenticated;
grant update (kapandi, sonuc) on public.arizalar to authenticated;
create policy "Uyeler arizalari gorur" on public.arizalar for select to authenticated using (true);
create policy "Herkes kendi adina ariza bildirir" on public.arizalar for insert to authenticated
  with check (kisi_id = (select auth.uid()));
create policy "Hoca arizayi kapatir" on public.arizalar for update to authenticated
  using ((select public.hoca_mi())) with check ((select public.hoca_mi()));

-- Parça bendeyse önce rafa döner, sonra arızalı sayılır. İkisi birlikte olur ya da hiç olmaz.
create function public.ariza_bildir(p_parca text, p_aciklama text) returns void
language plpgsql set search_path = '' as $$
begin
  update public.oduncler set geri_verildi = now()
    where parca_id = p_parca and kisi_id = auth.uid() and geri_verildi is null;
  insert into public.arizalar (parca_id, aciklama) values (p_parca, trim(p_aciklama));
end $$;

-- Tamir edildiyse rafa döner, hurdaysa toplamdan bir eksilir
create function public.ariza_kapat(p_id bigint, p_hurda boolean) returns void
language plpgsql set search_path = '' as $$
declare
  p_parca text;
begin
  update public.arizalar
    set kapandi = now(), sonuc = case when p_hurda then 'hurda' else 'tamir' end
    where id = p_id and kapandi is null
    returning parca_id into p_parca;
  if p_parca is null then
    raise exception 'Bu arıza zaten kapanmış';
  end if;
  if p_hurda then
    update public.parcalar set toplam = toplam - 1 where id = p_parca;
  end if;
end $$;

-- 4) HOCA BAŞKASININ PARÇASINI TESLİM ALABİLİR ------------------------------

drop policy "Herkes kendi aldigini geri verir" on public.oduncler;
create policy "Kisi kendininkini, hoca herkesinkini geri alir" on public.oduncler
  for update to authenticated
  using (kisi_id = (select auth.uid()) or (select public.hoca_mi()))
  with check (kisi_id = (select auth.uid()) or (select public.hoca_mi()));

-- Hangi parça kaç kere alındı
create view public.alinma_sayilari with (security_invoker = true) as
  select parca_id, count(*)::integer as kac from public.oduncler group by parca_id;
revoke all on public.alinma_sayilari from anon, authenticated;
grant select on public.alinma_sayilari to authenticated;

-- 5) PROJE SETLERİ -----------------------------------------------------------

create table public.setler (
  id bigint generated always as identity primary key,
  ad text not null check (char_length(ad) between 1 and 60),
  aciklama text not null default '' check (char_length(aciklama) <= 200)
);
create table public.set_parcalari (
  set_id bigint not null references public.setler (id) on delete cascade,
  parca_id text not null references public.parcalar (id),
  primary key (set_id, parca_id)
);
create index set_parcalari_parca on public.set_parcalari (parca_id);

alter table public.setler enable row level security;
alter table public.set_parcalari enable row level security;
revoke all on public.setler, public.set_parcalari from anon, authenticated;
grant select, delete on public.setler, public.set_parcalari to authenticated;
grant insert (ad, aciklama) on public.setler to authenticated;
grant insert (set_id, parca_id) on public.set_parcalari to authenticated;
create policy "Uyeler setleri gorur" on public.setler for select to authenticated using (true);
create policy "Hoca set ekler" on public.setler for insert to authenticated
  with check ((select public.hoca_mi()));
create policy "Hoca set siler" on public.setler for delete to authenticated
  using ((select public.hoca_mi()));
create policy "Uyeler set parcalarini gorur" on public.set_parcalari for select to authenticated using (true);
create policy "Hoca sete parca koyar" on public.set_parcalari for insert to authenticated
  with check ((select public.hoca_mi()));
create policy "Hoca setten parca cikarir" on public.set_parcalari for delete to authenticated
  using ((select public.hoca_mi()));

create function public.set_ekle(p_ad text, p_aciklama text, p_parcalar text[]) returns void
language plpgsql set search_path = '' as $$
declare
  yeni bigint;
begin
  if coalesce(cardinality(p_parcalar), 0) < 2 then
    raise exception 'Bir sette en az 2 parça olmalı';
  end if;
  insert into public.setler (ad, aciklama) values (trim(p_ad), trim(p_aciklama)) returning id into yeni;
  insert into public.set_parcalari (set_id, parca_id) select distinct yeni, unnest(p_parcalar);
end $$;

-- Sette bende olmayanların hepsini alır. Biri bile rafta yoksa hiçbirini almaz.
create function public.set_al(p_set bigint, p_donus date) returns integer
language plpgsql set search_path = '' as $$
declare
  kac integer;
begin
  insert into public.oduncler (parca_id, donus)
    select sp.parca_id, p_donus from public.set_parcalari sp
    where sp.set_id = p_set and not exists (
      select 1 from public.oduncler o
      where o.parca_id = sp.parca_id and o.kisi_id = auth.uid() and o.geri_verildi is null)
    order by sp.parca_id;
  get diagnostics kac = row_count;
  if kac = 0 then
    raise exception 'Bu setin bütün parçaları zaten sende';
  end if;
  return kac;
end $$;

-- 6) KART OKUYUCULU KUTU -----------------------------------------------------

-- Hangi kart kimin? Kart numaralarını yalnızca hoca görür.
create table public.kartlar (
  kart_no text primary key check (kart_no ~ '^[0-9A-F]{8,20}$'),
  kisi_id uuid not null unique references public.kisiler (id) on delete cascade
);

-- Her kutunun bir anahtarı var. Anahtarın kendisini değil, özetini (hash) saklıyoruz.
create table public.kutular (
  id bigint generated always as identity primary key,
  ad text not null check (char_length(ad) between 1 and 60),
  parca_id text not null references public.parcalar (id),
  anahtar_ozeti text not null unique,
  son_gorulme timestamptz,
  son_kart text
);
create index kutular_parca on public.kutular (parca_id);

alter table public.kartlar enable row level security;
alter table public.kutular enable row level security;
revoke all on public.kartlar, public.kutular from anon, authenticated;
grant select, insert, delete on public.kartlar to authenticated;
grant select (id, ad, parca_id, son_gorulme, son_kart), delete on public.kutular to authenticated;
grant insert (ad, parca_id, anahtar_ozeti) on public.kutular to authenticated;
create policy "Kartlar hocanin" on public.kartlar for all to authenticated
  using ((select public.hoca_mi())) with check ((select public.hoca_mi()));
create policy "Kutular hocanin" on public.kutular for all to authenticated
  using ((select public.hoca_mi())) with check ((select public.hoca_mi()));

-- Yeni kutu açar, anahtarını bir kere gösterir
create function public.kutu_ekle(p_ad text, p_parca text) returns text
language plpgsql set search_path = '' as $$
declare
  anahtar text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  insert into public.kutular (ad, parca_id, anahtar_ozeti)
    values (trim(p_ad), p_parca, encode(sha256(convert_to(anahtar, 'UTF8')), 'hex'));
  return anahtar;
end $$;

-- Kutuda kart okutulunca: parça kişide yoksa alır, varsa geri verir
create function gizli.kutu_okut(p_anahtar text, p_kart text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  bugun date := (now() at time zone 'Europe/Istanbul')::date;
  kart text := upper(regexp_replace(coalesce(p_kart, ''), '[^0-9A-Fa-f]', '', 'g'));
  kutu public.kutular;
  parca_adi text;
  kisi public.kisiler;
  son public.oduncler;
begin
  select * into kutu from public.kutular
    where anahtar_ozeti = encode(sha256(convert_to(coalesce(p_anahtar, ''), 'UTF8')), 'hex')
    for update;
  if kutu.id is null then
    return jsonb_build_object('durum', 'yetkisiz', 'mesaj', 'Kutunun anahtarı yanlış');
  end if;
  if kart !~ '^[0-9A-F]{8,20}$' then
    return jsonb_build_object('durum', 'hata', 'mesaj', 'Kart okunamadı');
  end if;
  update public.kutular set son_gorulme = now(), son_kart = kart where id = kutu.id;

  select k.* into kisi from public.kartlar c join public.kisiler k on k.id = c.kisi_id where c.kart_no = kart;
  if kisi.id is null then
    return jsonb_build_object('durum', 'tanimsiz', 'mesaj', 'Bu kart tanımlı değil');
  end if;

  select ad into parca_adi from public.parcalar where id = kutu.parca_id;
  select * into son from public.oduncler
    where parca_id = kutu.parca_id and kisi_id = kisi.id order by id desc limit 1;

  -- Aynı kart 10 saniye içinde yine okunduysa (cevap yolda kaybolmuş olabilir) ters işlem yapma.
  -- kutu değişkeninde bir önceki okutmanın bilgisi duruyor.
  if kutu.son_kart = kart and kutu.son_gorulme > now() - interval '10 seconds' then
    if son.geri_verildi > now() - interval '10 seconds' then
      return jsonb_build_object('durum', 'verildi', 'kisi', kisi.ad, 'parca', parca_adi);
    elsif son.geri_verildi is null and son.alindi > now() - interval '10 seconds' then
      return jsonb_build_object('durum', 'alindi', 'kisi', kisi.ad, 'parca', parca_adi, 'donus', son.donus);
    end if;
  end if;

  if son.id is not null and son.geri_verildi is null then
    update public.oduncler set geri_verildi = now() where id = son.id;
    return jsonb_build_object('durum', 'verildi', 'kisi', kisi.ad, 'parca', parca_adi);
  end if;

  begin
    insert into public.oduncler (parca_id, kisi_id, donus) values (kutu.parca_id, kisi.id, bugun + 7);
  exception when raise_exception then
    return jsonb_build_object('durum', 'yok', 'mesaj', sqlerrm);
  end;
  return jsonb_build_object('durum', 'alindi', 'kisi', kisi.ad, 'parca', parca_adi, 'donus', bugun + 7);
end $$;

-- Kutunun internetten çağırdığı kapı. Anahtarı olmayan bir şey yapamaz.
create function public.kutu_okut(p_anahtar text, p_kart text) returns jsonb
language sql set search_path = '' as $$ select gizli.kutu_okut(p_anahtar, p_kart) $$;

-- 7) KİM HANGİ FONKSİYONU ÇAĞIRABİLİR ----------------------------------------

revoke all on all functions in schema gizli from public, anon, authenticated;
grant usage on schema gizli to anon;
grant execute on function gizli.kutu_okut(text, text) to anon;

revoke all on function public.ariza_bildir(text, text), public.ariza_kapat(bigint, boolean),
  public.set_ekle(text, text, text[]), public.set_al(bigint, date),
  public.kutu_ekle(text, text), public.kutu_okut(text, text) from public, anon, authenticated;
grant execute on function public.ariza_bildir(text, text), public.ariza_kapat(bigint, boolean),
  public.set_ekle(text, text, text[]), public.set_al(bigint, date),
  public.kutu_ekle(text, text) to authenticated;
grant execute on function public.kutu_okut(text, text) to anon;

-- 8) ÖRNEK SETLER --------------------------------------------------------------

with yeni as (
  insert into public.setler (ad, aciklama) values
    ('Engelden kaçan robot', 'Mesafe sensörü önüne bakar, engel görünce döner.'),
    ('Park sensörü', 'Yaklaştıkça uyaran küçük devre.'),
    ('Radar', 'Servo sensörü döndürür, etraftaki cisimleri ölçer.')
  returning id, ad
)
insert into public.set_parcalari (set_id, parca_id)
select yeni.id, p.parca from yeni join (values
  ('Engelden kaçan robot', 'arduino-uno'), ('Engelden kaçan robot', 'mesafe-sensoru'),
  ('Engelden kaçan robot', 'servo-motor'), ('Engelden kaçan robot', 'motor-surucu'),
  ('Engelden kaçan robot', 'breadboard'),
  ('Park sensörü', 'arduino-uno'), ('Park sensörü', 'mesafe-sensoru'), ('Park sensörü', 'breadboard'),
  ('Radar', 'arduino-uno'), ('Radar', 'mesafe-sensoru'), ('Radar', 'servo-motor'), ('Radar', 'breadboard')
) as p(set_adi, parca) on p.set_adi = yeni.ad;
