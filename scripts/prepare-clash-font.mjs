import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { dirname } from "node:path";

// Fontshare allows self-hosting for the application but not redistribution in a repository.
const target = "src/styles/fonts/tracki-local/ClashGrotesk-Variable.woff2";
const url = "https://cdn.fontshare.com/wf/5TRO2J3HJNIQODLQ4CTSMGSLAWSE5YUY/GHXENXHZCDIOE5E73364PNNASRNO3JVW/GLZTRU2GIKPV5HYT3E6HDLWOXAWPNZDV.woff2";
const digest = "3c56fcff3a74054781e42a712f7dc2b874eec7a646c7282464c5d4cad1a36186";
const valid = (path) => {
  try { return createHash("sha256").update(readFileSync(path)).digest("hex") === digest; }
  catch { return false; }
};
if (!valid(target)) {
  mkdirSync(dirname(target), { recursive: true });
  const temporary = `${target}.tmp`;
  try {
    execFileSync("curl", ["--fail", "--silent", "--show-error", "--location", "--max-time", "45", url, "--output", temporary], { stdio: "inherit" });
    if (!valid(temporary)) throw new Error("Clash Grotesk download did not match its expected checksum.");
    renameSync(temporary, target);
  } finally { rmSync(temporary, { force: true }); }
}
