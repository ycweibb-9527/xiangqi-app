import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { ChessColor, ChessPieceType } from '../chess/types';

interface ChessPieceIconProps {
  type: ChessPieceType;
  color: ChessColor;
  size: number;
  rotated?: boolean;
}

/**
 * Crisp Staunton-style vector SVG chess pieces (consistent across iOS, Android, and Web).
 */
export const ChessPieceIcon: React.FC<ChessPieceIconProps> = ({
  type,
  color,
  size,
  rotated = false,
}) => {
  const isWhite = color === 'white';
  const fill = isWhite ? '#FFFDF5' : '#231F1D';
  const stroke = isWhite ? '#231A15' : '#141110';
  const detailStroke = isWhite ? '#231A15' : '#E5D2B3';
  const outerHalo = isWhite ? 'none' : '#E5D2B3';

  return (
    <View
      pointerEvents="none"
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ rotate: rotated ? '180deg' : '0deg' }],
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 45 45">
        {type === 'king' && (
          <G
            fill={fill}
            stroke={isWhite ? stroke : outerHalo}
            strokeWidth={isWhite ? 1.6 : 1.15}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d="M22.5 11.63V6M20 8h5" fill="none" stroke={isWhite ? stroke : '#E5D2B3'} strokeWidth={2} />
            <Path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
            <Path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
            <Path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none" stroke={detailStroke} strokeWidth={1.3} />
          </G>
        )}

        {type === 'queen' && (
          <G
            fill={fill}
            stroke={isWhite ? stroke : outerHalo}
            strokeWidth={isWhite ? 1.5 : 1.1}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Circle cx={6} cy={12} r={2.3} />
            <Circle cx={14} cy={9} r={2.3} />
            <Circle cx={22.5} cy={8} r={2.3} />
            <Circle cx={31} cy={9} r={2.3} />
            <Circle cx={39} cy={12} r={2.3} />
            <Path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
            <Path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
            <Path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke={detailStroke} strokeWidth={1.3} />
          </G>
        )}

        {type === 'rook' && (
          <G
            fill={fill}
            stroke={isWhite ? stroke : outerHalo}
            strokeWidth={isWhite ? 1.6 : 1.15}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
            <Path d="M34 14l-3 3H14l-3-3" />
            <Path d="M31 17v12.5H14V17" />
            <Path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
            <Path d="M14 17h17M14 29.5h17M12 35.5h21" fill="none" stroke={detailStroke} strokeWidth={1.2} />
          </G>
        )}

        {type === 'bishop' && (
          <G
            fill={fill}
            stroke={isWhite ? stroke : outerHalo}
            strokeWidth={isWhite ? 1.5 : 1.15}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.46 3-2 3-2z" />
            <Path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
            <Circle cx={22.5} cy={8} r={2.5} />
            <Path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" fill="none" stroke={detailStroke} strokeWidth={1.4} />
          </G>
        )}

        {type === 'knight' && (
          <G
            fill={fill}
            stroke={isWhite ? stroke : outerHalo}
            strokeWidth={isWhite ? 1.6 : 1.15}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
            <Path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
            <Circle cx={15} cy={15.5} r={1.1} fill={detailStroke} stroke="none" />
            <Path d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z" fill={detailStroke} opacity={isWhite ? 0.15 : 0.45} stroke="none" />
          </G>
        )}

        {type === 'pawn' && (
          <G
            fill={fill}
            stroke={isWhite ? stroke : outerHalo}
            strokeWidth={isWhite ? 1.6 : 1.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" />
            <Rect x={12} y={36} width={21} height={2.5} rx={1} fill="none" stroke={detailStroke} strokeWidth={1.1} />
          </G>
        )}
      </Svg>
    </View>
  );
};
