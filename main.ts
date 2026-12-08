// Golden Hour Cup is a self-contained sunset street-football entry. The hand-in preserves the
// original static game and its four verified browser frames, then writes the kit's capped dossier.
import { closeSync, cpSync, existsSync, lstatSync, mkdirSync, openSync, readSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const base = fileURLToPath(new URL(".", import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000
};

mkdirSync(output, { recursive: true });
cpSync(join(base, "game"), join(output, "game"), { recursive: true });
mkdirSync(join(output, "screenshots"), { recursive: true });
if (existsSync(join(base, "screenshots"))) cpSync(join(base, "screenshots"), join(output, "screenshots"), { recursive: true });

try {
  writeFileSync(join(output, "dossier.json"), buildDossier(output, caps));
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(refusalReport(output, error));
  process.exitCode = 1;
}

function refusalReport(directory: string, error: DossierError): string {
  const reasons = [];
  const gameDir = join(directory, "game");
  if (!existsSync(gameDir) || !lstatSync(gameDir).isDirectory()) reasons.push("dossier: game/ is missing or not a directory");
  else {
    let files = 0, bytes = 0;
    const stack = [gameDir];
    while (stack.length) {
      const current = stack.pop()!;
      for (const entry of readdirSync(current, { withFileTypes: true })) {
        const path = join(current, entry.name);
        const rel = path.slice(gameDir.length + 1);
        if (Buffer.byteLength(rel) > caps.game_path_max_bytes!) reasons.push(`dossier cap: game/${rel} exceeds the path byte cap`);
        files++;
        if (entry.isDirectory()) stack.push(path);
        else if (entry.isFile()) bytes += lstatSync(path).size;
        else reasons.push(`dossier: game/${rel} is not a plain file or directory`);
      }
    }
    if (files > caps.game_max_files!) reasons.push(`dossier cap: game/ has ${files} entries (max ${caps.game_max_files})`);
    if (bytes > caps.game_max_bytes!) reasons.push(`dossier cap: game/ files total ${bytes} bytes (max ${caps.game_max_bytes})`);
    const index = join(gameDir, "index.html");
    if (!existsSync(index) || !lstatSync(index).isFile()) reasons.push("dossier: game/index.html is missing or is not a file");
  }
  const shotsDir = join(directory, "screenshots");
  if (!existsSync(shotsDir) || !lstatSync(shotsDir).isDirectory()) reasons.push("dossier: screenshots/ is missing or not a directory");
  else {
    const images = readdirSync(shotsDir, { withFileTypes: true }).filter(e => e.isFile() && !e.name.startsWith(".")).map(e => e.name).sort();
    if (!images.length) reasons.push("dossier: screenshots/ holds no image");
    if (images.length > caps.screenshots!.max) reasons.push(`dossier cap: screenshots/ has ${images.length} files (max ${caps.screenshots!.max})`);
    for (const name of images) {
      const path = join(shotsDir, name), stat = lstatSync(path), head = Buffer.alloc(3);
      const fd = openSync(path, "r");
      try { readSync(fd, head, 0, 3, 0); } finally { closeSync(fd); }
      if (stat.size > caps.screenshots!.max_bytes) reasons.push(`dossier cap: screenshots/${name} is ${stat.size} bytes (max ${caps.screenshots!.max_bytes})`);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) reasons.push(`dossier: screenshots/${name} has an invalid filename`);
      if (!(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) &&
          !head.equals(Buffer.from([0x89, 0x50, 0x4e]))) reasons.push(`dossier: screenshots/${name} is not a JPEG or PNG`);
    }
  }
  return reasons.length
    ? `main.ts: no dossier.json written: buildDossier refuses this entry (${reasons.length} reasons):\n${reasons.map(r => `  ${r}`).join("\n")}\n(buildDossier stopped at: ${error.message})`
    : `main.ts: no dossier.json written: ${error.message}`;
}
