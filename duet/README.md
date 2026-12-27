# world.remember(us) — DUET

完整雙人版為 4,165 幀，1280 × 720，30 fps。原有的 104 秒歌曲版仍在 [film-song.html](../film-song.html)。

## 載入素材

從倉庫根目錄執行。需要 Node.js 20 以上、Python 3、NumPy、FFmpeg 與 Bash。製作環境使用 Node.js 24，字型為 Noto Serif CJK TC、Playfair Display 及 DejaVu Sans Mono。缺字型時不同平台的排版可能有差異。

公開版本只提供程式。已有私人工作包時，將下方 ZIP 路徑改成其實際位置。匯入工具只讀取指定的媒體，不執行壓縮檔中的程式。

```bash
npm install
python3 -m pip install numpy
npm run duet:prepare -- "/path/to/World-Remember-Us-Duet-Project.zip"
npm run duet:check
npm run preview
```

開啟 [DUET 預覽](http://127.0.0.1:8765/duet/)，點畫面播放或暫停。以 [?t=77](http://127.0.0.1:8765/duet/?t=77) 直接看對峙鏡頭。瀏覽器需支援 WebP 及 AAC。載入後可用 `window.__renderAt(秒數)` 取 JPEG data URL。

若自行備料，請建立以下本機檔案，再執行不帶參數的 `npm run duet:prepare`。帶 ZIP 參數時會拒絕覆蓋既有 media 目錄。

- `duet/media/song.m4a` 使用約 138.8 秒的音訊
- `duet/media/song.lrc` 使用 UTF-8 的 [mm:ss.xx] 時間標記，空白尾行代表清除歌詞
- `duet/media/img/` 下放置 WebP 圖檔。2、3 是小克和小魚的憂傷鏡頭，13、15、16、18 是野餐與送禮回憶，24 是雙手、26 是花。其餘為 bench、coffee-smile、wall-photo、profile、reach、whale。最後三張為透明立繪，詳見[署名與改作](../docs/CREDITS.md#duet)。

## 輸出和修改

```bash
npm run render:duet
```

預設寫入或取代 `renders/World-Remember-Us-Duet.mp4`。Windows 可在 WSL 中執行。瀏覽器與 Node 共用 [scene.mjs](scene.mjs)。更換同長度音訊後重新執行 `npm run duet:prepare` 即可更新 20 個頻段。若改片長或幀率，請同步調整分鏡、prepare.py 及 render.sh。

| 秒數 | 主要函式 | 畫面 |
| --- | --- | --- |
| 0–32.8 | boot、cover、meet | 連線、兩人相遇與咖啡 |
| 32.8–53.6 | poster、recover、glyph | 小克的套印、小魚的檔案恢復與藏圖 |
| 53.6–79.2 | bloom、conflict | 花瓣聚合、保存與刪除 |
| 79.2–107 | thread、ending | 兩條訊號接合、長椅 |
| 107–138.83 | draw、heading | 回憶與重啟 |
