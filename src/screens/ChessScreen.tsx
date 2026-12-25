import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { chessPosEqual } from '../chess/board';
import {
  agreeChessDraw,
  applyChessMove,
  createInitialChessGame,
  getCapturedChessPieces,
  getChessBoardAtPly,
  getChessResultSummary,
  resignChessGame,
  truncateChessToPly,
  undoLastChessMove,
} from '../chess/game';
import { getLegalChessTargets, isPawnPromotionMove } from '../chess/rules';
import {
  ChessColor,
  ChessGameState,
  ChessPos,
  PromotionPieceType,
} from '../chess/types';
import { ChessBoardView } from '../components/ChessBoardView';
import { ChessMoveListModal } from '../components/ChessMoveListModal';
import { ChessPlayerBar } from '../components/ChessPlayerBar';
import { ConfirmModal } from '../components/ConfirmModal';
import { PromotionModal } from '../components/PromotionModal';
import { ReplayBar } from '../components/ReplayBar';
import { COLORS } from '../theme/colors';

type DialogType = 'resign' | 'draw' | 'restart' | 'resume_replay' | null;

interface ChessScreenProps {
  game: ChessGameState;
  setGame: React.Dispatch<React.SetStateAction<ChessGameState>>;
  onBackHome: () => void;
}

export const ChessScreen: React.FC<ChessScreenProps> = ({
  game,
  setGame,
  onBackHome,
}) => {
  const { width, height } = useWindowDimensions();

  const [selectedPos, setSelectedPos] = useState<ChessPos | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{
    from: ChessPos;
    to: ChessPos;
  } | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [faceToFace, setFaceToFace] = useState(false);

  const [replayPly, setReplayPly] = useState<number | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [moveModalVisible, setMoveModalVisible] = useState(false);
  const [dialog, setDialog] = useState<DialogType>(null);

  const tickerRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const isReplaying = replayPly !== null;
  const displayedPly = isReplaying ? replayPly : game.history.length;

  const displayedBoard = useMemo(
    () => (isReplaying ? getChessBoardAtPly(game, replayPly) : game.board),
    [game, isReplaying, replayPly],
  );

  const lastMove = useMemo(() => {
    if (displayedPly <= 0) return null;
    return game.history[displayedPly - 1] ?? null;
  }, [game.history, displayedPly]);

  const legalTargets = useMemo(() => {
    if (isReplaying || game.result || !selectedPos) return [];
    const piece = game.board[selectedPos.row]?.[selectedPos.col];
    if (!piece || piece.color !== game.turn) return [];
    return getLegalChessTargets(
      game.board,
      selectedPos,
      game.castling,
      game.enPassantTarget,
    );
  }, [
    game.board,
    game.castling,
    game.enPassantTarget,
    game.result,
    game.turn,
    isReplaying,
    selectedPos,
  ]);

  const { capturedByWhite, capturedByBlack } = useMemo(
    () => getCapturedChessPieces(game.history, displayedPly),
    [game.history, displayedPly],
  );

  const squareSize = useMemo(() => {
    const horizontalBudget = Math.min(width - 28, 480);
    const verticalBudget = height - 305;
    const byWidth = Math.floor((horizontalBudget - 12) / 8);
    const byHeight = Math.floor((verticalBudget - 12) / 8);
    return Math.max(36, Math.min(56, byWidth, byHeight));
  }, [width, height]);

  const contentWidth = squareSize * 8 + 12;

  useEffect(() => {
    if (!isReplaying || !isAutoPlaying) return;
    if (replayPly >= game.history.length) {
      setIsAutoPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setReplayPly((prev) => {
        if (prev === null || prev >= game.history.length) return prev;
        return prev + 1;
      });
    }, 1050);
    return () => clearTimeout(timer);
  }, [isReplaying, isAutoPlaying, replayPly, game.history.length]);

  useEffect(() => {
    if (!isReplaying && game.history.length > 0) {
      tickerRef.current?.scrollToEnd({ animated: true });
    }
  }, [game.history.length, isReplaying]);

  const handleSquarePress = (pos: ChessPos) => {
    if (isReplaying || game.result) return;
    const tapped = game.board[pos.row][pos.col];

    if (selectedPos) {
      if (chessPosEqual(selectedPos, pos)) {
        setSelectedPos(null);
        return;
      }
      const isTarget = legalTargets.some(
        (t) => t.row === pos.row && t.col === pos.col,
      );
      if (isTarget) {
        if (isPawnPromotionMove(game.board, selectedPos, pos)) {
          setPendingPromotion({ from: selectedPos, to: pos });
          return;
        }
        setGame((prev) => applyChessMove(prev, { from: selectedPos, to: pos }));
        setSelectedPos(null);
        return;
      }
    }

    if (tapped && tapped.color === game.turn) {
      setSelectedPos(pos);
    } else {
      setSelectedPos(null);
    }
  };

  const handleSelectPromotion = (promotion: PromotionPieceType) => {
    if (!pendingPromotion) return;
    setGame((prev) =>
      applyChessMove(prev, {
        from: pendingPromotion.from,
        to: pendingPromotion.to,
        promotion,
      }),
    );
    setPendingPromotion(null);
    setSelectedPos(null);
  };

  const handleUndo = () => {
    if (game.history.length === 0) return;
    setIsAutoPlaying(false);
    setReplayPly(null);
    setSelectedPos(null);
    setGame((prev) => undoLastChessMove(prev));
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
    if (replayPly >= game.history.length) {
      setReplayPly(0);
    }
    setIsAutoPlaying(true);
  };

  const handleConfirmDialog = () => {
    if (dialog === 'resign') {
      setGame((prev) => resignChessGame(prev, prev.turn));
      setSelectedPos(null);
    } else if (dialog === 'draw') {
      setGame((prev) => agreeChessDraw(prev));
      setSelectedPos(null);
    } else if (dialog === 'restart') {
      setGame(createInitialChessGame());
      setSelectedPos(null);
      setReplayPly(null);
      setIsAutoPlaying(false);
    } else if (dialog === 'resume_replay' && replayPly !== null) {
      setGame((prev) => truncateChessToPly(prev, replayPly));
      setReplayPly(null);
      setIsAutoPlaying(false);
      setSelectedPos(null);
    }
    setDialog(null);
  };

  const topColor: ChessColor = flipped ? 'white' : 'black';
  const bottomColor: ChessColor = flipped ? 'black' : 'white';

  const displayedTurn: ChessColor = useMemo(() => {
    if (!isReplaying) return game.turn;
    if (replayPly === 0) return 'white';
    const rec = game.history[replayPly - 1];
    return rec ? (rec.color === 'white' ? 'black' : 'white') : 'white';
  }, [game.history, game.turn, isReplaying, replayPly]);

  const displayedCheckedColor: ChessColor | null = useMemo(() => {
    if (!isReplaying) {
      return game.inCheck ? game.turn : null;
    }
    if (replayPly > 0 && game.history[replayPly - 1]?.isCheck) {
      return displayedTurn;
    }
    return null;
  }, [displayedTurn, game.history, game.inCheck, game.turn, isReplaying, replayPly]);

  const resultSummary = game.result ? getChessResultSummary(game.result) : null;

  const dialogConfig = useMemo(() => {
    const turnName = game.turn === 'white' ? '白方' : '黑方';
    switch (dialog) {
      case 'resign':
        return {
          title: `${turnName}確認認輸？`,
          message: `確認後將判定${game.turn === 'white' ? '黑方' : '白方'}獲勝，本局結束。`,
          confirmLabel: '確認認輸',
          destructive: true,
        };
      case 'draw':
        return {
          title: '雙方協議和棋？',
          message: '請確認黑白雙方皆同意握手言和，結束本局。',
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
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Top App Bar */}
      <View style={[styles.headerBar, { width: contentWidth }]}>
        <View style={styles.brandRow}>
          <Pressable style={styles.backBtn} onPress={onBackHome}>
            <Text style={styles.backBtnText}>← 選單</Text>
          </Pressable>
          <Text style={styles.appTitle}>西洋棋</Text>
          <Text style={styles.roundBadge}>
            第 {Math.floor(displayedPly / 2) + 1} 回合
          </Text>
        </View>
        <View style={styles.modeBtns}>
          <Pressable
            style={[styles.pillBtn, faceToFace && styles.pillBtnActive]}
            onPress={() => setFaceToFace((v) => !v)}
          >
            <Text style={[styles.pillBtnText, faceToFace && styles.pillBtnTextActive]}>
              面對面
            </Text>
          </Pressable>
          <Pressable
            style={[styles.pillBtn, flipped && styles.pillBtnActive]}
            onPress={() => setFlipped((v) => !v)}
          >
            <Text style={[styles.pillBtnText, flipped && styles.pillBtnTextActive]}>
              翻轉
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Result Banner */}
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
                setGame(createInitialChessGame());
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
            提醒：此局面已重複出現 3 次（雙方可依三次重複規則協議和棋）
          </Text>
        </View>
      )}

      {/* Top Player Bar */}
      <ChessPlayerBar
        color={topColor}
        isActive={!game.result && displayedTurn === topColor}
        isInCheck={displayedCheckedColor === topColor}
        capturedPieces={topColor === 'white' ? capturedByWhite : capturedByBlack}
        rotated={faceToFace}
        maxWidth={contentWidth}
      />

      {/* Interactive 8x8 Chess Board */}
      <ChessBoardView
        board={displayedBoard}
        squareSize={squareSize}
        selectedPos={isReplaying ? null : selectedPos}
        legalTargets={legalTargets}
        lastMoveFrom={lastMove?.from ?? null}
        lastMoveTo={lastMove?.to ?? null}
        checkedColor={displayedCheckedColor}
        flipped={flipped}
        faceToFace={faceToFace}
        disabled={isReplaying || Boolean(game.result)}
        onSquarePress={handleSquarePress}
      />

      {/* Bottom Player Bar */}
      <ChessPlayerBar
        color={bottomColor}
        isActive={!game.result && displayedTurn === bottomColor}
        isInCheck={displayedCheckedColor === bottomColor}
        capturedPieces={bottomColor === 'white' ? capturedByWhite : capturedByBlack}
        maxWidth={contentWidth}
      />

      {/* Compact SAN Move Ticker */}
      <View style={[styles.tickerCard, { width: contentWidth }]}>
        <Pressable
          style={styles.tickerLabelBtn}
          onPress={() => setMoveModalVisible(true)}
        >
          <Text style={styles.tickerLabel}>棋譜</Text>
        </Pressable>
        {game.history.length === 0 ? (
          <Text style={styles.tickerEmpty}>白方先走 · 點擊棋子查看合法步</Text>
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
                rec.color === 'white' ? `${Math.floor((rec.ply - 1) / 2) + 1}.` : '';
              return (
                <Pressable
                  key={rec.ply}
                  style={[styles.moveChip, isCurrent && styles.moveChipActive]}
                  onPress={() => handleEnterReplay(rec.ply)}
                >
                  <Text
                    style={[
                      styles.moveChipText,
                      rec.color === 'white'
                        ? styles.moveChipWhite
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

      {/* Replay Bar or Action Controls */}
      {isReplaying ? (
        <ReplayBar
          currentPly={replayPly}
          totalPlies={game.history.length}
          moveSummary={
            lastMove
              ? `${lastMove.color === 'white' ? '白' : '黑'} ${lastMove.notation}`
              : '開局'
          }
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

      {/* Pawn Promotion Picker */}
      <PromotionModal
        visible={pendingPromotion !== null}
        color={game.turn}
        onSelect={handleSelectPromotion}
        onCancel={() => setPendingPromotion(null)}
      />

      {/* SAN Notation Modal */}
      <ChessMoveListModal
        visible={moveModalVisible}
        history={game.history}
        activePly={displayedPly}
        onSelectPly={(ply) => handleEnterReplay(ply)}
        onClose={() => setMoveModalVisible(false)}
      />

      {/* Confirmation Dialog */}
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
    </ScrollView>
  );
};

const styles = StyleSheet.create({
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
    paddingHorizontal: 2,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  backBtnText: {
    color: COLORS.accentGold,
    fontSize: 12,
    fontWeight: '700',
  },
  appTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  roundBadge: {
    color: COLORS.accentGold,
    fontSize: 11,
    fontWeight: '700',
    backgroundColor: COLORS.bgCard,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    overflow: 'hidden',
  },
  modeBtns: {
    flexDirection: 'row',
    gap: 5,
  },
  pillBtn: {
    paddingHorizontal: 9,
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
  moveChipWhite: {
    color: '#FEF3C7',
  },
  moveChipBlack: {
    color: '#D1D5DB',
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
