import React from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { ChessPieceIcon } from '../components/ChessPieceIcon';
import { COLORS } from '../theme/colors';

interface HomeScreenProps {
  xiangqiPlies: number;
  chessPlies: number;
  onSelectXiangqi: () => void;
  onSelectChess: () => void;
}

const SERIF_FONT = Platform.select({
  ios: 'Songti TC',
  android: 'serif',
  default: 'Noto Serif TC, PMingLiU, Georgia, serif',
});

export const HomeScreen: React.FC<HomeScreenProps> = ({
  xiangqiPlies,
  chessPlies,
  onSelectXiangqi,
  onSelectChess,
}) => {
  const { width } = useWindowDimensions();
  const isWide = width >= 680;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.hero}>
        <View style={styles.kickerBadge}>
          <Text style={styles.kickerText}>同機雙人 · 離線對弈</Text>
        </View>
        <Text style={[styles.title, { fontFamily: SERIF_FONT }]}>雙人棋館</Text>
        <Text style={styles.subtitle}>
          請選擇想玩的棋類，隨時可回主選單切換並保留盤面進度
        </Text>
      </View>

      <View style={[styles.cardsWrap, isWide && styles.cardsRow]}>
        {/* Xiangqi Card */}
        <Pressable
          style={({ pressed }) => [
            styles.card,
            isWide && styles.cardHalf,
            pressed && styles.cardPressed,
          ]}
          onPress={onSelectXiangqi}
          accessibilityLabel="select-xiangqi"
        >
          <View style={styles.cardTop}>
            <View style={styles.xiangqiEmblemWrap}>
              <View style={[styles.xiangqiDisc, styles.xiangqiDiscRed]}>
                <View style={[styles.xiangqiInner, { borderColor: COLORS.pieceRed }]}>
                  <Text style={[styles.xiangqiChar, { color: COLORS.pieceRed, fontFamily: SERIF_FONT }]}>
                    帥
                  </Text>
                </View>
              </View>
              <View style={[styles.xiangqiDisc, styles.xiangqiDiscBlack]}>
                <View style={[styles.xiangqiInner, { borderColor: COLORS.pieceBlack }]}>
                  <Text style={[styles.xiangqiChar, { color: COLORS.pieceBlack, fontFamily: SERIF_FONT }]}>
                    將
                  </Text>
                </View>
              </View>
            </View>
            {xiangqiPlies > 0 && (
              <View style={styles.progressBadge}>
                <Text style={styles.progressBadgeText}>進行中 · {xiangqiPlies} 步</Text>
              </View>
            )}
          </View>

          <Text style={styles.cardTitle}>中國象棋</Text>
          <Text style={styles.cardSubtitle}>Xiangqi · 9×10 楚河漢界</Text>

          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• 完整規則：王不見王、將死、困斃判負</Text>
            <Text style={styles.featureItem}>• 中文標準縱線記譜（如 炮二平五）與復盤</Text>
            <Text style={styles.featureItem}>• 面對面 180° 旋轉、悔棋、求和與認輸</Text>
          </View>

          <View style={styles.ctaBar}>
            <Text style={styles.ctaText}>
              {xiangqiPlies > 0 ? '繼續象棋對局 →' : '開始象棋對戰 →'}
            </Text>
          </View>
        </Pressable>

        {/* Western Chess Card */}
        <Pressable
          style={({ pressed }) => [
            styles.card,
            isWide && styles.cardHalf,
            pressed && styles.cardPressed,
          ]}
          onPress={onSelectChess}
          accessibilityLabel="select-chess"
        >
          <View style={styles.cardTop}>
            <View style={styles.chessEmblemWrap}>
              <View style={styles.chessLightTile}>
                <ChessPieceIcon type="king" color="white" size={44} />
              </View>
              <View style={styles.chessDarkTile}>
                <ChessPieceIcon type="queen" color="black" size={44} />
              </View>
            </View>
            {chessPlies > 0 && (
              <View style={styles.progressBadge}>
                <Text style={styles.progressBadgeText}>進行中 · {chessPlies} 步</Text>
              </View>
            )}
          </View>

          <Text style={styles.cardTitle}>西洋棋</Text>
          <Text style={styles.cardSubtitle}>Chess · 8×8 國際象棋盤</Text>

          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• 完整規則：王車易位、吃過路兵、兵升變</Text>
            <Text style={styles.featureItem}>• 國際代數記譜（SAN，如 Nf3、O-O）與復盤</Text>
            <Text style={styles.featureItem}>• 將死與逼和判定、面對面旋轉、悔棋與求和</Text>
          </View>

          <View style={[styles.ctaBar, styles.ctaBarChess]}>
            <Text style={styles.ctaText}>
              {chessPlies > 0 ? '繼續西洋棋對局 →' : '開始西洋棋對戰 →'}
            </Text>
          </View>
        </Pressable>
      </View>

      <Text style={styles.footerTip}>
        小提示：兩人對坐時，進入棋局後點擊右上角「面對面」即可翻轉上方棋子
      </Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    paddingHorizontal: 18,
    gap: 24,
  },
  hero: {
    alignItems: 'center',
    gap: 8,
    maxWidth: 520,
  },
  kickerBadge: {
    backgroundColor: '#36261B',
    borderWidth: 1,
    borderColor: COLORS.borderGold,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
  },
  kickerText: {
    color: COLORS.accentGold,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 4,
    marginTop: 4,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
  cardsWrap: {
    width: '100%',
    maxWidth: 740,
    gap: 16,
  },
  cardsRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1.5,
    borderColor: COLORS.borderSubtle,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
    gap: 10,
  },
  cardHalf: {
    flex: 1,
  },
  cardPressed: {
    borderColor: COLORS.borderGold,
    backgroundColor: COLORS.bgCardActive,
    transform: [{ scale: 0.99 }],
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  xiangqiEmblemWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  xiangqiDisc: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.pieceFace,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  xiangqiDiscRed: {
    borderColor: COLORS.pieceRimRed,
    zIndex: 2,
  },
  xiangqiDiscBlack: {
    borderColor: COLORS.pieceRimBlack,
    marginLeft: -12,
  },
  xiangqiInner: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1.3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  xiangqiChar: {
    fontSize: 27,
    fontWeight: '800',
  },
  chessEmblemWrap: {
    flexDirection: 'row',
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: COLORS.borderGold,
  },
  chessLightTile: {
    width: 52,
    height: 52,
    backgroundColor: '#F0D9B5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chessDarkTile: {
    width: 52,
    height: 52,
    backgroundColor: '#B58863',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressBadge: {
    backgroundColor: '#1E4E3D',
    borderWidth: 1,
    borderColor: COLORS.accentJade,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  progressBadgeText: {
    color: '#D1FAE5',
    fontSize: 11,
    fontWeight: '700',
  },
  cardTitle: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1,
  },
  cardSubtitle: {
    color: COLORS.accentGold,
    fontSize: 12,
    fontWeight: '600',
    marginTop: -4,
  },
  featureList: {
    gap: 5,
    marginVertical: 4,
  },
  featureItem: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  ctaBar: {
    marginTop: 'auto',
    backgroundColor: '#8F241B',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C96352',
  },
  ctaBarChess: {
    backgroundColor: '#7C4D24',
    borderColor: COLORS.borderGold,
  },
  ctaText: {
    color: '#FFFBEB',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
  footerTip: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: 'center',
    maxWidth: 440,
  },
});
