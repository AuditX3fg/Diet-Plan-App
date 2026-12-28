-- Fifteen of the coach's videos were stored under another exercise's name.
-- Match by file size and old name, so a title he has since changed himself is left alone.
update public.tawazon_training_videos as video
set title = fix.new_title
from (values
  (8546116, 'Incline neutral-grip press', 'Incline dumbbell fly'),
  (5914141, 'Barbell back squat', 'Barbell lunge'),
  (4708116, 'Chest-supported dumbbell row', 'Dumbbell shrug'),
  (6207028, 'Dumbbell shrug', 'Bent-over reverse fly'),
  (5454941, 'Bent-over reverse fly', 'Chest-supported reverse fly'),
  (5398468, 'Incline dumbbell shoulder press', 'Preacher dumbbell curl'),
  (5447146, 'Preacher dumbbell curl', 'Incline dumbbell shoulder press'),
  (5957227, 'One-arm dumbbell row', 'Preacher hammer curl'),
  (5136781, 'Preacher hammer curl', 'Close-grip pull-up'),
  (4922032, 'Overhead cable extension', 'One-arm dumbbell row'),
  (6668957, 'Wide-grip pulldown', 'Chest-supported dumbbell row'),
  (4275423, 'Chest-supported dumbbell row', 'Pull-up'),
  (2649085, 'Standing oblique crunch', 'Crunch'),
  (4350823, 'Reverse crunch', 'Standing oblique crunch'),
  (5061246, 'Flutter kicks', 'Lying leg raise')
) as fix(size_bytes, old_title, new_title)
where video.size_bytes = fix.size_bytes
  and video.title = fix.old_title
  and video.user_id = (select id from public.tawazon_profiles where username = 'alisaade');
