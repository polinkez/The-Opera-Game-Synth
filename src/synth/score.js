const SECONDS_PER_BEAT = 60 / 108;
export const DURATION = 64 * SECONDS_PER_BEAT;
export const SECTION_STARTS = [0, 16, 48].map((beat) => beat * SECONDS_PER_BEAT);

export const INITIAL_VOICES = {
  rook: { wave: 'sine', volume: 0.41, release: 0.41, attack: 50, cutoff: 50, pan: 50 },
  bishop: { wave: 'triangle', volume: 0.51, release: 0.42, attack: 43, cutoff: 66, pan: 39 },
  knight: { wave: 'square', volume: 0.25, release: 0.21, attack: 18, cutoff: 51, pan: 64 },
};

// An original salon-dance variation in D minor, with a brighter F-major middle.
// Motif entries are [beat within bar, MIDI pitch, length in beats].
const MELODY = [
  [[0,62,.68],[.75,65,.18],[1,69,.44],[1.5,65,.29],[2,69,.62],[3,74,.41],[3.5,72,.34]],
  [[0,70,.65],[.75,72,.2],[1,74,.64],[2,77,.68],[3,74,.42],[3.5,70,.33]],
  [[0,69,.68],[.75,72,.18],[1,77,.42],[1.5,76,.32],[2,77,.72],[3,72,.43],[3.5,69,.32]],
  [[0,67,.42],[.5,69,.4],[1,73,.71],[2,76,.58],[2.75,74,.18],[3,73,.41],[3.5,69,.33]],
  [[0,77,.69],[.75,76,.18],[1,77,.38],[1.5,81,.31],[2,77,.65],[3,72,.51]],
  [[0,76,.58],[.75,74,.2],[1,76,.48],[1.5,79,.33],[2,76,.6],[3,72,.4],[3.5,67,.31]],
  [[0,70,.67],[.75,72,.18],[1,74,.42],[1.5,77,.31],[2,82,.69],[3,81,.41],[3.5,79,.33]],
  [[0,77,.7],[.75,76,.18],[1,77,.42],[1.5,72,.33],[2,69,.57],[3,77,.42],[3.5,76,.31]],
  [[0,79,.65],[.75,77,.19],[1,76,.4],[1.5,74,.33],[2,76,.6],[3,79,.42],[3.5,82,.31]],
  [[0,81,.67],[.75,79,.2],[1,77,.43],[1.5,76,.32],[2,77,.67],[3,74,.42],[3.5,69,.3]],
  [[0,70,.69],[.75,74,.2],[1,77,.47],[1.5,79,.3],[2,82,.52],[2.75,81,.2],[3,79,.39],[3.5,77,.31]],
  [[0,76,.42],[.5,73,.36],[1,76,.46],[1.5,79,.29],[2,82,.62],[2.75,81,.2],[3,79,.44],[3.5,73,.29]],
  [[0,74,.68],[.75,77,.18],[1,81,.43],[1.5,77,.28],[2,74,.69],[3,69,.55]],
  [[0,67,.69],[.75,70,.19],[1,74,.43],[1.5,70,.3],[2,79,.75],[3,77,.43],[3.5,74,.28]],
  [[0,73,.45],[.5,76,.34],[1,79,.45],[1.5,82,.35],[2,81,.46],[2.5,79,.32],[3,76,.39],[3.5,73,.36]],
  [[0,74,1.5],[2,65,.47],[2.5,69,.39],[3,69,2.5]],
];

const HARMONY = [
  [38,45,53], [34,41,50], [41,48,57], [33,40,49],
  [41,48,57], [36,43,52], [34,41,50], [41,48,57],
  [36,43,52], [38,45,53], [34,41,50], [33,40,49],
  [38,45,53], [43,50,58], [33,40,49], [38,45,53],
];

const notes = [];
function add(voice, beat, midi, duration, level) {
  notes.push({ voice, time: beat * SECONDS_PER_BEAT, midi, duration: duration * SECONDS_PER_BEAT, level });
}

MELODY.forEach((motif, bar) => {
  const beat = bar * 4;
  const [root, fifth, octave] = HARMONY[bar];
  motif.forEach(([offset, pitch, length], index) => {
    add('bishop', beat + offset, pitch, length, index ? 0.43 : 0.57);
  });

  if (bar === 15) {
    add('rook', beat, root, 1.55, 0.9);
    add('rook', beat, fifth, 1.35, 0.56);
    return;
  }

  const bass = bar < 4 ? 0.51 : 0.77;
  add('rook', beat, root, 0.52, bass);
  add('rook', beat + 1, octave, 0.29, bass * 0.65);
  add('rook', beat + 2, fifth, 0.47, bass * 0.84);
  add('rook', beat + 3, octave, 0.28, bass * 0.65);

  if (bar >= 4 && bar <= 11) {
    add('knight', beat + 0.5, fifth + 24, 0.16, 0.44);
    add('knight', beat + 1.75, root + 36, 0.18, 0.5);
    add('knight', beat + 2.5, octave + 12, 0.16, 0.39);
    if (bar % 2) add('knight', beat + 3.75, fifth + 24, 0.14, 0.44);
  } else if (bar === 14) {
    add('knight', beat + 3.25, 73, 0.22, 0.52);
  }
});

export const SCORE = notes.sort((a, b) => a.time - b.time);
export const beatTime = (beats) => beats * SECONDS_PER_BEAT;
