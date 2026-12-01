# 說話小冒險（v3 獨立版）

建立日期：2026-12-01

## 在電腦試玩

1. 打開 PowerShell，執行：

   ```powershell
   cd <這個資料夾>
   python -m http.server 8000
   ```

2. 用 Chrome 開啟 `http://localhost:8000/`。
3. 選主題，按「跟我說」，瀏覽器詢問時允許麥克風。每題會先播放示範，再按大麥克風說話。說完按停止，或等最多 8 秒。
4. 在首頁長按「家長區」2 秒，可以回聽錄音、修正文字、標記不清楚的音、錄示範與下載資料。

請不要直接雙擊 `index.html`；直接打開的 `file://` 頁面無法正常使用錄音與離線功能。

## 自動測試

在 `standalone` 資料夾執行：

```powershell
npm test
node --check app.js
node --check core.js
node --check game.js
node --check storage.js
node --check zip.js
node --check sw.js
```

測試用 Node.js 內建工具與自製的錄音、語音辨識、IndexedDB 模擬，不需要安裝套件，也不會連到網路。

## 平板使用與日後架站

平板上的 Chrome 需要 **HTTPS** 才能使用麥克風和安裝 PWA；電腦的 `localhost` 是瀏覽器特許的例外。日後將整個 `standalone/` 資料夾原樣放到支援 HTTPS 的靜態網站主機，就可以在平板 Chrome 選「加到主畫面」。這個版本沒有架站，也沒有雲端備份。

錄音和家長的文字修正都保存在該裝置 Chrome 的網站資料中，**不會由此網站上傳**。Chrome 的語音轉文字可能使用瀏覽器提供的線上語音服務，家長區有告知。離線或辨識不支援時，仍會錄音，文字可由家長補上。清除網站資料會刪掉錄音，請定期在家長區下載壓縮檔。

家長錄音可取代電腦示範聲音。每句錄音會在安靜 1.5 秒後自動結束，最長 8 秒；環境太吵或瀏覽器不支援音量偵測時，可以手動停止或等 8 秒。
