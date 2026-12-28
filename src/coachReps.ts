/**
 * The seconds of clean repetitions inside each of coach Ali Murad's original videos, [start, end],
 * keyed by the file's size in bytes: it names the file itself, so renaming or moving a video keeps its window.
 * Each window starts and ends in the same position, so replaying it looks like continuous repetitions.
 */
const REPS: Record<number, [number, number]> = {
  6773035: [27.125, 31.75], // flat dumbbell press
  8546116: [11.75, 17.25], // incline dumbbell fly
  4507748: [14.125, 17.25], // bench dips
  7252117: [28.75, 35.625], // dumbbell fly
  6891572: [34.875, 38.25], // incline dumbbell press
  4979988: [6, 12], // seated calf raise
  4286594: [17.375, 21.875], // Bulgarian split squat
  4692559: [13.625, 17.75], // elevated sumo squat
  4820079: [15, 17.625], // dumbbell front squat
  5914141: [15.375, 19.125], // barbell lunge
  4708116: [5.125, 8.375], // dumbbell shrug
  6207028: [17.25, 20.75], // bent-over reverse fly
  5454941: [10.875, 13], // chest-supported reverse fly
  6992091: [11.75, 15], // seated lateral raise
  5398468: [20.125, 23.75], // preacher dumbbell curl
  5447146: [4.4, 8], // incline dumbbell shoulder press
  5957227: [20.75, 24.625], // preacher hammer curl
  5136781: [13.25, 18], // close-grip pull-up
  4922032: [4.75, 9], // one-arm dumbbell row
  6668957: [13.125, 16.75], // chest-supported dumbbell row
  4275423: [9.625, 12.875], // pull-up
  2649085: [8.5, 11.125], // crunch
  4350823: [5.375, 8.25], // standing oblique crunch
  5061246: [14.125, 17.625], // lying leg raise
}

export function repWindow(sizeBytes: number) {
  return REPS[sizeBytes] ?? null
}
