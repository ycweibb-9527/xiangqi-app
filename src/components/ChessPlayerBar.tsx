import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChessColor, ChessPiece } from '../chess/types';
import { COLORS } from '../theme/colors';
import { ChessPieceIcon } from './ChessPieceIcon';

interface ChessPlayerBarProps {
  color: ChessColor;
  isActive: boolean;
  isInCheck: boolean;
  capturedPieces: ChessPiece[];
  rotated?: boolean;
  maxWidth: number;
}

export const ChessPlayerBar: React.FC<ChessPlayerBarProps> = ({
  color,
  isActive,
  isInCheck,
  capturedPieces,
  rotated = false,
  maxWidth,
}) => {
  const isWhite = color === 'white';
  const title = isWhite ? '白方' : '黑方';

  return (
    <View
      style={[
        styles.container,
        { width: maxWidth },
        isActive && styles.containerActive,
        isInCheck && styles.containerCheck,
        rotated && styles.rotated,
      ]}
    >
      <View style={styles.leftRow}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: isWhite ? '#4A3628' : '#E5D2B3' },
          ]}
        >
          <ChessPieceIcon type="king" color={color} size={24} />
        </View>
        <View>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            {isActive && (
              <View style={[styles.badge, isWhite ? styles.badgeWhite : styles.badgeDark]}>
                <Text
                  style={[
                    styles.badgeText,
                    isWhite && styles.badgeTextDark,
                  ]}
                >
                  輪到落子
                </Text>
              </View>
            )}
            {isInCheck && (
              <View style={styles.checkBadge}>
                <Text style={styles.checkBadgeText}>被將軍</Text>
              </View>
            )}
          </View>
          <Text style={styles.subText}>
            {capturedPieces.length > 0 ? `已吃 ${capturedPieces.length} 子` : '尚未吃子'}
          </Text>
        </View>
      </View>

      <View style={styles.capturedWrap}>
        {capturedPieces.slice(-9).map((p) => (
          <View
            key={p.id}
            style={[
              styles.miniChip,
              { backgroundColor: p.color === 'white' ? '#4A3628' : '#EAD9BD' },
            ]}
          >
            <ChessPieceIcon type={p.type} color={p.color} size={17} />
          </View>
        ))}
        {capturedPieces.length > 9 && (
          <Text style={styles.moreText}>+{capturedPieces.length - 9}</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.bgCard,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  containerActive: {
    backgroundColor: COLORS.bgCardActive,
    borderColor: COLORS.borderGold,
  },
  containerCheck: {
    borderColor: COLORS.checkGlow,
  },
  rotated: {
    transform: [{ rotate: '180deg' }],
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: COLORS.borderGold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  subText: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 1,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
  },
  badgeWhite: {
    backgroundColor: '#F3E8D2',
  },
  badgeDark: {
    backgroundColor: '#374151',
  },
  badgeText: {
    color: '#FEF3C7',
    fontSize: 10,
    fontWeight: '700',
  },
  badgeTextDark: {
    color: '#231A15',
  },
  checkBadge: {
    backgroundColor: COLORS.checkGlow,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
  },
  checkBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  capturedWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    maxWidth: '48%',
    gap: 3,
  },
  miniChip: {
    width: 21,
    height: 21,
    borderRadius: 10.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 2,
  },
});
