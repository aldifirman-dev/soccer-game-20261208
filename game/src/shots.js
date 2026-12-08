import { createWorld, step, celebrateScene, syntheticPlayInput } from "./world.js";

export function makeShotScene(name, seed = 1) {
  const world = createWorld(seed);
  if (name === "play") {
    world.mode = "play"; world.clock = 83;
    world.ball.owner = "0-2"; world.ball.x = 640; world.ball.y = 360;
    world.players.find(p => p.id === "0-2").x = 640;
    for (let i = 0; i < 300; i++) step(world, syntheticPlayInput(world, i), 1 / 60);
    if (world.mode !== "play") {
      world.mode = "play"; world.clock = 76; world.ball.owner = "0-2"; world.ball.x = 635; world.ball.y = 360;
    }
  } else if (name === "goal") {
    world.mode = "play"; world.clock = 72; world.scores = [0, 0];
    world.ball.owner = "0-2"; celebrateScene(world, 0);
    for (let i = 0; i < 5; i++) step(world, {}, 1 / 60);
  } else if (name === "end") {
    world.mode = "end"; world.clock = 0; world.scores = [2, 1];
    world.scorers = [["Mara Velez", "Nico Vale"], ["Rin Okafor"]];
    world.shots = [5, 3];
    world.ball.x = 1020; world.ball.y = 520; world.ball.owner = null;
  }
  return world;
}
