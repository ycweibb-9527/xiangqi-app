import {
  BOARD_COLS,
  BOARD_ROWS,
  cloneBoard,
  findGeneral,
  hasCrossedRiver,
  isWithinBoard,
  isWithinPalace,
  oppositeSide,
} from './board';
import { Board, Move, Piece, Position, Side } from './types';

/**
 * Returns all pseudo-legal target positions for the piece at `from`
 * (respecting movement patterns and blocking, without yet checking self-check or facing generals).
 */
export function getPseudoLegalTargets(board: Board, from: Position): Position[] {
  const piece = board[from.row]?.[from.col];
  if (!piece) return [];

  const targets: Position[] = [];
  const { row, col } = from;
  const { side, type } = piece;

  const canLand = (r: number, c: number): boolean => {
    if (!isWithinBoard(r, c)) return false;
    const dest = board[r][c];
    return !dest || dest.side !== side;
  };

  switch (type) {
    case 'general': {
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of dirs) {
        const nr = row + dr;
        const nc = col + dc;
        if (isWithinPalace(nr, nc, side) && canLand(nr, nc)) {
          targets.push({ row: nr, col: nc });
        }
      }
      break;
    }

    case 'advisor': {
      const dirs = [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ];
      for (const [dr, dc] of dirs) {
        const nr = row + dr;
        const nc = col + dc;
        if (isWithinPalace(nr, nc, side) && canLand(nr, nc)) {
          targets.push({ row: nr, col: nc });
        }
      }
      break;
    }

    case 'elephant': {
      const steps = [
        [-2, -2, -1, -1],
        [-2, 2, -1, 1],
        [2, -2, 1, -1],
        [2, 2, 1, 1],
      ];
      for (const [dr, dc, er, ec] of steps) {
        const nr = row + dr;
        const nc = col + dc;
        const eyeR = row + er;
        const eyeC = col + ec;
        if (!isWithinBoard(nr, nc)) continue;
        // Elephants cannot cross the river
        if (hasCrossedRiver(nr, side)) continue;
        // Elephant eye must be empty
        if (board[eyeR][eyeC] !== null) continue;
        if (canLand(nr, nc)) {
          targets.push({ row: nr, col: nc });
        }
      }
      break;
    }

    case 'horse': {
      const steps = [
        [-2, -1, -1, 0],
        [-2, 1, -1, 0],
        [2, -1, 1, 0],
        [2, 1, 1, 0],
        [-1, -2, 0, -1],
        [1, -2, 0, -1],
        [-1, 2, 0, 1],
        [1, 2, 0, 1],
      ];
      for (const [dr, dc, lr, lc] of steps) {
        const nr = row + dr;
        const nc = col + dc;
        const legR = row + lr;
        const legC = col + lc;
        if (!isWithinBoard(nr, nc)) continue;
        // Horse leg must be empty
        if (board[legR][legC] !== null) continue;
        if (canLand(nr, nc)) {
          targets.push({ row: nr, col: nc });
        }
      }
      break;
    }

    case 'chariot': {
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of dirs) {
        let nr = row + dr;
        let nc = col + dc;
        while (isWithinBoard(nr, nc)) {
          const occupant = board[nr][nc];
          if (!occupant) {
            targets.push({ row: nr, col: nc });
          } else {
            if (occupant.side !== side) {
              targets.push({ row: nr, col: nc });
            }
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
      break;
    }

    case 'cannon': {
      const dirs = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ];
      for (const [dr, dc] of dirs) {
        let nr = row + dr;
        let nc = col + dc;
        let jumped = false;
        while (isWithinBoard(nr, nc)) {
          const occupant = board[nr][nc];
          if (!jumped) {
            if (!occupant) {
              targets.push({ row: nr, col: nc });
            } else {
              // Found cannon platform (screen)
              jumped = true;
            }
          } else if (occupant) {
            // First piece after platform: can capture only if enemy
            if (occupant.side !== side) {
              targets.push({ row: nr, col: nc });
            }
            break;
          }
          nr += dr;
          nc += dc;
        }
      }
      break;
    }

    case 'soldier': {
      const forward = side === 'red' ? -1 : 1;
      const fr = row + forward;
      if (canLand(fr, col)) {
        targets.push({ row: fr, col });
      }
      if (hasCrossedRiver(row, side)) {
        if (canLand(row, col - 1)) {
          targets.push({ row, col: col - 1 });
        }
        if (canLand(row, col + 1)) {
          targets.push({ row, col: col + 1 });
        }
      }
      break;
    }
  }

  return targets;
}

/**
 * Checks the "flying general" (王不見王) rule:
 * true if both generals share the same file with zero pieces between them.
 */
export function areGeneralsFacing(board: Board): boolean {
  const redGen = findGeneral(board, 'red');
  const blackGen = findGeneral(board, 'black');
  if (!redGen || !blackGen) return false;
  if (redGen.col !== blackGen.col) return false;

  const minRow = Math.min(redGen.row, blackGen.row);
  const maxRow = Math.max(redGen.row, blackGen.row);
  for (let r = minRow + 1; r < maxRow; r++) {
    if (board[r][redGen.col] !== null) {
      return false;
    }
  }
  return true;
}

/**
 * Returns true if `side`'s general is currently under attack by any enemy piece
 * (or directly facing the opposing general).
 */
export function isInCheck(board: Board, side: Side): boolean {
  const genPos = findGeneral(board, side);
  if (!genPos) return true;

  if (areGeneralsFacing(board)) return true;

  const enemy = oppositeSide(side);
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const piece = board[r][c];
      if (!piece || piece.side !== enemy) continue;
      // Advisors, elephants, and generals (facing already checked) cannot capture enemy general
      if (piece.type === 'advisor' || piece.type === 'elephant' || piece.type === 'general') {
        continue;
      }
      const targets = getPseudoLegalTargets(board, { row: r, col: c });
      if (targets.some((t) => t.row === genPos.row && t.col === genPos.col)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Applies a move to a cloned board without validation.
 */
export function executeMoveOnBoard(board: Board, move: Move): {
  nextBoard: Board;
  movedPiece: Piece;
  captured: Piece | null;
} {
  const nextBoard = cloneBoard(board);
  const movedPiece = nextBoard[move.from.row][move.from.col];
  if (!movedPiece) {
    throw new Error(`No piece at (${move.from.row}, ${move.from.col})`);
  }
  const captured = nextBoard[move.to.row][move.to.col];
  nextBoard[move.to.row][move.to.col] = movedPiece;
  nextBoard[move.from.row][move.from.col] = null;
  return { nextBoard, movedPiece, captured };
}

/**
 * Returns all strictly legal target positions for the piece at `from`.
 */
export function getLegalTargets(board: Board, from: Position): Position[] {
  const piece = board[from.row]?.[from.col];
  if (!piece) return [];

  const pseudo = getPseudoLegalTargets(board, from);
  return pseudo.filter((to) => {
    const { nextBoard } = executeMoveOnBoard(board, { from, to });
    return !areGeneralsFacing(nextBoard) && !isInCheck(nextBoard, piece.side);
  });
}

/**
 * Returns all legal moves for `side`.
 */
export function getAllLegalMoves(board: Board, side: Side): Move[] {
  const moves: Move[] = [];
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const piece = board[r][c];
      if (!piece || piece.side !== side) continue;
      const from = { row: r, col: c };
      const targets = getLegalTargets(board, from);
      for (const to of targets) {
        moves.push({ from, to });
      }
    }
  }
  return moves;
}

export function hasAnyLegalMove(board: Board, side: Side): boolean {
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const piece = board[r][c];
      if (!piece || piece.side !== side) continue;
      if (getLegalTargets(board, { row: r, col: c }).length > 0) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Returns true if neither side possesses any attacking piece capable of crossing the river
 * (chariot, cannon, horse, soldier). Only generals, advisors, and elephants remain -> draw.
 */
export function isInsufficientMaterial(board: Board): boolean {
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      if (
        piece.type === 'chariot' ||
        piece.type === 'cannon' ||
        piece.type === 'horse' ||
        piece.type === 'soldier'
      ) {
        return false;
      }
    }
  }
  return true;
}
