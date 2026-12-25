# 雙人象棋（React Native + Expo）

支援 **Android** 與 **iOS** 的離線同機雙人中國象棋 App（TypeScript）。

## 功能特色

- **完整象棋規則引擎**：
  - 合法步提示（空位綠點與可吃子標記）
  - 拐馬腳、塞象眼、相/象不過河、炮翻山吃子、兵/卒過河規則
  - 王不見王（照面）禁手、應將檢查
  - 自動判定將軍、將死、困斃（判負）、雙方無取勝子力與 60 回合自然限著和棋、三次重複局面提醒
- **雙人面對面對戰優化**：
  - **面對面模式**：一鍵將上方玩家棋子與資訊列旋轉 180°，兩人對坐同機即可直覺對弈
  - **翻轉棋盤**：紅黑上下視角自由切換
  - **對局操作**：悔棋、協議和棋、認輸、重新開局
- **中文標準棋譜與復盤回放**：
  - 自動產生標準縱線記譜法（例如：`炮二平五`、`馬8進7`、`前俥進二`）
  - 支援單步前後瀏覽、自動播放、完整表格／純文字棋譜檢視
  - 可在復盤任意步驟選擇「從此步繼續對弈」

## 執行方式

```bash
# 安裝依賴
npm install

# 啟動 Expo 開發伺服器（用手機安裝 Expo Go 掃描 QR Code 即可在 iOS / Android 執行）
npm start

# 或直接指定平台
npm run android
npm run ios
npm run web
```

## 測試與型別檢查

```bash
# 執行象棋規則與記譜單元測試
npm test

# TypeScript 型別檢查
npm run typecheck
```

## 打包原生 Android / iOS 安裝檔

可使用 Expo EAS Build 產生 Android `.apk` / `.aab` 與 iOS `.ipa`：

```bash
npm install -g eas-cli
eas login
eas build --platform android
eas build --platform ios
```
