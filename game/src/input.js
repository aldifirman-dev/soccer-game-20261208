export function createInput(canvas, world) {
  const keys = new Set();
  const state = { click: null, targetX: 1150, targetY: 360, passTarget: null, shoot: false, muted: false };
  const point = event => {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height };
  };
  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
    if (!keys.has(key)) {
      if (key === "enter" && world.mode === "title") state.start = true;
      if (key === "r") state.restart = true;
      if (key === "p") state.pause = true;
      if (key === "m") state.mute = true;
      if (key === " " && world.mode === "play") state.shoot = true;
    }
    keys.add(key);
  });
  window.addEventListener("keyup", event => keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => keys.clear());
  canvas.addEventListener("pointerdown", event => {
    canvas.focus(); const pos = point(event);
    state.click = pos; state.targetX = pos.x; state.targetY = pos.y;
    if (world.mode === "title") state.start = true;
    else if (world.mode === "play") {
      const teammate = world.players.filter(p => p.team === 0 && !p.keeper)
        .sort((a, b) => Math.hypot(a.x - pos.x, a.y - pos.y) - Math.hypot(b.x - pos.x, b.y - pos.y))[0];
      if (teammate && Math.hypot(teammate.x - pos.x, teammate.y - pos.y) < 30) state.passTarget = teammate;
      else state.shoot = true;
    }
  });
  canvas.addEventListener("contextmenu", event => event.preventDefault());
  return {
    consume() {
      const result = {
        up: keys.has("w") || keys.has("arrowup"), down: keys.has("s") || keys.has("arrowdown"),
        left: keys.has("a") || keys.has("arrowleft"), right: keys.has("d") || keys.has("arrowright"),
        sprint: keys.has("shift"), shoot: state.shoot, targetX: state.targetX, targetY: state.targetY,
        passTarget: state.passTarget
      };
      result.start = state.start; result.restart = state.restart; result.pause = state.pause; result.mute = state.mute;
      for (const k of ["shoot", "start", "restart", "pause", "mute", "passTarget", "click"]) state[k] = null;
      return result;
    }
  };
}
