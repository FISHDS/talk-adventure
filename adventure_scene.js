// 生活冒險的場景圖層：背景、角色、目的地、正在搬的物品與已留下的成果。
import { getAdventureStep, resolveAdventureEffect } from './adventure_data.js';

const point = value => `left:${Number(value.x)}%;top:${Number(value.y)}%`;

export function adventureStageHtml(mission, state, escapeHtml) {
  const title = `<div class="adventure-stage-title"><small>${escapeHtml(mission.kind)}</small><strong>${escapeHtml(mission.title)}</strong></div>`;
  const step = getAdventureStep(mission, state);
  const choice = state.selected == null ? null : step?.choices[state.selected];
  if (!mission.stage) {
    const item = state.phase === 'result' && choice
      ? `<img class="adventure-stage-item" src="${escapeHtml(choice.image)}" alt="">` : '';
    return `<div class="adventure-stage"><img class="adventure-scene" src="${escapeHtml(mission.scene)}" alt="${escapeHtml(mission.title)}場景">${title}${item}</div>`;
  }
  const shown = mission.id === 'restroom_hygiene'
    ? new Set(['acting'])
    : new Set(['speak', 'starting', 'recording', 'saving', 'acting']);
  const effect = resolveAdventureEffect(mission, state, choice?.effect);
  const moving = shown.has(state.phase) && effect?.sprite
    ? `<img class="action-prop" src="${escapeHtml(effect.sprite)}" style="${point(effect.from)}" alt="">` : '';
  const lastEffect = state.completedEffects.at(-1);
  const hiddenKeys = new Set([
    ...state.completedEffects.flatMap(item => item.hideKeys || []),
    ...(state.phase === 'acting' ? effect?.hideKeys || [] : [])
  ]);
  const visibleEffects = lastEffect?.hidePlaced ? [] : state.completedEffects.filter(item =>
    item.keep && item.sprite && !hiddenKeys.has(item.key) && !(shown.has(state.phase) && item.key && item.key === effect?.key));
  const placed = visibleEffects.map(item =>
    `<img class="action-placed" data-key="${escapeHtml(item.key || '')}" src="${escapeHtml(item.sprite)}" style="${point(item.to)}" alt="">`).join('');
  const overlays = state.completedEffects.filter(item => item.keep && item.overlay).map(item =>
    `<img class="action-overlay" src="${escapeHtml(item.overlay)}" style="${point(item.overlayPoint)}" alt="">`).join('');
  const latestScene = [...state.completedEffects].reverse().find(item => item.background || item.destination || item.hideDestination !== undefined || item.destinationPoint);
  const background = state.phase === 'acting' && effect?.backgroundDuring
    ? effect.backgroundDuring
    : latestScene?.background || [...state.completedEffects].reverse().find(item => item.background)?.background || mission.stage.background;
  const route = background.endsWith('rain_arcade.webp') ? 'arcade' : background.endsWith('rain_sidewalk.webp') ? 'sidewalk' : '';
  const waitingForSpeech = ['choose', 'speak', 'starting', 'recording', 'saving'].includes(state.phase);
  const deferDestination = mission.stage.deferDestination && waitingForSpeech;
  const directionCommitted = mission.id !== 'elevator_ride' || state.completedEffects.some(item => item.destination);
  const destination = directionCommitted
    ? deferDestination ? latestScene?.destination : effect?.destination || latestScene?.destination || mission.stage.destination
    : null;
  const hideDestination = deferDestination || (effect ? Boolean(effect.hideDestination) : Boolean(latestScene?.hideDestination));
  const destinationPoint = effect?.destinationPoint || latestScene?.destinationPoint || mission.stage.destinationPoint || { x: 74, y: 69 };
  const actorFinal = lastEffect?.actorFinal || mission.stage.actorStart || (lastEffect?.to ? { x: lastEffect.to.x - 10, y: 68 } : null);
  const rainGearPrepared = mission.id === 'rain_outing' && state.completedEffects.some(item => item.key === 'rain-gear');
  const actorImage = rainGearPrepared
    ? (state.choices[0] === 1 ? 'img/adventure_actions/rain_child_raincoat.webp' : 'img/adventure_actions/rain_child_holding.webp')
    : mission.id === 'elevator_ride' && state.choices[1] != null
      ? (state.choices[1] === 0 ? 'img/adventure_actions/elevator_hand.png' : 'img/adventure_actions/elevator_near.png')
      : (state.phase === 'acting' ? effect?.actorImage : null) || lastEffect?.actorImage || mission.mascot;
  const grandmaHidden = mission.id === 'grandma_call' && state.phase !== 'acting' && !lastEffect?.actorImage;
  return `<div class="adventure-stage action-stage" data-kind="${escapeHtml(effect?.kind || '')}" data-mission="${escapeHtml(mission.id)}" data-background="${escapeHtml(background)}" ${route ? `data-route="${route}"` : ''}><img class="adventure-scene" src="${escapeHtml(background)}" alt="${escapeHtml(mission.title)}場景">
    ${destination && !hideDestination ? `<img class="action-destination" src="${escapeHtml(destination)}" style="${point(destinationPoint)}" alt="">` : ''}
    ${placed}${moving}${overlays}<img class="action-actor" src="${escapeHtml(actorImage)}" ${actorFinal ? `style="${point(actorFinal)}${grandmaHidden ? ';visibility:hidden' : ''}"` : grandmaHidden ? 'style="visibility:hidden"' : ''} alt="">${title}
  </div>`;
}

export async function playAdventureAction(effect) {
  const stage = document.querySelector('.action-stage');
  const actor = stage?.querySelector('.action-actor');
  const prop = stage?.querySelector('.action-prop');
  if (!stage || !actor || !actor.animate ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const start = Number.parseFloat(actor.style.left) || 18;
  if (!prop || !effect.from || !effect.to) {
    const focus = effect.focus || { x: 60, y: 68 };
    await actor.animate([
      { left: `${start}%`, transform: 'translate(-50%, -50%) translateY(0)' },
      { left: `${focus.x - 10}%`, transform: 'translate(-50%, -50%) translateY(-9px)' },
      { left: `${focus.x - 10}%`, transform: 'translate(-50%, -50%) translateY(0)' }
    ], { fill: 'forwards', easing: 'ease-in-out', duration: 900 }).finished;
    const destination = stage.querySelector('.action-destination');
    if (destination && effect.kind !== 'leave') {
      await destination.animate([{ scale: '1' }, { scale: '1.08' }, { scale: '1' }],
        { duration: 300, easing: 'ease-out' }).finished;
    }
    if (effect.actorFinal && effect.actorFinal.x !== focus.x - 10) {
      await actor.animate([
        { left: `${focus.x - 10}%` },
        { left: `${effect.actorFinal.x}%` }
      ], { fill: 'forwards', easing: 'ease-in-out', duration: 280 }).finished;
    }
    return;
  }
  const approach = effect.from.x - 10;
  const deliver = effect.actorTarget?.x ?? effect.to.x - 10;
  const common = { fill: 'forwards', easing: 'ease-in-out' };
  await actor.animate([
    { left: `${start}%`, transform: 'translate(-50%, -50%) translateY(0)' },
    { left: `${approach}%`, transform: 'translate(-50%, -50%) translateY(-8px)' }
  ], { ...common, duration: 650 }).finished;
  await Promise.all([
    actor.animate([
      { left: `${approach}%`, transform: 'translate(-50%, -50%) translateY(-8px)' },
      { left: `${deliver}%`, transform: 'translate(-50%, -50%) translateY(0)' }
    ], { ...common, duration: 900 }).finished,
    prop.animate([
      { left: `${effect.from.x}%`, top: `${effect.from.y}%`, opacity: effect.kind === 'reveal' ? 0 : 1, transform: 'translate(-50%, -50%) scale(1)' },
      { left: `${effect.from.x}%`, top: `${effect.from.y}%`, opacity: 1, transform: 'translate(-50%, -50%) scale(1.15)', offset: .15 },
      { left: `${effect.to.x}%`, top: `${effect.to.y}%`, opacity: 1, transform: 'translate(-50%, -50%) scale(.55)' }
    ], { ...common, duration: 900 }).finished
  ]);
  await prop.animate([
    { transform: 'translate(-50%, -50%) scale(.55)' },
    { transform: 'translate(-50%, -50%) scale(.38)' }
  ], { ...common, duration: 180 }).finished;
  if (effect.actorFinal) {
    await actor.animate([
      { left: `${deliver}%` },
      { left: `${effect.actorFinal.x}%` }
    ], { ...common, duration: 320 }).finished;
  }
}
