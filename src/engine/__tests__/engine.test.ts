import { describe, expect, it } from 'vitest';
import { createEmptyBoard, createInitialBoard } from '../board';
import {
  agreeDraw,
  applyMove,
  createInitialGame,
  getBoardAtPly,
  resignGame,
  truncateToPly,
  undoLastMove,
} from '../game';
import { formatGameTranscript, formatMoveNotation } from '../notation';
import {
  areGeneralsFacing,
  getAllLegalMoves,
  getLegalTargets,
  isInCheck,
  isInsufficientMaterial,
} from '../rules';
import { Board, PieceType, Side } from '../types';

function placePiece(
  board: Board,
  row: number,
  col: number,
  side: Side,
  type: PieceType,
  id = `${side}-${type}-${row}-${col}`,
) {
  board[row][col] = { id, side, type };
}

describe('Xiangqi rules engine', () => {
  it('initializes standard board with 44 legal opening moves for Red', () => {
    const board = createInitialBoard();
    const moves = getAllLegalMoves(board, 'red');
    expect(moves.length).toBe(44);
    expect(isInCheck(board, 'red')).toBe(false);
    expect(isInCheck(board, 'black')).toBe(false);
  });

  it('enforces horse leg blocking (拐馬腳)', () => {
    const board = createEmptyBoard();
    placePiece(board, 9, 4, 'red', 'general');
    placePiece(board, 0, 5, 'black', 'general');
    placePiece(board, 5, 4, 'red', 'horse');
    // Block upward leg at (4,4)
    placePiece(board, 4, 4, 'black', 'soldier');

    const targets = getLegalTargets(board, { row: 5, col: 4 });
    // Upward moves (3,3) and (3,5) must be blocked
    expect(targets.some((t) => t.row === 3 && t.col === 3)).toBe(false);
    expect(targets.some((t) => t.row === 3 && t.col === 5)).toBe(false);
    // Other 6 moves remain legal
    expect(targets.length).toBe(6);
  });

  it('enforces elephant eye blocking (塞象眼) and river boundary', () => {
    const board = createEmptyBoard();
    placePiece(board, 9, 4, 'red', 'general');
    placePiece(board, 0, 5, 'black', 'general');
    placePiece(board, 5, 2, 'red', 'elephant');
    // Block bottom-right eye at (6,3)
    placePiece(board, 6, 3, 'red', 'soldier');

    const targets = getLegalTargets(board, { row: 5, col: 2 });
    // Cannot cross river to row 3; (7,4) blocked by eye; only (7,0) is legal
    expect(targets).toEqual([{ row: 7, col: 0 }]);
  });

  it('enforces cannon screen capture (炮翻山) and non-capture sliding', () => {
    const board = createEmptyBoard();
    placePiece(board, 9, 4, 'red', 'general');
    placePiece(board, 0, 5, 'black', 'general');
    placePiece(board, 7, 1, 'red', 'cannon');
    placePiece(board, 4, 1, 'red', 'soldier'); // platform
    placePiece(board, 2, 1, 'black', 'chariot'); // capturable
    placePiece(board, 0, 1, 'black', 'horse'); // behind second piece -> NOT capturable

    const targets = getLegalTargets(board, { row: 7, col: 1 });
    expect(targets.some((t) => t.row === 2 && t.col === 1)).toBe(true);
    expect(targets.some((t) => t.row === 0 && t.col === 1)).toBe(false);
    expect(targets.some((t) => t.row === 4 && t.col === 1)).toBe(false);
    expect(targets.some((t) => t.row === 3 && t.col === 1)).toBe(false); // cannot land on empty square behind screen
  });

  it('enforces soldier movement before and after crossing river', () => {
    const board = createEmptyBoard();
    placePiece(board, 9, 4, 'red', 'general');
    placePiece(board, 0, 5, 'black', 'general');
    placePiece(board, 6, 2, 'red', 'soldier'); // before river
    placePiece(board, 4, 6, 'red', 'soldier'); // crossed river

    const beforeRiver = getLegalTargets(board, { row: 6, col: 2 });
    expect(beforeRiver).toEqual([{ row: 5, col: 2 }]);

    const afterRiver = getLegalTargets(board, { row: 4, col: 6 });
    expect(afterRiver).toHaveLength(3);
    expect(afterRiver).toContainEqual({ row: 3, col: 6 });
    expect(afterRiver).toContainEqual({ row: 4, col: 5 });
    expect(afterRiver).toContainEqual({ row: 4, col: 7 });
  });

  it('enforces flying general rule (王不見王)', () => {
    const board = createEmptyBoard();
    placePiece(board, 9, 4, 'red', 'general');
    placePiece(board, 0, 4, 'black', 'general');
    placePiece(board, 5, 4, 'red', 'chariot'); // sole blocker on col 4

    expect(areGeneralsFacing(board)).toBe(false);

    // Chariot at (5,4) CANNOT move horizontally off col 4 because it would expose facing generals
    const targets = getLegalTargets(board, { row: 5, col: 4 });
    expect(targets.every((t) => t.col === 4)).toBe(true);
  });

  it('detects checkmate (將死) correctly', () => {
    // Classic 雙車錯 / supported chariot mate on back rank
    const board = createEmptyBoard();
    placePiece(board, 9, 4, 'red', 'general');
    placePiece(board, 0, 4, 'black', 'general');
    placePiece(board, 0, 3, 'black', 'advisor');
    placePiece(board, 0, 5, 'black', 'advisor');
    placePiece(board, 1, 8, 'red', 'chariot', 'r1');
    placePiece(board, 2, 0, 'red', 'chariot', 'r2');

    let state = createInitialGame(board, 'red');
    // Move r1 to (1,4) -> wait black general can capture (1,4) unless defended.
    // Defend (1,4) with r2 at (2,4) first: instead put r2 at (2,4) directly:
    const mateBoard = createEmptyBoard();
    placePiece(mateBoard, 9, 3, 'red', 'general');
    placePiece(mateBoard, 0, 4, 'black', 'general');
    placePiece(mateBoard, 2, 4, 'red', 'chariot', 'support');
    placePiece(mateBoard, 1, 8, 'red', 'chariot', 'deliver');
    // Block black general's left/right escape on rank 0 with own advisors
    placePiece(mateBoard, 0, 3, 'black', 'advisor', 'a1');
    placePiece(mateBoard, 0, 5, 'black', 'advisor', 'a2');

    state = createInitialGame(mateBoard, 'red');
    // Chariot delivers mate at (1,4), protected by chariot at (2,4), while advisors cannot capture (1,4) diagonally? Wait: advisors at (0,3) CAN capture (1,4)!
    // Put chariot at (0,8) -> (0,4)? No, let's do classic Double Chariot back-rank mate:
    // Black general at (0,4), Red chariot A controls row 1 at (1,0), Red chariot B moves (2,8)->(0,8) checkmate!
    const backRankBoard = createEmptyBoard();
    placePiece(backRankBoard, 9, 3, 'red', 'general');
    placePiece(backRankBoard, 0, 4, 'black', 'general');
    placePiece(backRankBoard, 1, 0, 'red', 'chariot', 'c1');
    placePiece(backRankBoard, 2, 8, 'red', 'chariot', 'c2');

    state = createInitialGame(backRankBoard, 'red');
    state = applyMove(state, { from: { row: 2, col: 8 }, to: { row: 0, col: 8 } });

    expect(state.inCheck).toBe(true);
    expect(state.result).toEqual({ winner: 'red', reason: 'checkmate' });
    expect(state.history[0].isCheckmate).toBe(true);
  });

  it('detects stalemate (困斃) and awards win to the player who delivered it', () => {
    // Black general at (0,3) has no advisors/other pieces:
    // Red general at (9,4) controls col 4 (flying general prevents (0,4) and (1,4))
    // Red chariot at (1,8) moves to (1,7) or controls row 1 -> Black general at (0,3) is NOT in check,
    // cannot go right to (0,4) because of flying general, cannot go down to (1,3) because of Red chariot on row 1!
    const board = createEmptyBoard();
    placePiece(board, 9, 4, 'red', 'general');
    placePiece(board, 0, 3, 'black', 'general');
    placePiece(board, 2, 8, 'red', 'chariot');

    let state = createInitialGame(board, 'red');
    state = applyMove(state, { from: { row: 2, col: 8 }, to: { row: 1, col: 8 } });

    expect(state.inCheck).toBe(false);
    expect(state.result).toEqual({ winner: 'red', reason: 'stalemate' });
    expect(state.history[0].isStalemate).toBe(true);
  });

  it('detects insufficient material draw when no attacking pieces remain', () => {
    const board = createEmptyBoard();
    placePiece(board, 9, 4, 'red', 'general');
    placePiece(board, 9, 3, 'red', 'advisor');
    placePiece(board, 0, 5, 'black', 'general');
    placePiece(board, 0, 2, 'black', 'elephant');

    expect(isInsufficientMaterial(board)).toBe(true);
    const state = createInitialGame(board, 'red');
    expect(state.result).toEqual({
      winner: 'draw',
      reason: 'insufficient_material',
    });
  });
});

describe('Chinese Xiangqi notation (中文標準記譜法)', () => {
  it('formats standard opening moves accurately', () => {
    let state = createInitialGame();

    // 1. 炮二平五: Red right cannon (7,7) -> (7,4)
    state = applyMove(state, { from: { row: 7, col: 7 }, to: { row: 7, col: 4 } });
    expect(state.history[0].notation).toBe('炮二平五');

    // 1... 馬8進7: Black right horse (0,7) -> (2,6)
    state = applyMove(state, { from: { row: 0, col: 7 }, to: { row: 2, col: 6 } });
    expect(state.history[1].notation).toBe('馬8進7');

    // 2. 傌二進三: Red right horse (9,7) -> (7,6)
    state = applyMove(state, { from: { row: 9, col: 7 }, to: { row: 7, col: 6 } });
    expect(state.history[2].notation).toBe('傌二進三');

    // 2... 車9平8: Black right chariot (0,8) -> (0,7)
    state = applyMove(state, { from: { row: 0, col: 8 }, to: { row: 0, col: 7 } });
    expect(state.history[3].notation).toBe('車9平8');

    // 3. 俥一平二: Red right chariot (9,8) -> (9,7)
    state = applyMove(state, { from: { row: 9, col: 8 }, to: { row: 9, col: 7 } });
    expect(state.history[4].notation).toBe('俥一平二');

    // 3... 卒3進1: Black soldier (3,2) -> (4,2)
    state = applyMove(state, { from: { row: 3, col: 2 }, to: { row: 4, col: 2 } });
    expect(state.history[5].notation).toBe('卒3進1');

    const transcript = formatGameTranscript(state.history.map((m) => m.notation));
    expect(transcript).toBe('1. 炮二平五  馬8進7\n2. 傌二進三  車9平8\n3. 俥一平二  卒3進1');
  });

  it('disambiguates multiple same-type pieces on the same file (前/中/後)', () => {
    const board = createEmptyBoard();
    placePiece(board, 9, 4, 'red', 'general');
    placePiece(board, 0, 5, 'black', 'general');
    placePiece(board, 3, 2, 'red', 'chariot', 'r1'); // front Red chariot on file 七
    placePiece(board, 7, 2, 'red', 'chariot', 'r2'); // rear Red chariot on file 七

    expect(
      formatMoveNotation(board, { from: { row: 3, col: 2 }, to: { row: 1, col: 2 } }),
    ).toBe('前俥進二');
    expect(
      formatMoveNotation(board, { from: { row: 7, col: 2 }, to: { row: 7, col: 4 } }),
    ).toBe('後俥平五');

    // 3 Red soldiers on col 4 (file 五)
    placePiece(board, 2, 4, 'red', 'soldier', 's1');
    placePiece(board, 3, 4, 'red', 'soldier', 's2');
    placePiece(board, 4, 4, 'red', 'soldier', 's3');
    expect(
      formatMoveNotation(board, { from: { row: 3, col: 4 }, to: { row: 3, col: 5 } }),
    ).toBe('中兵平四');
  });
});

describe('Game actions: undo, replay truncation, resign, draw', () => {
  it('supports undo, replay board lookup, and truncating to an earlier ply', () => {
    let state = createInitialGame();
    state = applyMove(state, { from: { row: 7, col: 7 }, to: { row: 7, col: 4 } });
    state = applyMove(state, { from: { row: 0, col: 7 }, to: { row: 2, col: 6 } });
    expect(state.history.length).toBe(2);

    // Ply 0 board still has Red cannon at (7,7)
    const ply0 = getBoardAtPly(state, 0);
    expect(ply0[7][7]?.type).toBe('cannon');
    expect(ply0[7][4]).toBeNull();

    // Undo brings turn back to Black
    const undone = undoLastMove(state);
    expect(undone.history.length).toBe(1);
    expect(undone.turn).toBe('black');
    expect(undone.board[0][7]?.type).toBe('horse');

    // Truncate back to ply 0 resets turn to Red
    const truncated = truncateToPly(state, 0);
    expect(truncated.history.length).toBe(0);
    expect(truncated.turn).toBe('red');
    expect(truncated.board[7][7]?.type).toBe('cannon');
  });

  it('handles resignation and draw agreement cleanly', () => {
    const state = createInitialGame();
    const resigned = resignGame(state, 'red');
    expect(resigned.result).toEqual({ winner: 'black', reason: 'resigned' });

    const drawn = agreeDraw(state);
    expect(drawn.result).toEqual({ winner: 'draw', reason: 'draw_agreed' });
  });
});
