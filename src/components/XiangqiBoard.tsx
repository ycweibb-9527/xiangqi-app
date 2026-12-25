import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { G, Line, Rect, Text as SvgText } from 'react-native-svg';
import { BOARD_COLS, BOARD_ROWS, findGeneral, positionsEqual } from '../engine/board';
import { Board, Position, Side } from '../engine/types';
import { COLORS } from '../theme/colors';
import { PieceToken } from './PieceToken';

interface XiangqiBoardProps {
  board: Board;
  cellSize: number;
  selectedPos: Position | null;
  legalTargets: Position[];
  lastMoveFrom: Position | null;
  lastMoveTo: Position | null;
  checkedSide: Side | null;
  flipped: boolean;
  faceToFace: boolean;
  disabled?: boolean;
  onCellPress: (pos: Position) => void;
}

const STAR_POINTS: [number, number][] = [
  // Black cannons
  [2, 1],
  [2, 7],
  // Black soldiers
  [3, 0],
  [3, 2],
  [3, 4],
  [3, 6],
  [3, 8],
  // Red soldiers
  [6, 0],
  [6, 2],
  [6, 4],
  [6, 6],
  [6, 8],
  // Red cannons
  [7, 1],
  [7, 7],
];

const RED_FILE_LABELS = ['九', '八', '七', '六', '五', '四', '三', '二', '一'];
const BLACK_FILE_LABELS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export const XiangqiBoard: React.FC<XiangqiBoardProps> = ({
  board,
  cellSize,
  selectedPos,
  legalTargets,
  lastMoveFrom,
  lastMoveTo,
  checkedSide,
  flipped,
  faceToFace,
  disabled = false,
  onCellPress,
}) => {
  const padX = Math.round(cellSize * 0.62);
  const padY = Math.round(cellSize * 0.96);
  const gridWidth = cellSize * (BOARD_COLS - 1);
  const gridHeight = cellSize * (BOARD_ROWS - 1);
  const boardWidth = gridWidth + padX * 2;
  const boardHeight = gridHeight + padY * 2;
  const pieceSize = Math.round(cellSize * 0.86);

  const legalSet = useMemo(() => {
    const s = new Set<string>();
    for (const t of legalTargets) {
      s.add(`${t.row},${t.col}`);
    }
    return s;
  }, [legalTargets]);

  const checkedGeneralPos = useMemo(() => {
    if (!checkedSide) return null;
    return findGeneral(board, checkedSide);
  }, [board, checkedSide]);

  const toScreen = (row: number, col: number) => {
    const dRow = flipped ? BOARD_ROWS - 1 - row : row;
    const dCol = flipped ? BOARD_COLS - 1 - col : col;
    return {
      x: padX + dCol * cellSize,
      y: padY + dRow * cellSize,
    };
  };

  const renderStarMarker = (row: number, col: number) => {
    const { x, y } = toScreen(row, col);
    const gap = Math.max(3, cellSize * 0.09);
    const arm = Math.max(5, cellSize * 0.16);
    const dCol = flipped ? BOARD_COLS - 1 - col : col;
    const showLeft = dCol > 0;
    const showRight = dCol < BOARD_COLS - 1;
    const segs: React.ReactElement[] = [];

    const addCorner = (sx: number, sy: number, key: string) => {
      const cx = x + sx * gap;
      const cy = y + sy * gap;
      segs.push(
        <Line
          key={`${key}-h`}
          x1={cx}
          y1={cy}
          x2={cx + sx * arm}
          y2={cy}
          stroke={COLORS.boardLine}
          strokeWidth={1.2}
        />,
        <Line
          key={`${key}-v`}
          x1={cx}
          y1={cy}
          x2={cx}
          y2={cy + sy * arm}
          stroke={COLORS.boardLine}
          strokeWidth={1.2}
        />,
      );
    };

    if (showLeft) {
      addCorner(-1, -1, `${row}-${col}-tl`);
      addCorner(-1, 1, `${row}-${col}-bl`);
    }
    if (showRight) {
      addCorner(1, -1, `${row}-${col}-tr`);
      addCorner(1, 1, `${row}-${col}-br`);
    }
    return <G key={`star-${row}-${col}`}>{segs}</G>;
  };

  // Top & bottom coordinate labels respect board flip
  const topLabels = flipped ? [...RED_FILE_LABELS].reverse() : BLACK_FILE_LABELS;
  const bottomLabels = flipped ? [...BLACK_FILE_LABELS].reverse() : RED_FILE_LABELS;

  const topSide: Side = flipped ? 'red' : 'black';

  return (
    <View
      style={[
        styles.frame,
        {
          width: boardWidth + 10,
          height: boardHeight + 10,
        },
      ]}
    >
      <View
        style={[
          styles.surface,
          {
            width: boardWidth,
            height: boardHeight,
          },
        ]}
      >
        <Svg width={boardWidth} height={boardHeight} style={StyleSheet.absoluteFill}>
          {/* Wooden board surface */}
          <Rect
            x={0}
            y={0}
            width={boardWidth}
            height={boardHeight}
            rx={6}
            fill={COLORS.boardWood}
          />
          {/* Subtle decorative outer frame */}
          <Rect
            x={padX - 5}
            y={padY - 5}
            width={gridWidth + 10}
            height={gridHeight + 10}
            fill="none"
            stroke={COLORS.boardInnerFrame}
            strokeWidth={2.2}
          />
          {/* River band tint */}
          <Rect
            x={padX}
            y={padY + 4 * cellSize}
            width={gridWidth}
            height={cellSize}
            fill={COLORS.boardWoodLight}
            opacity={0.55}
          />

          {/* 10 Horizontal grid lines */}
          {Array.from({ length: BOARD_ROWS }).map((_, r) => {
            const y = padY + r * cellSize;
            return (
              <Line
                key={`h-${r}`}
                x1={padX}
                y1={y}
                x2={padX + gridWidth}
                y2={y}
                stroke={COLORS.boardLine}
                strokeWidth={r === 0 || r === BOARD_ROWS - 1 ? 1.8 : 1.1}
              />
            );
          })}

          {/* 9 Vertical grid lines (inner lines split at the river) */}
          {Array.from({ length: BOARD_COLS }).map((_, c) => {
            const x = padX + c * cellSize;
            if (c === 0 || c === BOARD_COLS - 1) {
              return (
                <Line
                  key={`v-${c}`}
                  x1={x}
                  y1={padY}
                  x2={x}
                  y2={padY + gridHeight}
                  stroke={COLORS.boardLine}
                  strokeWidth={1.8}
                />
              );
            }
            return (
              <G key={`v-${c}`}>
                <Line
                  x1={x}
                  y1={padY}
                  x2={x}
                  y2={padY + 4 * cellSize}
                  stroke={COLORS.boardLine}
                  strokeWidth={1.1}
                />
                <Line
                  x1={x}
                  y1={padY + 5 * cellSize}
                  x2={x}
                  y2={padY + gridHeight}
                  stroke={COLORS.boardLine}
                  strokeWidth={1.1}
                />
              </G>
            );
          })}

          {/* Top & Bottom Palace Diagonals (九宮米字線) */}
          <Line
            x1={padX + 3 * cellSize}
            y1={padY}
            x2={padX + 5 * cellSize}
            y2={padY + 2 * cellSize}
            stroke={COLORS.boardLine}
            strokeWidth={1.1}
          />
          <Line
            x1={padX + 5 * cellSize}
            y1={padY}
            x2={padX + 3 * cellSize}
            y2={padY + 2 * cellSize}
            stroke={COLORS.boardLine}
            strokeWidth={1.1}
          />
          <Line
            x1={padX + 3 * cellSize}
            y1={padY + 7 * cellSize}
            x2={padX + 5 * cellSize}
            y2={padY + 9 * cellSize}
            stroke={COLORS.boardLine}
            strokeWidth={1.1}
          />
          <Line
            x1={padX + 5 * cellSize}
            y1={padY + 7 * cellSize}
            x2={padX + 3 * cellSize}
            y2={padY + 9 * cellSize}
            stroke={COLORS.boardLine}
            strokeWidth={1.1}
          />

          {/* Cannon & Soldier star markers */}
          {STAR_POINTS.map(([r, c]) => renderStarMarker(r, c))}

          {/* River inscriptions: 楚河 / 漢界 */}
          <SvgText
            x={padX + 2 * cellSize}
            y={padY + 4.5 * cellSize + cellSize * 0.16}
            fill={COLORS.boardRiverText}
            fontSize={Math.round(cellSize * 0.44)}
            fontWeight="700"
            textAnchor="middle"
            letterSpacing={cellSize * 0.25}
          >
            {flipped ? '漢界' : '楚河'}
          </SvgText>
          <SvgText
            x={padX + 6 * cellSize}
            y={padY + 4.5 * cellSize + cellSize * 0.16}
            fill={COLORS.boardRiverText}
            fontSize={Math.round(cellSize * 0.44)}
            fontWeight="700"
            textAnchor="middle"
            letterSpacing={cellSize * 0.25}
          >
            {flipped ? '楚河' : '漢界'}
          </SvgText>

          {/* File coordinates */}
          {topLabels.map((lbl, idx) => (
            <SvgText
              key={`top-coord-${idx}`}
              x={padX + idx * cellSize}
              y={padY - cellSize * 0.58}
              fill={COLORS.boardCoordText}
              fontSize={Math.max(10, Math.round(cellSize * 0.25))}
              fontWeight="700"
              textAnchor="middle"
            >
              {lbl}
            </SvgText>
          ))}
          {bottomLabels.map((lbl, idx) => (
            <SvgText
              key={`bot-coord-${idx}`}
              x={padX + idx * cellSize}
              y={padY + gridHeight + cellSize * 0.78}
              fill={COLORS.boardCoordText}
              fontSize={Math.max(10, Math.round(cellSize * 0.25))}
              fontWeight="700"
              textAnchor="middle"
            >
              {lbl}
            </SvgText>
          ))}
        </Svg>

        {/* Interactive intersections & pieces */}
        {Array.from({ length: BOARD_ROWS }).map((_, r) =>
          Array.from({ length: BOARD_COLS }).map((__, c) => {
            const pos: Position = { row: r, col: c };
            const piece = board[r][c];
            const { x, y } = toScreen(r, c);
            const isSelected = positionsEqual(selectedPos, pos);
            const isLegal = legalSet.has(`${r},${c}`);
            const isFrom = positionsEqual(lastMoveFrom, pos);
            const isTo = positionsEqual(lastMoveTo, pos);
            const isCheckedGen = positionsEqual(checkedGeneralPos, pos);

            const shouldRotatePiece = faceToFace && piece?.side === topSide;

            return (
              <Pressable
                key={`cell-${r}-${c}`}
                disabled={disabled}
                onPress={() => onCellPress(pos)}
                accessibilityLabel={`row-${r}-col-${c}`}
                style={[
                  styles.cellHitArea,
                  {
                    left: x - cellSize / 2,
                    top: y - cellSize / 2,
                    width: cellSize,
                    height: cellSize,
                  },
                ]}
              >
                {/* Origin marker for last move */}
                {isFrom && !piece && (
                  <View
                    pointerEvents="none"
                    style={[
                      styles.lastMoveOrigin,
                      {
                        width: Math.round(cellSize * 0.32),
                        height: Math.round(cellSize * 0.32),
                        borderRadius: Math.round(cellSize * 0.16),
                      },
                    ]}
                  />
                )}

                {/* Piece */}
                {piece && (
                  <PieceToken
                    piece={piece}
                    size={pieceSize}
                    selected={isSelected}
                    isLastMove={isTo}
                    isCapturable={isLegal}
                    isCheckedGeneral={isCheckedGen}
                    rotated={shouldRotatePiece}
                  />
                )}

                {/* Legal target dot (empty intersection) */}
                {isLegal && !piece && (
                  <View
                    pointerEvents="none"
                    style={[
                      styles.legalDot,
                      {
                        width: Math.round(cellSize * 0.32),
                        height: Math.round(cellSize * 0.32),
                        borderRadius: Math.round(cellSize * 0.16),
                      },
                    ]}
                  />
                )}

                {/* Capture indicator badge */}
                {isLegal && piece && (
                  <View
                    pointerEvents="none"
                    style={[
                      styles.captureBadge,
                      {
                        width: pieceSize + 6,
                        height: pieceSize + 6,
                        borderRadius: (pieceSize + 6) / 2,
                      },
                    ]}
                  />
                )}
              </Pressable>
            );
          }),
        )}

        {/* Floating check indicator label over the river when in check */}
        {checkedSide && (
          <View pointerEvents="none" style={styles.checkPillWrap}>
            <View style={styles.checkPill}>
              <Text style={styles.checkPillText}>將軍！</Text>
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
    padding: 5,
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
  surface: {
    position: 'relative',
    borderRadius: 6,
    overflow: 'hidden',
  },
  cellHitArea: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  legalDot: {
    backgroundColor: COLORS.legalDot,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  lastMoveOrigin: {
    borderWidth: 2,
    borderColor: COLORS.lastMoveHighlight,
    backgroundColor: 'rgba(45, 138, 104, 0.2)',
  },
  captureBadge: {
    position: 'absolute',
    borderWidth: 2.5,
    borderStyle: 'dashed',
    borderColor: COLORS.captureRing,
  },
  checkPillWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '46.5%',
    alignItems: 'center',
  },
  checkPill: {
    backgroundColor: 'rgba(185, 28, 28, 0.92)',
    paddingHorizontal: 14,
    paddingVertical: 3,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  checkPillText: {
    color: '#FFFBEB',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 2,
  },
});
