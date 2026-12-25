// 建立日期：2026-12-25。小怪獸的耳朵（持續聆聽）、學舌變聲與音效。聲音都在平板內處理。

// 判斷「開始說、說完了」。會先適應房間底噪；門檻放低，小小聲也算有說
export function createDetector({ endSilence = 1000, minVoice = 180, maxTalk = 6000 } = {}) {
  let floor = .004;
  let voiced = 0;
  let last = null;
  let lastLoud = 0;
  let began = 0;
  let peak = 0;
  return {
    get talking() { return voiced >= minVoice; },
    get maybe() { return voiced > 0; },
    get peak() { return peak; },
    feed(level, now) {
      const step = last == null ? 0 : Math.min(now - last, 200);
      last = now;
      const loud = level > Math.max(.012, Math.min(floor * 2.6, .06));
      if (loud) {
        if (!voiced) began = now;
        voiced += step || 1;
        lastLoud = now;
        peak = Math.max(peak, level);
      } else {
        floor += (level - floor) * .05;
        // 太短的碰撞聲不算說話
        if (voiced && voiced < minVoice && now - lastLoud > 350) { voiced = 0; peak = 0; }
      }
      if (voiced < minVoice) return 'wait';
      return now - lastLoud >= endSilence || now - began >= maxTalk ? 'end' : 'talk';
    }
  };
}

// 學舌的好笑聲音：每次換一種
export const ECHOES = [
  { rate: 1.65 },
  { rate: .68 },
  { rate: 1.45, wobble: .22 },
  { rate: 1.95, times: 2 },
  { rate: .82, wobble: .1, times: 2 }
];

export function trimRange(samples, sampleRate, threshold) {
  let first = 0;
  let last = samples.length - 1;
  while (first < last && Math.abs(samples[first]) < threshold) first++;
  while (last > first && Math.abs(samples[last]) < threshold) last--;
  const pad = Math.round(sampleRate * .08);
  return [Math.max(0, first - pad), Math.min(samples.length, last + pad)];
}

export function createEar({ env = window, onLevel = () => {} } = {}) {
  let stream = null;
  let context = null;
  let analyser = null;
  let current = null;
  let playing = null;

  function audioContext() {
    const Context = env.AudioContext || env.webkitAudioContext;
    if (!context || context.state === 'closed') context = new Context();
    return context;
  }

  function record() {
    const mime = env.MediaRecorder.isTypeSupported?.('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : '';
    const recorder = new env.MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks = [];
    recorder.ondataavailable = event => { if (event.data?.size) chunks.push(event.data); };
    const done = new Promise(resolve => {
      recorder.onstop = () => resolve(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
      recorder.onerror = () => resolve(null);
    });
    recorder.start();
    return { stop() { if (recorder.state !== 'inactive') recorder.stop(); return done; } };
  }

  function recognize(onText) {
    const Recognition = env.SpeechRecognition || env.webkitSpeechRecognition;
    if (!Recognition || env.navigator?.onLine === false) return null;
    try {
      const recognition = new Recognition();
      recognition.lang = 'zh-TW';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 5;
      let end;
      const ended = new Promise(resolve => { end = resolve; });
      recognition.onresult = event => {
        const texts = [];
        for (const result of event.results) for (const option of result) if (option.transcript?.trim()) texts.push(option.transcript.trim());
        if (texts.length) onText(texts);
      };
      recognition.onend = end;
      recognition.onerror = end;
      recognition.start();
      return { ended, stop() { try { recognition.stop(); } catch (_) { end(); } }, abort() { try { recognition.abort(); } catch (_) { /* 已結束 */ } } };
    } catch (_) { return null; }
  }

  return {
    // 開麥克風前先解鎖喇叭，平板才允許之後自動發出聲音
    async open() {
      if (!env.navigator?.mediaDevices?.getUserMedia || !env.MediaRecorder) throw new Error('這台裝置無法錄音');
      const ctx = audioContext();
      ctx.resume?.();
      stream = await env.navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
    },
    close() {
      current?.finish({ aborted: true });
      try { playing?.stop(); } catch (_) { /* 已播完 */ }
      stream?.getTracks().forEach(track => track.stop());
      stream = null;
      analyser = null;
      onLevel(0);
    },
    abort(extra) { current?.finish({ aborted: true, ...extra }); },
    listen({ timeout, match = () => false }) {
      return new Promise(resolve => {
        const detector = createDetector();
        const wave = new Float32Array(analyser.fftSize);
        const startedAt = Date.now();
        let recorder = record();
        let recordedAt = startedAt;
        let heard = [];
        let finished = false;
        let matchedAt = 0;
        const recognition = recognize(texts => { heard = texts; if (!matchedAt && match(texts)) matchedAt = Date.now(); });
        const finish = async result => {
          if (finished) return;
          finished = true;
          env.clearInterval(timer);
          current = null;
          onLevel(0);
          if (result.aborted) { recognition?.abort(); recorder.stop(); resolve({ spoke: false, heard: [], audio: null, ...result }); return; }
          const stopped = recorder.stop();
          if (recognition) {
            recognition.stop();
            // 已經聽懂就不用再等；還沒聽懂才給辨識一點時間
            if (!matchedAt) await Promise.race([recognition.ended, new Promise(r => env.setTimeout(r, 1500))]);
            recognition.abort();
          }
          const audio = await stopped;
          resolve({ spoke: result.spoke || heard.length > 0, heard, audio: result.spoke || heard.length ? audio : null,
            ms: Date.now() - recordedAt, peak: detector.peak });
        };
        const timer = env.setInterval(() => {
          const now = Date.now();
          analyser.getFloatTimeDomainData(wave);
          let power = 0;
          for (const value of wave) power += value * value;
          const level = Math.sqrt(power / wave.length);
          onLevel(level);
          const status = detector.feed(level, now);
          if (status === 'end' || (matchedAt && now - matchedAt > 350)) return finish({ spoke: true });
          if (status === 'wait' && !detector.maybe) {
            if (now - startedAt > timeout) return finish({ spoke: heard.length > 0 });
            // 還沒開口就定期重錄，錄音前面才不會有一大段空白
            if (now - recordedAt > 4000) { recorder.stop(); recorder = record(); recordedAt = now; }
          }
        }, 50);
        current = { finish };
      });
    },
    async echo(blob, index) {
      if (!blob?.size) return;
      const ctx = audioContext();
      let sound;
      try { sound = await ctx.decodeAudioData(await blob.arrayBuffer()); } catch (_) { return; }
      const samples = sound.getChannelData(0);
      let peak = 0;
      for (const value of samples) peak = Math.max(peak, Math.abs(value));
      if (peak < .003) return;
      const [from, to] = trimRange(samples, sound.sampleRate, Math.max(.01, peak * .12));
      const start = from / sound.sampleRate;
      const length = Math.min((to - from) / sound.sampleRate, 5);
      const effect = ECHOES[index % ECHOES.length];
      for (let i = 0; i < (effect.times || 1); i++) {
        await new Promise(resolve => {
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = sound;
          source.playbackRate.value = effect.rate;
          // 小小聲也放大到聽得清楚
          gain.gain.value = Math.min(.85 / peak, 10);
          source.connect(gain).connect(ctx.destination);
          if (effect.wobble) {
            const wobble = ctx.createOscillator();
            const depth = ctx.createGain();
            wobble.frequency.value = 7;
            depth.gain.value = effect.wobble;
            wobble.connect(depth).connect(source.playbackRate);
            wobble.start();
            wobble.stop(ctx.currentTime + length / effect.rate + 1);
          }
          const meter = env.setInterval(() => onLevel(.05 + Math.random() * .12), 90);
          let over = false;
          const finish = () => { if (over) return; over = true; env.clearInterval(meter); env.clearTimeout(guard); onLevel(0); playing = null; resolve(); };
          const guard = env.setTimeout(finish, length / effect.rate * 1000 + 1200);
          source.onended = finish;
          playing = source;
          source.start(0, start, length);
        });
      }
    },
    sfx(name) { try { playSfx(audioContext(), name); } catch (_) { /* 沒音效也能玩 */ } }
  };
}

// 簡單合成音效，不用另外下載檔案
function playSfx(ctx, name) {
  const t = ctx.currentTime;
  const tone = (at, from, to, length, volume = .18, type = 'sine') => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t + at);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + at + length);
    gain.gain.setValueAtTime(volume, t + at);
    gain.gain.exponentialRampToValueAtTime(.001, t + at + length);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t + at);
    osc.stop(t + at + length);
  };
  const noise = (at, length, frequency, volume = .25) => {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    source.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.value = frequency;
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start(t + at);
  };
  const sounds = {
    whoosh: () => tone(0, 300, 1100, .45, .1),
    munch: () => { for (let i = 0; i < 4; i++) { noise(i * .22, .12, 900 + i * 120, .5); tone(i * .22, 170, 90, .1, .15); } },
    pop: () => tone(0, 420, 980, .12, .22),
    fire: () => { noise(0, 1.1, 420, .9); tone(0, 190, 60, .9, .14, 'sawtooth'); },
    grow: () => tone(0, 110, 420, .8, .22, 'triangle'),
    freeze: () => [1568, 2093, 2637, 3136].forEach((f, i) => tone(i * .09, f, f, .4, .09)),
    float: () => [523, 659, 784, 1047].forEach((f, i) => tone(i * .16, f, f * 1.03, .5, .1)),
    bubbles: () => { tone(0, 160, 75, .35, .22, 'sawtooth'); for (let i = 0; i < 9; i++) tone(.35 + i * .1, 380 + Math.random() * 500, 1100, .09, .12); },
    wobble: () => { for (let i = 0; i < 6; i++) tone(i * .13, i % 2 ? 240 : 330, i % 2 ? 330 : 240, .13, .2, 'triangle'); },
    stretch: () => { tone(0, 180, 1300, .8, .16, 'triangle'); tone(.8, 1300, 700, .25, .12, 'triangle'); },
    dance: () => [392, 523, 392, 587, 392, 659, 523, 784].forEach((f, i) => { tone(i * .16, f, f, .14, .15, 'triangle'); if (i % 2 === 0) noise(i * .16, .07, 140, .7); }),
    spin: () => { for (let i = 0; i < 5; i++) tone(i * .22, 260 + i * 70, 620 + i * 90, .2, .12, 'triangle'); },
    sleep: () => { noise(0, .8, 230, .8); tone(.1, 90, 130, .7, .12, 'sawtooth'); tone(1, 900, 420, .6, .07); },
    jump: () => { for (let i = 0; i < 3; i++) tone(i * .36, 170, 880, .3, .2 - i * .04); },
    sneeze: () => { tone(0, 380, 760, .5, .1, 'triangle'); noise(.55, .55, 1500, 1); tone(.55, 700, 120, .4, .16, 'sawtooth'); },
    fart: () => { for (let i = 0; i < 7; i++) tone(i * .09, 135 - i * 6, 85 - i * 4, .1, .26, 'sawtooth'); tone(.7, 200, 1400, .7, .1); },
    bath: () => { for (let i = 0; i < 14; i++) tone(i * .08, 420 + Math.random() * 700, 1300, .08, .1); },
    sing: () => [523, 659, 784, 1047].forEach((f, i) => { tone(i * .24, f, f * 1.02, .3, .14, 'sawtooth'); tone(i * .24, f * 1.5, f * 1.5, .3, .05); }),
    party: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(i * .13, f, f, .35, .15, 'triangle'))
  };
  sounds[name]?.();
}
