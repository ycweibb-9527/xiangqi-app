import { BOARD_COLS, BOARD_ROWS, getPieceLabel } from './board';
import { Board, Move, Piece, Side } from './types';

const RED_NUMERALS = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
const BLACK_NUMERALS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function colToFileNumber(col: number, side: Side): number {
  return side === 'red' ? 9 - col : col + 1;
}

export function formatSideNumber(n: number, side: Side): string {
  const idx = n - 1;
  if (idx < 0 || idx >= 9) return String(n);
  return side === 'red' ? RED_NUMERALS[idx] : BLACK_NUMERALS[idx];
}

/**
 * Generates standard Chinese Xiangqi notation (縱線記譜法) for a move BEFORE it is applied to `board`.
 * Examples: 炮二平五, 馬8進7, 前車進二, 後兵平五, 仕四進五
 */
export function formatMoveNotation(board: Board, move: Move): string {
  const piece = board[move.from.row]?.[move.from.col];
  if (!piece) return '';

  const { side, type } = piece;
  const fromFile = colToFileNumber(move.from.col, side);
  const toFile = colToFileNumber(move.to.col, side);
  const label = getPieceLabel(piece);

  // 1. Determine piece prefix (first 2 characters)
  let prefix = `${label}${formatSideNumber(fromFile, side)}`;

  // Advisors and elephants are unambiguously identified by file + 進/退 in standard Xiangqi notation.
  const usesDisambiguation =
    type === 'chariot' || type === 'horse' || type === 'cannon' || type === 'soldier';

  if (usesDisambiguation) {
    const sameColRows: number[] = [];
    for (let r = 0; r < BOARD_ROWS; r++) {
      const p = board[r][move.from.col];
      if (p && p.side === side && p.type === type) {
        sameColRows.push(r);
      }
    }

    if (sameColRows.length >= 2) {
      // Order front-to-back relative to the moving side
      // Red advances toward row 0 (smaller row = front); Black advances toward row 9 (larger row = front)
      sameColRows.sort((a, b) => (side === 'red' ? a - b : b - a));
      const rankIndex = sameColRows.indexOf(move.from.row);

      // Check if another column also has >=2 soldiers of the same side
      let otherMultiSoldierCol = false;
      if (type === 'soldier') {
        for (let c = 0; c < BOARD_COLS; c++) {
          if (c === move.from.col) continue;
          let count = 0;
          for (let r = 0; r < BOARD_ROWS; r++) {
            const p = board[r][c];
            if (p && p.side === side && p.type === 'soldier') count++;
          }
          if (count >= 2) {
            otherMultiSoldierCol = true;
            break;
          }
        }
      }

      const secondChar = otherMultiSoldierCol ? formatSideNumber(fromFile, side) : label;

      if (sameColRows.length === 2) {
        prefix = `${rankIndex === 0 ? '前' : '後'}${secondChar}`;
      } else if (sameColRows.length === 3) {
        const posLabels = ['前', '中', '後'];
        prefix = `${posLabels[rankIndex]}${secondChar}`;
      } else {
        // 4 or 5 soldiers on the same file: 一兵, 二兵, 三兵, 四兵, 五兵
        prefix = `${formatSideNumber(rankIndex + 1, side)}${label}`;
      }
    }
  }

  // 2. Action character (平 / 進 / 退)
  let action: '平' | '進' | '退';
  if (move.from.row === move.to.row) {
    action = '平';
  } else {
    const isAdvancing =
      side === 'red' ? move.to.row < move.from.row : move.to.row > move.from.row;
    action = isAdvancing ? '進' : '退';
  }

  // 3. Target character (destination file for horizontal/diagonal moves, or step distance for vertical moves)
  const isDiagonalPiece = type === 'horse' || type === 'advisor' || type === 'elephant';
  let targetNum: number;
  if (action === '平' || isDiagonalPiece) {
    targetNum = toFile;
  } else {
    targetNum = Math.abs(move.to.row - move.from.row);
  }

  return `${prefix}${action}${formatSideNumber(targetNum, side)}`;
}

/**
 * Formats full move history into a readable Traditional Chinese game transcript.
 */
export function formatGameTranscript(notations: string[]): string {
  const lines: string[] = [];
  for (let i = 0; i < notations.length; i += 2) {
    const round = Math.floor(i / 2) + 1;
    const redMove = notations[i] ?? '';
    const blackMove = notations[i + 1] ?? '';
    lines.push(blackMove ? `${round}. ${redMove}  ${blackMove}` : `${round}. ${redMove}`);
  }
  return lines.join('\n');
}

export function getCapturedPiecesFromHistory(
  history: { side: Side; captured: Piece | null }[],
  uptoPly?: number,
): { capturedByRed: Piece[]; capturedByBlack: Piece[] } {
  const limit = uptoPly ?? history.length;
  const capturedByRed: Piece[] = [];
  const capturedByBlack: Piece[] = [];
  for (let i = 0; i < Math.min(limit, history.length); i++) {
    const rec = history[i];
    if (!rec.captured) continue;
    if (rec.side === 'red') {
      capturedByRed.push(rec.captured);
    } else {
      capturedByBlack.push(rec.captured);
    }
  }
  return { capturedByRed, capturedByBlack };
}
