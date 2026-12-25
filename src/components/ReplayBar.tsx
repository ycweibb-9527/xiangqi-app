import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MoveRecord } from '../engine/types';
import { COLORS } from '../theme/colors';

interface ReplayBarProps {
  currentPly: number;
  totalPlies: number;
  currentMove: MoveRecord | null;
  isPlaying: boolean;
  maxWidth: number;
  onJump: (ply: number) => void;
  onTogglePlay: () => void;
  onExitReplay: () => void;
  onResumeFromHere: () => void;
}

export const ReplayBar: React.FC<ReplayBarProps> = ({
  currentPly,
  totalPlies,
  currentMove,
  isPlaying,
  maxWidth,
  onJump,
  onTogglePlay,
  onExitReplay,
  onResumeFromHere,
}) => {
  const atStart = currentPly <= 0;
  const atEnd = currentPly >= totalPlies;

  return (
    <View style={[styles.container, { width: maxWidth }]}>
      <View style={styles.headerRow}>
        <View style={styles.tagRow}>
          <View style={styles.replayTag}>
            <Text style={styles.replayTagText}>復盤</Text>
          </View>
          <Text style={styles.plyText} numberOfLines={1}>
            {currentPly}/{totalPlies}
            {currentMove
              ? ` · ${currentMove.side === 'red' ? '紅' : '黑'} ${currentMove.notation}`
              : ' · 開局'}
          </Text>
        </View>
        <View style={styles.footerRow}>
          {currentPly < totalPlies && (
            <Pressable style={styles.resumeBtn} onPress={onResumeFromHere}>
              <Text style={styles.resumeBtnText}>此步續戰</Text>
            </Pressable>
          )}
          <Pressable style={styles.exitBtn} onPress={onExitReplay}>
            <Text style={styles.exitBtnText}>返回對局</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.controlsRow}>
        <Pressable
          style={[styles.stepBtn, atStart && styles.btnDisabled]}
          disabled={atStart}
          onPress={() => onJump(0)}
        >
          <Text style={styles.stepBtnText}>|◀</Text>
        </Pressable>
        <Pressable
          style={[styles.stepBtn, atStart && styles.btnDisabled]}
          disabled={atStart}
          onPress={() => onJump(currentPly - 1)}
        >
          <Text style={styles.stepBtnText}>◀ 上步</Text>
        </Pressable>
        <Pressable
          style={[styles.playBtn, totalPlies === 0 && styles.btnDisabled]}
          disabled={totalPlies === 0}
          onPress={onTogglePlay}
        >
          <Text style={styles.playBtnText}>{isPlaying ? '⏸ 暫停' : '▶ 自動播放'}</Text>
        </Pressable>
        <Pressable
          style={[styles.stepBtn, atEnd && styles.btnDisabled]}
          disabled={atEnd}
          onPress={() => onJump(currentPly + 1)}
        >
          <Text style={styles.stepBtnText}>下步 ▶</Text>
        </Pressable>
        <Pressable
          style={[styles.stepBtn, atEnd && styles.btnDisabled]}
          disabled={atEnd}
          onPress={() => onJump(totalPlies)}
        >
          <Text style={styles.stepBtnText}>▶|</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1.5,
    borderColor: COLORS.replayAccent,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  replayTag: {
    backgroundColor: COLORS.replayAccent,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  replayTagText: {
    color: '#FFFBEB',
    fontSize: 11,
    fontWeight: '800',
  },
  plyText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  stepBtn: {
    backgroundColor: '#3A2A20',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
  },
  playBtn: {
    flex: 1,
    backgroundColor: '#92400E',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    alignItems: 'center',
  },
  stepBtnText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  playBtnText: {
    color: '#FEF3C7',
    fontSize: 12,
    fontWeight: '800',
  },
  btnDisabled: {
    opacity: 0.35,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 5,
  },
  resumeBtn: {
    backgroundColor: '#1E4E3D',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.accentJade,
  },
  resumeBtnText: {
    color: '#ECFDF5',
    fontSize: 11,
    fontWeight: '700',
  },
  exitBtn: {
    backgroundColor: '#3A2A20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  exitBtnText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
});
