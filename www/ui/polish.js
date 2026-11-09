/* Readable interface additions. Core game rules remain in index.html. */
const ARENAS = ['Frontier Camp', 'Timber Outpost', 'Ironhold', 'Bronze Bastion', 'Silver Citadel', 'Golden Throne'];
// Two distinct currencies: a minted silver bidding coin and a ruby in a gold setting.
ICONS.coin = `<circle cx="16" cy="16" r="14" fill="#6b5840"/><circle cx="16" cy="15" r="12.3" fill="#c8c4ac" stroke="#f6edcc" stroke-width="1.5"/><circle cx="16" cy="15" r="9.7" fill="#8f9c97" stroke="#59665f"/><path d="m10 19-1-8 5 4 2-6 2 6 5-4-1 8z" fill="#f6edce" stroke="#63726d" stroke-linejoin="round"/><path d="M11 21h10" stroke="#f6edce" stroke-width="2"/><path d="M8 7a12 12 0 0 1 15-1" fill="none" stroke="#fff6d9" stroke-linecap="round"/>`;
ICONS.doubloon = `<path d="m16 1 12 8 2 10-14 12L2 19 4 9z" fill="#b68b3e" stroke="#3c2718"/><path d="m8 8 8-4 8 4 3 10-11 10L5 18z" fill="#9f292c" stroke="#f4cb79" stroke-width="1.3"/><path d="m8 8 8 2 8-2-4 10H12z" fill="#dc6260"/><path d="m12 18 4 10 4-10z" fill="#ef8980"/><path d="m8 8-3 10h7zm16 0-4 10h7z" fill="#bb3a3e"/><path d="m10 8 6-3 3 2-5 3z" fill="#ffd3b5"/><path d="m16 10-4 8m4-8 4 8" stroke="#73252d" stroke-width=".7"/>`;
ICONS.back = `<path d="M28 12H12l5-5-4-4L1 16l12 13 4-4-5-5h16z" fill="#d2b477" stroke="#4c3020" stroke-width="1.4"/><path d="M6 16h20" stroke="#f4dfaa"/>`;
ICONS.renown = `<path d="M5 3h22v13c0 8-11 14-11 14S5 24 5 16z" fill="#8a3436" stroke="#e4c47b" stroke-width="2"/><path d="m16 7 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L7 13.6l6.2-.9z" fill="#eed49b"/>`;
ICONS.portrait = `<path d="M6 2h20v28H6z" fill="#503521" stroke="#d5b77a" stroke-width="2"/><circle cx="16" cy="12" r="5" fill="#e0c993"/><path d="M9 25v-2a7 7 0 0 1 14 0v2z" fill="#a95045"/>`;

// Host-owned bot settings are serialized with the lobby and copied into the game.
const validBotLevel = level => Object.hasOwn(BOT_LEVELS,level) ? level : 'medium';
function lobbyBotControls(p) {
  const level = validBotLevel(p.botLevel);
  return NET.host && !NET.auto && !NET.q && p.id ? `<label class="lobby-difficulty"><span>Difficulty</span><select data-lobby-bot="${esc(p.id)}" aria-label="${esc(p.n)} difficulty">${Object.entries(BOT_LEVELS).map(([id,v])=>`<option value="${id}" ${id===level?'selected':''}>${v.name} · ${Math.round(v.reward*100)}%</option>`).join('')}</select></label>` : `<small>${BOT_LEVELS[level].name}</small>`;
}
const lobbyChange = app.onchange;
app.onchange = e => {
  const target = e.target.closest('[data-lobby-bot]');
  if (target && NET?.host && !G) {
    const bot = LB.find(p=>p.bot && p.id===target.dataset.lobbyBot);
    if (bot) { bot.botLevel=validBotLevel(target.value); lobbyBC(); }
    return;
  }
  lobbyChange?.(e);
};

// Less prose during a match; every compact icon keeps an accessible name/tooltip.
const accessibleQuestReward = questReward;
questReward = q => accessibleQuestReward(q).replace('class="quest-rewards"','class="quest-rewards" aria-label="'+q.coins+' Bid Coins and '+q.gems+' Royal Gems"');
const readableQuestBadge = questBadge;
questBadge = p => readableQuestBadge(p).replace('class="player-quest','aria-label="'+esc(questById(p.questChoice)?.description||'Personal quest')+'" class="player-quest');
