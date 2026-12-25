import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { formatChessTranscript } from '../chess/notation';
import { ChessMoveRecord } from '../chess/types';
import { COLORS } from '../theme/colors';

interface ChessMoveListModalProps {
  visible: boolean;
  history: ChessMoveRecord[];
  activePly: number;
  onSelectPly: (ply: number) => void;
  onClose: () => void;
}

export const ChessMoveListModal: React.FC<ChessMoveListModalProps> = ({
  visible,
  history,
  activePly,
  onSelectPly,
  onClose,
}) => {
  const [showPlainText, setShowPlainText] = useState(false);

  const rounds = useMemo(() => {
    const rows: { round: number; white?: ChessMoveRecord; black?: ChessMoveRecord }[] = [];
    for (let i = 0; i < history.length; i += 2) {
      rows.push({
        round: Math.floor(i / 2) + 1,
        white: history[i],
        black: history[i + 1],
      });
    }
    return rows;
  }, [history]);

  const transcript = useMemo(
    () => formatChessTranscript(history.map((m) => m.notation)),
    [history],
  );

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>西洋棋標準棋譜（SAN）</Text>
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
              <Text style={styles.emptySubText}>白方先走，落子後將自動記錄代數棋譜</Text>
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
                <Text style={[styles.colMove, styles.headerLabel]}>白方</Text>
                <Text style={[styles.colMove, styles.headerLabel]}>黑方</Text>
              </View>

              {rounds.map(({ round, white, black }) => (
                <View key={round} style={styles.tableRow}>
                  <Text style={styles.colRound}>{round}.</Text>
                  {white ? (
                    <Pressable
                      style={[
                        styles.colMove,
                        styles.moveCell,
                        activePly === white.ply && styles.moveCellActive,
                      ]}
                      onPress={() => {
                        onSelectPly(white.ply);
                        onClose();
                      }}
                    >
                      <Text style={styles.whiteMoveText}>{white.notation}</Text>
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
                      <Text style={styles.blackMoveText}>{black.notation}</Text>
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
  whiteMoveText: {
    color: '#FEF3C7',
    fontSize: 14,
    fontWeight: '700',
  },
  blackMoveText: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '700',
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
