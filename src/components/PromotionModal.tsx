import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { ChessColor, PromotionPieceType } from '../chess/types';
import { COLORS } from '../theme/colors';
import { ChessPieceIcon } from './ChessPieceIcon';

interface PromotionModalProps {
  visible: boolean;
  color: ChessColor;
  onSelect: (piece: PromotionPieceType) => void;
  onCancel: () => void;
}

const OPTIONS: { type: PromotionPieceType; label: string; code: string }[] = [
  { type: 'queen', label: '皇后', code: 'Q' },
  { type: 'rook', label: '城堡', code: 'R' },
  { type: 'bishop', label: '主教', code: 'B' },
  { type: 'knight', label: '騎士', code: 'N' },
];

export const PromotionModal: React.FC<PromotionModalProps> = ({
  visible,
  color,
  onSelect,
  onCancel,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>兵升變（選擇升變棋子）</Text>
          <View style={styles.grid}>
            {OPTIONS.map((opt) => (
              <Pressable
                key={opt.type}
                style={styles.choiceBtn}
                onPress={() => onSelect(opt.type)}
              >
                <View
                  style={[
                    styles.iconWrap,
                    { backgroundColor: color === 'white' ? '#5C4332' : '#EAD9BD' },
                  ]}
                >
                  <ChessPieceIcon type={opt.type} color={color} size={42} />
                </View>
                <Text style={styles.choiceLabel}>
                  {opt.label} ({opt.code})
                </Text>
              </Pressable>
            ))}
          </View>
          <Pressable style={styles.cancelBtn} onPress={onCancel}>
            <Text style={styles.cancelText}>取消此步</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 6, 4, 0.76)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: COLORS.bgHeader,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: COLORS.borderGold,
    gap: 14,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  choiceBtn: {
    width: '47%',
    backgroundColor: COLORS.bgCard,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: 6,
  },
  iconWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  choiceLabel: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  cancelBtn: {
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#3A2A20',
  },
  cancelText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
});
