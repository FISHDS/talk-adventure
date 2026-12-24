// 建立日期：2026-12-25。給家長比較不同玩法：同一種玩法間隔超過 3 分鐘就算新的一回。
const GAP = 3 * 60 * 1000;
export const PLAY_NAMES = { monster: '小怪獸聽你的', adventure: '生活冒險', repeat: '跟我說' };

export function playSummary(records) {
  return Object.keys(PLAY_NAMES).map(game => {
    const list = records.filter(record => record.game === game).sort((a, b) => a.t - b.t);
    let rounds = 0;
    let last = -Infinity;
    for (const record of list) { if (record.t - last > GAP) rounds++; last = record.t; }
    const days = new Set(list.map(record => new Date(record.t).toDateString())).size;
    const words = new Set(list.filter(record => record.hit === 1).map(record => record.target)).size;
    return { game, name: PLAY_NAMES[game], count: list.length, rounds, days, words,
      perRound: rounds ? Math.round(list.length / rounds * 10) / 10 : 0 };
  });
}
