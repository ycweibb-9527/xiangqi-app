import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getPieceLabel } from '../engine/board';
import { Piece, Side } from '../engine/types';
import { COLORS } from '../theme/colors';

interface PlayerBarProps {
  side: Side;
  isActive: boolean;
  isInCheck: boolean;
  capturedPieces: Piece[];
  rotated?: boolean;
  maxWidth: number;
}

export const PlayerBar: React.FC<PlayerBarProps> = ({
  side,
  isActive,
  isInCheck,
  capturedPieces,
  rotated = false,
  maxWidth,
}) => {
  const isRed = side === 'red';
  const title = isRed ? '紅方' : '黑方';
  const emblem = isRed ? '帥' : '將';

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
            {
              borderColor: isRed ? COLORS.pieceRed : COLORS.pieceBlack,
              backgroundColor: COLORS.pieceFace,
            },
          ]}
        >
          <Text
            style={[
              styles.avatarText,
              { color: isRed ? COLORS.pieceRed : COLORS.pieceBlack },
            ]}
          >
            {emblem}
          </Text>
        </View>
        <View>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{title}</Text>
            {isActive && (
              <View style={[styles.badge, isRed ? styles.badgeRed : styles.badgeDark]}>
                <Text style={styles.badgeText}>輪到落子</Text>
              </View>
            )}
            {isInCheck && (
              <View style={styles.checkBadge}>
                <Text style={styles.checkBadgeText}>被將軍</Text>
              </View>
            )}
          </View>
          <Text style={styles.subText}>
            {capturedPieces.length > 0
              ? `已吃 ${capturedPieces.length} 子`
              : '尚未吃子'}
          </Text>
        </View>
      </View>

      <View style={styles.capturedWrap}>
        {capturedPieces.slice(-9).map((p) => {
          const capturedIsRed = p.side === 'red';
          return (
            <View key={p.id} style={styles.miniChip}>
              <Text
                style={[
                  styles.miniChipText,
                  { color: capturedIsRed ? COLORS.pieceRed : COLORS.pieceBlack },
                ]}
              >
                {getPieceLabel(p)}
              </Text>
            </View>
          );
        })}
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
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
  badgeRed: {
    backgroundColor: '#7F1D1D',
  },
  badgeDark: {
    backgroundColor: '#374151',
  },
  badgeText: {
    color: '#FEF3C7',
    fontSize: 10,
    fontWeight: '700',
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
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.pieceFace,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  moreText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 2,
  },
});
