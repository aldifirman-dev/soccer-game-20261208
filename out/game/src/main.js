import { createWorld, beginMatch, step } from "./world.js";
import { render } from "./render.js";
import { createInput } from "./input.js";
import { createAudio } from "./audio.js";
import { makeShotScene } from "./shots.js";

const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d", { alpha: false });
const query = new URLSearchParams(location.search);
const seed = Number(query.get("seed") || 1) >>> 0;
const shot = query.get("shot");
let world = shot ? makeShotScene(shot, seed) : createWorld(seed);
const input = createInput(canvas, world);
const audio = createAudio();
let last = performance.now(), accumulator = 0, renderTime = 0;
const fixed = 1 / 60;

window.addEventListener("keydown", () => audio.unlock(), { once: true });
canvas.addEventListener("pointerdown", () => audio.unlock(), { once: true });

function frame(now) {
  const delta = Math.min(.08, (now - last) / 1000); last = now;
  const controls = input.consume();
  if (controls.mute) { audio.setMuted(!audio.muted); audio.play("click"); }
  if (controls.pause && world.mode === "play") world.paused = !world.paused;
  if (controls.restart) {
    Object.assign(world, createWorld(seed));
    beginMatch(world);
  }
  if (controls.start && world.mode === "title") { audio.unlock(); beginMatch(world); }
  if (shot) {
    renderTime = world.elapsed;
  } else {
    accumulator += delta;
    let firstStep = true;
    while (accumulator >= fixed) {
      step(world, firstStep ? controls : { ...controls, shoot: false, passTarget: null }, fixed);
      for (const event of world.events) audio.play(event);
      accumulator -= fixed;
      firstStep = false;
    }
  }
  render(ctx, world, shot ? world.elapsed : renderTime);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
