// main.ts — hands The Last Lighthouse in to make.fun.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from the
// kit's vendor/makefun-game.ts. Node 22, standard library only.
//
// The grader mounts /output as a bind mount, so this program NEVER deletes
// the output directory itself: it empties the directory's contents and
// leaves the directory standing. Two runs write byte-identical output.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)));
const OUTPUT_DIR = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");

// Empty a directory's contents without removing the directory itself.
// The grader mounts the output directory, so deleting it throws EBUSY.
function emptyDirContents(dir: string): void {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    return;
  }
  const entries = readdirSync(dir).sort();
  for (const entry of entries) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

// Copy a tree in sorted order so repeated runs lay files down identically.
function copyTreeSorted(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });
  const entries = readdirSync(src).sort();
  for (const entry of entries) {
    const srcPath = join(src, entry);
    const destPath = join(dest, entry);
    if (statSync(srcPath).isDirectory()) {
      copyTreeSorted(srcPath, destPath);
    } else {
      cpSync(srcPath, destPath);
    }
  }
}

// Hand the entry in: fresh output, game and screenshots copied, dossier
// written last from the copied files so it matches them byte for byte.
function handIn(): void {
  emptyDirContents(OUTPUT_DIR);
  copyTreeSorted(join(REPO_ROOT, "game"), join(OUTPUT_DIR, "game"));
  copyTreeSorted(join(REPO_ROOT, "screenshots"), join(OUTPUT_DIR, "screenshots"));
  const dossier = buildDossier(OUTPUT_DIR, CAPS);
  writeFileSync(join(OUTPUT_DIR, "dossier.json"), dossier);
}

handIn();
