# 好漢 3D 模型製作規格

遊戲會自動載入 `game/public/models/` 裡登記過的模型。哪一位好漢還沒有模型，就繼續用程式畫的簡易模型，所以可以一位一位慢慢換。

## 版權注意

- 《水滸傳》人物本身沒有版權，可以自由設計。
- **不要**把 UMAN 或其他廠商的商品照片丟進 AI 轉成 3D，也不要照著特定公仔的造型做。那是對方的作品，上架 Steam 會有侵權風險。
- 可以參考「寫實比例、舊布料、土色系、雕像質感」這類**風格**，造型用自己的文字描述或原創設定圖。
- 如果用 AI 工具產生模型，上架 Steam 時要在 AI 內容揭露表單照實填寫。

## 檔案規格

| 項目 | 要求 |
|---|---|
| 格式 | `.glb`（glTF 2.0 二進位） |
| 骨架 | 人形骨架，**建議 Mixamo 標準骨架**（`mixamorig:Hips`、`mixamorig:RightArm`…）。也支援 `upperarm_r`、`thigh_l` 這類常見命名 |
| 必要骨頭 | 臀部、左右上臂、左右前臂、左右手、左右大腿、左右小腿（有脊椎、脖子、腳更好） |
| 預設姿勢 | T-pose 或 A-pose，站直 |
| 面向 | 臉朝 +Z（glTF 標準）。如果做出來方向不對，可以在 `models.json` 用 `yaw` 轉 |
| 腳底 | 不用特別對齊，遊戲會自動把腳底放到地面 |
| 尺寸 | 不限，遊戲會自動縮放 |
| 兵器 | **不要**做在模型裡。兵器由遊戲另外畫，會自動拿在右手（李逵的雙斧左右手各一把） |
| 面數 | 每位 2 萬個三角面以內（手機也要跑得動） |
| 貼圖 | 1024～2048 像素，PBR（顏色／法線／粗糙度）即可 |
| 檔案大小 | 每個 8 MB 以內，越小載入越快 |
| 動畫 | 不需要。動作由遊戲依骨架即時產生 |

## AI 建模提示詞

在 Meshy、Tripo 這類工具選「文字轉 3D（Text to 3D）」，貼上「共同結尾」加上個別好漢的描述。用英文效果通常比較好。造型都是依小說描寫原創的，沒有參考任何公仔商品。

**共同結尾（每位都要加在最後）：**

```
realistic sculpted statue style, painted resin figure look, realistic human proportions, weathered cloth with folds, muted earthy colors, full body, standing in T-pose with arms straight out to the sides, empty hands, no weapon, no pedestal, no base, separated fingers, game-ready character
```

| 代號 | 好漢 | 個別描述 |
|---|---|---|
| `wusong` | 武松 | `Song dynasty Chinese wandering warrior monk, tall and very muscular, black hair in a topknot with a black cloth headband, light stubble, dark red coarse cotton short jacket with rolled-up sleeves, wide cloth sash belt, loose trousers with wrapped leggings, straw sandals` |
| `luzhishen` | 魯智深 | `huge heavyset Chinese Buddhist warrior monk, shaved bald head with small ordination dots, thick bushy black beard, large wooden prayer beads around the neck, grey-brown monk robe worn open at the chest, flower tattoos on the arms, cloth belt, heavy boots` |
| `linchong` | 林沖 | `lean and strong Chinese military martial arts instructor, stern face, black hair tied up with a white headband, thin mustache and short beard, dark blue robe under a light lamellar armor vest, leather belt with bronze buckle, black boots` |
| `likui` | 李逵 | `stocky dark-skinned Chinese wild warrior, fierce wide eyes, messy spiky black hair, full thick black beard, black sleeveless jacket showing bare muscular arms, red cloth sash, loose black trousers, bare feet` |
| `huarong` | 花榮 | `handsome young Chinese archer general, calm face, black hair in a topknot with a green headband, white robe with light leather armor plates on the chest and shoulders, empty quiver on the back, leather bracers, tall boots` |
| `yanqing` | 燕青 | `slim and agile young Chinese martial artist, handsome face, black hair in a topknot with a red headband, short green robe with a red sash, fitted trousers, cloth shoes, light and nimble build` |
| `songjiang` | 宋江 | `middle-aged Chinese rebel leader and former clerk, kind but determined face, darker skin, short neat beard, black Song dynasty official hat with long horizontal side wings, purple scholar robe with wide sleeves, cloth belt, black boots` |

**產生之後：**

1. 從產生的結果挑一個最滿意的，讓工具做完貼圖。
2. 如果工具有內建「自動綁骨／Rig」就直接用，匯出 `.glb`。沒有的話，匯出 `.fbx` 上傳到 Mixamo 自動綁骨，再下載 `.fbx`。
3. 檔案不管是 `.glb` 還是 `.fbx`，都可以直接交給 Claude，轉檔、登記、測試動作會由 Claude 處理。

## 製作流程（以 AI 建模工具為例）

1. 在 Meshy、Tripo 之類的工具用文字描述或自己的設定圖產生人物。
   範例描述：「寫實比例的宋代行者，壯碩，頭戴髮髻與黑色頭帶，暗紅色粗布短打，綁腿草鞋，赤手空拳，雕像質感，T-pose」
2. 用工具內建的自動綁骨，或上傳到 Mixamo（免費）自動綁骨。
3. 匯出 `.glb`。如果只能匯出 FBX，可以用 Blender 開啟再匯出成 glTF Binary（.glb）。
4. 檔名用下表的英文代號，放進 `game/public/models/`。

## 登記模型

編輯 `game/public/models/models.json`，只要列出已經做好的好漢：

```json
{
  "wusong": {"file": "wusong.glb"},
  "luzhishen": {"file": "luzhishen.glb", "yaw": 180}
}
```

| 代號 | 好漢 | 兵器（遊戲畫） |
|---|---|---|
| `wusong` | 武松 | 拳腳 |
| `luzhishen` | 魯智深 | 禪杖 |
| `linchong` | 林沖 | 長矛 |
| `likui` | 李逵 | 雙板斧 |
| `huarong` | 花榮 | 弓箭 |
| `yanqing` | 燕青 | 戒刀 |
| `songjiang` | 宋江 | 寶劍 |

選填欄位：

- `yaw`：模型面向不對時要轉的角度（例如 `180`）
- `height`：遊戲裡的身高，預設 `118`（遊戲本身還會再乘上每位好漢的體型）

## 沒有綁骨的模型：用骨架轉移

Meshy 的自動綁骨要付費，Mixamo 也常出錯，所以專案內建一個工具：把已經綁好骨的武松（`wusong`）的骨架和權重，轉移到身材相近的新模型上。

```bash
npm install
# 參考模型（已綁骨、含 Mixamo 骨架）  新模型（未綁骨，GLB）  輸出
npm run model:rig -- 武松原始檔.glb 新模型.glb 新模型_rigged.glb
# 瘦身：移除動畫、貼圖縮成 1024、面數保留 35%
npm run model:optimize -- 新模型_rigged.glb game/public/models/代號.glb 0.35
```

新模型要和參考模型一樣：T-pose 或 A-pose、臉朝 +Z、身高比例相近。FBX 可以先用 FBX2glTF 轉成 GLB。

## 檢查

放好模型後推上 GitHub，網站自動建置完成後打開遊戲。選單頭像和遊戲裡都應該換成新模型。模型沒出現的話，按 `F12` 打開主控台，看有沒有「模型骨架缺少」或「模型載入失敗」的訊息。
