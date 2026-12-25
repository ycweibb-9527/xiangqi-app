import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { createInitialChessGame } from './src/chess/game';
import { ChessGameState } from './src/chess/types';
import { createInitialGame } from './src/engine/game';
import { GameState } from './src/engine/types';
import { ChessScreen } from './src/screens/ChessScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { XiangqiScreen } from './src/screens/XiangqiScreen';
import { COLORS } from './src/theme/colors';

type ActiveScreen = 'home' | 'xiangqi' | 'chess';

export default function App() {
  const [screen, setScreen] = useState<ActiveScreen>('home');
  const [xiangqiGame, setXiangqiGame] = useState<GameState>(() => createInitialGame());
  const [chessGame, setChessGame] = useState<ChessGameState>(() =>
    createInitialChessGame(),
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="light" />
        {screen === 'home' && (
          <HomeScreen
            xiangqiPlies={xiangqiGame.history.length}
            chessPlies={chessGame.history.length}
            onSelectXiangqi={() => setScreen('xiangqi')}
            onSelectChess={() => setScreen('chess')}
          />
        )}
        {screen === 'xiangqi' && (
          <XiangqiScreen
            game={xiangqiGame}
            setGame={setXiangqiGame}
            onBackHome={() => setScreen('home')}
          />
        )}
        {screen === 'chess' && (
          <ChessScreen
            game={chessGame}
            setGame={setChessGame}
            onBackHome={() => setScreen('home')}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bgApp,
  },
});
