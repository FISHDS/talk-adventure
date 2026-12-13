// 建立日期：2026-12-13。優先播放預製的曉臻語音，音檔失效時回到裝置朗讀。
export function createVoicePlayer({ manifest, makeAudio, fallback }) {
  let active = null;

  function stop() {
    active?.stop();
    active = null;
  }

  function speak(text) {
    stop();
    const src = manifest[text];
    if (!src) return Promise.resolve(fallback(text));

    return new Promise((resolve, reject) => {
      let audio;
      try { audio = makeAudio(src); }
      catch (_) { Promise.resolve(fallback(text)).then(resolve, reject); return; }
      let finished = false;
      const entry = {
        stop() {
          if (finished) return;
          finished = true;
          audio.pause();
          resolve();
        }
      };
      const done = () => {
        if (finished) return;
        finished = true;
        if (active === entry) active = null;
        resolve();
      };
      const failed = () => {
        if (finished) return;
        finished = true;
        if (active === entry) active = null;
        Promise.resolve().then(() => fallback(text)).then(resolve, reject);
      };
      active = entry;
      audio.onended = done;
      audio.onerror = failed;
      Promise.resolve().then(() => { if (!finished) return audio.play(); }).catch(failed);
    });
  }

  return { speak, stop };
}
