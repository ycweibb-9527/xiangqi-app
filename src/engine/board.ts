import { Board, Piece, PieceType, Position, Side } from './types';

export const BOARD_ROWS = 10;
export const BOARD_COLS = 9;

export const PIECE_LABELS: Record<Side, Record<PieceType, string>> = {
  red: {
    general: '帥',
    advisor: '仕',
    elephant: '相',
    horse: '傌',
    chariot: '俥',
    cannon: '炮',
    soldier: '兵',
  },
  black: {
    general: '將',
    advisor: '士',
    elephant: '象',
    horse: '馬',
    chariot: '車',
    cannon: '砲',
    soldier: '卒',
  },
};

export const PIECE_DISPLAY_NAMES: Record<PieceType, string> = {
  general: '帥/將',
  advisor: '仕/士',
  elephant: '相/象',
  horse: '傌/馬',
  chariot: '俥/車',
  cannon: '炮/砲',
  soldier: '兵/卒',
};

const PIECE_CODE: Record<PieceType, string> = {
  general: 'k',
  advisor: 'a',
  elephant: 'e',
  horse: 'h',
  chariot: 'r',
  cannon: 'c',
  soldier: 'p',
};

export function getPieceLabel(piece: Piece): string {
  return PIECE_LABELS[piece.side][piece.type];
}

export function oppositeSide(side: Side): Side {
  return side === 'red' ? 'black' : 'red';
}

export function isWithinBoard(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS;
}

export function isWithinPalace(row: number, col: number, side: Side): boolean {
  if (col < 3 || col > 5) return false;
  return side === 'red' ? row >= 7 && row <= 9 : row >= 0 && row <= 2;
}

export function hasCrossedRiver(row: number, side: Side): boolean {
  return side === 'red' ? row <= 4 : row >= 5;
}

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_ROWS }, () =>
    Array.from({ length: BOARD_COLS }, () => null),
  );
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function createInitialBoard(): Board {
  const board = createEmptyBoard();

  const place = (row: number, col: number, side: Side, type: PieceType, suffix: string) => {
    board[row][col] = {
      id: `${side}-${type}-${suffix}`,
      side,
      type,
    };
  };

  // Black pieces (top, rows 0..3)
  place(0, 0, 'black', 'chariot', 'l');
  place(0, 1, 'black', 'horse', 'l');
  place(0, 2, 'black', 'elephant', 'l');
  place(0, 3, 'black', 'advisor', 'l');
  place(0, 4, 'black', 'general', '0');
  place(0, 5, 'black', 'advisor', 'r');
  place(0, 6, 'black', 'elephant', 'r');
  place(0, 7, 'black', 'horse', 'r');
  place(0, 8, 'black', 'chariot', 'r');

  place(2, 1, 'black', 'cannon', 'l');
  place(2, 7, 'black', 'cannon', 'r');

  place(3, 0, 'black', 'soldier', '1');
  place(3, 2, 'black', 'soldier', '2');
  place(3, 4, 'black', 'soldier', '3');
  place(3, 6, 'black', 'soldier', '4');
  place(3, 8, 'black', 'soldier', '5');

  // Red pieces (bottom, rows 6..9)
  place(9, 0, 'red', 'chariot', 'l');
  place(9, 1, 'red', 'horse', 'l');
  place(9, 2, 'red', 'elephant', 'l');
  place(9, 3, 'red', 'advisor', 'l');
  place(9, 4, 'red', 'general', '0');
  place(9, 5, 'red', 'advisor', 'r');
  place(9, 6, 'red', 'elephant', 'r');
  place(9, 7, 'red', 'horse', 'r');
  place(9, 8, 'red', 'chariot', 'r');

  place(7, 1, 'red', 'cannon', 'l');
  place(7, 7, 'red', 'cannon', 'r');

  place(6, 0, 'red', 'soldier', '1');
  place(6, 2, 'red', 'soldier', '2');
  place(6, 4, 'red', 'soldier', '3');
  place(6, 6, 'red', 'soldier', '4');
  place(6, 8, 'red', 'soldier', '5');

  return board;
}

export function findGeneral(board: Board, side: Side): Position | null {
  const rowStart = side === 'red' ? 7 : 0;
  const rowEnd = side === 'red' ? 9 : 2;
  for (let r = rowStart; r <= rowEnd; r++) {
    for (let c = 3; c <= 5; c++) {
      const piece = board[r][c];
      if (piece && piece.side === side && piece.type === 'general') {
        return { row: r, col: c };
      }
    }
  }
  // Fallback full scan for custom test boards
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const piece = board[r][c];
      if (piece && piece.side === side && piece.type === 'general') {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

export function serializePosition(board: Board, turn: Side): string {
  const rows: string[] = [];
  for (let r = 0; r < BOARD_ROWS; r++) {
    let rowStr = '';
    let empty = 0;
    for (let c = 0; c < BOARD_COLS; c++) {
      const piece = board[r][c];
      if (!piece) {
        empty++;
      } else {
        if (empty > 0) {
          rowStr += String(empty);
          empty = 0;
        }
        const ch = PIECE_CODE[piece.type];
        rowStr += piece.side === 'red' ? ch.toUpperCase() : ch;
      }
    }
    if (empty > 0) rowStr += String(empty);
    rows.push(rowStr);
  }
  return `${rows.join('/')} ${turn === 'red' ? 'w' : 'b'}`;
}

export function positionsEqual(a: Position | null, b: Position | null): boolean {
  if (!a || !b) return false;
  return a.row === b.row && a.col === b.col;
}
