export type Side = 'red' | 'black';

export type PieceType =
  | 'general'
  | 'advisor'
  | 'elephant'
  | 'horse'
  | 'chariot'
  | 'cannon'
  | 'soldier';

export interface Piece {
  id: string;
  side: Side;
  type: PieceType;
}

export interface Position {
  row: number; // 0 (Black baseline) .. 9 (Red baseline)
  col: number; // 0 (left from Red's view) .. 8 (right from Red's view)
}

export type Board = (Piece | null)[][]; // 10 rows x 9 cols

export interface Move {
  from: Position;
  to: Position;
}

export interface MoveRecord {
  ply: number; // 1-based half-move index
  side: Side;
  piece: Piece;
  from: Position;
  to: Position;
  captured: Piece | null;
  notation: string; // Standard Chinese Xiangqi notation, e.g. 炮二平五
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  boardAfter: Board;
  positionKey: string;
}

export type GameResultReason =
  | 'checkmate'
  | 'stalemate'
  | 'resigned'
  | 'draw_agreed'
  | 'insufficient_material'
  | 'sixty_move_rule';

export interface GameResult {
  winner: Side | 'draw';
  reason: GameResultReason;
}

export interface GameState {
  initialBoard: Board;
  board: Board;
  turn: Side;
  history: MoveRecord[];
  inCheck: boolean;
  result: GameResult | null;
  noCapturePlies: number;
  positionCounts: Record<string, number>;
  repetitionWarning: boolean;
}
