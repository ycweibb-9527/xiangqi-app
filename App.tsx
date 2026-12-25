import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { ConfirmModal } from './src/components/ConfirmModal';
import { MoveListModal } from './src/components/MoveListModal';
import { PlayerBar } from './src/components/PlayerBar';
import { ReplayBar } from './src/components/ReplayBar';
import { XiangqiBoard } from './src/components/XiangqiBoard';
import { positionsEqual } from './src/engine/board';
import {
  agreeDraw,
  applyMove,
  createInitialGame,
  getBoardAtPly,
  getResultSummaryText,
  resignGame,
  truncateToPly,
  undoLastMove,
} from './src/engine/game';
import { getCapturedPiecesFromHistory } from './src/engine/notation';
import { getLegalTargets } from './src/engine/rules';
import { GameState, Position, Side } from './src/engine/types';
import { COLORS } from './src/theme/colors';

type DialogType = 'resign' | 'draw' | 'restart' | 'resume_replay' | null;

function XiangqiScreen() {
  const { width, height } = useWindowDimensions();

  const [game, setGame] = useState<GameState>(() => createInitialGame());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [faceToFace, setFaceToFace] = useState(false);

  // Replay mode state: null means live game, number (0..history.length) means reviewing that ply
  const [replayPly, setReplayPly] = useState<number | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [moveModalVisible, setMoveModalVisible] = useState(false);
  const [dialog, setDialog] = useState<DialogType>(null);

  const tickerRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const isReplaying = replayPly !== null;
  const displayedPly = isReplaying ? replayPly : game.history.length;

  const displayedBoard = useMemo(
    () => (isReplaying ? getBoardAtPly(game, replayPly) : game.board),
    [game, isReplaying, replayPly],
  );

  const lastMove = useMemo(() => {
    if (displayedPly <= 0) return null;
    return game.history[displayedPly - 1] ?? null;
  }, [game.history, displayedPly]);

  const legalTargets = useMemo(() => {
    if (isReplaying || game.result || !selectedPos) return [];
    const piece = game.board[selectedPos.row]?.[selectedPos.col];
    if (!piece || piece.side !== game.turn) return [];
    return getLegalTargets(game.board, selectedPos);
  }, [game.board, game.result, game.turn, isReplaying, selectedPos]);

  const { capturedByRed, capturedByBlack } = useMemo(
    () => getCapturedPiecesFromHistory(game.history, displayedPly),
    [game.history, displayedPly],
  );

  // Responsive board cell size so the full layout stays comfortable on phones, tablets, and web
  const cellSize = useMemo(() => {
    const horizontalBudget = Math.min(width - 28, 520);
    const verticalBudget = height - 305;
    const byWidth = Math.floor((horizontalBudget - 10) / 9.24);
    const byHeight = Math.floor((verticalBudget - 10) / 10.92);
    return Math.max(28, Math.min(48, byWidth, byHeight));
  }, [width, height]);

  const contentWidth = Math.round(cellSize * 8 + cellSize * 0.62 * 2 + 10);

  // Auto-play timer during replay mode
  useEffect(() => {
    if (!isReplaying || !isAutoPlaying) return;
    if (replayPly >= game.history.length) {
      setIsAutoPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setReplayPly((prev) => {
        if (prev === null) return null;
        if (prev >= game.history.length) return prev;
        return prev + 1;
      });
    }, 1050);
    return () => clearTimeout(timer);
  }, [isReplaying, isAutoPlaying, replayPly, game.history.length]);

  // Auto-scroll move strip when new moves are played
  useEffect(() => {
    if (!isReplaying && game.history.length > 0) {
      tickerRef.current?.scrollToEnd({ animated: true });
    }
  }, [game.history.length, isReplaying]);

  const handleCellPress = (pos: Position) => {
    if (isReplaying || game.result) return;

    const tappedPiece = game.board[pos.row][pos.col];

    // If a piece is already selected, try moving to `pos` if it is a legal target
    if (selectedPos) {
      if (positionsEqual(selectedPos, pos)) {
        setSelectedPos(null);
        return;
      }
      const isTarget = legalTargets.some(
        (t) => t.row === pos.row && t.col === pos.col,
      );
      if (isTarget) {
        const nextGame = applyMove(game, { from: selectedPos, to: pos });
        setGame(nextGame);
        setSelectedPos(null);
        return;
      }
    }

    // Otherwise select if it belongs to the active side
    if (tappedPiece && tappedPiece.side === game.turn) {
      setSelectedPos(pos);
    } else {
      setSelectedPos(null);
    }
  };

  const handleUndo = () => {
    if (game.history.length === 0) return;
    setIsAutoPlaying(false);
    setReplayPly(null);
    setSelectedPos(null);
    setGame((prev) => undoLastMove(prev));
  };

  const handleEnterReplay = (targetPly?: number) => {
    setSelectedPos(null);
    setIsAutoPlaying(false);
    const ply =
      targetPly !== undefined
        ? Math.max(0, Math.min(targetPly, game.history.length))
        : game.history.length;
    setReplayPly(ply);
  };

  const handleExitReplay = () => {
    setIsAutoPlaying(false);
    setReplayPly(null);
  };

  const handleToggleAutoPlay = () => {
    if (!isReplaying) return;
    if (isAutoPlaying) {
      setIsAutoPlaying(false);
      return;
    }
    // If already at the final ply, restart playback from move 0
    if (replayPly >= game.history.length) {
      setReplayPly(0);
    }
    setIsAutoPlaying(true);
  };

  const handleConfirmDialog = () => {
    if (dialog === 'resign') {
      setGame((prev) => resignGame(prev, prev.turn));
      setSelectedPos(null);
    } else if (dialog === 'draw') {
      setGame((prev) => agreeDraw(prev));
      setSelectedPos(null);
    } else if (dialog === 'restart') {
      setGame(createInitialGame());
      setSelectedPos(null);
      setReplayPly(null);
      setIsAutoPlaying(false);
    } else if (dialog === 'resume_replay' && replayPly !== null) {
      setGame((prev) => truncateToPly(prev, replayPly));
      setReplayPly(null);
      setIsAutoPlaying(false);
      setSelectedPos(null);
    }
    setDialog(null);
  };

  const topSide: Side = flipped ? 'red' : 'black';
  const bottomSide: Side = flipped ? 'black' : 'red';

  const displayedTurn: Side = useMemo(() => {
    if (!isReplaying) return game.turn;
    if (replayPly === 0) return 'red';
    const rec = game.history[replayPly - 1];
    return rec ? (rec.side === 'red' ? 'black' : 'red') : 'red';
  }, [game.history, game.turn, isReplaying, replayPly]);

  const displayedCheckedSide: Side | null = useMemo(() => {
    if (!isReplaying) {
      return game.inCheck ? game.turn : null;
    }
    if (replayPly > 0 && game.history[replayPly - 1]?.isCheck) {
      return displayedTurn;
    }
    return null;
  }, [displayedTurn, game.history, game.inCheck, game.turn, isReplaying, replayPly]);

  const resultSummary = game.result ? getResultSummaryText(game.result) : null;

  const dialogConfig = useMemo(() => {
    const turnName = game.turn === 'red' ? '紅方' : '黑方';
    switch (dialog) {
      case 'resign':
        return {
          title: `${turnName}確認認輸？`,
          message: `確認後將判定${game.turn === 'red' ? '黑方' : '紅方'}獲勝，本局結束。`,
          confirmLabel: '確認認輸',
          destructive: true,
        };
      case 'draw':
        return {
          title: '雙方協議和棋？',
          message: '請確認紅黑雙方皆同意握手言和，結束本局。',
          confirmLabel: '同意和棋',
          destructive: false,
        };
      case 'restart':
        return {
          title: '重新開局？',
          message: '目前的對局進度與棋譜記錄將被清空並回到初始盤面。',
          confirmLabel: '重新開始',
          destructive: true,
        };
      case 'resume_replay':
        return {
          title: '從此步繼續對弈？',
          message: `將捨棄第 ${replayPly ?? 0} 步之後的 ${game.history.length - (replayPly ?? 0)} 步棋譜，並從此盤面繼續下棋。`,
          confirmLabel: '從此步續戰',
          destructive: false,
        };
      default:
        return null;
    }
  }, [dialog, game.history.length, game.turn, replayPly]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top App Bar */}
        <View style={[styles.headerBar, { width: contentWidth }]}>
          <View style={styles.brandRow}>
            <Text style={styles.appTitle}>雙人象棋</Text>
            <Text style={styles.roundBadge}>
              第 {Math.floor(displayedPly / 2) + 1} 回合
            </Text>
          </View>
          <View style={styles.modeBtns}>
            <Pressable
              style={[styles.pillBtn, faceToFace && styles.pillBtnActive]}
              onPress={() => setFaceToFace((v) => !v)}
            >
              <Text
                style={[styles.pillBtnText, faceToFace && styles.pillBtnTextActive]}
              >
                面對面
              </Text>
            </Pressable>
            <Pressable
              style={[styles.pillBtn, flipped && styles.pillBtnActive]}
              onPress={() => setFlipped((v) => !v)}
            >
              <Text
                style={[styles.pillBtnText, flipped && styles.pillBtnTextActive]}
              >
                翻轉
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Game Result or Repetition Banner */}
        {resultSummary && !isReplaying && (
          <View style={[styles.resultBanner, { width: contentWidth }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.resultTitle}>{resultSummary.title}</Text>
              <Text style={styles.resultSubtitle}>{resultSummary.subtitle}</Text>
            </View>
            <View style={styles.resultActions}>
              <Pressable
                style={styles.resultReplayBtn}
                onPress={() => handleEnterReplay(0)}
              >
                <Text style={styles.resultReplayText}>復盤</Text>
              </Pressable>
              <Pressable
                style={styles.resultNewBtn}
                onPress={() => {
                  setGame(createInitialGame());
                  setSelectedPos(null);
                }}
              >
                <Text style={styles.resultNewText}>再來一局</Text>
              </Pressable>
            </View>
          </View>
        )}

        {!game.result && !isReplaying && game.repetitionWarning && (
          <View style={[styles.warningBanner, { width: contentWidth }]}>
            <Text style={styles.warningText}>
              提醒：此局面已重複出現 3 次（請注意長將／長捉禁例，或雙方協議和棋）
            </Text>
          </View>
        )}

        {/* Top Player Bar */}
        <PlayerBar
          side={topSide}
          isActive={!game.result && displayedTurn === topSide}
          isInCheck={displayedCheckedSide === topSide}
          capturedPieces={topSide === 'red' ? capturedByRed : capturedByBlack}
          rotated={faceToFace}
          maxWidth={contentWidth}
        />

        {/* Interactive Xiangqi Board */}
        <XiangqiBoard
          board={displayedBoard}
          cellSize={cellSize}
          selectedPos={isReplaying ? null : selectedPos}
          legalTargets={legalTargets}
          lastMoveFrom={lastMove?.from ?? null}
          lastMoveTo={lastMove?.to ?? null}
          checkedSide={displayedCheckedSide}
          flipped={flipped}
          faceToFace={faceToFace}
          disabled={isReplaying || Boolean(game.result)}
          onCellPress={handleCellPress}
        />

        {/* Bottom Player Bar */}
        <PlayerBar
          side={bottomSide}
          isActive={!game.result && displayedTurn === bottomSide}
          isInCheck={displayedCheckedSide === bottomSide}
          capturedPieces={bottomSide === 'red' ? capturedByRed : capturedByBlack}
          maxWidth={contentWidth}
        />

        {/* Compact Chinese Notation Strip */}
        <View style={[styles.tickerCard, { width: contentWidth }]}>
          <Pressable
            style={styles.tickerLabelBtn}
            onPress={() => setMoveModalVisible(true)}
          >
            <Text style={styles.tickerLabel}>棋譜</Text>
          </Pressable>
          {game.history.length === 0 ? (
            <Text style={styles.tickerEmpty}>紅方先走 · 點擊棋子查看合法步</Text>
          ) : (
            <ScrollView
              ref={tickerRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tickerScroll}
            >
              {game.history.map((rec) => {
                const isCurrent = displayedPly === rec.ply;
                const roundPrefix =
                  rec.side === 'red' ? `${Math.floor((rec.ply - 1) / 2) + 1}.` : '';
                return (
                  <Pressable
                    key={rec.ply}
                    style={[styles.moveChip, isCurrent && styles.moveChipActive]}
                    onPress={() => handleEnterReplay(rec.ply)}
                  >
                    <Text
                      style={[
                        styles.moveChipText,
                        rec.side === 'red'
                          ? styles.moveChipRed
                          : styles.moveChipBlack,
                      ]}
                    >
                      {roundPrefix}
                      {rec.notation}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>

        {/* Replay Scrubber or Action Control Bar */}
        {isReplaying ? (
          <ReplayBar
            currentPly={replayPly}
            totalPlies={game.history.length}
            currentMove={lastMove}
            isPlaying={isAutoPlaying}
            maxWidth={contentWidth}
            onJump={(ply) => {
              setIsAutoPlaying(false);
              setReplayPly(Math.max(0, Math.min(ply, game.history.length)));
            }}
            onTogglePlay={handleToggleAutoPlay}
            onExitReplay={handleExitReplay}
            onResumeFromHere={() => setDialog('resume_replay')}
          />
        ) : (
          <View style={[styles.actionBar, { width: contentWidth }]}>
            <Pressable
              style={[
                styles.actionBtn,
                game.history.length === 0 && styles.actionBtnDisabled,
              ]}
              disabled={game.history.length === 0}
              onPress={handleUndo}
            >
              <Text style={styles.actionBtnText}>悔棋</Text>
            </Pressable>

            <Pressable
              style={[
                styles.actionBtn,
                Boolean(game.result) && styles.actionBtnDisabled,
              ]}
              disabled={Boolean(game.result)}
              onPress={() => setDialog('draw')}
            >
              <Text style={styles.actionBtnText}>求和</Text>
            </Pressable>

            <Pressable
              style={[
                styles.actionBtn,
                Boolean(game.result) && styles.actionBtnDisabled,
              ]}
              disabled={Boolean(game.result)}
              onPress={() => setDialog('resign')}
            >
              <Text style={[styles.actionBtnText, styles.dangerText]}>認輸</Text>
            </Pressable>

            <Pressable
              style={[
                styles.actionBtn,
                game.history.length === 0 && styles.actionBtnDisabled,
              ]}
              disabled={game.history.length === 0}
              onPress={() => handleEnterReplay(game.history.length)}
            >
              <Text style={[styles.actionBtnText, styles.goldText]}>復盤</Text>
            </Pressable>

            <Pressable
              style={styles.actionBtn}
              onPress={() => setMoveModalVisible(true)}
            >
              <Text style={styles.actionBtnText}>完整譜</Text>
            </Pressable>

            <Pressable
              style={styles.actionBtn}
              onPress={() => {
                if (game.history.length === 0 && !game.result) return;
                setDialog('restart');
              }}
            >
              <Text style={styles.actionBtnText}>重開</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      {/* Full Chinese Notation Modal */}
      <MoveListModal
        visible={moveModalVisible}
        history={game.history}
        activePly={displayedPly}
        onSelectPly={(ply) => handleEnterReplay(ply)}
        onClose={() => setMoveModalVisible(false)}
      />

      {/* Confirmation Modal */}
      {dialogConfig && (
        <ConfirmModal
          visible={dialog !== null}
          title={dialogConfig.title}
          message={dialogConfig.message}
          confirmLabel={dialogConfig.confirmLabel}
          destructive={dialogConfig.destructive}
          onConfirm={handleConfirmDialog}
          onCancel={() => setDialog(null)}
        />
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <XiangqiScreen />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    gap: 8,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  appTitle: {
    color: COLORS.textPrimary,
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  roundBadge: {
    color: COLORS.accentGold,
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: COLORS.bgCard,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    overflow: 'hidden',
  },
  modeBtns: {
    flexDirection: 'row',
    gap: 6,
  },
  pillBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  pillBtnActive: {
    backgroundColor: '#4A311D',
    borderColor: COLORS.borderGold,
  },
  pillBtnText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  pillBtnTextActive: {
    color: '#FEF3C7',
  },
  resultBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#3D2319',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: COLORS.borderGold,
    gap: 8,
  },
  resultTitle: {
    color: '#FDE68A',
    fontSize: 16,
    fontWeight: '800',
  },
  resultSubtitle: {
    color: COLORS.textPrimary,
    fontSize: 12,
    marginTop: 2,
  },
  resultActions: {
    flexDirection: 'row',
    gap: 6,
  },
  resultReplayBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#543A26',
    borderWidth: 1,
    borderColor: COLORS.borderGold,
  },
  resultReplayText: {
    color: '#FEF3C7',
    fontSize: 12,
    fontWeight: '700',
  },
  resultNewBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#B91C1C',
  },
  resultNewText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  warningBanner: {
    backgroundColor: '#422B14',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.replayAccent,
  },
  warningText: {
    color: '#FDE68A',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  tickerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgCard,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: 8,
    minHeight: 38,
  },
  tickerLabelBtn: {
    backgroundColor: '#3A2A20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  tickerLabel: {
    color: COLORS.accentGold,
    fontSize: 11,
    fontWeight: '800',
  },
  tickerEmpty: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  tickerScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  moveChip: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#221813',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  moveChipActive: {
    borderColor: COLORS.borderGold,
    backgroundColor: '#3D2B1D',
  },
  moveChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  moveChipRed: {
    color: '#FCA5A5',
  },
  moveChipBlack: {
    color: '#E5E7EB',
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
  },
  actionBtnDisabled: {
    opacity: 0.38,
  },
  actionBtnText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  dangerText: {
    color: '#F87171',
  },
  goldText: {
    color: COLORS.accentGold,
  },
});
