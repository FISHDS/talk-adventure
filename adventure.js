// 生活冒險的流程獨立於「跟我說」，讓每個選擇真的改變角色的回應。
import { getAdventureStep, resolveAdventureEffect } from './adventure_data.js';

export function createAdventure({ mission, speak, capture, save, act = async () => {}, onChange }) {
  const state = { phase: 'intro', step: 0, selected: null, choices: [], completedEffects: [], micUnavailable: false, quietRetry: false };
  let activeCapture = null;
  let stopPromise = null;
  let cancelled = false;
  const changed = () => onChange({ ...state });

  async function reply() {
    if (cancelled) return;
    const choice = getAdventureStep(mission, state).choices[state.selected];
    if (choice.effect) {
      const effect = resolveAdventureEffect(mission, state, choice.effect);
      state.phase = 'acting';
      changed();
      await act(effect);
      if (cancelled) return;
      if (effect.key) state.completedEffects = state.completedEffects.filter(item => item.key !== effect.key);
      state.completedEffects.push(effect);
    }
    state.choices[state.step] = state.selected;
    state.phase = 'result';
    changed();
    await speak(choice.reply);
  }

  const game = {
    state,
    async start() {
      if (state.phase !== 'intro') return;
      state.phase = 'choose';
      changed();
      await speak(mission.intro);
      await speak(getAdventureStep(mission, state, 0).prompt);
    },
    async choose(index) {
      if (state.phase !== 'choose' || !getAdventureStep(mission, state).choices[index]) return;
      state.selected = index;
      state.micUnavailable = false;
      state.quietRetry = false;
      state.phase = 'speak';
      changed();
      await speak(getAdventureStep(mission, state).choices[index].phrase);
    },
    async record() {
      if (state.phase !== 'speak') return;
      state.phase = 'starting';
      changed();
      try {
        activeCapture = await capture();
        stopPromise = null;
        state.micUnavailable = false;
        state.quietRetry = false;
        state.phase = 'recording';
        changed();
        activeCapture.done.then(() => {
          if (state.phase === 'recording') game.stop();
        }).catch(() => {});
      } catch (_) {
        state.micUnavailable = true;
        state.phase = 'speak';
        changed();
      }
    },
    async stop() {
      if (stopPromise) return stopPromise;
      if (state.phase !== 'recording' || !activeCapture) return;
      const current = activeCapture;
      activeCapture = null;
      state.phase = 'saving';
      changed();
      stopPromise = (async () => {
        try {
          current.stop();
          const { audio, heard, spoke, ms } = await current.done;
          const text = String(heard || '').trim();
          if (!audio?.size || spoke === false || (mission.requireVoice && spoke !== true) || (typeof ms === 'number' && ms < 500)) {
            state.phase = 'speak';
            state.quietRetry = true;
            changed();
            return;
          }
          const choice = getAdventureStep(mission, state).choices[state.selected];
          await save({ t: Date.now(), game: 'adventure', missionId: mission.id, theme: mission.theme,
            step: state.step, choice: state.selected, target: choice.phrase, heard: text, fixed: null,
            chars: (text.match(/[㐀-鿿]/g) || []).length, hit: null, try: 1 }, audio);
          await reply();
        } catch (_) {
          state.phase = 'speak';
          changed();
        }
      })();
      return stopPromise;
    },
    async next() {
      if (state.phase !== 'result') return;
      state.step++;
      state.selected = null;
      state.micUnavailable = false;
      state.quietRetry = false;
      stopPromise = null;
      if (state.step >= mission.steps.length) {
        state.phase = 'done';
        changed();
        await speak(mission.end);
        return;
      }
      state.phase = 'choose';
      changed();
      await speak(getAdventureStep(mission, state).prompt);
    },
    cancel() {
      cancelled = true;
      activeCapture?.stop();
      activeCapture = null;
      state.phase = 'done';
      changed();
    }
  };
  return game;
}
