export type ChessColor = 'white' | 'black';

export type ChessPieceType =
  | 'king'
  | 'queen'
  | 'rook'
  | 'bishop'
  | 'knight'
  | 'pawn';

export type PromotionPieceType = 'queen' | 'rook' | 'bishop' | 'knight';

export interface ChessPiece {
  id: string;
  color: ChessColor;
  type: ChessPieceType;
}

export interface ChessPos {
  row: number; // 0 (rank 8, Black back rank) .. 7 (rank 1, White back rank)
  col: number; // 0 (file a) .. 7 (file h)
}

export type ChessBoard = (ChessPiece | null)[][]; // 8 x 8

export interface CastlingRights {
  whiteKingSide: boolean;
  whiteQueenSide: boolean;
  blackKingSide: boolean;
  blackQueenSide: boolean;
}

export interface ChessMove {
  from: ChessPos;
  to: ChessPos;
  promotion?: PromotionPieceType;
}

export interface ChessMoveRecord {
  ply: number;
  color: ChessColor;
  piece: ChessPiece;
  from: ChessPos;
  to: ChessPos;
  captured: ChessPiece | null;
  promotion: PromotionPieceType | null;
  isCastleKingSide: boolean;
  isCastleQueenSide: boolean;
  isEnPassant: boolean;
  notation: string; // Standard Algebraic Notation (SAN), e.g. Nf3, O-O, exd5, e8=Q#
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  boardAfter: ChessBoard;
  castlingAfter: CastlingRights;
  enPassantAfter: ChessPos | null;
  halfMoveClockAfter: number;
  positionKey: string;
}

export type ChessResultReason =
  | 'checkmate'
  | 'stalemate'
  | 'resigned'
  | 'draw_agreed'
  | 'insufficient_material'
  | 'fifty_move_rule';

export interface ChessResult {
  winner: ChessColor | 'draw';
  reason: ChessResultReason;
}

export interface ChessGameState {
  initialBoard: ChessBoard;
  initialCastling: CastlingRights;
  board: ChessBoard;
  turn: ChessColor;
  castling: CastlingRights;
  enPassantTarget: ChessPos | null;
  halfMoveClock: number;
  history: ChessMoveRecord[];
  inCheck: boolean;
  result: ChessResult | null;
  positionCounts: Record<string, number>;
  repetitionWarning: boolean;
}
