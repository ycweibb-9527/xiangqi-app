import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { getPieceLabel } from '../engine/board';
import { Piece } from '../engine/types';
import { COLORS } from '../theme/colors';

interface PieceTokenProps {
  piece: Piece;
  size: number;
  selected?: boolean;
  isLastMove?: boolean;
  isCapturable?: boolean;
  isCheckedGeneral?: boolean;
  rotated?: boolean;
}

const SERIF_FONT = Platform.select({
  ios: 'Songti TC',
  android: 'serif',
  default: 'Noto Serif TC, PMingLiU, Georgia, serif',
});

export const PieceToken: React.FC<PieceTokenProps> = ({
  piece,
  size,
  selected = false,
  isLastMove = false,
  isCapturable = false,
  isCheckedGeneral = false,
  rotated = false,
}) => {
  const isRed = piece.side === 'red';
  const inkColor = isRed ? COLORS.pieceRed : COLORS.pieceBlack;
  const rimColor = isRed ? COLORS.pieceRimRed : COLORS.pieceRimBlack;
  const innerSize = Math.round(size * 0.82);
  const fontSize = Math.round(size * 0.54);

  return (
    <View
      pointerEvents="none"
      style={[
        styles.outer,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: isCheckedGeneral
            ? COLORS.checkGlow
            : selected
              ? COLORS.selectedRing
              : isCapturable
                ? COLORS.captureRing
                : isLastMove
                  ? COLORS.lastMoveHighlight
                  : rimColor,
          borderWidth: selected || isCheckedGeneral || isCapturable ? 2.5 : 1.8,
          backgroundColor: selected ? COLORS.pieceFaceSelected : COLORS.pieceFace,
          transform: [
            { scale: selected ? 1.1 : 1 },
            { rotate: rotated ? '180deg' : '0deg' },
          ],
        },
        selected && styles.selectedShadow,
        isCheckedGeneral && styles.checkShadow,
      ]}
    >
      <View
        style={[
          styles.innerRing,
          {
            width: innerSize,
            height: innerSize,
            borderRadius: innerSize / 2,
            borderColor: inkColor,
          },
        ]}
      >
        <Text
          style={[
            styles.label,
            {
              color: inkColor,
              fontSize,
              lineHeight: Math.round(fontSize * 1.12),
              fontFamily: SERIF_FONT,
            },
          ]}
          numberOfLines={1}
        >
          {getPieceLabel(piece)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.38,
    shadowRadius: 3,
    elevation: 4,
  },
  selectedShadow: {
    shadowColor: COLORS.selectedRing,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.85,
    shadowRadius: 8,
    elevation: 9,
  },
  checkShadow: {
    shadowColor: COLORS.checkGlow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.95,
    shadowRadius: 10,
    elevation: 10,
  },
  innerRing: {
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.92,
  },
  label: {
    fontWeight: '700',
    textAlign: 'center',
    includeFontPadding: false,
  },
});
