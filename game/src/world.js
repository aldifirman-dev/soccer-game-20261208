import { GOAL, MATCH_SECONDS, PITCH, TEAMS, NAMES } from "./config.js";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hypot = (x, y) => Math.hypot(x, y) || 1;
const approach = (v, target, amount) => v + clamp(target - v, -amount, amount);

export function seeded(seed) {
  let state = (Number(seed) >>> 0) || 1;
  return () => {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function player(team, i, x, y) {
  return {
    id: `${team}-${i}`, team, index: i, name: NAMES[team][i], keeper: i === 0,
    x, y, vx: 0, vy: 0, stamina: 1, facing: team === 0 ? 1 : -1,
    cooldown: 0, runPhase: i * 1.7, targetX: x, targetY: y, dive: 0, diveDir: 1
  };
}

export function createWorld(seed = 1) {
  const rng = seeded(seed);
  const w = {
    rng, players: [], ball: { x: 640, y: 360, vx: 0, vy: 0, z: 0, vz: 0, owner: null, spin: 0 },
    scores: [0, 0], clock: MATCH_SECONDS, mode: "title", countdown: 3, goalTimer: 0,
    goalTeam: 0, scorer: "", scorers: [[], []], shots: [0, 0], selected: 1,
    events: [], crowdPulse: 0, crowdTeam: 0, flash: 0, paused: false, elapsed: 0, passSwitchTimer: 0
  };
  for (let t = 0; t < 2; t++) {
    const side = TEAMS[t].side;
    const xs = t === 0 ? [PITCH.left + 24, 405, 490, 365, 530] : [PITCH.right - 24, 875, 790, 915, 750];
    const ys = [360, 250, 470, 360, 335];
    for (let i = 0; i < 5; i++) w.players.push(player(t, i, xs[i], ys[i]));
  }
  w.selected = nearestOutfielder(w, 640, 360, 0).index;
  w.crowd = Array.from({ length: 216 }, () => ({
    x: 126 + rng() * 1028, y: rng() < .5 ? 46 + rng() * 66 : 590 + rng() * 66,
    r: 1.4 + rng() * 2.4, hue: Math.floor(rng() * 360), phase: rng() * 6.28
  }));
  return w;
}

function nearestOutfielder(w, x, y, team) {
  return w.players.filter(p => p.team === team && !p.keeper)
    .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
}

function playerById(w, id) { return w.players.find(p => p.id === id); }
function own(w, id) { return playerById(w, id); }

export function beginMatch(w) {
  w.mode = "countdown"; w.countdown = 3; w.clock = MATCH_SECONDS; w.elapsed = 0;
  w.scores = [0, 0]; w.scorers = [[], []]; w.shots = [0, 0];
  w.goalTimer = 0; w.paused = false; w.events.push("whistle");
  kickoff(w, 0);
}

function kickoff(w, team) {
  const formations = [
    [[PITCH.left + 24, 360], [430, 250], [470, 470], [490, 335], [545, 385]],
    [[PITCH.right - 24, 360], [850, 250], [810, 470], [790, 335], [735, 385]]
  ];
  w.players.forEach(p => {
    [p.x, p.y] = formations[p.team][p.index];
    p.vx = p.vy = 0; p.cooldown = .2;
  });
  w.ball = { x: 640, y: 360, vx: 0, vy: 0, z: 0, vz: 0, owner: `${team}-2`, spin: 0 };
  w.selected = nearestOutfielder(w, 640, 360, 0).index;
}

function goal(w, team, scorer) {
  if (w.mode !== "play") return;
  w.scores[team]++;
  w.goalTeam = team; w.scorer = scorer || "A moment of magic";
  w.scorers[team].push(w.scorer);
  w.mode = "goal"; w.goalTimer = 3.2; w.crowdPulse = 2.8; w.crowdTeam = team; w.flash = .35;
  w.events.push("goal");
  w.ball.owner = null; w.ball.vx = 0; w.ball.vy = 0; w.ball.z = 9; w.ball.vz = 0;
  w.ball.x = team === 0 ? PITCH.right + 4 : PITCH.left - 4;
  w.ball.y = 360;
}

export function celebrateScene(w, team = 0) {
  w.mode = "goal"; w.scores[team] = 1; w.goalTeam = team; w.scorer = NAMES[team][2];
  w.scorers[team] = [w.scorer]; w.goalTimer = 2.5; w.crowdPulse = 2.8; w.crowdTeam = team;
  w.ball.owner = null; w.ball.x = team === 0 ? PITCH.right + 4 : PITCH.left - 4; w.ball.y = 360;
  w.ball.z = 9; w.ball.vx = w.ball.vy = w.ball.vz = 0;
}

function pass(w, p, target) {
  const b = w.ball;
  const tx = target.x + target.vx * .28, ty = target.y + target.vy * .28;
  let dx = tx - p.x, dy = ty - p.y, d = hypot(dx, dy);
  b.owner = null; b.z = 0; b.vz = 0; b.x = p.x + dx / d * 18; b.y = p.y + dy / d * 18;
  b.vx = dx / d * 430; b.vy = dy / d * 430; p.cooldown = .48;
  if (p.team === 0) { w.selected = target.index; w.passSwitchTimer = .55; }
  p.facing = Math.sign(dx) || p.facing; w.events.push("kick");
}

function shoot(w, p, targetX = p.team === 0 ? PITCH.right + 36 : PITCH.left - 36, targetY = 360) {
  const b = w.ball, dx = targetX - p.x, dy = targetY - p.y, d = hypot(dx, dy);
  b.owner = null; b.x = p.x + dx / d * 20; b.y = p.y + dy / d * 20;
  b.vx = dx / d * 610; b.vy = dy / d * 610; b.z = 2; b.vz = 290; p.cooldown = .8;
  if ((p.team === 0 ? targetX > PITCH.right : targetX < PITCH.left) &&
      targetY > GOAL.top - 18 && targetY < GOAL.bottom + 18) w.shots[p.team]++;
  w.events.push("kick");
}

export function step(w, input = {}, dt = 1 / 60) {
  if (w.paused || w.mode === "title" || w.mode === "end") return;
  dt = Math.min(dt, .04); w.elapsed += dt;
  w.events.length = 0;
  if (w.mode === "countdown") {
    w.countdown -= dt;
    if (w.countdown <= 0) { w.mode = "play"; w.countdown = 0; w.events.push("whistle"); }
    return;
  }
  if (w.mode === "goal") {
    w.goalTimer -= dt; w.crowdPulse = Math.max(0, w.crowdPulse - dt);
    w.flash = Math.max(0, w.flash - dt);
    if (w.goalTimer <= 0) { kickoff(w, 1 - w.goalTeam); w.mode = "countdown"; w.countdown = 1.1; }
    return;
  }
  w.clock = Math.max(0, w.clock - dt);
  if (w.clock <= 0) { w.mode = "end"; w.events.push("whistle"); return; }
  const b = w.ball;
  w.passSwitchTimer = Math.max(0, w.passSwitchTimer - dt);
  const controlled = w.players.find(p => p.id === b.owner);
  let active = w.players.find(p => p.team === 0 && p.index === w.selected);
  if (b.owner && controlled?.team === 0) {
    active = controlled;
    if (input.passTarget && input.passTarget.team === 0 && input.passTarget.id !== controlled.id) pass(w, controlled, input.passTarget);
    else if (input.shoot) shoot(w, controlled, input.targetX, input.targetY);
  } else if (input.shoot && active && !active.keeper && !b.owner && Math.hypot(active.x - b.x, active.y - b.y) < 70) {
    shoot(w, active, input.targetX, input.targetY);
  }
  if (input.passTarget && !controlled) {
    const candidate = nearestOutfielder(w, b.x, b.y, 0);
    if (candidate) w.selected = candidate.index;
  }
  if (!controlled && !b.owner && active && Math.hypot(active.x - b.x, active.y - b.y) < 32 && !input.shoot) {
    b.owner = active.id;
  }
  const chaser = nearestOutfielder(w, b.x, b.y, 0);
  if (!b.owner && !w.passSwitchTimer && chaser && chaser.index !== w.selected) w.selected = chaser.index;
  active = w.players.find(p => p.team === 0 && p.index === w.selected);
  const possession = w.players.find(p => p.id === b.owner);

  for (const p of w.players) {
    p.cooldown = Math.max(0, p.cooldown - dt);
    p.runPhase += dt * (p.stamina < .3 ? 5 : 8);
    let tx = p.targetX, ty = p.targetY;
    if (p.keeper) {
      p.dive = Math.max(0, p.dive - dt);
      tx = p.team === 0 ? PITCH.left + 30 : PITCH.right - 30;
      ty = clamp(b.y, 330, 390);
      if (Math.abs(b.x - tx) < 230) {
        tx += Math.sign(b.x - tx) * 18;
        if (Math.abs(b.x - tx) < 185 && Math.hypot(b.vx, b.vy) > 170 && b.z < 40) {
          p.dive = .3; p.diveDir = Math.sign(b.y - p.y) || 1;
        }
      }
    } else if (p === active) {
      const speed = input.sprint && p.stamina > .04 ? 1 : .72;
      const ix = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const iy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
      const il = hypot(ix, iy);
      tx = p.x + ix / il * (il > 1 ? 0 : 0);
      ty = p.y;
      if (il > 1) { tx = p.x + ix / il * 100; ty = p.y + iy / il * 100; }
      else if (il > 0) { tx = p.x + ix * 100; ty = p.y + iy * 100; }
      else { tx = p.x; ty = p.y; }
      p._moveScale = speed;
    } else if (p.team === 0) {
      const ballCarrier = possession?.team === 0;
      const forward = 1;
      const lane = (p.index % 2 ? -1 : 1);
      tx = clamp(470 + (p.index - 2) * 120 + (ballCarrier ? 50 : 0), PITCH.left + 65, PITCH.right - 65);
      ty = clamp(360 + lane * (76 + Math.sin(p.runPhase) * 32), PITCH.top + 55, PITCH.bottom - 55);
      if (b.x > 800 && p.index !== 1) tx += 70 * forward;
      if (possession?.id === p.id) { tx = p.x; ty = p.y; }
      p._moveScale = 1;
    } else {
      if (possession?.team === 0) {
        const opp = possession;
        const press = w.players.filter(q => q.team === 1 && !q.keeper)
          .sort((a, b) => Math.hypot(a.x - opp.x, a.y - opp.y) - Math.hypot(b.x - opp.x, b.y - opp.y))[0];
        const distance = Math.hypot(p.x - opp.x, p.y - opp.y);
        if (p === press) {
          tx = opp.x + (p.index % 2 ? 18 : -16); ty = opp.y + (p.index % 2 ? 12 : -12);
        } else if (distance < 185) {
          tx = opp.x - 74; ty = opp.y + (p.index % 2 ? 54 : -54);
        } else {
          tx = clamp(825 + (p.index - 2) * 62, PITCH.left + 75, PITCH.right - 65);
          ty = clamp(360 + (p.index % 2 ? -116 : 116), PITCH.top + 55, PITCH.bottom - 55);
        }
      } else {
        tx = clamp(850 + (p.index - 2) * 75, PITCH.left + 65, PITCH.right - 65);
        ty = clamp(360 + (p.index % 2 ? -100 : 100), PITCH.top + 55, PITCH.bottom - 55);
      }
      p._moveScale = 1;
    }

    if (p !== active || p.keeper) {
      const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
      const speed = p.keeper ? 145 : 168;
      p.vx = d > 5 ? dx / d * speed : p.vx * .7;
      p.vy = d > 5 ? dy / d * speed : p.vy * .7;
    } else {
      const speed = 208 * (p._moveScale || 1);
      const ix = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      const iy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
      const d = hypot(ix, iy);
      p.vx = ix / d * speed * (Math.abs(ix) + Math.abs(iy) > 1 ? .707 : 1);
      p.vy = iy / d * speed * (Math.abs(ix) + Math.abs(iy) > 1 ? .707 : 1);
      if (ix || iy) p.facing = Math.sign(ix) || p.facing;
      if (input.sprint && (ix || iy)) p.stamina = Math.max(0, p.stamina - dt * .34);
      else p.stamina = Math.min(1, p.stamina + dt * .17);
    }
    if (p.team !== 0 || p !== active) p.stamina = Math.min(1, p.stamina + dt * .12);
    p.x = clamp(p.x + p.vx * dt, PITCH.left + (p.keeper ? 8 : 13), PITCH.right - (p.keeper ? 8 : 13));
    p.y = clamp(p.y + p.vy * dt, PITCH.top + 13, PITCH.bottom - 13);
  }

  const carrier = w.players.find(p => p.id === b.owner);
  if (carrier) {
    b.x = carrier.x + carrier.facing * 15; b.y = carrier.y + 7;
    b.vx = carrier.vx; b.vy = carrier.vy; b.z = 0;
    if (carrier.team === 1 && carrier.cooldown <= 0 && carrier.x < 440 && w.rng() < .018) {
      shoot(w, carrier, PITCH.left - 30, 360 + (w.rng() - .5) * 45);
    } else if (carrier.team === 1 && carrier.cooldown <= 0 && w.rng() < .014) {
      const mates = w.players.filter(p => p.team === 1 && !p.keeper && p.id !== carrier.id)
        .sort((a, c) => Math.hypot(a.x - carrier.x, a.y - carrier.y) - Math.hypot(c.x - carrier.x, c.y - carrier.y));
      if (mates[0]) pass(w, carrier, mates[0]);
    }
  } else {
    b.x += b.vx * dt; b.y += b.vy * dt;
    b.vx *= Math.pow(.982, dt * 60); b.vy *= Math.pow(.982, dt * 60);
    b.z += b.vz * dt; b.vz -= 690 * dt;
    if (b.z < 0) { b.z = 0; b.vz = Math.abs(b.vz) > 65 ? Math.abs(b.vz) * .43 : 0; }
    b.spin += Math.hypot(b.vx, b.vy) * dt * .035;
    if (b.x < PITCH.left - 25 || b.x > PITCH.right + 25) {
      if (b.y > GOAL.top && b.y < GOAL.bottom && b.z < 34) {
        goal(w, b.x > PITCH.right ? 0 : 1, nearestPlayerName(w, b.x > PITCH.right ? 0 : 1)); return;
      }
      if (b.y > GOAL.top && b.y < GOAL.bottom) {
        b.x = b.x > PITCH.right ? PITCH.right + 24 : PITCH.left - 24;
        b.vx *= -.58; b.vz *= -.35; b.z = 30; return;
      }
      restart(w, clamp(b.y, PITCH.top + 8, PITCH.bottom - 8)); return;
    }
    if (b.y < PITCH.top - 22 || b.y > PITCH.bottom + 22) {
      restart(w, clamp(b.y, PITCH.top + 8, PITCH.bottom - 8)); return;
    }
    if (b.y < PITCH.top + 4 || b.y > PITCH.bottom - 4) {
      b.y = clamp(b.y, PITCH.top + 4, PITCH.bottom - 4); b.vy *= -.68;
    }
    if (Math.abs(b.x - PITCH.left) < 5 || Math.abs(b.x - PITCH.right) < 5) {
      const inGoalMouth = b.y > GOAL.top && b.y < GOAL.bottom;
      if (!inGoalMouth) { b.vx *= -.72; b.x = clamp(b.x, PITCH.left + 5, PITCH.right - 5); }
    }
    for (const p of w.players) {
      const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy);
      if (d < (p.keeper ? 22 : 17) && b.z < (p.keeper ? 28 : 10)) {
        if (p.keeper && (Math.abs(b.vx) > 120 || Math.abs(b.vy) > 120)) {
          p.dive = .3; p.diveDir = Math.sign(dy) || 1;
          b.vx = (p.team === 0 ? 1 : -1) * (145 + Math.abs(b.vx) * .22);
          b.vy += (w.rng() - .5) * 120; b.vz = 40; b.z = Math.max(4, b.z);
        } else if (d > 0 && (b.vx * dx + b.vy * dy) < 0) {
          b.vx += dx / d * 85; b.vy += dy / d * 85;
        } else if (d < 23 && Math.hypot(b.vx, b.vy) < 230 && !p.keeper) {
          b.owner = p.id;
          if (p.team === 0) w.selected = p.index;
          break;
        }
      }
    }
  }
  if (w.crowdPulse > 0) w.crowdPulse = Math.max(0, w.crowdPulse - dt);
}

function nearestPlayerName(w, team) {
  return w.players.filter(p => p.team === team && !p.keeper)
    .sort((a, b) => Math.abs(a.x - w.ball.x) - Math.abs(b.x - w.ball.x))[0]?.name;
}

function restart(w, y) {
  const p = w.players.filter(player => !player.keeper)
    .sort((a, b) => Math.hypot(a.x - w.ball.x, a.y - y) - Math.hypot(b.x - w.ball.x, b.y - y))[0];
  w.ball = { x: clamp(w.ball.x, PITCH.left + 12, PITCH.right - 12), y, vx: 0, vy: 0, z: 0, vz: 0, owner: p.id, spin: 0 };
  w.events.push("kick");
}

export function syntheticPlayInput(w, frame) {
  const carrier = w.players.find(p => p.id === w.ball.owner);
  if (frame % 110 === 45) {
    const teammate = w.players.filter(p => p.team === 0 && !p.keeper && p.id !== carrier?.id)
      .sort((a, b) => Math.hypot(a.x - w.ball.x, a.y - w.ball.y) - Math.hypot(b.x - w.ball.x, b.y - w.ball.y))[0];
    return { right: true, up: frame % 2 === 0, down: false, sprint: false, passTarget: teammate };
  }
  return {
    right: true, left: false, up: Math.sin(frame / 23) > .48, down: Math.sin(frame / 23) < -.48,
    sprint: frame % 160 < 34, shoot: frame % 190 === 120, targetX: PITCH.right, targetY: 360
  };
}
