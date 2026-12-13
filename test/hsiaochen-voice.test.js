// 建立日期：2026-12-13。確認曉臻音檔播放、備援和換句時停止舊聲音。
import test from 'node:test';
import assert from 'node:assert/strict';
import { createVoicePlayer } from '../voice_audio.js';

test('有曉臻音檔時播放指定音檔，結束後才繼續關卡', async () => {
  const players = [];
  const player = createVoicePlayer({
    manifest: { '請老師幫忙': 'audio/hsiaochen/example.mp3' },
    makeAudio: src => {
      const audio = { src, play: async () => {}, pause() {} };
      players.push(audio);
      return audio;
    },
    fallback: () => { throw new Error('不應使用平板內建聲音'); }
  });
  let finished = false;
  const task = player.speak('請老師幫忙').then(() => { finished = true; });
  assert.equal(players[0].src, 'audio/hsiaochen/example.mp3');
  assert.equal(finished, false);
  players[0].onended();
  await task;
  assert.equal(finished, true);
});

test('音檔無法播放時仍能朗讀，換句時會停止前一段聲音', async () => {
  const players = [];
  const fallback = [];
  const started = [];
  const player = createVoicePlayer({
    manifest: { 你好: 'one.mp3', 再見: 'two.mp3' },
    makeAudio: src => {
      const audio = { src, paused: false, play: async () => { started.push(src); }, pause() { this.paused = true; } };
      players.push(audio);
      return audio;
    },
    fallback: async text => { fallback.push(text); }
  });
  const first = player.speak('你好');
  const second = player.speak('再見');
  assert.equal(players[0].paused, true);
  players[1].onerror();
  await Promise.all([first, second]);
  assert.deepEqual(fallback, ['再見']);
  assert.deepEqual(started, [], '快速換句後舊聲音不能才開始播放');
  await player.speak('尚未製作的句子');
  assert.deepEqual(fallback, ['再見', '尚未製作的句子']);
});
