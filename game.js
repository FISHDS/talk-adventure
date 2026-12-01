import { matchWord } from './core.js';

export function createGame({ theme, words, indexes, speak, capture, save, praise, onChange }) {
  const state = { phase: 'intro', index: -1, wordIndex: null, target: '', attempt: 1, heard: '' };
  let activeCapture = null;
  let stopPromise = null;
  const changed = () => onChange({ ...state });
  return {
    state,
    async next() {
      if (state.phase !== 'intro' && state.phase !== 'praise') return;
      state.index++;
      if (state.index >= indexes.length) { state.phase = 'done'; changed(); return; }
      state.wordIndex = indexes[state.index];
      state.target = words[state.wordIndex][0];
      state.attempt = 1;
      state.heard = '';
      state.phase = 'intro';
      changed();
      await speak(state.target, { theme, word: state.target });
      state.phase = 'ready';
      changed();
    },
    async retry() {
      if (state.phase !== 'retry') return;
      state.attempt = 2;
      state.phase = 'intro';
      changed();
      await speak(`我們再一起說一次好不好？${state.target}！`);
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
        const { audio, heard } = await current.done;
        const text = String(heard || '').trim();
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
          state.phase = 'praise';
          changed();
          await speak(praise());
        }
      } catch (error) { state.phase = 'ready'; changed(); throw error; } })();
      return stopPromise;
    },
    cancel() { if (activeCapture) activeCapture.stop(); activeCapture = null; state.phase = 'done'; changed(); }
  };
}
