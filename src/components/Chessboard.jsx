import rook from '../assets/piece-rook.svg?raw';
import bishop from '../assets/piece-bishop.svg?raw';
import knight from '../assets/piece-knight.svg?raw';
import pawn from '../assets/piece-pawn.svg?raw';
import queen from '../assets/piece-queen.svg?raw';
import king from '../assets/piece-king.svg?raw';

const FILES = 'abcdefgh';
const PALETTE = { white: ['#fdfdfd', '#d6d6d6'], black: ['#2e2828', '#959697'] };
const boardColors = {
  '--light-top': PALETTE.white[0],
  '--light-bottom': PALETTE.white[1],
  '--dark-top': PALETTE.black[0],
  '--dark-bottom': PALETTE.black[1],
};

function pieceImage(path, width, height, color, baseHeight) {
  const [top, bottom] = PALETTE[color];
  const outline = color === 'white' ? PALETTE.black[0] : PALETTE.white[1];
  // The first subpath of each piece traces its outer contour.
  const silhouette = path.match(/^[Mm][^Mm]+/)[0];
  const scale = height / baseHeight;
  const stroke = 0.95 * scale;
  const padding = 0.9 * scale;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-padding} ${-padding} ${width + 2 * padding} ${height + 2 * padding}">
    <defs>
      <linearGradient id="fill" x2="0%" y2="100%">
        <stop stop-color="${top}"/><stop offset="100%" stop-color="${bottom}"/>
      </linearGradient>
    </defs>
    <path d="${path}" fill="url(#fill)" fill-rule="evenodd"/>
    <path d="${silhouette}" fill="none" stroke="${outline}" stroke-width="${stroke}" stroke-linejoin="round"/>
  </svg>`;
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}

const parser = new DOMParser();
const ART = Object.fromEntries(
  Object.entries({ r: rook, b: bishop, n: knight, p: pawn, q: queen, k: king }).map(([piece, source]) => {
    const svg = parser.parseFromString(source, 'image/svg+xml').documentElement;
    const [, , width, height] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
    const path = svg.querySelector('path').getAttribute('d');
    const baseHeight = piece === 'p' ? 31 : 43;
    return [piece, {
      white: pieceImage(path, width, height, 'white', baseHeight),
      black: pieceImage(path, width, height, 'black', baseHeight),
    }];
  }),
);
const squares = Array.from({ length: 64 }, (_, index) => {
  const row = Math.floor(index / 8);
  const col = index % 8;
  const id = FILES[col] + (8 - row);
  return <div key={id} className="square" data-square={id} data-tone={(row + col) % 2 ? 'dark' : 'light'} style={{ '--row': row }} />;
});

function position(square) {
  return { x: FILES.indexOf(square[0]) + 0.5, y: 8.5 - Number(square[1]) };
}

function coordinateStyle(square) {
  const { x, y } = position(square);
  return { left: x * 12.5 + '%', top: y * 12.5 + '%' };
}

function Piece({ piece, color, from, to, travel, opacity = 1 }) {
  const start = position(from);
  const finish = position(to);
  const eased = travel * travel * (3 - 2 * travel);
  const style = {
    left: (start.x + (finish.x - start.x) * eased) * 12.5 + '%',
    top: (start.y + (finish.y - start.y) * eased) * 12.5 + '%',
    '--destination-x': finish.x * 12.5 + '%',
    '--destination-y': finish.y * 12.5 + '%',
    opacity,
  };
  return (
    <div className="board__piece" data-piece={piece} data-color={color} style={style}>
      <img className="board__piece-art" src={ART[piece][color]} alt="" />
    </div>
  );
}

export default function Chessboard({ move, time }) {
  const elapsed = move ? time - move.time : 0;
  const travel = Math.min(1, Math.max(0, elapsed / 0.34));
  const opacity = move ? Math.min(1, Math.max(0, (move.end - time) / 0.13)) : 0;

  return (
    <div className="board" role="img" style={boardColors} aria-label={move ? `Chessboard, ${move.notation}, ${move.from} to ${move.to}` : 'Chessboard'}>
      <div className="board__grid">{squares}</div>
      {move && (
        <div className="board__overlay" aria-hidden="true">
          <div className="board__highlight board__highlight--origin" style={coordinateStyle(move.from)} />
          <div className="board__highlight" data-mate={move.mate} style={coordinateStyle(move.to)} />
          {move.captured && travel < 1 && (
            <Piece piece={move.captured} color={move.color === 'white' ? 'black' : 'white'} from={move.to} to={move.to} travel={1} opacity={1 - travel} />
          )}
          {move.castle && (
            <Piece piece="r" color={move.color} {...move.castle} travel={travel} opacity={opacity} />
          )}
          <Piece piece={move.piece} color={move.color} from={move.from} to={move.to} travel={travel} opacity={opacity} />
        </div>
      )}
    </div>
  );
}
