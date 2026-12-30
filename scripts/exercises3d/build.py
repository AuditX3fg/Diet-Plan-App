"""Makes src/exercises3d/catalog.json: every 3D exercise with its Arabic name, group, muscles and common mistakes.

    python3 scripts/exercises3d/build.py exercise-data/catalog.json

The first file comes from https://github.com/cihataykas/talktofit-3d-exercises (MIT).
"""
import json, sys
from pathlib import Path

here = Path(__file__).parent
GROUPS = {
    'Chest': 'chest', 'Lats': 'back', 'Upper Back': 'back', 'Traps': 'back', 'Lower Back': 'back',
    'Front Delts': 'shoulders', 'Side Delts': 'shoulders', 'Rear Delts': 'shoulders',
    'Biceps': 'arms', 'Triceps': 'arms', 'Forearms': 'arms', 'Glutes': 'glutes', 'Core': 'core', 'Obliques': 'core', 'Neck': 'mobility',
}
names, group = {}, ''
for line in (here / 'names-ar.txt').read_text().splitlines():
    if line.startswith('## '): group = line[3:]
    elif line.strip(): names[group] = [name.strip() for name in line.split('|')]
mistakes = dict(line.split('=', 1) for line in (here / 'mistakes-ar.txt').read_text().splitlines() if line)

source = json.loads(Path(sys.argv[1]).read_text())
sets = {}
for item in source: sets.setdefault(item['set'], []).append(item)
for key, items in sets.items():
    if len(items) != len(names.get(key, [])): sys.exit(f'{key}: {len(items)} exercises, {len(names.get(key, []))} Arabic names')
labels = {mistake['label'] for item in source for mistake in item['mistakes']}
if labels - set(mistakes): sys.exit(f'No Arabic for: {sorted(labels - set(mistakes))}')
flat = [name for items in names.values() for name in items]
if len(set(flat)) != len(flat): sys.exit(f'Same Arabic name twice: {sorted({n for n in flat if flat.count(n) > 1})}')

exercises = []
for item in source:
    first = item['muscles'][0]['name'] if item['muscles'] else ''
    place = {'q_mobility': 'mobility', 'r_cardio': 'cardio'}.get(item['set']) or GROUPS.get(first, 'legs')
    exercises.append({
        'id': item['id'], 'en': item['name'], 'ar': names[item['set']][sets[item['set']].index(item)], 'group': place,
        'muscles': [[muscle['name'], muscle['share']] for muscle in item['muscles']],
        'mistakes': [[mistake['id'], mistake['region'], mistake['label']] for mistake in item['mistakes']],
    })
out = here.parent.parent / 'src/exercises3d/catalog.json'
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps({'mistakes': mistakes, 'exercises': exercises}, ensure_ascii=False, separators=(',', ':')) + '\n')
print(len(exercises), 'exercises', {g: sum(e['group'] == g for e in exercises) for g in dict.fromkeys(e['group'] for e in exercises)}, out.stat().st_size, 'bytes')
