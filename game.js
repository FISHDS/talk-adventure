import { matchWord } from './core.js';

export function createGame({ theme, words, indexes, speak, capture, save, praise, onChange }) {
  // quiet：這張圖連續幾次沒出聲；result：hit（說對）或 heard（有出聲但沒聽懂）
  const state = { phase: 'intro', index: -1, wordIndex: null, target: '', attempt: 1, heard: '', quiet: 0, result: '' };
  let activeCapture = null;
  let stopPromise = null;
  const changed = () => onChange({ ...state });
  async function next() {
    if (state.phase !== 'intro' && state.phase !== 'praise' && state.phase !== 'skip') return;
    state.index++;
    if (state.index >= indexes.length) { state.phase = 'done'; changed(); return; }
    state.wordIndex = indexes[state.index];
    state.target = words[state.wordIndex][0];
    state.attempt = 1;
    state.heard = '';
    state.quiet = 0;
    state.result = '';
    state.phase = 'intro';
    changed();
    await speak(state.target, { theme, word: state.target });
    state.phase = 'ready';
    changed();
  }
  return {
    state,
    next,
    async retry() {
      if (state.phase !== 'retry') return;
      state.attempt = 2;
      state.phase = 'intro';
      changed();
      await speak('我們再一起說一次好不好？');
      await speak(state.target);
      state.phase = 'ready';
      changed();
    },
    async record() {
      if (state.phase !== 'ready') return;
      state.phase = 'starting';
      changed();
      try {
        activeCapture = await capture();
        stopPromise = null;
        state.phase = 'recording';
        changed();
        // 自動停止也必須讓畫面完成這題。
        activeCapture.done.then(() => {
          if (state.phase === 'recording') this.stop();
        }).catch(() => {});
      } catch (error) { state.phase = 'ready'; changed(); throw error; }
    },
    async stop() {
      if (stopPromise) return stopPromise;
      if (state.phase !== 'recording' || !activeCapture) return;
      state.phase = 'saving';
      changed();
      const current = activeCapture;
      activeCapture = null;
      stopPromise = (async () => { try {
        current.stop();
        const { audio, heard, spoke, ms } = await current.done;
        const text = String(heard || '').trim();
        // 沒轉出文字，而且沒偵測到聲音或不到半秒就按停：當作還沒說，不稱讚、不存紀錄
        if (!text && (spoke === false || (typeof ms === 'number' && ms < 500))) {
          state.quiet++;
          if (state.quiet < 3) {
            state.phase = 'hush';
            changed();
            await speak('我還沒聽到你的聲音耶，再說一次給我聽好不好？');
            state.phase = 'ready';
            changed();
          } else {
            state.phase = 'skip';
            changed();
            await speak('沒關係，我們看下一張！');
            await next();
          }
          return;
        }
        const hit = matchWord(text, words[state.wordIndex]);
        const record = { t: Date.now(), game: 'repeat', theme, target: state.target, heard: text, fixed: null,
          chars: (text.match(/[㐀-鿿]/g) || []).length, hit: hit == null ? null : hit ? 1 : 0, try: state.attempt };
        await save(record, audio);
        state.heard = text;
        if (hit === false && state.attempt === 1) {
          state.phase = 'retry';
          changed();
          await speak('我聽到你的聲音了！');
        } else {
          // 說對了才說「好棒」並講出他說的詞；有出聲但沒聽懂就溫和回應
          state.result = hit ? 'hit' : 'heard';
          state.phase = 'praise';
          changed();
          if (hit) {
            await speak(`你說出${state.target}了！`);
            await speak(praise());
          } else {
            await speak('我聽到你的聲音了，謝謝你！');
          }
        }
      } catch (error) { state.phase = 'ready'; changed(); throw error; } })();
      return stopPromise;
    },
    cancel() { if (activeCapture) activeCapture.stop(); activeCapture = null; state.phase = 'done'; changed(); }
  };
}
