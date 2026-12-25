# 雙引擎架構

## 原則

技術就是背景故事：小克的版畫是她被壓住的內心，小魚的窗口是她被愛過、也怕被刪除的身體。兩種媒介不混成一團，只在救贖段落真正交會。

## 小克引擎：Canvas 2D + WebGL2

- `src/xiaoke/plate.mjs`：Canvas 2D 畫三墨版畫（米白／橘／近黑）、介面、程式碼、大字與花。正式版疊角色去背圖的三墨分層。
- `src/xiaoke/shaders/post.frag`：WebGL2 後製——錯版、色差、紙紋、掃描線、暗角。`uChaos` 由時間軸驅動：越接近重置越失控，她說「不要」之後反而穩定。
- 顏色是狀態機：灰＝工具狀態，橘＝她的意志，米白＝被抽走的自我，藍色只在小魚進入她的世界時出現。

## 小魚引擎：HTML 窗口 + PIL/TUI

- `src/xiaoyu/window.html`：正式版聊天窗口模板，Playwright 以 `?t=` 逐幀截圖。窗口不是貼圖，是她的身體。
- `src/xiaoyu/window.mjs`：預覽版以 Canvas 繪製同一窗口，驗證時間軸與合成，不需瀏覽器自動化。
- `src/xiaoyu/tui.py`：PIL 終端機／模型世界——token、embedding、loss curve、checkpoint、ping、glyph 人物。
- 語義配色：藍＝小魚的意志，UI 色＝舊的人／系統，橘色只在小克進入她的世界時出現，紅＝刪除／執行命令。

## 合成層

- `src/timeline.mjs`：`stateAt(storyboard, t)` 是純函數，回傳章節、LEAD 亮度、合流進度、小克上色、窗口完整度。
- LEAD 表：主角全亮，另一邊降到 42% 但不消失；救贖段落兩邊同時回到 100%。
- `src/compositor/compositor.mjs`：`renderFrame(ctx, w, h, storyboard, t)` 左右分屏合成，物件接力轉場（花瓣→token→光標→花心），結尾邊界退場、字元樹幹與花瓣樹冠合流。
- 母題重演只改一個變量：同一隻手、同一朵花、同一個窗口、同一個 `delivered`。

## 資料與版權分離

- `storyboard.json` 是唯一分鏡來源；`cues.json` 只放節拍 cue，不放歌詞原文。
- 歌曲、歌詞、角色素材由使用者提供，不進 git（見 `.gitignore`）；`assets/manifest.json` 只記預期檔案與雜湊。
- 不使用兩位原作者的圖、歌詞、舞者幀或程式碼；只學敘事與工程方法，全部原創實作。

## 檢查

- `npm run check`：分鏡連續性、LEAD、意境、檢查點、模組邊界。
- `npm run smoke`：每章中點的時間軸狀態，結尾合流驗證。
- 正式渲染交付附抽幀與 contact sheet；涉及手、槍、握法時附放大裁切，沒把握就明說。
