import {
  CHESS_SIZE,
  cloneChessBoard,
  findKing,
  isInsideChessBoard,
  oppositeColor,
} from './board';
import {
  CastlingRights,
  ChessBoard,
  ChessColor,
  ChessMove,
  ChessPiece,
  ChessPos,
  PromotionPieceType,
} from './types';

/**
 * Checks whether `square` is attacked by any piece of `attackerColor`.
 */
export function isSquareAttacked(
  board: ChessBoard,
  square: ChessPos,
  attackerColor: ChessColor,
): boolean {
  const { row, col } = square;

  // 1. Pawn attacks
  const pawnSourceRow = attackerColor === 'white' ? row + 1 : row - 1;
  for (const dc of [-1, 1]) {
    const pc = col + dc;
    if (isInsideChessBoard(pawnSourceRow, pc)) {
      const p = board[pawnSourceRow][pc];
      if (p && p.color === attackerColor && p.type === 'pawn') {
        return true;
      }
    }
  }

  // 2. Knight attacks
  const knightOffsets = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ];
  for (const [dr, dc] of knightOffsets) {
    const nr = row + dr;
    const nc = col + dc;
    if (isInsideChessBoard(nr, nc)) {
      const p = board[nr][nc];
      if (p && p.color === attackerColor && p.type === 'knight') {
        return true;
      }
    }
  }

  // 3. King attacks
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = row + dr;
      const nc = col + dc;
      if (isInsideChessBoard(nr, nc)) {
        const p = board[nr][nc];
        if (p && p.color === attackerColor && p.type === 'king') {
          return true;
        }
      }
    }
  }

  // 4. Orthogonal sliding attacks (Rook / Queen)
  const orthoDirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  for (const [dr, dc] of orthoDirs) {
    let nr = row + dr;
    let nc = col + dc;
    while (isInsideChessBoard(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === attackerColor && (p.type === 'rook' || p.type === 'queen')) {
          return true;
        }
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  // 5. Diagonal sliding attacks (Bishop / Queen)
  const diagDirs = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ];
  for (const [dr, dc] of diagDirs) {
    let nr = row + dr;
    let nc = col + dc;
    while (isInsideChessBoard(nr, nc)) {
      const p = board[nr][nc];
      if (p) {
        if (p.color === attackerColor && (p.type === 'bishop' || p.type === 'queen')) {
          return true;
        }
        break;
      }
      nr += dr;
      nc += dc;
    }
  }

  return false;
}

export function isKingInCheck(board: ChessBoard, color: ChessColor): boolean {
  const kingPos = findKing(board, color);
  if (!kingPos) return true;
  return isSquareAttacked(board, kingPos, oppositeColor(color));
}

export function isPawnPromotionMove(
  board: ChessBoard,
  from: ChessPos,
  to: ChessPos,
): boolean {
  const piece = board[from.row]?.[from.col];
  if (!piece || piece.type !== 'pawn') return false;
  return (piece.color === 'white' && to.row === 0) || (piece.color === 'black' && to.row === 7);
}

/**
 * Executes a move on a cloned board (handling castling, en passant, promotion, and castling rights updates).
 */
export function executeChessMoveOnBoard(
  board: ChessBoard,
  castling: CastlingRights,
  enPassantTarget: ChessPos | null,
  move: ChessMove,
): {
  nextBoard: ChessBoard;
  nextCastling: CastlingRights;
  nextEnPassant: ChessPos | null;
  movedPiece: ChessPiece;
  captured: ChessPiece | null;
  isCastleKingSide: boolean;
  isCastleQueenSide: boolean;
  isEnPassant: boolean;
  promotion: PromotionPieceType | null;
} {
  const nextBoard = cloneChessBoard(board);
  const nextCastling: CastlingRights = { ...castling };
  const piece = nextBoard[move.from.row][move.from.col];
  if (!piece) {
    throw new Error(`No chess piece at (${move.from.row}, ${move.from.col})`);
  }

  const movedPiece: ChessPiece = { ...piece };
  let captured = nextBoard[move.to.row][move.to.col];
  let isCastleKingSide = false;
  let isCastleQueenSide = false;
  let isEnPassant = false;
  let nextEnPassant: ChessPos | null = null;
  let promotion: PromotionPieceType | null = null;

  // En passant capture
  if (
    piece.type === 'pawn' &&
    enPassantTarget &&
    move.to.row === enPassantTarget.row &&
    move.to.col === enPassantTarget.col &&
    !captured
  ) {
    isEnPassant = true;
    captured = nextBoard[move.from.row][move.to.col];
    nextBoard[move.from.row][move.to.col] = null;
  }

  // Double pawn push sets en passant square
  if (piece.type === 'pawn' && Math.abs(move.to.row - move.from.row) === 2) {
    nextEnPassant = {
      row: (move.from.row + move.to.row) / 2,
      col: move.from.col,
    };
  }

  // Castling rook movement
  if (piece.type === 'king' && Math.abs(move.to.col - move.from.col) === 2) {
    const homeRow = piece.color === 'white' ? 7 : 0;
    if (move.to.col === 6) {
      isCastleKingSide = true;
      nextBoard[homeRow][5] = nextBoard[homeRow][7];
      nextBoard[homeRow][7] = null;
    } else if (move.to.col === 2) {
      isCastleQueenSide = true;
      nextBoard[homeRow][3] = nextBoard[homeRow][0];
      nextBoard[homeRow][0] = null;
    }
  }

  // Move piece (apply promotion if reaching last rank)
  const reachesPromotion =
    piece.type === 'pawn' &&
    ((piece.color === 'white' && move.to.row === 0) ||
      (piece.color === 'black' && move.to.row === 7));

  if (reachesPromotion) {
    promotion = move.promotion ?? 'queen';
    nextBoard[move.to.row][move.to.col] = {
      ...piece,
      type: promotion,
    };
  } else {
    nextBoard[move.to.row][move.to.col] = piece;
  }
  nextBoard[move.from.row][move.from.col] = null;

  // Update castling rights whenever king or corner rooks move or are captured
  if (piece.type === 'king') {
    if (piece.color === 'white') {
      nextCastling.whiteKingSide = false;
      nextCastling.whiteQueenSide = false;
    } else {
      nextCastling.blackKingSide = false;
      nextCastling.blackQueenSide = false;
    }
  }
  if (move.from.row === 7 && move.from.col === 7) nextCastling.whiteKingSide = false;
  if (move.from.row === 7 && move.from.col === 0) nextCastling.whiteQueenSide = false;
  if (move.from.row === 0 && move.from.col === 7) nextCastling.blackKingSide = false;
  if (move.from.row === 0 && move.from.col === 0) nextCastling.blackQueenSide = false;

  if (move.to.row === 7 && move.to.col === 7) nextCastling.whiteKingSide = false;
  if (move.to.row === 7 && move.to.col === 0) nextCastling.whiteQueenSide = false;
  if (move.to.row === 0 && move.to.col === 7) nextCastling.blackKingSide = false;
  if (move.to.row === 0 && move.to.col === 0) nextCastling.blackQueenSide = false;

  return {
    nextBoard,
    nextCastling,
    nextEnPassant,
    movedPiece,
    captured,
    isCastleKingSide,
    isCastleQueenSide,
    isEnPassant,
    promotion,
  };
}

function getPseudoLegalTargets(
  board: ChessBoard,
  from: ChessPos,
  castling: CastlingRights,
  enPassantTarget: ChessPos | null,
): ChessPos[] {
  const piece = board[from.row]?.[from.col];
  if (!piece) return [];

  const targets: ChessPos[] = [];
  const { row, col } = from;
  const { color, type } = piece;
  const enemy = oppositeColor(color);

  const slide = (dirs: [number, number][]) => {
    for (const [dr, dc] of dirs) {
      let nr = row + dr;
      let nc = col + dc;
      while (isInsideChessBoard(nr, nc)) {
        const occ = board[nr][nc];
        if (!occ) {
          targets.push({ row: nr, col: nc });
        } else {
          if (occ.color === enemy) targets.push({ row: nr, col: nc });
          break;
        }
        nr += dr;
        nc += dc;
      }
    }
  };

  switch (type) {
    case 'pawn': {
      const dir = color === 'white' ? -1 : 1;
      const startRow = color === 'white' ? 6 : 1;
      const oneStep = row + dir;
      if (isInsideChessBoard(oneStep, col) && !board[oneStep][col]) {
        targets.push({ row: oneStep, col });
        const twoStep = row + dir * 2;
        if (row === startRow && !board[twoStep][col]) {
          targets.push({ row: twoStep, col });
        }
      }
      for (const dc of [-1, 1]) {
        const nc = col + dc;
        if (!isInsideChessBoard(oneStep, nc)) continue;
        const occ = board[oneStep][nc];
        if (occ && occ.color === enemy) {
          targets.push({ row: oneStep, col: nc });
        } else if (
          enPassantTarget &&
          enPassantTarget.row === oneStep &&
          enPassantTarget.col === nc
        ) {
          targets.push({ row: oneStep, col: nc });
        }
      }
      break;
    }

    case 'knight': {
      const steps = [
        [-2, -1],
        [-2, 1],
        [-1, -2],
        [-1, 2],
        [1, -2],
        [1, 2],
        [2, -1],
        [2, 1],
      ];
      for (const [dr, dc] of steps) {
        const nr = row + dr;
        const nc = col + dc;
        if (!isInsideChessBoard(nr, nc)) continue;
        const occ = board[nr][nc];
        if (!occ || occ.color === enemy) {
          targets.push({ row: nr, col: nc });
        }
      }
      break;
    }

    case 'bishop':
      slide([
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ]);
      break;

    case 'rook':
      slide([
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]);
      break;

    case 'queen':
      slide([
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]);
      break;

    case 'king': {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue;
          const nr = row + dr;
          const nc = col + dc;
          if (!isInsideChessBoard(nr, nc)) continue;
          const occ = board[nr][nc];
          if (!occ || occ.color === enemy) {
            targets.push({ row: nr, col: nc });
          }
        }
      }

      // Castling checks (must not currently be in check, nor pass through/into check)
      const homeRow = color === 'white' ? 7 : 0;
      if (row === homeRow && col === 4 && !isSquareAttacked(board, from, enemy)) {
        const canKingSide =
          color === 'white' ? castling.whiteKingSide : castling.blackKingSide;
        const canQueenSide =
          color === 'white' ? castling.whiteQueenSide : castling.blackQueenSide;

        if (
          canKingSide &&
          board[homeRow][7]?.type === 'rook' &&
          board[homeRow][7]?.color === color &&
          !board[homeRow][5] &&
          !board[homeRow][6] &&
          !isSquareAttacked(board, { row: homeRow, col: 5 }, enemy) &&
          !isSquareAttacked(board, { row: homeRow, col: 6 }, enemy)
        ) {
          targets.push({ row: homeRow, col: 6 });
        }

        if (
          canQueenSide &&
          board[homeRow][0]?.type === 'rook' &&
          board[homeRow][0]?.color === color &&
          !board[homeRow][1] &&
          !board[homeRow][2] &&
          !board[homeRow][3] &&
          !isSquareAttacked(board, { row: homeRow, col: 3 }, enemy) &&
          !isSquareAttacked(board, { row: homeRow, col: 2 }, enemy)
        ) {
          targets.push({ row: homeRow, col: 2 });
        }
      }
      break;
    }
  }

  return targets;
}

export function getLegalChessTargets(
  board: ChessBoard,
  from: ChessPos,
  castling: CastlingRights,
  enPassantTarget: ChessPos | null,
): ChessPos[] {
  const piece = board[from.row]?.[from.col];
  if (!piece) return [];

  const pseudo = getPseudoLegalTargets(board, from, castling, enPassantTarget);
  return pseudo.filter((to) => {
    const { nextBoard } = executeChessMoveOnBoard(board, castling, enPassantTarget, {
      from,
      to,
    });
    return !isKingInCheck(nextBoard, piece.color);
  });
}

export function hasAnyLegalChessMove(
  board: ChessBoard,
  color: ChessColor,
  castling: CastlingRights,
  enPassantTarget: ChessPos | null,
): boolean {
  for (let r = 0; r < CHESS_SIZE; r++) {
    for (let c = 0; c < CHESS_SIZE; c++) {
      const p = board[r][c];
      if (!p || p.color !== color) continue;
      if (getLegalChessTargets(board, { row: r, col: c }, castling, enPassantTarget).length > 0) {
        return true;
      }
    }
  }
  return false;
}

export function getAllLegalChessMoves(
  board: ChessBoard,
  color: ChessColor,
  castling: CastlingRights,
  enPassantTarget: ChessPos | null,
): ChessMove[] {
  const moves: ChessMove[] = [];
  for (let r = 0; r < CHESS_SIZE; r++) {
    for (let c = 0; c < CHESS_SIZE; c++) {
      const p = board[r][c];
      if (!p || p.color !== color) continue;
      const from = { row: r, col: c };
      const targets = getLegalChessTargets(board, from, castling, enPassantTarget);
      for (const to of targets) {
        moves.push({ from, to });
      }
    }
  }
  return moves;
}

/**
 * Standard FIDE insufficient mating material detection:
 * K vs K, K+B vs K, K+N vs K, and K+B vs K+B on same-colored squares.
 */
export function isChessInsufficientMaterial(board: ChessBoard): boolean {
  const minors: { color: ChessColor; type: 'bishop' | 'knight'; squareColor: number }[] = [];

  for (let r = 0; r < CHESS_SIZE; r++) {
    for (let c = 0; c < CHESS_SIZE; c++) {
      const p = board[r][c];
      if (!p || p.type === 'king') continue;
      if (p.type === 'pawn' || p.type === 'rook' || p.type === 'queen') {
        return false;
      }
      minors.push({ color: p.color, type: p.type, squareColor: (r + c) % 2 });
    }
  }

  if (minors.length <= 1) return true;
  if (
    minors.length === 2 &&
    minors[0].type === 'bishop' &&
    minors[1].type === 'bishop' &&
    minors[0].color !== minors[1].color &&
    minors[0].squareColor === minors[1].squareColor
  ) {
    return true;
  }

  return false;
}
