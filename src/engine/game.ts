import {
  cloneBoard,
  createInitialBoard,
  oppositeSide,
  serializePosition,
} from './board';
import { formatMoveNotation } from './notation';
import {
  executeMoveOnBoard,
  getLegalTargets,
  hasAnyLegalMove,
  isInCheck,
  isInsufficientMaterial,
} from './rules';
import { Board, GameResult, GameState, Move, MoveRecord, Side } from './types';

export const SIXTY_MOVE_PLY_LIMIT = 120; // 60 full rounds (120 plies) without a capture

export function createInitialGame(customBoard?: Board, startingSide: Side = 'red'): GameState {
  const initialBoard = customBoard ? cloneBoard(customBoard) : createInitialBoard();
  const posKey = serializePosition(initialBoard, startingSide);
  const inCheck = isInCheck(initialBoard, startingSide);

  let result: GameResult | null = null;
  if (!hasAnyLegalMove(initialBoard, startingSide)) {
    result = {
      winner: oppositeSide(startingSide),
      reason: inCheck ? 'checkmate' : 'stalemate',
    };
  } else if (isInsufficientMaterial(initialBoard)) {
    result = {
      winner: 'draw',
      reason: 'insufficient_material',
    };
  }

  return {
    initialBoard: cloneBoard(initialBoard),
    board: initialBoard,
    turn: startingSide,
    history: [],
    inCheck,
    result,
    noCapturePlies: 0,
    positionCounts: { [posKey]: 1 },
    repetitionWarning: false,
  };
}

export function applyMove(state: GameState, move: Move): GameState {
  if (state.result) return state;

  const piece = state.board[move.from.row]?.[move.from.col];
  if (!piece || piece.side !== state.turn) return state;

  const legalTargets = getLegalTargets(state.board, move.from);
  const isLegal = legalTargets.some(
    (t) => t.row === move.to.row && t.col === move.to.col,
  );
  if (!isLegal) return state;

  const notation = formatMoveNotation(state.board, move);
  const { nextBoard, movedPiece, captured } = executeMoveOnBoard(state.board, move);
  const nextTurn = oppositeSide(state.turn);

  const opponentInCheck = isInCheck(nextBoard, nextTurn);
  const opponentHasMoves = hasAnyLegalMove(nextBoard, nextTurn);
  const isCheckmate = !opponentHasMoves && opponentInCheck;
  const isStalemate = !opponentHasMoves && !opponentInCheck;

  const noCapturePlies = captured ? 0 : state.noCapturePlies + 1;
  const posKey = serializePosition(nextBoard, nextTurn);
  const nextCount = (state.positionCounts[posKey] ?? 0) + 1;
  const nextPositionCounts = {
    ...state.positionCounts,
    [posKey]: nextCount,
  };

  let result: GameResult | null = null;
  if (isCheckmate) {
    result = { winner: state.turn, reason: 'checkmate' };
  } else if (isStalemate) {
    // In Chinese Chess (Xiangqi), stalemate (困斃) is a win for the player who delivered it.
    result = { winner: state.turn, reason: 'stalemate' };
  } else if (isInsufficientMaterial(nextBoard)) {
    result = { winner: 'draw', reason: 'insufficient_material' };
  } else if (noCapturePlies >= SIXTY_MOVE_PLY_LIMIT) {
    result = { winner: 'draw', reason: 'sixty_move_rule' };
  }

  const record: MoveRecord = {
    ply: state.history.length + 1,
    side: state.turn,
    piece: { ...movedPiece },
    from: { ...move.from },
    to: { ...move.to },
    captured: captured ? { ...captured } : null,
    notation,
    isCheck: opponentInCheck,
    isCheckmate,
    isStalemate,
    boardAfter: cloneBoard(nextBoard),
    positionKey: posKey,
  };

  return {
    initialBoard: state.initialBoard,
    board: nextBoard,
    turn: nextTurn,
    history: [...state.history, record],
    inCheck: opponentInCheck,
    result,
    noCapturePlies,
    positionCounts: nextPositionCounts,
    repetitionWarning: nextCount >= 3,
  };
}

export function undoLastMove(state: GameState): GameState {
  if (state.history.length === 0) return state;
  return truncateToPly(state, state.history.length - 1);
}

/**
 * Truncates the game back to a specific ply (0 = initial position),
 * allowing undo or resuming play from a historical replay point.
 */
export function truncateToPly(state: GameState, targetPly: number): GameState {
  const clamped = Math.max(0, Math.min(targetPly, state.history.length));
  const nextHistory = state.history.slice(0, clamped);
  const initialSide: Side =
    state.history.length > 0 ? state.history[0].side : state.turn;

  const board =
    clamped === 0
      ? cloneBoard(state.initialBoard)
      : cloneBoard(nextHistory[clamped - 1].boardAfter);
  const turn: Side =
    clamped === 0 ? initialSide : oppositeSide(nextHistory[clamped - 1].side);

  // Rebuild position counts and no-capture counter accurately
  const initialKey = serializePosition(state.initialBoard, initialSide);
  const counts: Record<string, number> = { [initialKey]: 1 };
  let noCapturePlies = 0;

  for (const rec of nextHistory) {
    counts[rec.positionKey] = (counts[rec.positionKey] ?? 0) + 1;
    noCapturePlies = rec.captured ? 0 : noCapturePlies + 1;
  }

  const currentKey =
    clamped === 0 ? initialKey : nextHistory[clamped - 1].positionKey;
  const inCheck = isInCheck(board, turn);

  return {
    initialBoard: state.initialBoard,
    board,
    turn,
    history: nextHistory,
    inCheck,
    result: null,
    noCapturePlies,
    positionCounts: counts,
    repetitionWarning: (counts[currentKey] ?? 0) >= 3,
  };
}

export function resignGame(state: GameState, resigningSide: Side): GameState {
  if (state.result) return state;
  return {
    ...state,
    result: {
      winner: oppositeSide(resigningSide),
      reason: 'resigned',
    },
  };
}

export function agreeDraw(state: GameState): GameState {
  if (state.result) return state;
  return {
    ...state,
    result: {
      winner: 'draw',
      reason: 'draw_agreed',
    },
  };
}

export function getBoardAtPly(state: GameState, ply: number): Board {
  if (ply <= 0) return state.initialBoard;
  const idx = Math.min(ply, state.history.length) - 1;
  return state.history[idx].boardAfter;
}

export function getResultSummaryText(result: GameResult): {
  title: string;
  subtitle: string;
} {
  if (result.winner === 'draw') {
    switch (result.reason) {
      case 'draw_agreed':
        return { title: '雙方和棋', subtitle: '經雙方同意握手言和' };
      case 'insufficient_material':
        return { title: '雙方和棋', subtitle: '雙方均無足夠進攻棋子取勝' };
      case 'sixty_move_rule':
        return { title: '雙方和棋', subtitle: '連續 60 回合未吃子（自然限著）' };
      default:
        return { title: '雙方和棋', subtitle: '對局結束' };
    }
  }

  const winnerLabel = result.winner === 'red' ? '紅方勝' : '黑方勝';
  const loserLabel = result.winner === 'red' ? '黑方' : '紅方';
  switch (result.reason) {
    case 'checkmate':
      return { title: winnerLabel, subtitle: `絕殺！${loserLabel}已被將死` };
    case 'stalemate':
      return { title: winnerLabel, subtitle: `${loserLabel}無子可動（困斃判負）` };
    case 'resigned':
      return { title: winnerLabel, subtitle: `${loserLabel}認輸` };
    default:
      return { title: winnerLabel, subtitle: '對局結束' };
  }
}
