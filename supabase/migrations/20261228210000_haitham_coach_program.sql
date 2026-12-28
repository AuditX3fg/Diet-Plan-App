-- Show the coach's videos in the gym plan of this account (read-only, same share the other three accounts have).
update public.tawazon_profiles
set workout_source_user_id = (select source.id from public.tawazon_profiles source where lower(source.username) = 'alisaade')
where lower(username) = 'haitham'
  and workout_source_user_id is null
  and exists (select 1 from public.tawazon_profiles source where lower(source.username) = 'alisaade');
