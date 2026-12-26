-- Parçanın fotoğrafı: public/parcalar klasöründeki dosyanın adı. Boşsa çizimi gösterilir.
alter table public.parcalar
  add column foto text not null default '' check (foto ~ '^[a-z0-9-]{0,40}$');
grant insert (foto), update (foto) on public.parcalar to authenticated;

update public.parcalar set foto = id
  where id in ('arduino-uno', 'mesafe-sensoru', 'servo-motor', 'motor-surucu', 'multimetre', 'breadboard');
