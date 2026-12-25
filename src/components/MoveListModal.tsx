import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { formatGameTranscript } from '../engine/notation';
import { MoveRecord } from '../engine/types';
import { COLORS } from '../theme/colors';

interface MoveListModalProps {
  visible: boolean;
  history: MoveRecord[];
  activePly: number;
  onSelectPly: (ply: number) => void;
  onClose: () => void;
}

export const MoveListModal: React.FC<MoveListModalProps> = ({
  visible,
  history,
  activePly,
  onSelectPly,
  onClose,
}) => {
  const [showPlainText, setShowPlainText] = useState(false);

  const rounds = useMemo(() => {
    const rows: { round: number; red?: MoveRecord; black?: MoveRecord }[] = [];
    for (let i = 0; i < history.length; i += 2) {
      rows.push({
        round: Math.floor(i / 2) + 1,
        red: history[i],
        black: history[i + 1],
      });
    }
    return rows;
  }, [history]);

  const transcript = useMemo(
    () => formatGameTranscript(history.map((m) => m.notation)),
    [history],
  );

  const formatBadge = (rec: MoveRecord) => {
    if (rec.isCheckmate) return ' 殺';
    if (rec.isStalemate) return ' 困';
    if (rec.isCheck) return ' 將';
    return '';
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>中文標準棋譜</Text>
              <Text style={styles.subtitle}>
                共 {history.length} 步 · 點擊任意著法可跳轉復盤
              </Text>
            </View>
            <View style={styles.headerActions}>
              <Pressable
                style={styles.toggleBtn}
                onPress={() => setShowPlainText((v) => !v)}
              >
                <Text style={styles.toggleBtnText}>
                  {showPlainText ? '表格檢視' : '純文字譜'}
                </Text>
              </Pressable>
              <Pressable style={styles.closeBtn} onPress={onClose}>
                <Text style={styles.closeBtnText}>關閉</Text>
              </Pressable>
            </View>
          </View>

          {history.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>尚未開始行棋</Text>
              <Text style={styles.emptySubText}>紅方先走，落子後將自動記錄中文棋譜</Text>
            </View>
          ) : showPlainText ? (
            <ScrollView style={styles.scroll} contentContainerStyle={styles.plainBox}>
              <Text selectable style={styles.plainText}>
                {transcript}
              </Text>
            </ScrollView>
          ) : (
            <ScrollView style={styles.scroll} contentContainerStyle={styles.tableBody}>
              <Pressable
                style={[styles.startRow, activePly === 0 && styles.moveCellActive]}
                onPress={() => {
                  onSelectPly(0);
                  onClose();
                }}
              >
                <Text style={styles.startRowText}>開局初始盤面（第 0 步）</Text>
              </Pressable>

              <View style={styles.tableHeader}>
                <Text style={[styles.colRound, styles.headerLabel]}>回合</Text>
                <Text style={[styles.colMove, styles.headerLabel]}>紅方</Text>
                <Text style={[styles.colMove, styles.headerLabel]}>黑方</Text>
              </View>

              {rounds.map(({ round, red, black }) => (
                <View key={round} style={styles.tableRow}>
                  <Text style={styles.colRound}>{round}.</Text>
                  {red ? (
                    <Pressable
                      style={[
                        styles.colMove,
                        styles.moveCell,
                        activePly === red.ply && styles.moveCellActive,
                      ]}
                      onPress={() => {
                        onSelectPly(red.ply);
                        onClose();
                      }}
                    >
                      <Text style={styles.redMoveText}>
                        {red.notation}
                        <Text style={styles.flagText}>{formatBadge(red)}</Text>
                      </Text>
                    </Pressable>
                  ) : (
                    <View style={styles.colMove} />
                  )}

                  {black ? (
                    <Pressable
                      style={[
                        styles.colMove,
                        styles.moveCell,
                        activePly === black.ply && styles.moveCellActive,
                      ]}
                      onPress={() => {
                        onSelectPly(black.ply);
                        onClose();
                      }}
                    >
                      <Text style={styles.blackMoveText}>
                        {black.notation}
                        <Text style={styles.flagText}>{formatBadge(black)}</Text>
                      </Text>
                    </Pressable>
                  ) : (
                    <View style={styles.colMove} />
                  )}
                </View>
              ))}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 6, 4, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  sheet: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '80%',
    backgroundColor: COLORS.bgHeader,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.borderGold,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    backgroundColor: COLORS.bgCard,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
  },
  subtitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#3A2A20',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  toggleBtnText: {
    color: COLORS.accentGold,
    fontSize: 12,
    fontWeight: '700',
  },
  closeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#542A23',
  },
  closeBtnText: {
    color: COLORS.textPrimary,
    fontSize: 12,
    fontWeight: '700',
  },
  scroll: {
    maxHeight: 420,
  },
  tableBody: {
    padding: 12,
    gap: 6,
  },
  startRow: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    marginBottom: 4,
  },
  startRowText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  headerLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  colRound: {
    width: 40,
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  colMove: {
    flex: 1,
  },
  moveCell: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  moveCellActive: {
    borderColor: COLORS.borderGold,
    backgroundColor: '#3F2E20',
  },
  redMoveText: {
    color: '#FCA5A5',
    fontSize: 14,
    fontWeight: '700',
  },
  blackMoveText: {
    color: '#E5E7EB',
    fontSize: 14,
    fontWeight: '700',
  },
  flagText: {
    color: COLORS.accentGold,
    fontSize: 11,
    fontWeight: '800',
  },
  emptyBox: {
    paddingVertical: 44,
    alignItems: 'center',
    gap: 6,
  },
  emptyText: {
    color: COLORS.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  emptySubText: {
    color: COLORS.textMuted,
    fontSize: 12,
  },
  plainBox: {
    padding: 16,
  },
  plainText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    lineHeight: 24,
    fontFamily: 'monospace',
  },
});
