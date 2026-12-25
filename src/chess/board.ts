import {
  CastlingRights,
  ChessBoard,
  ChessColor,
  ChessPieceType,
  ChessPos,
} from './types';

export const CHESS_SIZE = 8;

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
export const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

export const CHESS_PIECE_NAMES_ZH: Record<ChessPieceType, string> = {
  king: '國王',
  queen: '皇后',
  rook: '城堡',
  bishop: '主教',
  knight: '騎士',
  pawn: '兵',
};

const PIECE_FEN: Record<ChessPieceType, string> = {
  king: 'k',
  queen: 'q',
  rook: 'r',
  bishop: 'b',
  knight: 'n',
  pawn: 'p',
};

export function oppositeColor(color: ChessColor): ChessColor {
  return color === 'white' ? 'black' : 'white';
}

export function isInsideChessBoard(row: number, col: number): boolean {
  return row >= 0 && row < CHESS_SIZE && col >= 0 && col < CHESS_SIZE;
}

export function chessPosEqual(a: ChessPos | null, b: ChessPos | null): boolean {
  if (!a || !b) return false;
  return a.row === b.row && a.col === b.col;
}

export function posToSquare(pos: ChessPos): string {
  return `${FILES[pos.col]}${RANKS[pos.row]}`;
}

export function createEmptyChessBoard(): ChessBoard {
  return Array.from({ length: CHESS_SIZE }, () =>
    Array.from({ length: CHESS_SIZE }, () => null),
  );
}

export function cloneChessBoard(board: ChessBoard): ChessBoard {
  return board.map((row) => row.map((cell) => (cell ? { ...cell } : null)));
}

export function createInitialCastling(): CastlingRights {
  return {
    whiteKingSide: true,
    whiteQueenSide: true,
    blackKingSide: true,
    blackQueenSide: true,
  };
}

export function createInitialChessBoard(): ChessBoard {
  const board = createEmptyChessBoard();
  const backRank: ChessPieceType[] = [
    'rook',
    'knight',
    'bishop',
    'queen',
    'king',
    'bishop',
    'knight',
    'rook',
  ];

  for (let c = 0; c < CHESS_SIZE; c++) {
    board[0][c] = { id: `black-${backRank[c]}-${c}`, color: 'black', type: backRank[c] };
    board[1][c] = { id: `black-pawn-${c}`, color: 'black', type: 'pawn' };
    board[6][c] = { id: `white-pawn-${c}`, color: 'white', type: 'pawn' };
    board[7][c] = { id: `white-${backRank[c]}-${c}`, color: 'white', type: backRank[c] };
  }

  return board;
}

export function findKing(board: ChessBoard, color: ChessColor): ChessPos | null {
  for (let r = 0; r < CHESS_SIZE; r++) {
    for (let c = 0; c < CHESS_SIZE; c++) {
      const p = board[r][c];
      if (p && p.color === color && p.type === 'king') {
        return { row: r, col: c };
      }
    }
  }
  return null;
}

export function serializeChessPosition(
  board: ChessBoard,
  turn: ChessColor,
  castling: CastlingRights,
  enPassantTarget: ChessPos | null,
): string {
  const rows: string[] = [];
  for (let r = 0; r < CHESS_SIZE; r++) {
    let str = '';
    let empty = 0;
    for (let c = 0; c < CHESS_SIZE; c++) {
      const p = board[r][c];
      if (!p) {
        empty++;
      } else {
        if (empty > 0) {
          str += String(empty);
          empty = 0;
        }
        const ch = PIECE_FEN[p.type];
        str += p.color === 'white' ? ch.toUpperCase() : ch;
      }
    }
    if (empty > 0) str += String(empty);
    rows.push(str);
  }

  let castleStr = '';
  if (castling.whiteKingSide) castleStr += 'K';
  if (castling.whiteQueenSide) castleStr += 'Q';
  if (castling.blackKingSide) castleStr += 'k';
  if (castling.blackQueenSide) castleStr += 'q';
  if (!castleStr) castleStr = '-';

  const epStr = enPassantTarget ? posToSquare(enPassantTarget) : '-';
  return `${rows.join('/')} ${turn === 'white' ? 'w' : 'b'} ${castleStr} ${epStr}`;
}
