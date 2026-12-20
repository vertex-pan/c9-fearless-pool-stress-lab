// Deterministic Fearless Draft lockout & pool-exhaustion risk engine.
// Pure ES module, zero dependencies, Node 22 + browser compatible.

export const ROLES = Object.freeze(['TOP', 'JGL', 'MID', 'ADC', 'SUP']);

/**
 * Sample illustrative roster/comfort-pool data (NOT official GRID/Riot live feed).
 * Judges can paste or replace with any GRID-shaped series JSON in the UI.
 */
export const SAMPLE_SERIES = Object.freeze({
  seriesId: 'demo-bo5-fearless-01',
  format: 'BO5',
  note: 'Illustrative sample data for demo only',
  teams: {
    blue: {
      name: 'Cloud9 (Sample)',
      code: 'C9',
      pools: {
        TOP: ["K'Sante", 'Rumble', 'Renekton', 'Gnar', 'Jax', 'Ambessa'],
        JGL: ['Vi', 'Sejuani', 'Lee Sin', 'Viego', 'Maokai', 'Xin Zhao'],
        MID: ['Azir', 'Orianna', 'Ahri', 'Sylas', 'Corki', 'Yone'],
        ADC: ["Kai'Sa", 'Varus', 'Ezreal', 'Xayah', 'Jhin', 'Ashe'],
        SUP: ['Nautilus', 'Rell', 'Rakan', 'Alistar', 'Renata Glasc', 'Leona'],
      },
    },
    red: {
      name: 'Opponent (Sample)',
      code: 'OPP',
      pools: {
        TOP: ["K'Sante", 'Renekton', 'Aatrox', 'Ornn'],
        JGL: ['Vi', 'Sejuani', 'Wukong', 'Skarner'],
        MID: ['Azir', 'Orianna', 'Taliyah', 'Tristana', 'Hwei'],
        ADC: ["Kai'Sa", 'Xayah', 'Jinx', 'Varus'],
        SUP: ['Rell', 'Rakan', 'Braum', 'Nautilus'],
      },
    },
  },
  games: [
    {
      game: 1,
      bluePicks: { TOP: "K'Sante", JGL: 'Vi', MID: 'Azir', ADC: "Kai'Sa", SUP: 'Rell' },
      redPicks: { TOP: 'Renekton', JGL: 'Sejuani', MID: 'Orianna', ADC: 'Xayah', SUP: 'Nautilus' },
    },
    {
      game: 2,
      bluePicks: { TOP: 'Rumble', JGL: 'Lee Sin', MID: 'Ahri', ADC: 'Varus', SUP: 'Rakan' },
      redPicks: { TOP: 'Aatrox', JGL: 'Wukong', MID: 'Taliyah', ADC: 'Jinx', SUP: 'Braum' },
    },
  ],
});

export function cloneSeries(series) {
  return JSON.parse(JSON.stringify(series));
}

/** Validates a series JSON object before loading it into the simulator. */
export function validateSeries(obj) {
  const errors = [];
  if (!obj || typeof obj !== 'object') return { ok: false, errors: ['Series JSON must be an object.'] };
  if (obj.format !== 'BO3' && obj.format !== 'BO5') errors.push('format must be "BO3" or "BO5".');
  if (!obj.teams?.blue?.pools || !obj.teams?.red?.pools) {
    errors.push('teams.blue.pools and teams.red.pools are required.');
  } else {
    for (const side of ['blue', 'red']) {
      for (const role of ROLES) {
        if (!Array.isArray(obj.teams[side].pools[role])) {
          errors.push(`teams.${side}.pools.${role} must be an array of champion names.`);
        }
      }
    }
  }
  if (!Array.isArray(obj.games)) errors.push('games must be an array.');
  return { ok: errors.length === 0, errors };
}

/** Collects all champions permanently locked out by Fearless Draft rules. */
export function getLockedChampions(games = []) {
  const locked = new Set();
  for (const g of games) {
    for (const side of [g.bluePicks, g.redPicks]) {
      if (!side) continue;
      for (const champ of Object.values(side)) {
        if (champ) locked.add(champ);
      }
    }
  }
  return locked;
}

/** Computes remaining comfort pool, stress level, and risk rating per role. */
export function analyzeSidePool(team, lockedSet, currentBans = new Set()) {
  const byRole = {};
  let totalComfort = 0;
  let totalRemaining = 0;
  const criticalRoles = [];

  for (const role of ROLES) {
    const comfort = team.pools[role] || [];
    const remaining = comfort.filter((c) => !lockedSet.has(c) && !currentBans.has(c));
    const locked = comfort.filter((c) => lockedSet.has(c));
    const banned = comfort.filter((c) => !lockedSet.has(c) && currentBans.has(c));
    totalComfort += comfort.length;
    totalRemaining += remaining.length;

    let risk = 'SAFE';
    if (remaining.length <= 1) risk = 'CRITICAL';
    else if (remaining.length === 2) risk = 'HIGH';
    else if (remaining.length === 3) risk = 'MODERATE';

    if (risk === 'CRITICAL' || risk === 'HIGH') criticalRoles.push(role);

    byRole[role] = {
      comfortCount: comfort.length,
      lockedCount: locked.length,
      bannedCount: banned.length,
      remainingCount: remaining.length,
      remaining,
      locked,
      banned,
      stressPct: comfort.length === 0 ? 100 : Math.round(((comfort.length - remaining.length) / comfort.length) * 100),
      risk,
    };
  }

  return {
    name: team.name,
    code: team.code,
    totalComfort,
    totalRemaining,
    overallStressPct: totalComfort === 0 ? 100 : Math.round(((totalComfort - totalRemaining) / totalComfort) * 100),
    criticalRoles,
    byRole,
  };
}

/** Ranks target bans against opponent based on series attrition value. */
export function recommendAttritionBans(opponentAnalysis, blueAnalysis, limit = 5) {
  const candidates = new Map();

  for (const role of ROLES) {
    const oppRole = opponentAnalysis.byRole[role];
    const selfRole = blueAnalysis.byRole[role];
    if (oppRole.remainingCount === 0) continue;

    const scarcityScore = Math.round(100 / oppRole.remainingCount);
    for (const champ of oppRole.remaining) {
      const existing = candidates.get(champ) || {
        champion: champ,
        score: 0,
        roles: [],
        selfConflict: false,
        reason: '',
      };
      existing.score += scarcityScore;
      existing.roles.push(role);
      if (selfRole.remaining.includes(champ)) {
        existing.selfConflict = true;
        existing.score -= 10;
      }
      candidates.set(champ, existing);
    }
  }

  return [...candidates.values()]
    .map((c) => {
      const flexBonus = c.roles.length > 1 ? 15 : 0;
      const finalScore = Math.max(0, c.score + flexBonus);
      const roleLabel = c.roles.join('/');
      const conflictNote = c.selfConflict ? ' (also in your remaining pool)' : '';
      return {
        champion: c.champion,
        roles: c.roles,
        score: finalScore,
        selfConflict: c.selfConflict,
        reason: `Squeezes ${roleLabel} down to ${opponentAnalysis.byRole[c.roles[0]].remainingCount - 1} comfort pick(s)${conflictNote}.`,
      };
    })
    .sort((a, b) => b.score - a.score || a.champion.localeCompare(b.champion))
    .slice(0, limit);
}

/** Full analysis snapshot for the next game in a Fearless Draft series. */
export function analyzeSeries(series, currentBans = []) {
  const locked = getLockedChampions(series.games || []);
  const banSet = new Set(currentBans);
  const blue = analyzeSidePool(series.teams.blue, locked, banSet);
  const red = analyzeSidePool(series.teams.red, locked, banSet);
  const nextGame = (series.games?.length || 0) + 1;
  const maxGames = series.format === 'BO3' ? 3 : 5;
  const banRecommendations = recommendAttritionBans(red, blue, 5);

  return {
    seriesId: series.seriesId,
    format: series.format,
    nextGame,
    maxGames,
    lockedCount: locked.size,
    lockedChampions: [...locked].sort(),
    blue,
    red,
    banRecommendations,
  };
}

/** Appends a completed game to the series after ensuring no Fearless lockout violation. */
export function addGame(series, bluePicks, redPicks) {
  const maxGames = series.format === 'BO3' ? 3 : 5;
  if ((series.games?.length || 0) >= maxGames) {
    throw new Error(`Series already reached maximum ${maxGames} games.`);
  }
  const locked = getLockedChampions(series.games || []);
  const usedInGame = new Set();

  for (const [sideName, picks] of [['blue', bluePicks], ['red', redPicks]]) {
    for (const role of ROLES) {
      const champ = (picks?.[role] || '').trim();
      if (!champ) continue;
      if (locked.has(champ)) {
        throw new Error(`Fearless violation (${sideName} ${role}): "${champ}" is already locked.`);
      }
      if (usedInGame.has(champ)) {
        throw new Error(`Duplicate pick in game (${sideName} ${role}): "${champ}".`);
      }
      usedInGame.add(champ);
    }
  }

  const next = cloneSeries(series);
  next.games.push({
    game: next.games.length + 1,
    bluePicks: { ...bluePicks },
    redPicks: { ...redPicks },
  });
  return next;
}

/** Computes remaining pool % curve across Game 0..completed games for visualization. */
export function computeAttritionCurve(series) {
  const points = [];
  const games = series.games || [];
  for (let i = 0; i <= games.length; i++) {
    const partial = { ...series, games: games.slice(0, i) };
    const rep = analyzeSeries(partial);
    points.push({
      label: i === 0 ? 'Start' : `After G${i}`,
      blueStressPct: rep.blue.overallStressPct,
      redStressPct: rep.red.overallStressPct,
      blueRemaining: rep.blue.totalRemaining,
      redRemaining: rep.red.totalRemaining,
    });
  }
  return points;
}

/** Exports a concise Markdown coach brief for pre-game prep. */
export function buildCoachBriefMarkdown(series, currentBans = []) {
  const rep = analyzeSeries(series, currentBans);
  const lines = [
    `# Coach Brief: ${rep.seriesId} (Preparing Game ${Math.min(rep.nextGame, rep.maxGames)} of ${rep.maxGames})`,
    '',
    `- **Format:** ${rep.format} Fearless Draft`,
    `- **Champions Locked:** ${rep.lockedCount}`,
    `- **Simulated Bans:** ${currentBans.length ? currentBans.join(', ') : 'None'}`,
    `- **${rep.blue.name} Stress:** ${rep.blue.overallStressPct}% (${rep.blue.totalRemaining}/${rep.blue.totalComfort} comfort picks left)`,
    `- **${rep.red.name} Stress:** ${rep.red.overallStressPct}% (${rep.red.totalRemaining}/${rep.red.totalComfort} comfort picks left)`,
    '',
    '## Critical / High-Risk Opponent Roles',
  ];
  if (rep.red.criticalRoles.length === 0) {
    lines.push('- None yet.');
  } else {
    for (const r of rep.red.criticalRoles) {
      const d = rep.red.byRole[r];
      lines.push(`- **${r} [${d.risk}]:** ${d.remainingCount}/${d.comfortCount} left (${d.remaining.join(', ') || 'exhausted'})`);
    }
  }
  lines.push('', '## Top Attrition Bans');
  for (const [i, rec] of rep.banRecommendations.entries()) {
    lines.push(`${i + 1}. **${rec.champion}** (score ${rec.score}) — ${rec.reason}`);
  }
  return lines.join('\n');
}
