import { describe, expect, it } from 'vitest';
import { createEmptyChessBoard, createInitialCastling } from '../board';
import {
  applyChessMove,
  createInitialChessGame,
  getChessBoardAtPly,
  truncateChessToPly,
  undoLastChessMove,
} from '../game';
import { formatChessTranscript } from '../notation';
import {
  getAllLegalChessMoves,
  getLegalChessTargets,
  isChessInsufficientMaterial,
} from '../rules';
import { ChessBoard, ChessColor, ChessPieceType } from '../types';

function put(
  board: ChessBoard,
  row: number,
  col: number,
  color: ChessColor,
  type: ChessPieceType,
  id = `${color}-${type}-${row}-${col}`,
) {
  board[row][col] = { id, color, type };
}

describe('Western Chess rules engine', () => {
  it('starts with 20 legal opening moves for White', () => {
    const game = createInitialChessGame();
    const moves = getAllLegalChessMoves(
      game.board,
      'white',
      game.castling,
      game.enPassantTarget,
    );
    expect(moves).toHaveLength(20);
  });

  it('plays Scholar’s Mate and formats SAN accurately', () => {
    let g = createInitialChessGame();
    // 1. e4 e5
    g = applyChessMove(g, { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } });
    g = applyChessMove(g, { from: { row: 1, col: 4 }, to: { row: 3, col: 4 } });
    // 2. Qh5 Nc6
    g = applyChessMove(g, { from: { row: 7, col: 3 }, to: { row: 3, col: 7 } });
    g = applyChessMove(g, { from: { row: 0, col: 1 }, to: { row: 2, col: 2 } });
    // 3. Bc4 Nf6
    g = applyChessMove(g, { from: { row: 7, col: 5 }, to: { row: 4, col: 2 } });
    g = applyChessMove(g, { from: { row: 0, col: 6 }, to: { row: 2, col: 5 } });
    // 4. Qxf7#
    g = applyChessMove(g, { from: { row: 3, col: 7 }, to: { row: 1, col: 5 } });

    expect(g.result).toEqual({ winner: 'white', reason: 'checkmate' });
    expect(g.inCheck).toBe(true);
    expect(formatChessTranscript(g.history.map((m) => m.notation))).toBe(
      '1. e4  e5\n2. Qh5  Nc6\n3. Bc4  Nf6\n4. Qxf7#',
    );
  });

  it('supports kingside & queenside castling and blocks castling through check', () => {
    const board = createEmptyChessBoard();
    put(board, 7, 4, 'white', 'king');
    put(board, 7, 7, 'white', 'rook');
    put(board, 7, 0, 'white', 'rook');
    put(board, 0, 4, 'black', 'king');

    const castling = createInitialCastling();
    let targets = getLegalChessTargets(board, { row: 7, col: 4 }, castling, null);
    expect(targets).toContainEqual({ row: 7, col: 6 }); // O-O
    expect(targets).toContainEqual({ row: 7, col: 2 }); // O-O-O

    // Put Black rook attacking f1 (row 7, col 5) -> blocks kingside castling
    put(board, 2, 5, 'black', 'rook');
    targets = getLegalChessTargets(board, { row: 7, col: 4 }, castling, null);
    expect(targets).not.toContainEqual({ row: 7, col: 6 });
    expect(targets).toContainEqual({ row: 7, col: 2 });

    // Execute queenside castling O-O-O
    let g = createInitialChessGame(board, 'white', castling);
    g = applyChessMove(g, { from: { row: 7, col: 4 }, to: { row: 7, col: 2 } });
    expect(g.board[7][2]?.type).toBe('king');
    expect(g.board[7][3]?.type).toBe('rook');
    expect(g.board[7][0]).toBeNull();
    expect(g.history[0].notation).toBe('O-O-O');
    expect(g.castling.whiteKingSide).toBe(false);
    expect(g.castling.whiteQueenSide).toBe(false);
  });

  it('supports en passant capture (吃過路兵) and removes captured pawn', () => {
    let g = createInitialChessGame();
    // 1. e4 a6 2. e5 d5 3. exd6 (en passant)
    g = applyChessMove(g, { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } });
    g = applyChessMove(g, { from: { row: 1, col: 0 }, to: { row: 2, col: 0 } });
    g = applyChessMove(g, { from: { row: 4, col: 4 }, to: { row: 3, col: 4 } });
    g = applyChessMove(g, { from: { row: 1, col: 3 }, to: { row: 3, col: 3 } });

    expect(g.enPassantTarget).toEqual({ row: 2, col: 3 });

    g = applyChessMove(g, { from: { row: 3, col: 4 }, to: { row: 2, col: 3 } });
    expect(g.board[2][3]?.color).toBe('white');
    expect(g.board[3][3]).toBeNull(); // captured Black pawn removed
    expect(g.history[4].isEnPassant).toBe(true);
    expect(g.history[4].notation).toBe('exd6');
  });

  it('supports pawn promotion (兵升變) with custom choice and SAN', () => {
    const board = createEmptyChessBoard();
    put(board, 7, 4, 'white', 'king');
    put(board, 0, 0, 'black', 'king');
    put(board, 1, 4, 'white', 'pawn');

    let g = createInitialChessGame(board, 'white');
    g = applyChessMove(g, {
      from: { row: 1, col: 4 },
      to: { row: 0, col: 4 },
      promotion: 'queen',
    });

    expect(g.board[0][4]?.type).toBe('queen');
    expect(g.history[0].notation).toBe('e8=Q+');
    expect(g.inCheck).toBe(true);
  });

  it('detects stalemate (逼和) as a draw', () => {
    const board = createEmptyChessBoard();
    put(board, 0, 7, 'black', 'king');
    put(board, 2, 6, 'white', 'king');
    put(board, 2, 5, 'white', 'queen');

    let g = createInitialChessGame(board, 'white');
    // Move queen (2,5) -> (1,5): Black king at (0,7) not in check, but (0,6), (1,6), (1,7) all attacked
    g = applyChessMove(g, { from: { row: 2, col: 5 }, to: { row: 1, col: 5 } });

    expect(g.inCheck).toBe(false);
    expect(g.result).toEqual({ winner: 'draw', reason: 'stalemate' });
  });

  it('detects insufficient material draw (K+B vs K, K+N vs K)', () => {
    const board = createEmptyChessBoard();
    put(board, 7, 4, 'white', 'king');
    put(board, 7, 2, 'white', 'bishop');
    put(board, 0, 4, 'black', 'king');
    expect(isChessInsufficientMaterial(board)).toBe(true);
  });

  it('disambiguates SAN moves when two knights can reach the same square', () => {
    const board = createEmptyChessBoard();
    put(board, 7, 4, 'white', 'king');
    put(board, 0, 4, 'black', 'king');
    put(board, 7, 1, 'white', 'knight', 'n1'); // b1
    put(board, 7, 5, 'white', 'knight', 'n2'); // f1

    let g = createInitialChessGame(board, 'white');
    // Both b1 and f1 knights can jump to d2 (row 6, col 3)
    g = applyChessMove(g, { from: { row: 7, col: 1 }, to: { row: 6, col: 3 } });
    expect(g.history[0].notation).toBe('Nbd2');
  });

  it('restores castling rights and board accurately on undo and replay truncation', () => {
    let g = createInitialChessGame();
    g = applyChessMove(g, { from: { row: 6, col: 4 }, to: { row: 4, col: 4 } });
    g = applyChessMove(g, { from: { row: 1, col: 4 }, to: { row: 3, col: 4 } });
    // Move white king to forfeit castling rights
    g = applyChessMove(g, { from: { row: 7, col: 4 }, to: { row: 6, col: 4 } });
    expect(g.castling.whiteKingSide).toBe(false);

    const undone = undoLastChessMove(g);
    expect(undone.castling.whiteKingSide).toBe(true);
    expect(undone.turn).toBe('white');
    expect(undone.board[7][4]?.type).toBe('king');

    const ply0 = getChessBoardAtPly(g, 0);
    expect(ply0[6][4]?.type).toBe('pawn');

    const truncated = truncateChessToPly(g, 1);
    expect(truncated.history).toHaveLength(1);
    expect(truncated.turn).toBe('black');
    expect(truncated.enPassantTarget).toEqual({ row: 5, col: 4 });
  });
});
