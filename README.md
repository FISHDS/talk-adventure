# 說話小冒險（v3 獨立版）

建立日期：2026-12-01
更新日期：2026-12-13

## 在電腦試玩

1. 打開 PowerShell，執行：

   ```powershell
   cd <這個資料夾>
   python -m http.server 8000
   ```

2. 用 Chrome 開啟 `http://localhost:8000/`。
3. 按「生活冒險」可選「找水壺」「借玩具」「整理書包」「早餐店取餐」「搭公車」「圖書館借書」「便利商店買東西」「公園一起玩」「市場買水果」「下雨天出門」「理髮店剪頭髮」「餐廳點餐」「學校借文具」「上廁所與洗手」「搭電梯」「看牙醫」「飯後收拾」「睡前準備」「整理玩具」「洗衣服」「洗澡小幫手」「看醫生」「幫植物澆水」「倒垃圾與回收」「邀家人吃點心」「打電話給阿嬤」「請老師幫忙」。每關有三次圖片選擇；選好後按麥克風說給角色聽，角色才會行動，選過的結果留在場景中。沒有收到聲音時會留在原步驟再試一次；語音辨識結果不會用來判孩子對錯。

**小怪獸聽你的**（首頁最上面，2026-12-25 試玩版；沒有麥克風的電腦在網址後加 `?demo`，用滑鼠點食物或動作卡代替說話）：按一次「跟我玩」開麥克風，之後都用說的。「餵我吃」：說食物的名字，怪獸就吃下去變身。「叫我做」：說動作（跳舞、轉圈、睡覺、跳高、打噴嚏、放屁、洗澡、唱歌），怪獸先照做再變誇張；每三次會故意做成別的，讓孩子有理由糾正牠。「來找我」：怪獸躲起來，孩子說出地方（床下面、門後面……）去找；沒猜中會跑出好吃的，怪獸也會露出角當提示；每找到三次換孩子躲。「幫我穿」：說出衣物後布幕拉起來，孩子把怪獸叫出來才揭曉造型；每三次會把褲子戴在頭上。沒聽懂時怪獸會怪自己耳朵塞住，第二次改用手指。「學你說」會用好笑的聲音學孩子說話。四種玩法各有八種結果收進上方圖鑑，每次最多玩 12 分鐘。家長區的比較表可看哪種玩法讓孩子說得比較多。實測：`node test/monster-browser-check.mjs <basic｜copy｜party｜morph1｜morph2｜act1｜act2｜act3｜hide1｜hide2｜hide3｜hide4｜dress1｜dress2｜dress3｜dress4｜offline｜demo｜demoslow>`（可同時跑），注音：`python ../tools/check_monster.py`。

固定教材台詞使用預製的台灣國語「曉臻」語音。生活冒險的語音會隨網站離線保存；「跟我說」與拼音卡的語音首次使用時保存到平板，之後可離線播放。家長自己錄的示範音仍優先播放；自訂姓名等未預製的文字會用平板聲音朗讀。新加主題後，用 `python tools/generate_hsiaochen_audio.py` 補齊語音；此腳本需要 Python `edge-tts` 和網路，已存在的音檔會保留。
4. 原本的「跟我說」仍可選主題玩五張圖卡。每題先播放示範，再按大麥克風說話；說完按停止，或等最多 8 秒。
5. 在首頁長按「家長區」2 秒，可以回聽錄音、修正文字、標記不清楚的音、錄示範與下載資料。

請不要直接雙擊 `index.html`；直接打開的 `file://` 頁面無法正常使用錄音與離線功能。

## 自動測試

在 `standalone` 資料夾執行：

```powershell
npm test
node --check app.js
node --check adventure.js
node --check adventure_data.js
node --check adventure_scene.js
node --check core.js
node --check game.js
node --check storage.js
node --check zip.js
node --check sw.js
python ../tools/check_adventures.py
npm run test:browser
node test/dentist-browser-check.mjs
node test/laundry-browser-check.mjs
```

測試用 Node.js 內建工具與自製的錄音、語音辨識、IndexedDB 模擬，不需要安裝套件，也不會連到網路。

## 平板使用與日後架站

平板可開啟 `https://fishds.github.io/talk-adventure/`，在 Chrome 選「加到主畫面」。平板上的 Chrome 需要 **HTTPS** 才能使用麥克風和安裝 PWA；電腦的 `localhost` 是瀏覽器特許的例外。網站沒有雲端備份。

錄音和家長的文字修正都保存在該裝置 Chrome 的網站資料中，**不會由此網站上傳**。Chrome 的語音轉文字可能使用瀏覽器提供的線上語音服務，家長區有告知。離線或辨識不支援時，仍會錄音，文字可由家長補上。清除網站資料會刪掉錄音，請定期在家長區下載壓縮檔。

家長錄音可取代電腦示範聲音。每句錄音會在安靜 1.5 秒後自動結束，最長 8 秒；環境太吵或瀏覽器不支援音量偵測時，可以手動停止或等 8 秒。
