#!/usr/bin/env node
// electron-builder's asar packager rejects pnpm's workspace symlinks
// (packages/shared/package.json must be under apps/desktop/): it resolves
// symlinks to their real path and then requires that path to be either
// inside the app directory or contain a "node_modules" segment, which a
// sibling workspace package (packages/shared) satisfies neither of.
//
// `pnpm deploy` sidesteps this: it materializes a self-contained copy of
// this package plus all its resolved dependencies -- including workspace
// ones -- into a target directory, with workspace deps copied into that
// directory's own node_modules/.pnpm store instead of symlinked out to the
// monorepo. electron-builder then only ever sees paths under its own
// node_modules, so the check that trips on the raw monorepo layout never
// fires.
import { spawnSync } from "node:child_process";
import { mkdirSync, renameSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const desktopDir = dirname(dirname(fileURLToPath(import.meta.url)));
const repoRoot = dirname(dirname(desktopDir));
const deployDir = join(desktopDir, ".deploy");
const distDir = join(desktopDir, "dist");

const electronBuilderArgs = process.argv.slice(2);

function run(command, args, options) {
  const result = spawnSync(command, args, { stdio: "inherit", ...options });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run("pnpm", ["--filter", "@octo-buddy/desktop", "run", "build"], { cwd: repoRoot });

rmSync(deployDir, { recursive: true, force: true });
mkdirSync(deployDir, { recursive: true });
run("pnpm", ["--filter", "@octo-buddy/desktop", "deploy", "--legacy", deployDir], {
  cwd: repoRoot,
});

run("node_modules/.bin/electron-builder", electronBuilderArgs, { cwd: deployDir });

// .deploy/ is a throwaway staging copy (source, node_modules, tests, ...);
// only its build output is worth keeping, and leaving it around confuses
// tools like vitest into picking up its duplicated test files.
rmSync(distDir, { recursive: true, force: true });
renameSync(join(deployDir, "dist"), distDir);
rmSync(deployDir, { recursive: true, force: true });
