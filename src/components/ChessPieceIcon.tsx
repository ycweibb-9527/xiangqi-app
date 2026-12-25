import React, { useId } from 'react';
import { View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { ChessColor, ChessPieceType } from '../chess/types';

interface ChessPieceIconProps {
  type: ChessPieceType;
  color: ChessColor;
  size: number;
  rotated?: boolean;
}

/**
 * Realistic 3D-shaded Staunton wooden/ivory SVG chess pieces.
 * Uses turned pedestal bases, collar rings, directional cylindrical/spherical
 * gradients, specular highlights, and grounded board shadows.
 */
export const ChessPieceIcon: React.FC<ChessPieceIconProps> = ({
  type,
  color,
  size,
  rotated = false,
}) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const isWhite = color === 'white';

  const bodyGradId = `body-${uid}`;
  const baseGradId = `base-${uid}`;
  const orbGradId = `orb-${uid}`;

  // Palette tuned for luxury turned boxwood/ivory (White) and polished ebony/rosewood (Black)
  const outline = isWhite ? '#4A311D' : '#0E0B09';
  const rimHighlight = isWhite ? 'rgba(255, 255, 255, 0.78)' : 'rgba(232, 212, 182, 0.42)';
  const grooveLine = isWhite ? '#8C6742' : '#57493E';
  const darkDetail = isWhite ? '#5C3D23' : '#D9C3A3';
  const outerContourWidth = isWhite ? 2.1 : 1.9;

  const renderPedestal = (narrow = false) => {
    if (narrow) {
      return (
        <G>
          {/* Upper stepped collar molding */}
          <Path
            d="M 30 78 C 30 74.5 34 72 39 71.5 L 61 71.5 C 66 72 70 74.5 70 78 Z"
            fill={`url(#${baseGradId})`}
            stroke={outline}
            strokeWidth={outerContourWidth}
            strokeLinejoin="round"
          />
          {/* Wide weighted Staunton plinth */}
          <Path
            d="M 24 86 C 24 81.5 27.5 78.5 33 78 L 67 78 C 72.5 78.5 76 81.5 76 86 C 76 88.8 73.5 90 69.5 90 L 30.5 90 C 26.5 90 24 88.8 24 86 Z"
            fill={`url(#${baseGradId})`}
            stroke={outline}
            strokeWidth={outerContourWidth}
            strokeLinejoin="round"
          />
          {/* Turned lathe highlight lines */}
          <Path
            d="M 29 85.5 C 38 83.8 62 83.8 71 85.5"
            fill="none"
            stroke={rimHighlight}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          <Path
            d="M 33 77.5 C 41 76.2 59 76.2 67 77.5"
            fill="none"
            stroke={grooveLine}
            strokeWidth={1.2}
            strokeLinecap="round"
          />
        </G>
      );
    }

    return (
      <G>
        {/* Upper stepped collar molding */}
        <Path
          d="M 26 77.5 C 26 73.5 30.5 71 36 70.5 L 64 70.5 C 69.5 71 74 73.5 74 77.5 Z"
          fill={`url(#${baseGradId})`}
          stroke={outline}
          strokeWidth={outerContourWidth}
          strokeLinejoin="round"
        />
        {/* Wide weighted Staunton plinth */}
        <Path
          d="M 20 86 C 20 81 24 78 30 77.5 L 70 77.5 C 76 78 80 81 80 86 C 80 89 77 90 73 90 L 27 90 C 23 90 20 89 20 86 Z"
          fill={`url(#${baseGradId})`}
          stroke={outline}
          strokeWidth={outerContourWidth}
          strokeLinejoin="round"
        />
        {/* Turned lathe highlight & groove rings */}
        <Path
          d="M 25.5 85.5 C 36 83.5 64 83.5 74.5 85.5"
          fill="none"
          stroke={rimHighlight}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
        <Path
          d="M 30 77 C 40 75.5 60 75.5 70 77"
          fill="none"
          stroke={grooveLine}
          strokeWidth={1.25}
          strokeLinecap="round"
        />
      </G>
    );
  };

  const bodyStops = isWhite
    ? [
        { offset: '0%', color: '#FFFDF8' },
        { offset: '34%', color: '#F8EBD0' },
        { offset: '70%', color: '#DEC08F' },
        { offset: '100%', color: '#B8905A' },
      ]
    : [
        { offset: '0%', color: '#726861' },
        { offset: '26%', color: '#453E3A' },
        { offset: '62%', color: '#231F1D' },
        { offset: '100%', color: '#110E0D' },
      ];

  const baseStops = isWhite
    ? [
        { offset: '0%', color: '#FCF3E0' },
        { offset: '32%', color: '#EED6AC' },
        { offset: '72%', color: '#CEAA76' },
        { offset: '100%', color: '#A67E4A' },
      ]
    : [
        { offset: '0%', color: '#696059' },
        { offset: '28%', color: '#3C3531' },
        { offset: '68%', color: '#1E1A18' },
        { offset: '100%', color: '#0E0C0B' },
      ];

  const orbStops = isWhite
    ? [
        { offset: '0%', color: '#FFFFFF' },
        { offset: '35%', color: '#FAF0D8' },
        { offset: '75%', color: '#D7B786' },
        { offset: '100%', color: '#AE8650' },
      ]
    : [
        { offset: '0%', color: '#857B74' },
        { offset: '32%', color: '#463F3B' },
        { offset: '72%', color: '#211D1B' },
        { offset: '100%', color: '#0E0B0A' },
      ];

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
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          {/* Cylindrical turned-wood directional lighting (left-lit 3D volume) */}
          <LinearGradient id={bodyGradId} x1="0.12" y1="0.1" x2="0.92" y2="0.88">
            {bodyStops.map((s) => (
              <Stop key={s.offset} offset={s.offset} stopColor={s.color} />
            ))}
          </LinearGradient>

          {/* Pedestal gradient (slightly richer lower tone for grounded weight) */}
          <LinearGradient id={baseGradId} x1="0.1" y1="0" x2="0.95" y2="0.3">
            {baseStops.map((s) => (
              <Stop key={s.offset} offset={s.offset} stopColor={s.color} />
            ))}
          </LinearGradient>

          {/* Spherical 3D highlight for pawn head, bishop finial, and crown pearls */}
          <RadialGradient id={orbGradId} cx="35%" cy="30%" r="68%">
            {orbStops.map((s) => (
              <Stop key={s.offset} offset={s.offset} stopColor={s.color} />
            ))}
          </RadialGradient>
        </Defs>

        {/* Grounded contact shadow on the wooden board */}
        <Ellipse
          cx={50}
          cy={90.5}
          rx={type === 'pawn' ? 28 : 32}
          ry={5.5}
          fill="rgba(18, 10, 5, 0.36)"
        />

        {/* Subtle luminous back-rim for dark pieces so they stand out cleanly on dark walnut squares */}
        {!isWhite && (
          <Ellipse
            cx={50}
            cy={88.5}
            rx={type === 'pawn' ? 27 : 31}
            ry={4}
            fill="none"
            stroke="rgba(236, 218, 188, 0.25)"
            strokeWidth={1}
          />
        )}

        {/* ==================== KING (國王) ==================== */}
        {type === 'king' && (
          <G>
            {/* Cross finial at summit */}
            <Path
              d="M 47.2 7.5 L 52.8 7.5 L 52.4 12.2 L 58.5 11.8 L 58.5 16.8 L 52.4 16.4 L 52.8 22.5 L 47.2 22.5 L 47.6 16.4 L 41.5 16.8 L 41.5 11.8 L 47.6 12.2 Z"
              fill={`url(#${bodyGradId})`}
              stroke={outline}
              strokeWidth={1.9}
              strokeLinejoin="round"
            />
            {/* Crown dome center cap */}
            <Path
              d="M 38 29 C 40 21.5 60 21.5 62 29 L 59 45 L 41 45 Z"
              fill={`url(#${bodyGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
            />
            {/* Imperial crown side lobes */}
            <Path
              d="M 34 45.5 C 24 39 23 27.5 34.5 24.5 C 41.5 22.8 47 26 50 30.5 C 53 26 58.5 22.8 65.5 24.5 C 77 27.5 76 39 66 45.5 Z"
              fill={`url(#${bodyGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
              strokeLinejoin="round"
            />
            {/* Crown vertical rib & glossy reflection */}
            <Path
              d="M 50 25 L 50 44"
              fill="none"
              stroke={grooveLine}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
            <Path
              d="M 31 30 C 29.5 34 31.5 39 36 42.5"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            {/* Tapered turned Staunton body */}
            <Path
              d="M 37.5 49 C 38 56 36.5 64 33 71 L 67 71 C 63.5 64 62 56 62.5 49 Z"
              fill={`url(#${bodyGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
              strokeLinejoin="round"
            />
            {/* Sculpted neck collar ring */}
            <Path
              d="M 32 46.5 C 32 44 35 43 40 43 L 60 43 C 65 43 68 44 68 46.5 C 68 49 65 50 60 50 L 40 50 C 35 50 32 49 32 46.5 Z"
              fill={`url(#${baseGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
            />
            <Path
              d="M 37 46.5 C 43 45.2 57 45.2 63 46.5"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.3}
              strokeLinecap="round"
            />
            {/* Left vertical body sheen */}
            <Path
              d="M 41 53 C 41 58.5 40 63.5 38 68"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            {renderPedestal(false)}
          </G>
        )}

        {/* ==================== QUEEN (皇后) ==================== */}
        {type === 'queen' && (
          <G>
            {/* Inner domed coronet cap */}
            <Path
              d="M 33 44 C 37 31 63 31 67 44 Z"
              fill={`url(#${baseGradId})`}
              stroke={outline}
              strokeWidth={1.6}
            />
            {/* 5-spire flared royal coronet */}
            <Path
              d="M 33 46 L 22 25.5 L 34.5 36.5 L 35.5 20 L 44.5 35.5 L 50 17 L 55.5 35.5 L 64.5 20 L 65.5 36.5 L 78 25.5 L 67 46 Z"
              fill={`url(#${bodyGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
              strokeLinejoin="round"
            />
            {/* 5 gleaming crown pearls */}
            <Circle cx={21.5} cy={23.5} r={3.5} fill={`url(#${orbGradId})`} stroke={outline} strokeWidth={1.6} />
            <Circle cx={35} cy={18} r={3.6} fill={`url(#${orbGradId})`} stroke={outline} strokeWidth={1.6} />
            <Circle cx={50} cy={14.5} r={4} fill={`url(#${orbGradId})`} stroke={outline} strokeWidth={1.6} />
            <Circle cx={65} cy={18} r={3.6} fill={`url(#${orbGradId})`} stroke={outline} strokeWidth={1.6} />
            <Circle cx={78.5} cy={23.5} r={3.5} fill={`url(#${orbGradId})`} stroke={outline} strokeWidth={1.6} />
            {/* Slender hourglass turned stem */}
            <Path
              d="M 38 49.5 C 39.5 56.5 37.5 64 33 71 L 67 71 C 62.5 64 60.5 56.5 62 49.5 Z"
              fill={`url(#${bodyGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
              strokeLinejoin="round"
            />
            {/* Double collar band */}
            <Path
              d="M 32.5 47 C 32.5 44.5 35.5 43.5 40 43.5 L 60 43.5 C 64.5 43.5 67.5 44.5 67.5 47 C 67.5 49.5 64.5 50.5 60 50.5 L 40 50.5 C 35.5 50.5 32.5 49.5 32.5 47 Z"
              fill={`url(#${baseGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
            />
            <Path
              d="M 37.5 47 C 44 45.8 56 45.8 62.5 47"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.3}
              strokeLinecap="round"
            />
            <Path
              d="M 41.5 53.5 C 42 58.5 40.5 63.5 38.5 68"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            {renderPedestal(false)}
          </G>
        )}

        {/* ==================== ROOK (城堡) ==================== */}
        {type === 'rook' && (
          <G>
            {/* Cylindrical tapered castle tower */}
            <Path
              d="M 35 41.5 L 32 71 L 68 71 L 65 41.5 Z"
              fill={`url(#${bodyGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
              strokeLinejoin="round"
            />
            {/* Crenellated 3-merlon turret parapet */}
            <Path
              d="M 27 21 L 37.5 21 L 37.5 27.5 L 44.5 27.5 L 44.5 21 L 55.5 21 L 55.5 27.5 L 62.5 27.5 L 62.5 21 L 73 21 L 73 35.5 L 66 41.5 L 34 41.5 L 27 35.5 Z"
              fill={`url(#${bodyGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
              strokeLinejoin="round"
            />
            {/* Parapet bevel & horizontal collar molding */}
            <Path
              d="M 28.5 35.5 L 71.5 35.5"
              fill="none"
              stroke={grooveLine}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            <Path
              d="M 34 41.5 L 66 41.5"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.3}
              strokeLinecap="round"
            />
            {/* Vertical cylindrical highlight along left shaft */}
            <Path
              d="M 39.5 45 L 37.5 67.5"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={2.2}
              strokeLinecap="round"
            />
            <Path
              d="M 31 24 L 31 33.5"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            {renderPedestal(false)}
          </G>
        )}

        {/* ==================== BISHOP (主教) ==================== */}
        {type === 'bishop' && (
          <G>
            {/* Turned stem */}
            <Path
              d="M 39.5 51.5 C 40 58 37.5 64.5 33.5 71 L 66.5 71 C 62.5 64.5 60 58 60.5 51.5 Z"
              fill={`url(#${bodyGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
              strokeLinejoin="round"
            />
            {/* Sculpted teardrop mitre head with authentic diagonal cleft notch */}
            <Path
              d="M 50 20 C 35.5 25.5 31.5 38 37 47.5 L 63 47.5 C 67 41 66.5 34 62.8 28.8 L 53.5 37.2 L 50.8 34.4 L 59.5 25.4 C 56.8 22.8 53.6 21 50 20 Z"
              fill={`url(#${bodyGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
              strokeLinejoin="round"
            />
            {/* Finial orb atop mitre */}
            <Circle
              cx={50}
              cy={15.5}
              r={4.3}
              fill={`url(#${orbGradId})`}
              stroke={outline}
              strokeWidth={1.9}
            />
            {/* Subtle carved cross emblem on mitre */}
            <Path
              d="M 46.5 31 L 46.5 39 M 43 34.5 L 50 34.5"
              fill="none"
              stroke={darkDetail}
              strokeWidth={1.7}
              strokeLinecap="round"
              opacity={0.75}
            />
            {/* Left sheen on mitre dome */}
            <Path
              d="M 42 25 C 37 30 36 37 39 43"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.9}
              strokeLinecap="round"
            />
            {/* Collar ring beneath mitre */}
            <Path
              d="M 33.5 49 C 33.5 46.5 36.5 45.5 41 45.5 L 59 45.5 C 63.5 45.5 66.5 46.5 66.5 49 C 66.5 51.5 63.5 52.5 59 52.5 L 41 52.5 C 36.5 52.5 33.5 51.5 33.5 49 Z"
              fill={`url(#${baseGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
            />
            <Path
              d="M 38.5 49 C 44 47.8 56 47.8 61.5 49"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.3}
              strokeLinecap="round"
            />
            <Path
              d="M 42.5 55 C 42 59.5 40.5 64 38.5 68"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.7}
              strokeLinecap="round"
            />
            {renderPedestal(false)}
          </G>
        )}

        {/* ==================== KNIGHT (騎士) ==================== */}
        {type === 'knight' && (
          <G>
            {/* Sculpted classical Staunton stallion head & arched neck */}
            <Path
              d="M 32 71 C 32 61 36.5 54 43 49 C 45 47.5 46.5 45.5 45 43.5 C 40 44.8 35.5 47.5 31 48.2 C 26.5 49 23 47 22.2 43.5 C 21.5 40 23.5 37 26.5 34.5 C 31 30.8 35.5 26 39 21.5 C 40 17.8 42.5 14 46.5 13 C 47.8 15.8 48.2 18 49.5 19.2 C 53 18.2 57.5 18.5 62 21 C 72 26.5 76.5 40 73.5 56 C 72 62.5 70 67.5 68.5 71 Z"
              fill={`url(#${bodyGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
              strokeLinejoin="round"
            />
            {/* Secondary alert ear behind brow */}
            <Path
              d="M 48.5 19 C 50.5 15.5 53.5 14 55.8 14.5 C 55.5 17 54.5 19 53 20.5"
              fill={`url(#${baseGradId})`}
              stroke={outline}
              strokeWidth={1.7}
              strokeLinejoin="round"
            />
            {/* Carved sweeping mane crest */}
            <Path
              d="M 55.5 21.5 C 66 26.5 70.5 39 67.8 54.5 C 66.8 60 65.2 64.5 63.5 68.5"
              fill="none"
              stroke={darkDetail}
              strokeWidth={2.2}
              strokeLinecap="round"
              opacity={0.7}
            />
            <Path
              d="M 59.5 24 C 68.5 29.5 72 41 69.5 55"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.4}
              strokeLinecap="round"
            />
            {/* Jawline & muscular chest highlight */}
            <Path
              d="M 45.5 43.5 C 49.5 41.5 52.5 38.5 53.5 35.5"
              fill="none"
              stroke={grooveLine}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            <Path
              d="M 39 54 C 36.5 58 35.5 63 35.5 68"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            {/* Brow highlight */}
            <Path
              d="M 41.5 24.5 C 37 29.5 31.5 34 26.5 38"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            {/* Carved eye, nostril, and subtle mouth line */}
            <Ellipse cx={39.5} cy={31.5} rx={2.5} ry={1.8} fill={darkDetail} />
            <Circle cx={38.8} cy={31} r={0.7} fill={isWhite ? '#FFFDF8' : '#181412'} />
            <Circle cx={27.2} cy={41.5} r={1.3} fill={darkDetail} />
            <Path
              d="M 24.5 45.5 C 27.5 45.8 30.5 44.8 32.5 43.5"
              fill="none"
              stroke={darkDetail}
              strokeWidth={1.3}
              strokeLinecap="round"
            />
            {renderPedestal(false)}
          </G>
        )}

        {/* ==================== PAWN (兵) ==================== */}
        {type === 'pawn' && (
          <G>
            {/* Graceful flared Staunton pawn stem */}
            <Path
              d="M 42 47 C 41.5 56 38 64.5 33 72 L 67 72 C 62 64.5 58.5 56 58 47 Z"
              fill={`url(#${bodyGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
              strokeLinejoin="round"
            />
            {/* Sculpted neck collar ring */}
            <Path
              d="M 35.5 45.5 C 35.5 43 38.5 42 43 42 L 57 42 C 61.5 42 64.5 43 64.5 45.5 C 64.5 48 61.5 49 57 49 L 43 49 C 38.5 49 35.5 48 35.5 45.5 Z"
              fill={`url(#${baseGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
            />
            {/* Gleaming 3D spherical pawn head */}
            <Circle
              cx={50}
              cy={32.5}
              r={11.8}
              fill={`url(#${orbGradId})`}
              stroke={outline}
              strokeWidth={outerContourWidth}
            />
            {/* Crisp specular highlight crescent on sphere */}
            <Path
              d="M 43 27 C 44.5 24.5 47.5 23.5 50.5 23.8"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={2}
              strokeLinecap="round"
            />
            {/* Left body highlight */}
            <Path
              d="M 44 52 C 43 58 41 63.5 38.5 68.5"
              fill="none"
              stroke={rimHighlight}
              strokeWidth={1.8}
              strokeLinecap="round"
            />
            {renderPedestal(true)}
          </G>
        )}
      </Svg>
    </View>
  );
};
