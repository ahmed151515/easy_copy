import { existsSync, readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";

function loadEnv() {
  const env = { ...process.env };
  if (!existsSync(".env")) return env;
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([\w.]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    if (!env[match[1]]) env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
  }
  return env;
}

const env = loadEnv();
const ENDPOINT = `${env.VITE_SUPABASE_URL}/functions/v1/sessions`;
const headers = {
  apikey: env.VITE_SUPABASE_ANON_KEY,
  Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY}`,
};

async function time(label, fn) {
  const t0 = performance.now();
  const res = await fn();
  const ms = performance.now() - t0;
  console.log(`${label} | status ${res.status} | ${ms.toFixed(0)}ms`);
  return { ms, res };
}

const N = Number(env.PROBE_SAMPLES ?? 10);
const invalid = [];
const valid = [];
const restore = [];

for (let i = 0; i < N; i++) {
  const rejected = await time("invalid-post (400, no hash)", () =>
    fetch(ENDPOINT, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ name: "probe", password: "1234", end_at: "15m" }),
    }),
  );
  invalid.push(rejected.ms);

  const name = `probe_${Date.now()}_${i}`;
  const created = await time("valid-post   (hash+insert)", () =>
    fetch(ENDPOINT, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ name, password: "probePass123", end_at: "15m" }),
    }),
  );
  valid.push(created.ms);
  const { token } = await created.res.json();

  const restored = await time("restore      (token)", () =>
    fetch(ENDPOINT, {
      method: "GET",
      headers: { ...headers, "x-token": token },
    }),
  );
  restore.push(restored.ms);
  await restored.res.json();

  await fetch(ENDPOINT, {
    method: "DELETE",
    headers: { ...headers, "x-token": token },
  });
}

function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return {
    median: Math.round(
      sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2,
    ),
    avg: Math.round(values.reduce((a, b) => a + b, 0) / values.length),
  };
}

const i = stats(invalid);
const v = stats(valid);
const r = stats(restore);

console.log("\n--- overhead breakdown (medians) ---");
console.log(`invalid POST (network + routing):  ${i.median}ms`);
console.log(`valid POST (network + KDF + DB):   ${v.median}ms`);
console.log(`=> KDF + insert + token cost:      ${v.median - i.median}ms`);
console.log(`restore GET (network + auth + parallel queries): ${r.median}ms`);
