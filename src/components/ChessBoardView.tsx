import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CHESS_SIZE, chessPosEqual, FILES, findKing, RANKS } from '../chess/board';
import { ChessBoard, ChessColor, ChessPos } from '../chess/types';
import { COLORS } from '../theme/colors';
import { ChessPieceIcon } from './ChessPieceIcon';

interface ChessBoardViewProps {
  board: ChessBoard;
  squareSize: number;
  selectedPos: ChessPos | null;
  legalTargets: ChessPos[];
  lastMoveFrom: ChessPos | null;
  lastMoveTo: ChessPos | null;
  checkedColor: ChessColor | null;
  flipped: boolean;
  faceToFace: boolean;
  disabled?: boolean;
  onSquarePress: (pos: ChessPos) => void;
}

const LIGHT_SQ = '#F0D9B5';
const DARK_SQ = '#B58863';

export const ChessBoardView: React.FC<ChessBoardViewProps> = ({
  board,
  squareSize,
  selectedPos,
  legalTargets,
  lastMoveFrom,
  lastMoveTo,
  checkedColor,
  flipped,
  faceToFace,
  disabled = false,
  onSquarePress,
}) => {
  const boardPx = squareSize * CHESS_SIZE;
  const pieceSize = Math.round(squareSize * 0.86);

  const legalSet = useMemo(() => {
    const s = new Set<string>();
    for (const t of legalTargets) s.add(`${t.row},${t.col}`);
    return s;
  }, [legalTargets]);

  const checkedKingPos = useMemo(
    () => (checkedColor ? findKing(board, checkedColor) : null),
    [board, checkedColor],
  );

  const topColor: ChessColor = flipped ? 'white' : 'black';

  return (
    <View
      style={[
        styles.frame,
        {
          width: boardPx + 12,
          height: boardPx + 12,
        },
      ]}
    >
      <View
        style={[
          styles.grid,
          {
            width: boardPx,
            height: boardPx,
          },
        ]}
      >
        {Array.from({ length: CHESS_SIZE }).map((_, displayRow) => {
          const r = flipped ? CHESS_SIZE - 1 - displayRow : displayRow;
          return (
            <View key={`row-${displayRow}`} style={styles.row}>
              {Array.from({ length: CHESS_SIZE }).map((__, displayCol) => {
                const c = flipped ? CHESS_SIZE - 1 - displayCol : displayCol;
                const pos: ChessPos = { row: r, col: c };
                const piece = board[r][c];
                const isLight = (r + c) % 2 === 0;
                const isSelected = chessPosEqual(selectedPos, pos);
                const isLegal = legalSet.has(`${r},${c}`);
                const isLast =
                  chessPosEqual(lastMoveFrom, pos) || chessPosEqual(lastMoveTo, pos);
                const isCheckedKing = chessPosEqual(checkedKingPos, pos);
                const shouldRotate = faceToFace && piece?.color === topColor;

                const coordColor = isLight ? '#8C6239' : '#F3DFC1';

                return (
                  <Pressable
                    key={`sq-${r}-${c}`}
                    disabled={disabled}
                    onPress={() => onSquarePress(pos)}
                    accessibilityLabel={`chess-${FILES[c]}${RANKS[r]}`}
                    style={[
                      styles.square,
                      {
                        width: squareSize,
                        height: squareSize,
                        backgroundColor: isLight ? LIGHT_SQ : DARK_SQ,
                      },
                    ]}
                  >
                    {/* Last move tint */}
                    {isLast && <View pointerEvents="none" style={styles.lastMoveTint} />}

                    {/* Selected tint */}
                    {isSelected && <View pointerEvents="none" style={styles.selectedTint} />}

                    {/* Checked King glow */}
                    {isCheckedKing && <View pointerEvents="none" style={styles.checkTint} />}

                    {/* Rank label on leftmost column */}
                    {displayCol === 0 && (
                      <Text
                        pointerEvents="none"
                        style={[styles.rankLabel, { color: coordColor }]}
                      >
                        {RANKS[r]}
                      </Text>
                    )}

                    {/* File label on bottom row */}
                    {displayRow === CHESS_SIZE - 1 && (
                      <Text
                        pointerEvents="none"
                        style={[styles.fileLabel, { color: coordColor }]}
                      >
                        {FILES[c]}
                      </Text>
                    )}

                    {/* Piece */}
                    {piece && (
                      <ChessPieceIcon
                        type={piece.type}
                        color={piece.color}
                        size={pieceSize}
                        rotated={shouldRotate}
                      />
                    )}

                    {/* Legal move indicator */}
                    {isLegal && !piece && (
                      <View
                        pointerEvents="none"
                        style={[
                          styles.legalDot,
                          {
                            width: Math.round(squareSize * 0.3),
                            height: Math.round(squareSize * 0.3),
                            borderRadius: Math.round(squareSize * 0.15),
                          },
                        ]}
                      />
                    )}
                    {isLegal && piece && (
                      <View
                        pointerEvents="none"
                        style={[
                          styles.captureRing,
                          {
                            width: Math.round(squareSize * 0.88),
                            height: Math.round(squareSize * 0.88),
                            borderRadius: Math.round(squareSize * 0.44),
                          },
                        ]}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
          );
        })}

        {checkedColor && (
          <View pointerEvents="none" style={styles.checkBannerWrap}>
            <View style={styles.checkBanner}>
              <Text style={styles.checkBannerText}>將軍！</Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  frame: {
    backgroundColor: COLORS.boardOuter,
    borderRadius: 10,
    padding: 6,
    borderWidth: 1.5,
    borderColor: '#A97843',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    position: 'relative',
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.boardInnerFrame,
  },
  row: {
    flexDirection: 'row',
  },
  square: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  lastMoveTint: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(155, 199, 0, 0.38)',
  },
  selectedTint: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(245, 158, 11, 0.52)',
  },
  checkTint: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(220, 38, 38, 0.55)',
    borderWidth: 2,
    borderColor: '#FCA5A5',
  },
  rankLabel: {
    position: 'absolute',
    top: 2,
    left: 3,
    fontSize: 9,
    fontWeight: '800',
  },
  fileLabel: {
    position: 'absolute',
    bottom: 1,
    right: 3,
    fontSize: 9,
    fontWeight: '800',
  },
  legalDot: {
    backgroundColor: 'rgba(22, 130, 86, 0.72)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.85)',
  },
  captureRing: {
    position: 'absolute',
    borderWidth: 3,
    borderColor: 'rgba(220, 38, 38, 0.85)',
  },
  checkBannerWrap: {
    position: 'absolute',
    top: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  checkBanner: {
    backgroundColor: 'rgba(185, 28, 28, 0.92)',
    paddingHorizontal: 14,
    paddingVertical: 3,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  checkBannerText: {
    color: '#FFFBEB',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
});
