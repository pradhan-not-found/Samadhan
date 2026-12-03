#!/usr/bin/env node
/**
 * Pre-push guard: fails if anything that looks like a live credential is about to be
 * committed. Scans only files git would publish (tracked + staged + untracked-not-ignored).
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const RULES = [
  ['Gemini / Google API key', /AIza[0-9A-Za-z_-]{35}/],
  ['Supabase secret key', /sb_secret_[0-9A-Za-z_-]{20,}/],
  ['Supabase service-role JWT', /eyJ[\w-]+\.eyJ[\w-]*cm9sZSI6InNlcnZpY2Vfcm9sZS[\w-]*\.[\w-]+/],
  ['Private key block', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];
const SKIP = /\.(png|jpe?g|webp|gif|ico|woff2?|lock)$|package-lock\.json$/;

const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((file) => file && !SKIP.test(file));

const findings = [];
for (const file of files) {
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue; // deleted in the working tree
  }
  for (const [label, pattern] of RULES) {
    if (pattern.test(text)) {
      findings.push(`${file}: ${label}`);
    }
  }
}

if (findings.length > 0) {
  console.error(`Possible secrets found:\n  ${findings.join('\n  ')}`);
  process.exit(1);
}
console.log(`No secrets found in ${String(files.length)} publishable files.`);
