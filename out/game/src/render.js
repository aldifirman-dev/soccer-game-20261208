import { GOAL, H, PITCH, TEAMS, W } from "./config.js";

const rounded = (ctx, x, y, w, h, r) => {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
};

function drawBackdrop(ctx, w, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#17263a"); sky.addColorStop(.34, "#694951"); sky.addColorStop(.56, "#ed8d58"); sky.addColorStop(.8, "#df694c"); sky.addColorStop(1, "#263944");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  const sun = ctx.createRadialGradient(640, 182, 18, 640, 182, 390);
  sun.addColorStop(0, "#ffcb7c44"); sun.addColorStop(1, "#ffb56a00");
  ctx.fillStyle = sun; ctx.fillRect(180, 0, 920, 580);
  ctx.fillStyle = "#182331";
  for (let x = 0; x < W; x += 53) {
    const height = 50 + ((x * 37) % 93);
    ctx.fillRect(x, 114 - height, 39, height);
    ctx.fillStyle = "#263341";
    for (let wy = 128 - height; wy < 110; wy += 16) {
      ctx.fillRect(x + 7, wy, 4, 5); ctx.fillRect(x + 23, wy, 4, 5);
    }
    ctx.fillStyle = "#182331";
  }
  ctx.fillStyle = "#111923"; ctx.fillRect(0, 115, W, 27);
  ctx.fillStyle = "#efb975"; ctx.globalAlpha = .14;
  for (let i = 0; i < 9; i++) {
    const lx = 80 + i * 140;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx - 90, 490); ctx.lineTo(lx + 90, 490); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawCrowd(ctx, world, t) {
  ctx.fillStyle = "#26323c";
  ctx.fillRect(110, 31, 1060, 106); ctx.fillRect(110, 583, 1060, 106);
  ctx.fillStyle = "#49515a";
  for (let row = 0; row < 3; row++) {
    ctx.fillRect(115, 58 + row * 28, 1050, 2);
    ctx.fillRect(115, 609 + row * 28, 1050, 2);
  }
  const pulse = world.crowdPulse > 0;
  for (const [i, dot] of world.crowd.entries()) {
    const jump = pulse ? Math.max(0, Math.sin(t * 15 + dot.phase)) * Math.min(1, world.crowdPulse) * 7 : 0;
    ctx.fillStyle = pulse && i % 4 === world.crowdTeam ? "#ffd78e" : `hsl(${dot.hue} 24% ${36 + (i % 3) * 10}%)`;
    ctx.beginPath(); ctx.arc(dot.x, dot.y - jump, dot.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#f4b76b"; ctx.globalAlpha = .8;
  for (const x of [126, 1154]) {
    ctx.fillRect(x - 3, 42, 6, 12); ctx.fillRect(x - 30, 55, 60, 2);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#111923"; ctx.fillRect(110, 125, 1060, 18);
  ctx.fillStyle = "#f3b26e";
  ctx.font = "700 10px system-ui"; ctx.textAlign = "center"; ctx.letterSpacing = "3px";
  ctx.fillText("GOLDEN HOUR CUP  •  EAST DOCKS", 640, 138);
  ctx.letterSpacing = "0px";
}

function drawGoal(ctx, x, side) {
  const left = side < 0;
  const gx = left ? x - GOAL.depth : x;
  ctx.save();
  ctx.fillStyle = "#d6c6a066"; ctx.fillRect(gx, GOAL.top, GOAL.depth, GOAL.bottom - GOAL.top);
  ctx.strokeStyle = "#e9e4d7"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath();
  if (left) { ctx.moveTo(x, GOAL.top); ctx.lineTo(x - GOAL.depth, GOAL.top); ctx.lineTo(x - GOAL.depth, GOAL.bottom); ctx.lineTo(x, GOAL.bottom); }
  else { ctx.moveTo(x, GOAL.top); ctx.lineTo(x + GOAL.depth, GOAL.top); ctx.lineTo(x + GOAL.depth, GOAL.bottom); ctx.lineTo(x, GOAL.bottom); }
  ctx.stroke();
  ctx.strokeStyle = "#fff8"; ctx.lineWidth = 1;
  for (let y = GOAL.top + 10; y < GOAL.bottom; y += 14) {
    ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx + GOAL.depth, y); ctx.stroke();
  }
  ctx.restore();
}

function drawPitch(ctx) {
  ctx.fillStyle = "#18231f"; ctx.fillRect(PITCH.left - 10, PITCH.top - 10, PITCH.right - PITCH.left + 20, PITCH.bottom - PITCH.top + 20);
  ctx.fillStyle = "#294b45"; ctx.fillRect(PITCH.left, PITCH.top, PITCH.right - PITCH.left, PITCH.bottom - PITCH.top);
  const sw = (PITCH.right - PITCH.left) / 10;
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i % 2 ? "#2e594d" : "#386454";
    ctx.fillRect(PITCH.left + i * sw, PITCH.top, sw + 1, PITCH.bottom - PITCH.top);
  }
  ctx.strokeStyle = "#e8ead7b8"; ctx.lineWidth = 2.2;
  ctx.strokeRect(PITCH.left, PITCH.top, PITCH.right - PITCH.left, PITCH.bottom - PITCH.top);
  ctx.beginPath(); ctx.moveTo(640, PITCH.top); ctx.lineTo(640, PITCH.bottom); ctx.stroke();
  ctx.beginPath(); ctx.arc(640, 360, 65, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#eff0d0"; ctx.beginPath(); ctx.arc(640, 360, 3.2, 0, Math.PI * 2); ctx.fill();
  for (const left of [true, false]) {
    const x = left ? PITCH.left : PITCH.right;
    ctx.strokeRect(left ? x : x - 115, 255, 115, 210);
    ctx.strokeRect(left ? x : x - 46, 300, 46, 120);
    ctx.beginPath(); ctx.arc(left ? x + 73 : x - 73, 360, 3, 0, Math.PI * 2); ctx.fill();
  }
  for (const y of [PITCH.top + 12, PITCH.bottom - 12]) {
    ctx.beginPath(); ctx.arc(PITCH.left, y, 4, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(PITCH.right, y, 4, 0, Math.PI * 2); ctx.stroke();
  }
  drawGoal(ctx, PITCH.left, -1); drawGoal(ctx, PITCH.right, 1);
}

function drawPlayer(ctx, p, selected, t) {
  const team = TEAMS[p.team], bob = Math.sin(p.runPhase + t * 5) * (Math.abs(p.vx) + Math.abs(p.vy) > 40 ? 1.5 : .35);
  ctx.save();
  ctx.translate(p.x, p.y + bob);
  if (p.keeper && p.dive > 0) ctx.scale(1.35, .82);
  ctx.fillStyle = "#06111166"; ctx.beginPath(); ctx.ellipse(1, 10, p.keeper ? 15 : 13, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (selected) {
    ctx.strokeStyle = "#fff0a8"; ctx.lineWidth = 2; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 20, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.fillStyle = team.dark; ctx.beginPath(); ctx.ellipse(0, 2, p.keeper ? 13 : 11.5, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = team.color; ctx.beginPath(); ctx.ellipse(0, 0, p.keeper ? 12 : 10.5, 12.5, 0, 0, Math.PI * 2); ctx.fill();
  if (p.keeper) {
    ctx.strokeStyle = team.trim; ctx.lineWidth = 3.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-8, -3); ctx.lineTo(-16 - p.dive * 9, -5 - p.diveDir * 3);
    ctx.moveTo(8, -3); ctx.lineTo(16 + p.dive * 9, -5 + p.diveDir * 3); ctx.stroke();
  }
  ctx.fillStyle = team.trim; ctx.fillRect(-2, -10, 4, 19);
  ctx.fillStyle = "#f0c4a0"; ctx.beginPath(); ctx.arc(0, -13, 7.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = p.team === 0 ? "#312520" : "#172b35"; ctx.beginPath(); ctx.arc(0, -15, 7.3, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "700 8px system-ui"; ctx.textAlign = "center"; ctx.fillText(p.keeper ? "GK" : String(p.index + 1), 0, 4);
  if (selected) {
    rounded(ctx, -35, -39, 70, 15, 6); ctx.fillStyle = "#101923d9"; ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "700 9px system-ui"; ctx.fillText(p.name.split(" ")[0].toUpperCase(), 0, -28);
  }
  ctx.restore();
}

function drawBall(ctx, b, t) {
  const z = Math.max(0, b.z);
  const size = 5.4 + z * .024;
  ctx.fillStyle = "#07121255"; ctx.beginPath(); ctx.ellipse(b.x, b.y + 6, size * 1.1, size * .72, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save(); ctx.translate(b.x, b.y - z);
  ctx.fillStyle = "#fff2da"; ctx.beginPath(); ctx.arc(0, 0, size, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#34363c"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, size - .7, b.spin, b.spin + Math.PI * 1.7); ctx.stroke();
  ctx.fillStyle = "#323640"; ctx.beginPath(); ctx.arc(Math.cos(b.spin) * size * .42, Math.sin(b.spin) * size * .42, size * .28, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawScoreboard(ctx, w) {
  const left = 333, top = 16, width = 614;
  rounded(ctx, left, top, width, 54, 15); ctx.fillStyle = "#111b27eF"; ctx.fill();
  rounded(ctx, left + 9, top + 8, 205, 38, 10); ctx.fillStyle = "#e66f3c"; ctx.fill();
  rounded(ctx, left + 400, top + 8, 205, 38, 10); ctx.fillStyle = "#238f92"; ctx.fill();
  ctx.textAlign = "left"; ctx.fillStyle = "#fff"; ctx.font = "800 14px system-ui"; ctx.fillText("EMBER FC", left + 24, 41);
  ctx.textAlign = "right"; ctx.fillText("HARBOR UNITED", left + 590, 41);
  ctx.textAlign = "center"; ctx.font = "900 23px system-ui"; ctx.fillStyle = "#fff"; ctx.fillText(`${w.scores[0]}  :  ${w.scores[1]}`, 640, 42);
  const secs = Math.ceil(w.clock);
  rounded(ctx, 584, 76, 112, 28, 10); ctx.fillStyle = "#111923d9"; ctx.fill();
  ctx.fillStyle = secs <= 15 ? "#ff8e64" : "#fff3d4"; ctx.font = "800 15px ui-monospace, monospace";
  ctx.fillText(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`, 640, 96);
}

function drawStamina(ctx, w) {
  const p = w.players.find(x => x.team === 0 && x.index === w.selected);
  rounded(ctx, 29, 625, 220, 47, 11); ctx.fillStyle = "#101923d9"; ctx.fill();
  ctx.textAlign = "left"; ctx.fillStyle = "#b8c5c7"; ctx.font = "700 10px system-ui"; ctx.fillText("SPRINT STAMINA", 43, 644);
  rounded(ctx, 43, 651, 191, 8, 4); ctx.fillStyle = "#36454a"; ctx.fill();
  rounded(ctx, 43, 651, 191 * (p?.stamina ?? 1), 8, 4); ctx.fillStyle = p?.stamina < .25 ? "#ee8058" : "#f4bd6c"; ctx.fill();
  ctx.fillStyle = "#d6e0d9"; ctx.font = "700 10px system-ui";   ctx.fillText(`EMBER  ${w.shots[0]} ON TARGET`, 270, 660);
  ctx.textAlign = "right"; ctx.fillStyle = "#dae4dd"; ctx.fillText("P  PAUSE    R  RESTART    M  SOUND", 1237, 660);
}

function overlayPanel(ctx, alpha = .78) {
  ctx.fillStyle = `rgba(8,15,23,${alpha})`; ctx.fillRect(0, 0, W, H);
  const g = ctx.createLinearGradient(230, 0, 1000, H);
  g.addColorStop(0, "#f18a5244"); g.addColorStop(1, "#38b7ab22");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

function drawTitle(ctx, t) {
  overlayPanel(ctx, .62);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd08a"; ctx.font = "800 13px system-ui"; ctx.letterSpacing = "5px";
  ctx.fillText("A STREET FOOTBALL STORY", 640, 190); ctx.letterSpacing = "0px";
  ctx.fillStyle = "#fff4dd"; ctx.font = "900 76px system-ui"; ctx.shadowColor = "#f58d4c77"; ctx.shadowBlur = 26;
  ctx.fillText("GOLDEN HOUR", 640, 277); ctx.shadowBlur = 0;
  ctx.fillStyle = "#f18a52"; ctx.font = "900 50px system-ui"; ctx.fillText("CUP", 640, 332);
  ctx.fillStyle = "#d8e0de"; ctx.font = "600 17px system-ui"; ctx.fillText("Ember FC  ·  Harbor United", 640, 376);
  rounded(ctx, 444, 410, 392, 58, 18); ctx.fillStyle = "#ec824d"; ctx.fill();
  ctx.fillStyle = "#fff9e9"; ctx.font = "800 16px system-ui"; ctx.fillText("CLICK OR PRESS ENTER TO KICK OFF", 640, 445);
  ctx.fillStyle = "#d0d8d6"; ctx.font = "600 13px system-ui";
  ctx.fillText("WASD / ARROWS MOVE   ·   CLICK TEAMMATE TO PASS", 640, 508);
  ctx.fillText("SPACE OR CLICK OPEN PITCH TO SHOOT   ·   SHIFT SPRINTS", 640, 532);
  ctx.fillText("P PAUSE   ·   R RESTART   ·   M MUTE", 640, 556);
  ctx.fillStyle = "#ffc981"; ctx.font = "700 11px system-ui"; ctx.letterSpacing = "3px";
  ctx.fillText("TWO MINUTES. ONE LAST LIGHT.", 640, 597 + Math.sin(t * 2) * 2); ctx.letterSpacing = "0px";
}

function drawGoalBanner(ctx, w) {
  ctx.fillStyle = "#111923bb"; ctx.fillRect(0, 218, W, 126);
  ctx.textAlign = "center"; ctx.fillStyle = "#ffd18b"; ctx.font = "1000 68px system-ui"; ctx.letterSpacing = "8px";
  ctx.fillText("GOAL!", 640, 282); ctx.letterSpacing = "0px";
  ctx.fillStyle = "#fff"; ctx.font = "700 18px system-ui";
  ctx.fillText(`${w.scorer}  ·  ${TEAMS[w.goalTeam].name}`, 640, 320);
  for (let i = 0; i < 48; i++) {
    const a = i * 2.399 + w.elapsed * .7, r = 130 + (i % 7) * 23;
    const x = 640 + Math.cos(a) * r, y = 282 + Math.sin(a) * r * .42;
    ctx.fillStyle = ["#ffd16f", "#ff8f61", "#f7e7c2", "#42c5b5"][i % 4];
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillRect(-2, -5, 4, 9); ctx.restore();
  }
}

function drawEnd(ctx, w) {
  overlayPanel(ctx, .82);
  ctx.textAlign = "center"; ctx.fillStyle = "#ffd18b"; ctx.font = "800 13px system-ui"; ctx.letterSpacing = "5px";
  ctx.fillText("THE FINAL WHISTLE", 640, 201); ctx.letterSpacing = "0px";
  ctx.fillStyle = "#fff1d9"; ctx.font = "900 63px system-ui"; ctx.fillText("FULL TIME", 640, 279);
  ctx.fillStyle = "#fff"; ctx.font = "900 64px system-ui"; ctx.fillText(`${w.scores[0]}  —  ${w.scores[1]}`, 640, 379);
  ctx.font = "700 16px system-ui"; ctx.fillStyle = "#f0945f"; ctx.fillText("EMBER FC", 490, 378);
  ctx.fillStyle = "#53c7bd"; ctx.textAlign = "left"; ctx.fillText("HARBOR UNITED", 780, 378);
  const scorerText = w.scorers.flat().length ? w.scorers.flat().join("  ·  ") : "The streets will remember this one";
  ctx.textAlign = "center"; ctx.fillStyle = "#d9e1df"; ctx.font = "600 15px system-ui";
  ctx.fillText("SCORERS  " + scorerText, 640, 431);
  ctx.fillText(`SHOTS ON TARGET   ${w.shots[0]}  —  ${w.shots[1]}`, 640, 465);
  rounded(ctx, 473, 518, 334, 48, 15); ctx.fillStyle = "#ec824d"; ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "800 15px system-ui"; ctx.fillText("PRESS R TO PLAY AGAIN", 640, 548);
}

export function render(ctx, w, t) {
  ctx.clearRect(0, 0, W, H); drawBackdrop(ctx, W, t); drawCrowd(ctx, w, t); drawPitch(ctx);
  for (const p of [...w.players].sort((a, b) => a.y - b.y)) drawPlayer(ctx, p, p.team === 0 && p.index === w.selected && w.mode === "play", t);
  drawBall(ctx, w.ball, t);
  if (w.mode !== "title") { drawScoreboard(ctx, w); drawStamina(ctx, w); }
  if (w.mode === "title") {
    drawTitle(ctx, t); drawScoreboard(ctx, w);
    drawBall(ctx, { ...w.ball, x: 270, y: 520 }, t);
  }
  if (w.mode === "countdown") {
    if (w.countdown > .12) {
      ctx.textAlign = "center"; ctx.fillStyle = "#fff5db"; ctx.font = "1000 86px system-ui";
      ctx.shadowColor = "#111923"; ctx.shadowBlur = 20;
      ctx.fillText(w.countdown > 2 ? "3" : w.countdown > 1 ? "2" : "1", 640, 381);
      ctx.shadowBlur = 0;
    } else {
      ctx.textAlign = "center"; ctx.fillStyle = "#ffe0a2"; ctx.font = "1000 66px system-ui"; ctx.fillText("GO!", 640, 382);
    }
  }
  if (w.mode === "goal") drawGoalBanner(ctx, w);
  if (w.paused) { overlayPanel(ctx, .64); ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.font = "900 52px system-ui"; ctx.fillText("PAUSED", 640, 349); ctx.font = "600 16px system-ui"; ctx.fillText("PRESS P TO RETURN TO THE MATCH", 640, 389); }
  if (w.mode === "end") { drawEnd(ctx, w); drawBall(ctx, w.ball, t); drawScoreboard(ctx, w); }
  if (w.flash > 0 && w.mode === "goal") {
    ctx.fillStyle = `rgba(255,235,184,${w.flash})`; ctx.fillRect(0, 0, W, H);
  }
}
