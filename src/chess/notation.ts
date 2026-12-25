import { CHESS_SIZE, FILES, posToSquare, RANKS } from './board';
import { getLegalChessTargets } from './rules';
import {
  CastlingRights,
  ChessBoard,
  ChessMove,
  ChessPieceType,
  ChessPos,
  PromotionPieceType,
} from './types';

const SAN_LETTER: Record<Exclude<ChessPieceType, 'pawn'>, string> = {
  king: 'K',
  queen: 'Q',
  rook: 'R',
  bishop: 'B',
  knight: 'N',
};

/**
 * Formats a legal chess move in Standard Algebraic Notation (SAN).
 * Examples: e4, Nf3, Bxc6+, O-O, O-O-O, exd5, Nbd2, e8=Q#
 */
export function formatChessSAN(
  boardBefore: ChessBoard,
  castlingBefore: CastlingRights,
  enPassantBefore: ChessPos | null,
  move: ChessMove,
  meta: {
    captured: boolean;
    isCastleKingSide: boolean;
    isCastleQueenSide: boolean;
    promotion: PromotionPieceType | null;
    isCheck: boolean;
    isCheckmate: boolean;
  },
): string {
  const suffix = meta.isCheckmate ? '#' : meta.isCheck ? '+' : '';

  if (meta.isCastleKingSide) return `O-O${suffix}`;
  if (meta.isCastleQueenSide) return `O-O-O${suffix}`;

  const piece = boardBefore[move.from.row]?.[move.from.col];
  if (!piece) return '';

  const dest = posToSquare(move.to);

  if (piece.type === 'pawn') {
    const capturePrefix = meta.captured ? `${FILES[move.from.col]}x` : '';
    const promoSuffix = meta.promotion ? `=${SAN_LETTER[meta.promotion]}` : '';
    return `${capturePrefix}${dest}${promoSuffix}${suffix}`;
  }

  const letter = SAN_LETTER[piece.type];

  // Disambiguation: check if any other friendly piece of same type can also legally reach `move.to`
  const others: ChessPos[] = [];
  for (let r = 0; r < CHESS_SIZE; r++) {
    for (let c = 0; c < CHESS_SIZE; c++) {
      if (r === move.from.row && c === move.from.col) continue;
      const p = boardBefore[r][c];
      if (!p || p.color !== piece.color || p.type !== piece.type) continue;
      const targets = getLegalChessTargets(
        boardBefore,
        { row: r, col: c },
        castlingBefore,
        enPassantBefore,
      );
      if (targets.some((t) => t.row === move.to.row && t.col === move.to.col)) {
        others.push({ row: r, col: c });
      }
    }
  }

  let disambig = '';
  if (others.length > 0) {
    const sameFile = others.some((o) => o.col === move.from.col);
    const sameRank = others.some((o) => o.row === move.from.row);
    if (!sameFile) {
      disambig = FILES[move.from.col];
    } else if (!sameRank) {
      disambig = RANKS[move.from.row];
    } else {
      disambig = `${FILES[move.from.col]}${RANKS[move.from.row]}`;
    }
  }

  const captureMark = meta.captured ? 'x' : '';
  return `${letter}${disambig}${captureMark}${dest}${suffix}`;
}

export function formatChessTranscript(notations: string[]): string {
  const lines: string[] = [];
  for (let i = 0; i < notations.length; i += 2) {
    const round = Math.floor(i / 2) + 1;
    const whiteMove = notations[i] ?? '';
    const blackMove = notations[i + 1] ?? '';
    lines.push(blackMove ? `${round}. ${whiteMove}  ${blackMove}` : `${round}. ${whiteMove}`);
  }
  return lines.join('\n');
}
