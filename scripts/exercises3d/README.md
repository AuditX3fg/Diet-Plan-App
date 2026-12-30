# 3D exercises

684 exercises from [TalktoFit 3D Exercises](https://github.com/cihataykas/talktofit-3d-exercises) (MIT, commit 8fc05f3), with gym machines from [gym3d](https://github.com/devteamdrew/gym3d) (MIT).

- `exercise-data/`: the 3D files (about 300 MB). Not in git. Copy the `data` folder of the repository here, with its `LICENSE` as `LICENSE.txt`. Both licence files must stay with the data wherever it is hosted.
- `src/exercises3d/player/`: the player, copied from `web/src/player`.
- `names-ar.txt`, `mistakes-ar.txt`: our Arabic names. `python3 scripts/exercises3d/build.py exercise-data/catalog.json` turns them into `src/exercises3d/catalog.json`.
- `exercise-data/thumbs/`: one still per exercise, drawn with the same player.

The published app reads the files from `VITE_EXERCISE_DATA_URL`, or from `/exercise-data` on the Tawazon server.
