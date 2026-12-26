create schema if not exists gizli;
revoke all on schema gizli from public, anon, authenticated;

create table public.kisiler (
  id uuid primary key references auth.users (id) on delete cascade,
  ad text not null check (char_length(ad) between 1 and 60)
);

create table public.parcalar (
  id text primary key,
  ad text not null,
  aciklama text not null default '',
  toplam integer not null check (toplam >= 0),
  sekil text not null,
  sira integer not null default 0
);

create table public.oduncler (
  id bigint generated always as identity primary key,
  parca_id text not null references public.parcalar (id),
  kisi_id uuid not null default auth.uid() references public.kisiler (id) on delete cascade,
  alindi timestamptz not null default now(),
  donus date not null,
  geri_verildi timestamptz
);

-- Bir kişi aynı parçadan aynı anda bir tane alabilir
create unique index oduncler_tek_acik on public.oduncler (parca_id, kisi_id) where geri_verildi is null;
create index oduncler_parca on public.oduncler (parca_id);
create index oduncler_kisi on public.oduncler (kisi_id);

-- Üye olanın adını kisiler tablosuna yazar
create function gizli.yeni_kisi() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.kisiler (id, ad)
  values (new.id, coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'ad'), 60), ''), 'İsimsiz'));
  return new;
end $$;
create trigger yeni_kisi after insert on auth.users for each row execute function gizli.yeni_kisi();

-- Rafta parça yoksa vermez. İki kişi aynı anda son parçayı alamaz.
create function gizli.odunc_kontrol() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  bugun date := (now() at time zone 'Europe/Istanbul')::date;
  kac integer;
  disarida integer;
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

  select toplam into kac from public.parcalar where id = new.parca_id for update;
  select count(*) into disarida from public.oduncler
    where parca_id = new.parca_id and geri_verildi is null and id is distinct from new.id;
  if disarida >= kac then
    raise exception 'Bu parçadan rafta kalmadı';
  end if;
  return new;
end $$;
create trigger odunc_kontrol before insert or update on public.oduncler
  for each row execute function gizli.odunc_kontrol();

revoke all on all functions in schema gizli from public, anon, authenticated;

-- Kim neyi görebilir, neyi değiştirebilir
alter table public.kisiler enable row level security;
alter table public.parcalar enable row level security;
alter table public.oduncler enable row level security;

revoke all on public.kisiler, public.parcalar, public.oduncler from anon, authenticated;
grant select on public.kisiler, public.parcalar, public.oduncler to authenticated;
grant update (ad) on public.kisiler to authenticated;
grant insert (parca_id, donus) on public.oduncler to authenticated;
grant update (geri_verildi) on public.oduncler to authenticated;

create policy "Uyeler adlari gorur" on public.kisiler for select to authenticated using (true);
create policy "Herkes kendi adini degistirir" on public.kisiler for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Uyeler parcalari gorur" on public.parcalar for select to authenticated using (true);
create policy "Uyeler oduncleri gorur" on public.oduncler for select to authenticated using (true);
create policy "Herkes kendi adina alir" on public.oduncler for insert to authenticated
  with check (kisi_id = (select auth.uid()));
create policy "Herkes kendi aldigini geri verir" on public.oduncler for update to authenticated
  using (kisi_id = (select auth.uid())) with check (kisi_id = (select auth.uid()));

insert into public.parcalar (id, ad, aciklama, toplam, sira, sekil) values
('arduino-uno','Arduino Uno','Programlanabilir kart',6,1,'M8 16h10v-4h10v4h28v32H8Z M14 22h10v8H14Z M30 36h20v6H30Z M30 20h20v3H30Z'),
('mesafe-sensoru','Mesafe sensörü','HC-SR04',10,2,'M4 18h56v26H4Z M18 22a9 9 0 1 0 .01 0Z M46 22a9 9 0 1 0 .01 0Z M24 44h3v8h-3Z M30 44h3v8h-3Z M36 44h3v8h-3Z'),
('servo-motor','Servo motor','SG90',2,3,'M18 22h28v32H18Z M10 28h8v6h-8Z M46 28h8v6h-8Z M34 14h8v8h-8Z M24 8h28v6H24Z'),
('motor-surucu','Motor sürücü','L298N',5,4,'M10 12h44v40H10Z M20 18h24v14H20Z M14 40h8v8h-8Z M28 40h8v8h-8Z M42 40h8v8h-8Z'),
('multimetre','Multimetre','Akım, gerilim ve direnç ölçer',1,5,'M18 6h28v52H18Z M23 11h18v12H23Z M32 29a9 9 0 1 0 .01 0Z'),
('breadboard','Breadboard','Lehimsiz devre tahtası',8,6,'M6 18h52v28H6Z M12 24h40v3H12Z M12 30.5h40v3H12Z M12 37h40v3H12Z');
