export const PRAISE = ['好棒喔！','你好厲害！','哇，太棒了！','說得真好！','我聽到了，謝謝你！','你好勇敢！','讚喔！','給你一個大拇指！','耶！你做到了！','好厲害，再來一個！','你是說話小高手！','我好喜歡聽你說話！','哇！我好開心！','超級棒！','你真的好棒！','跟你一起玩好好玩！','哇喔，好厲害！','你今天好棒！','拍拍手，好棒！','你是我的好朋友！','哇，你說出來了！','好棒的聲音！','你越來越厲害了！','真是太好了！','送你一顆星星！','你好聰明！','好耶！','我們來擊掌！','你真是太厲害了！','好棒，繼續加油！','哇，好有精神！','嘩！好讚！'];

export function matchWord(text, word) {
  const heard = String(text || '').replace(/[\s\p{P}\p{S}]/gu, '').toLowerCase();
  if (!heard) return null;
  return [word[0], ...(word[1] ? word[1].split('|') : [])]
    .some(form => heard.includes(form.toLowerCase()));
}

export function makePraise(random = Math.random) {
  let deck = [];
  let last = '';
  return () => {
    if (!deck.length) deck = [...PRAISE];
    const candidates = deck.filter(item => item !== last);
    const choice = candidates[Math.min(candidates.length - 1, Math.floor(random() * candidates.length))];
    deck.splice(deck.indexOf(choice), 1);
    last = choice;
    return choice;
  };
}

export function makeRound(theme, random = Math.random) {
  const indexes = theme.words.map((_, i) => i);
  for (let i = indexes.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [indexes[i], indexes[j]] = [indexes[j], indexes[i]];
  }
  return indexes.slice(0, 5);
}

export async function startCapture(env = window, onStatus = () => {}, { transcribe = true } = {}) {
  if (!env.MediaRecorder || !env.navigator?.mediaDevices?.getUserMedia) {
    throw new Error('這台裝置無法錄音。請用 Chrome 的安全連線或 localhost 開啟。');
  }
  const stream = await env.navigator.mediaDevices.getUserMedia({ audio: true });
  const mime = env.MediaRecorder.isTypeSupported?.('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : '';
  let recorder;
  try { recorder = new env.MediaRecorder(stream, mime ? { mimeType: mime } : undefined); }
  catch (error) { stream.getTracks().forEach(track => track.stop()); throw error; }
  const chunks = [];
  let heard = '';
  let recognition = null;
  let context = null;
  let silenceTimer = null;
  let maxTimer = null;
  let stopped = false;
  let recognitionEnded = false;
  let heardSound = false;
  const startedAt = Date.now();
  const clear = (stopRecognition = true) => {
    env.clearTimeout(maxTimer);
    if (silenceTimer != null) env.clearInterval(silenceTimer);
    if (stopRecognition) try { recognition?.stop(); } catch (_) { /* 辨識可能已自行結束 */ }
    context?.close?.();
    stream.getTracks().forEach(track => track.stop());
  };
  let resolveDone;
  let rejectDone;
  const done = new Promise((resolve, reject) => { resolveDone = resolve; rejectDone = reject; });
  recorder.ondataavailable = event => { if (event.data?.size) chunks.push(event.data); };
  recorder.onerror = event => { clear(); rejectDone(event.error || new Error('錄音失敗')); };
  recorder.onstop = async () => {
    clear(false);
    if (recognition && !recognitionEnded) {
      await new Promise(resolve => {
        let timer;
        const finish = () => { clearTimeout(timer); resolve(); };
        recognition.onend = () => { recognitionEnded = true; finish(); };
        timer = setTimeout(finish, 650);
        try { recognition.stop(); } catch (_) { finish(); }
      });
    }
    // spoke：有沒有偵測到聲音（裝置不能偵測時是 null）；ms：錄了多久
    resolveDone({ audio: new Blob(chunks, { type: recorder.mimeType || mime || 'audio/webm' }), heard: heard.trim(),
      spoke: context ? heardSound : null, ms: Date.now() - startedAt });
  };
  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (recorder.state !== 'inactive') recorder.stop();
  };
  try {
    recorder.start();
    const Recognition = transcribe && (env.SpeechRecognition || env.webkitSpeechRecognition);
    if (Recognition) {
      try {
        recognition = new Recognition();
        recognition.lang = 'zh-TW';
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.onend = () => { recognitionEnded = true; };
        recognition.onresult = event => {
          for (let i = event.resultIndex || 0; i < event.results.length; i++) {
            if (event.results[i].isFinal) heard += `${event.results[i][0].transcript} `;
          }
        };
        recognition.onerror = () => onStatus('語音轉文字暫時不能用，聲音仍會保存。');
        recognition.start();
      } catch (_) { recognition = null; onStatus('語音轉文字暫時不能用，聲音仍會保存。'); }
    } else if (transcribe) onStatus('這台裝置不能轉文字，聲音仍會保存。');
    maxTimer = env.setTimeout(stop, 8000);
    const AudioContext = env.AudioContext || env.webkitAudioContext;
    if (AudioContext && env.setInterval) {
      try {
        context = new AudioContext();
        const analyser = context.createAnalyser();
        analyser.fftSize = 2048;
        context.createMediaStreamSource(stream).connect(analyser);
        const wave = new Uint8Array(analyser.fftSize);
        let spoke = false;
        let quietSince = 0;
        silenceTimer = env.setInterval(() => {
          analyser.getByteTimeDomainData(wave);
          let power = 0;
          for (const value of wave) power += ((value - 128) / 128) ** 2;
          const level = Math.sqrt(power / wave.length);
          const loud = level > .025;
          // 判斷「有沒有出聲」用比較低的門檻：怕生的孩子常常講得很小聲，不能被當成沒說
          if (level > .012) heardSound = true;
          const now = Date.now();
          if (loud) { spoke = true; quietSince = 0; }
          else if (spoke) {
            if (!quietSince) quietSince = now;
            else if (now - quietSince >= 1500) stop();
          }
        }, 100);
      } catch (_) { context?.close?.(); context = null; }
    }
  } catch (error) { clear(); throw error; }
  return { done, stop };
}
