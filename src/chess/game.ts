import {
  cloneChessBoard,
  createInitialCastling,
  createInitialChessBoard,
  oppositeColor,
  serializeChessPosition,
} from './board';
import { formatChessSAN } from './notation';
import {
  executeChessMoveOnBoard,
  getLegalChessTargets,
  hasAnyLegalChessMove,
  isChessInsufficientMaterial,
  isKingInCheck,
} from './rules';
import {
  CastlingRights,
  ChessBoard,
  ChessColor,
  ChessGameState,
  ChessMove,
  ChessMoveRecord,
  ChessPiece,
  ChessResult,
} from './types';

export const FIFTY_MOVE_HALF_LIMIT = 100;

export function createInitialChessGame(
  customBoard?: ChessBoard,
  startingColor: ChessColor = 'white',
  customCastling?: CastlingRights,
): ChessGameState {
  const initialBoard = customBoard
    ? cloneChessBoard(customBoard)
    : createInitialChessBoard();
  const initialCastling: CastlingRights = customCastling
    ? { ...customCastling }
    : customBoard
      ? {
          whiteKingSide: false,
          whiteQueenSide: false,
          blackKingSide: false,
          blackQueenSide: false,
        }
      : createInitialCastling();

  const inCheck = isKingInCheck(initialBoard, startingColor);
  const posKey = serializeChessPosition(initialBoard, startingColor, initialCastling, null);

  let result: ChessResult | null = null;
  if (!hasAnyLegalChessMove(initialBoard, startingColor, initialCastling, null)) {
    result = inCheck
      ? { winner: oppositeColor(startingColor), reason: 'checkmate' }
      : { winner: 'draw', reason: 'stalemate' };
  } else if (isChessInsufficientMaterial(initialBoard)) {
    result = { winner: 'draw', reason: 'insufficient_material' };
  }

  return {
    initialBoard: cloneChessBoard(initialBoard),
    initialCastling: { ...initialCastling },
    board: initialBoard,
    turn: startingColor,
    castling: initialCastling,
    enPassantTarget: null,
    halfMoveClock: 0,
    history: [],
    inCheck,
    result,
    positionCounts: { [posKey]: 1 },
    repetitionWarning: false,
  };
}

export function applyChessMove(state: ChessGameState, move: ChessMove): ChessGameState {
  if (state.result) return state;

  const piece = state.board[move.from.row]?.[move.from.col];
  if (!piece || piece.color !== state.turn) return state;

  const legalTargets = getLegalChessTargets(
    state.board,
    move.from,
    state.castling,
    state.enPassantTarget,
  );
  const isLegal = legalTargets.some(
    (t) => t.row === move.to.row && t.col === move.to.col,
  );
  if (!isLegal) return state;

  const exec = executeChessMoveOnBoard(
    state.board,
    state.castling,
    state.enPassantTarget,
    move,
  );
  const nextTurn = oppositeColor(state.turn);

  const opponentInCheck = isKingInCheck(exec.nextBoard, nextTurn);
  const opponentHasMoves = hasAnyLegalChessMove(
    exec.nextBoard,
    nextTurn,
    exec.nextCastling,
    exec.nextEnPassant,
  );
  const isCheckmate = !opponentHasMoves && opponentInCheck;
  const isStalemate = !opponentHasMoves && !opponentInCheck;

  const halfMoveClock =
    exec.movedPiece.type === 'pawn' || exec.captured ? 0 : state.halfMoveClock + 1;

  const notation = formatChessSAN(
    state.board,
    state.castling,
    state.enPassantTarget,
    move,
    {
      captured: Boolean(exec.captured),
      isCastleKingSide: exec.isCastleKingSide,
      isCastleQueenSide: exec.isCastleQueenSide,
      promotion: exec.promotion,
      isCheck: opponentInCheck,
      isCheckmate,
    },
  );

  const posKey = serializeChessPosition(
    exec.nextBoard,
    nextTurn,
    exec.nextCastling,
    exec.nextEnPassant,
  );
  const nextCount = (state.positionCounts[posKey] ?? 0) + 1;
  const nextPositionCounts = {
    ...state.positionCounts,
    [posKey]: nextCount,
  };

  let result: ChessResult | null = null;
  if (isCheckmate) {
    result = { winner: state.turn, reason: 'checkmate' };
  } else if (isStalemate) {
    // In Western Chess, stalemate (逼和) is a draw!
    result = { winner: 'draw', reason: 'stalemate' };
  } else if (isChessInsufficientMaterial(exec.nextBoard)) {
    result = { winner: 'draw', reason: 'insufficient_material' };
  } else if (halfMoveClock >= FIFTY_MOVE_HALF_LIMIT) {
    result = { winner: 'draw', reason: 'fifty_move_rule' };
  }

  const record: ChessMoveRecord = {
    ply: state.history.length + 1,
    color: state.turn,
    piece: exec.movedPiece,
    from: { ...move.from },
    to: { ...move.to },
    captured: exec.captured ? { ...exec.captured } : null,
    promotion: exec.promotion,
    isCastleKingSide: exec.isCastleKingSide,
    isCastleQueenSide: exec.isCastleQueenSide,
    isEnPassant: exec.isEnPassant,
    notation,
    isCheck: opponentInCheck,
    isCheckmate,
    isStalemate,
    boardAfter: cloneChessBoard(exec.nextBoard),
    castlingAfter: { ...exec.nextCastling },
    enPassantAfter: exec.nextEnPassant ? { ...exec.nextEnPassant } : null,
    halfMoveClockAfter: halfMoveClock,
    positionKey: posKey,
  };

  return {
    initialBoard: state.initialBoard,
    initialCastling: state.initialCastling,
    board: exec.nextBoard,
    turn: nextTurn,
    castling: exec.nextCastling,
    enPassantTarget: exec.nextEnPassant,
    halfMoveClock,
    history: [...state.history, record],
    inCheck: opponentInCheck,
    result,
    positionCounts: nextPositionCounts,
    repetitionWarning: nextCount >= 3,
  };
}

export function undoLastChessMove(state: ChessGameState): ChessGameState {
  if (state.history.length === 0) return state;
  return truncateChessToPly(state, state.history.length - 1);
}

export function truncateChessToPly(
  state: ChessGameState,
  targetPly: number,
): ChessGameState {
  const clamped = Math.max(0, Math.min(targetPly, state.history.length));
  const nextHistory = state.history.slice(0, clamped);
  const initialColor: ChessColor =
    state.history.length > 0 ? state.history[0].color : state.turn;

  const last = clamped > 0 ? nextHistory[clamped - 1] : null;
  const board = last ? cloneChessBoard(last.boardAfter) : cloneChessBoard(state.initialBoard);
  const turn: ChessColor = last ? oppositeColor(last.color) : initialColor;
  const castling = last ? { ...last.castlingAfter } : { ...state.initialCastling };
  const enPassantTarget = last?.enPassantAfter ? { ...last.enPassantAfter } : null;
  const halfMoveClock = last ? last.halfMoveClockAfter : 0;

  const initialKey = serializeChessPosition(
    state.initialBoard,
    initialColor,
    state.initialCastling,
    null,
  );
  const counts: Record<string, number> = { [initialKey]: 1 };
  for (const rec of nextHistory) {
    counts[rec.positionKey] = (counts[rec.positionKey] ?? 0) + 1;
  }
  const currentKey = last ? last.positionKey : initialKey;
  const inCheck = isKingInCheck(board, turn);

  return {
    initialBoard: state.initialBoard,
    initialCastling: state.initialCastling,
    board,
    turn,
    castling,
    enPassantTarget,
    halfMoveClock,
    history: nextHistory,
    inCheck,
    result: null,
    positionCounts: counts,
    repetitionWarning: (counts[currentKey] ?? 0) >= 3,
  };
}

export function resignChessGame(
  state: ChessGameState,
  resigningColor: ChessColor,
): ChessGameState {
  if (state.result) return state;
  return {
    ...state,
    result: {
      winner: oppositeColor(resigningColor),
      reason: 'resigned',
    },
  };
}

export function agreeChessDraw(state: ChessGameState): ChessGameState {
  if (state.result) return state;
  return {
    ...state,
    result: {
      winner: 'draw',
      reason: 'draw_agreed',
    },
  };
}

export function getChessBoardAtPly(state: ChessGameState, ply: number): ChessBoard {
  if (ply <= 0) return state.initialBoard;
  const idx = Math.min(ply, state.history.length) - 1;
  return state.history[idx].boardAfter;
}

export function getCapturedChessPieces(
  history: ChessMoveRecord[],
  uptoPly?: number,
): { capturedByWhite: ChessPiece[]; capturedByBlack: ChessPiece[] } {
  const limit = uptoPly ?? history.length;
  const capturedByWhite: ChessPiece[] = [];
  const capturedByBlack: ChessPiece[] = [];
  for (let i = 0; i < Math.min(limit, history.length); i++) {
    const rec = history[i];
    if (!rec.captured) continue;
    if (rec.color === 'white') capturedByWhite.push(rec.captured);
    else capturedByBlack.push(rec.captured);
  }
  return { capturedByWhite, capturedByBlack };
}

export function getChessResultSummary(result: ChessResult): {
  title: string;
  subtitle: string;
} {
  if (result.winner === 'draw') {
    switch (result.reason) {
      case 'stalemate':
        return { title: '雙方和棋（逼和）', subtitle: '無合法步可動且未被將軍' };
      case 'draw_agreed':
        return { title: '雙方和棋', subtitle: '經雙方同意握手言和' };
      case 'insufficient_material':
        return { title: '雙方和棋', subtitle: '雙方子力均不足以將死對方' };
      case 'fifty_move_rule':
        return { title: '雙方和棋', subtitle: '連續 50 回合未動兵且未吃子' };
      default:
        return { title: '雙方和棋', subtitle: '對局結束' };
    }
  }

  const winnerLabel = result.winner === 'white' ? '白方勝' : '黑方勝';
  const loserLabel = result.winner === 'white' ? '黑方' : '白方';
  switch (result.reason) {
    case 'checkmate':
      return { title: winnerLabel, subtitle: `將死！${loserLabel}無路可逃` };
    case 'resigned':
      return { title: winnerLabel, subtitle: `${loserLabel}認輸` };
    default:
      return { title: winnerLabel, subtitle: '對局結束' };
  }
}
