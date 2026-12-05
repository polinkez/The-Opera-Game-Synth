import { beatTime, DURATION } from './score.js';

// The Opera Game, Paris 1858. Each entry is [beat, notation, from, to, piece, captured].
const MOVES = [
  [0, '1. e4', 'e2', 'e4', 'p'],
  [1.5, '1… e5', 'e7', 'e5', 'p'],
  [2.75, '2. Nf3', 'g1', 'f3', 'n'],
  [4, '2… d6', 'd7', 'd6', 'p'],
  [5.25, '3. d4', 'd2', 'd4', 'p'],
  [6.5, '3… Bg4', 'c8', 'g4', 'b'],
  [8, '4. dxe5', 'd4', 'e5', 'p', 'p'],
  [9.25, '4… Bxf3', 'g4', 'f3', 'b', 'n'],
  [10.5, '5. Qxf3', 'd1', 'f3', 'q', 'b'],
  [12, '5… dxe5', 'd6', 'e5', 'p', 'p'],
  [13.25, '6. Bc4', 'f1', 'c4', 'b'],
  [14.75, '6… Nf6', 'g8', 'f6', 'n'],
  [16, '7. Qb3', 'f3', 'b3', 'q'],
  [18, '7… Qe7', 'd8', 'e7', 'q'],
  [20, '8. Nc3', 'b1', 'c3', 'n'],
  [22, '8… c6', 'c7', 'c6', 'p'],
  [24, '9. Bg5', 'c1', 'g5', 'b'],
  [26, '9… b5', 'b7', 'b5', 'p'],
  [28, '10. Nxb5', 'c3', 'b5', 'n', 'p'],
  [30, '10… cxb5', 'c6', 'b5', 'p', 'n'],
  [32, '11. Bxb5+', 'c4', 'b5', 'b', 'p'],
  [34, '11… Nbd7', 'b8', 'd7', 'n'],
  [36, '12. O-O-O', 'e1', 'c1', 'k'],
  [39, '12… Rd8', 'a8', 'd8', 'r'],
  [42, '13. Rxd7', 'd1', 'd7', 'r', 'n'],
  [45, '13… Rxd7', 'd8', 'd7', 'r', 'r'],
  [48, '14. Rd1', 'h1', 'd1', 'r'],
  [50, '14… Qe6', 'e7', 'e6', 'q'],
  [52, '15. Bxd7+', 'b5', 'd7', 'b', 'r'],
  [54, '15… Nxd7', 'f6', 'd7', 'n', 'b'],
  [56, '16. Qb8+', 'b3', 'b8', 'q'],
  [58, '16… Nxb8', 'd7', 'b8', 'n', 'q'],
  [60, '17. Rd8#', 'd1', 'd8', 'r'],
];

const sequence = MOVES.map(([beat, notation, from, to, piece, captured], index) => ({
  notation,
  from,
  to,
  piece,
  captured,
  color: index % 2 ? 'black' : 'white',
  castle: notation.includes('O-O') ? { from: 'a1', to: 'd1' } : null,
  mate: notation.endsWith('#'),
  time: beatTime(beat),
  end: index + 1 < MOVES.length ? beatTime(MOVES[index + 1][0]) : DURATION,
}));

export function moveAt(time) {
  for (let index = sequence.length - 1; index >= 0; index -= 1) {
    if (sequence[index].time <= time) return sequence[index];
  }
  return null;
}
