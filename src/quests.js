// quests.js — 과제 시스템: rotating daily quests + lifetime achievements.
// Daily progress is tracked per-event (kills/dashes/etc.) and resets each day;
// achievements read straight off the lifetime stats in meta.data.stats.

// ---- daily quest pool — 3 are chosen per day, seeded by the date ----
export const DAILY_POOL = [
  { id: 'd_kills120', type: 'kills', goal: 120, credits: 150, rubies: 0,
    name: { en: 'Purge 120 daemons', ko: '데몬 120기 소거' } },
  { id: 'd_kills250', type: 'kills', goal: 250, credits: 260, rubies: 1,
    name: { en: 'Purge 250 daemons', ko: '데몬 250기 소거' } },
  { id: 'd_dash40', type: 'dashes', goal: 40, credits: 120, rubies: 0,
    name: { en: 'Execute 40 dashes', ko: '대시 40회 실행' } },
  { id: 'd_dash90', type: 'dashes', goal: 90, credits: 220, rubies: 1,
    name: { en: 'Execute 90 dashes', ko: '대시 90회 실행' } },
  { id: 'd_sector2', type: 'sector', goal: 2, credits: 150, rubies: 0,
    name: { en: 'Reach Sector 2 in one run', ko: '한 런에서 섹터 2 도달' } },
  { id: 'd_sector3', type: 'sector', goal: 3, credits: 280, rubies: 1,
    name: { en: 'Reach Sector 3 in one run', ko: '한 런에서 섹터 3 도달' } },
  { id: 'd_credits300', type: 'credits', goal: 300, credits: 140, rubies: 0,
    name: { en: 'Harvest 300 credits', ko: '크레딧 300 수확' } },
  { id: 'd_boss1', type: 'boss', goal: 1, credits: 200, rubies: 1,
    name: { en: 'Defeat a sector boss', ko: '섹터 보스 1기 격파' } },
  { id: 'd_minigame1', type: 'minigame', goal: 1, credits: 160, rubies: 0,
    name: { en: 'Clear a data-node minigame', ko: '데이터 노드 미니게임 1회 클리어' } },
  { id: 'd_runs2', type: 'runs', goal: 2, credits: 130, rubies: 0,
    name: { en: 'Complete 2 protocol runs', ko: '프로토콜 런 2회 수행' } },
];

// ---- lifetime achievements — progress = meta.data.stats ----
export const ACHIEVEMENTS = [
  { id: 'a_kills1k', stat: 'kills', goal: 1000, credits: 300, rubies: 2,
    name: { en: 'Exterminator I — 1,000 kills', ko: '섬멸자 I — 누적 1,000킬' } },
  { id: 'a_kills5k', stat: 'kills', goal: 5000, credits: 800, rubies: 5,
    name: { en: 'Exterminator II — 5,000 kills', ko: '섬멸자 II — 누적 5,000킬' } },
  { id: 'a_kills20k', stat: 'kills', goal: 20000, credits: 2000, rubies: 12,
    name: { en: 'Exterminator III — 20,000 kills', ko: '섬멸자 III — 누적 20,000킬' } },
  { id: 'a_dash500', stat: 'dashes', goal: 500, credits: 250, rubies: 2,
    name: { en: 'Blade Runner — 500 dashes', ko: '블레이드 러너 — 누적 대시 500회' } },
  { id: 'a_dash2500', stat: 'dashes', goal: 2500, credits: 700, rubies: 4,
    name: { en: 'Blade Saint — 2,500 dashes', ko: '검성 — 누적 대시 2,500회' } },
  { id: 'a_sector5', stat: 'bestSector', goal: 5, credits: 400, rubies: 3,
    name: { en: 'Kernel Diver — reach Sector 5', ko: '커널 다이버 — 섹터 5 도달' } },
  { id: 'a_sector9', stat: 'bestSector', goal: 9, credits: 900, rubies: 6,
    name: { en: 'Vault Breaker — reach Sector 9', ko: '금고 파괴자 — 섹터 9 도달' } },
  { id: 'a_sector13', stat: 'bestSector', goal: 13, credits: 1800, rubies: 12,
    name: { en: 'Origin Walker — reach Sector 13', ko: '기원의 방문자 — 섹터 13 도달' } },
  { id: 'a_sector20', stat: 'bestSector', goal: 20, credits: 2600, rubies: 15,
    name: { en: 'Compiler Breaker — reach Sector 20', ko: '컴파일러 파괴자 — 섹터 20 도달' } },
  { id: 'a_sector30', stat: 'bestSector', goal: 30, credits: 5000, rubies: 30,
    name: { en: 'TERMINUS — reach Sector 30', ko: '터미너스 — 섹터 30 도달' } },
  { id: 'a_win1', stat: 'victories', goal: 1, credits: 500, rubies: 4,
    name: { en: 'Protocol Complete — first victory', ko: '프로토콜 완수 — 첫 승리' } },
  { id: 'a_win5', stat: 'victories', goal: 5, credits: 1200, rubies: 8,
    name: { en: 'System Restored — 5 victories', ko: '시스템 복원 — 승리 5회' } },
  { id: 'a_mini10', stat: 'minigameWins', goal: 10, credits: 350, rubies: 2,
    name: { en: 'Node Cracker — 10 minigame clears', ko: '노드 크래커 — 미니게임 10회 클리어' } },
  { id: 'a_runs30', stat: 'runs', goal: 30, credits: 600, rubies: 3,
    name: { en: 'Veteran Process — 30 runs', ko: '베테랑 프로세스 — 런 30회' } },
];

// ---- LEGENDARY TRIALS — brutal one-time challenges with unique rewards ----
// Completing a trial grants a special TITLE (worn above your ship, visible to
// everyone in multiplayer) and unlocks a special animated hull SKIN.
export const TRIALS = [
  { id: 't_flawless', stat: 'flawless3', goal: 1, skin: 'aurora',
    name: { en: 'TRIAL · FLAWLESS PROTOCOL', ko: '시련 · 무결점 프로토콜' },
    desc: { en: 'Reach Sector 4 without taking a single point of damage. Not one.', ko: '단 1의 피해도 입지 않고 섹터 4에 도달하라. 단 한 대도.' },
    title: { en: 'Flawless', ko: '무결점' } },
  { id: 't_overclock', stat: 'speedrun5', goal: 1, skin: null,
    name: { en: 'TRIAL · OVERCLOCK', ko: '시련 · 오버클럭' },
    desc: { en: 'Break the Administrator and enter Sector 6 within 12 minutes of starting.', ko: '시작 후 12분 안에 어드미니스트레이터를 격파하고 섹터 6에 진입하라.' },
    title: { en: 'Overclocked', ko: '오버클럭' } },
  { id: 't_terminus', stat: 'bestSector', goal: 30, skin: 'terminus',
    name: { en: 'TRIAL · ROOT OF ALL', ko: '시련 · 만물의 뿌리' },
    desc: { en: 'Descend all thirty sectors and silence TERMINUS itself.', ko: '서른 개의 섹터를 모두 내려가 터미너스를 침묵시켜라.' },
    title: { en: 'Root of All', ko: '만물의 뿌리' } },
];

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// deterministic date-seeded pick of 3 dailies — everyone gets the same set each day
function pickDailies(dateKey) {
  let seed = 0;
  for (const ch of dateKey) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const pool = DAILY_POOL.slice();
  const out = [];
  for (let i = 0; i < 3 && pool.length; i++) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    out.push(pool.splice(seed % pool.length, 1)[0]);
  }
  return out;
}

export class Quests {
  constructor(meta) {
    this.meta = meta;
    this._ensure();
  }

  _ensure() {
    const today = todayKey();
    if (!this.meta.data.quests || this.meta.data.quests.date !== today) {
      this.meta.data.quests = { date: today, prog: {}, claimed: [], achClaimed: (this.meta.data.quests && this.meta.data.quests.achClaimed) || [] };
      this.meta.save();
    }
    // very old saves may lack achClaimed
    if (!Array.isArray(this.meta.data.quests.achClaimed)) this.meta.data.quests.achClaimed = [];
  }

  // record progress events — called from run finalize / boss down / minigame win
  addProgress(type, n = 1) {
    if (!n) return;
    this._ensure();
    const q = this.meta.data.quests;
    if (type === 'sector') q.prog.sector = Math.max(q.prog.sector || 0, n); // best-of, not sum
    else q.prog[type] = (q.prog[type] || 0) + n;
    this.meta.save();
  }

  dailies() {
    this._ensure();
    const q = this.meta.data.quests;
    return pickDailies(q.date).map((d) => {
      const prog = Math.min(q.prog[d.type] || 0, d.goal);
      return { ...d, prog, done: prog >= d.goal, claimed: q.claimed.includes(d.id) };
    });
  }

  achievements() {
    this._ensure();
    const s = this.meta.data.stats || {};
    const q = this.meta.data.quests;
    return ACHIEVEMENTS.map((a) => {
      const prog = Math.min(s[a.stat] || 0, a.goal);
      return { ...a, prog, done: prog >= a.goal, claimed: q.achClaimed.includes(a.id) };
    });
  }

  trials() {
    this._ensure();
    const s = this.meta.data.stats || {};
    const claimed = this.meta.data.quests.trialClaimed || [];
    return TRIALS.map((tr) => {
      const prog = Math.min(s[tr.stat] || 0, tr.goal);
      return { ...tr, prog, done: prog >= tr.goal, claimed: claimed.includes(tr.id) };
    });
  }

  claimTrial(id, accounts) {
    this._ensure();
    const q = this.meta.data.quests;
    if (!Array.isArray(q.trialClaimed)) q.trialClaimed = [];
    const tr = this.trials().find((x) => x.id === id);
    if (!tr || !tr.done || tr.claimed) return null;
    q.trialClaimed.push(id);
    if (!Array.isArray(this.meta.data.trials)) this.meta.data.trials = [];
    this.meta.data.trials.push(id); // unlocks the trial skin in customize
    this.meta.save();
    return tr;
  }

  claimable() {
    return this.dailies().filter((d) => d.done && !d.claimed).length
      + this.achievements().filter((a) => a.done && !a.claimed).length
      + this.trials().filter((x) => x.done && !x.claimed).length;
  }

  claim(id) {
    this._ensure();
    const q = this.meta.data.quests;
    const d = this.dailies().find((x) => x.id === id);
    if (d && d.done && !d.claimed) {
      q.claimed.push(id);
      this.meta.data.credits += d.credits;
      if (d.rubies) this.meta.addRubies(d.rubies);
      this.meta.save();
      return { credits: d.credits, rubies: d.rubies };
    }
    const a = this.achievements().find((x) => x.id === id);
    if (a && a.done && !a.claimed) {
      q.achClaimed.push(id);
      this.meta.data.credits += a.credits;
      if (a.rubies) this.meta.addRubies(a.rubies);
      this.meta.save();
      return { credits: a.credits, rubies: a.rubies };
    }
    return null;
  }
}
