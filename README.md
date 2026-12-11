# 梁山大亂鬥

水滸傳梁山好漢 3D 平台格鬥遊戲：沒有血條，把對手打出場外就得分！點開就能玩。

**立即遊玩：** https://chunyu-yeh.github.io/liangshan/

**Windows 桌面版：** 到 [Releases](https://github.com/Chunyu-Yeh/liangshan/releases) 下載 `LiangshanBrawl-Setup-*.exe`（安裝版）或 `LiangshanBrawl-Portable-*.exe`（免安裝版）

- 3D 低多邊形好漢與浮空擂台（瀑布、浮空遺跡、聚義廳遠景），使用 Three.js
- 7 位好漢：武松、魯智深、林沖、李逵、花榮、燕青、宋江，各有招牌兵器、重量與速度
- 擊飛系統：被打中 % 數上升，% 數越高飛越遠；打出畫面上下左右邊界算擊墜，每人 3 條命
- 操作：方向＋J 攻擊、按住 J 蓄力猛擊、方向＋K 必殺技（↑ 必殺是返場技）、L 閃避、U 大招
- 場外攻防：二段跳、空中閃避、返場技、自動抓邊；可以追出場外攔截
- 打擊手感：命中頓幀、畫面震動、擊飛煙霧軌跡、致命一擊紅黑放射特效
- 道具：酒罈、戰鼓、神行甲馬、猛虎符、護心鏡，從天上隨機降落
- 手把支援：A 攻擊、B 必殺、X 跳、Y 大招、肩鍵閃避，命中會震動
- 本機多人：最多 4 人同一台電腦對打（每人一支手把，或同一張鍵盤分左右手區），可加電腦
- 音效與背景音樂（即時合成）、暫停、畫質設定、全螢幕、新手提示
- 可換成真正的 3D 模型：見 [MODELS.md](MODELS.md)
- 連線對戰：按「複製邀請連結」傳給朋友，最多 4 人上場；也可以打電腦練習

## 素材來源

- 武松、林沖、魯智深、李逵 3D 模型：使用 [Meshy](https://www.meshy.ai) 製作，授權 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## 桌面版（Windows .exe）

桌面版用 Electron 把同一份網頁包成程式，程式在 `desktop/`。

- 自動打包：GitHub → Actions →「打包桌面版」→ Run workflow，完成後到 Releases 下載
- 要發新版本：先改 `desktop/package.json` 的 `version`，再執行上面的步驟
- 本機打包：`npm run build && npm run desktop:prep`，再到 `desktop/` 執行 `npm install && npm run dist:win`
- 程式沒有付費簽章，第一次執行 Windows 可能警告，按「其他資訊」→「仍要執行」

## 開發

原始碼在 `game/`，用 Vite 打包：

```bash
npm install
npm run dev      # 本機開發伺服器
npm run build    # 建置到專案根目錄（index.html、assets/、models/）
```

- `game/src/sim/`：遊戲規則與物理（不依賴畫面，之後可以搬到伺服器）
- `game/src/render/`：Three.js 3D 場景、模型、HUD
- `game/src/net/`：連線（PeerJS）
- `game/src/ui/`：選單、輸入、設定
- `game/src/audio/`：音效與音樂

推上 `main` 之後，GitHub Actions 會自動建置網站。根目錄的 `index.html`、`assets/`、`models/` 是建置產物，不要手動修改。
