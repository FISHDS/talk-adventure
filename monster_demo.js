// 建立日期：2026-12-25。沒有麥克風的電腦專用：網址加 ?demo，用滑鼠點食物代替開口。孩子的正式玩法不會載入這個檔。
import { VOICE_AUDIO } from './voice_manifest.js';

export function createDemoEar(realEar) {
  let answer = null;
  let early = null; // 怪獸還在講話時就點的食物，等牠講完再算
  const reply = result => { const done = answer; answer = null; done?.(result); };
  return {
    async open() {},
    close() { reply({ aborted: true }); },
    abort(extra) { reply({ aborted: true, spoke: false, heard: [], ...extra }); },
    listen() {
      return new Promise(resolve => {
        answer = resolve;
        const word = early && Date.now() - early.at < 4000 ? early.word : null;
        early = null;
        if (word) this.say(word);
      });
    },
    // 學舌要有聲音可學，借用一段示範語音
    async echo(_, index) {
      const words = ['辣椒', '布丁', '西瓜', '棉花糖', '葡萄'];
      const blob = await (await fetch(VOICE_AUDIO[words[index % words.length]])).blob();
      await realEar.echo(blob, index);
    },
    sfx: realEar.sfx,
    say(word) { if (!answer) { early = word ? { word, at: Date.now() } : null; return false; } reply({ spoke: true, heard: word ? [word] : [], audio: null, peak: .15 }); return true; }
  };
}
