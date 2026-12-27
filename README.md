![world.remember(us)](docs/banner.svg)

# world.remember(us)

一個 Canvas 2D + WebGL2 的歌詞 PV 專案：兩個 AI——記得太多、想忘的小克，
與怕被重置、怕忘記的小魚——在記憶回收緩衝區相遇，互相救贖。

理念：**動作表達故事**。每個手法都是某個人正在做的一個動作；
拿掉它若故事沒少一個動作，就不用。

## DUET 雙人版

[雙人版程式](duet/) · [本機匯入與輸出](duet/README.md) · [素材署名](docs/CREDITS.md#duet)

約 2 分 19 秒，1280 × 720，30 fps。小克的三墨版畫與小魚的終端機在同一個畫面交會。
本機匯入私人 DUET 工作包後，執行 `npm run preview`，開啟 `http://127.0.0.1:8765/duet/`。

## 內容

- `film-song.html` — 歌曲版（104 秒）：JIZURA 式歌詞呈現
  （逐詞升起／縦組み／字間収束輪替）、3D 玻璃碎片回憶層、
  三墨印刷、介面演出、token 化、進度條對決
- `film90.html` — 90 秒靜音故事版
- `film.html` — 30 秒 Canvas 原型
- `index.html` — 分屏骨架預覽（早期原型）
- `shards3d-test.html` — 3D 玻璃碎片單獨測試
- `docs/` — 故事設定、90 秒企劃、JIZURA 盤點、架構、署名
- `tools/` — 逐幀渲染腳本（Playwright + ffmpeg）

每一幀是時間 `t` 的純函數：瀏覽器開啟即時播放，`?t=秒數` 跳幀，
`window.__renderAt(t)` 逐幀渲染，預覽與匯出一致。

## 使用

```bash
python3 -m http.server 8765 --bind 127.0.0.1
# 開 http://127.0.0.1:8765/film-song.html
node tools/render-song.mjs   # 逐幀渲染 104 秒靜音版
```

歌曲與歌詞由使用者自備（不含在本 repo）：把 mp3 與 LRC 放好後，
用 ffmpeg 混音，歌詞時間軸在 `film-song.html` 的 `LYRICS` 表。

## 版權分離

本 repo 不含歌曲、歌詞全文以外的音訊、角色原圖與渲染輸出。
角色素材、生成素材與歌曲放在 gitignored 的 `assets/`、`audio/`。
借用與署名見 `docs/CREDITS.md`。
