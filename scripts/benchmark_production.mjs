import { existsSync, readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";

function loadEnv() {
  const env = { ...process.env };
  const envPath = ".env";
  if (!existsSync(envPath)) return env;

  for (const line of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([\w.]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const key = match[1];
    const value = match[2].replace(/^['"]|['"]$/g, "");
    if (!env[key]) env[key] = value;
  }
  return env;
}

const env = loadEnv();
const SUPABASE_URL = env.VITE_SUPABASE_URL;
const SUPABASE_KEY = env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error(
    "Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY (set env vars or .env).",
  );
  process.exit(1);
}

const ENDPOINT = `${SUPABASE_URL}/functions/v1/sessions`;
const SAMPLES = Number(env.BENCH_SAMPLES ?? 5);
const PASSWORD = "benchPass123";

function baseHeaders() {
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
  };
}

async function timed(fn) {
  const t0 = performance.now();
  const response = await fn();
  const ms = performance.now() - t0;
  return { ms, response };
}

async function runSample(index) {
  const name = `bench_${Date.now()}_${index}`;

  const created = await timed(() =>
    fetch(ENDPOINT, {
      method: "POST",
      headers: { ...baseHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ name, password: PASSWORD, end_at: "15m" }),
    }),
  );
  if (created.response.status !== 201) {
    throw new Error(
      `create failed: ${created.response.status} ${await created.response.text()}`,
    );
  }
  const { token } = await created.response.json();

  const joined = await timed(() =>
    fetch(ENDPOINT, {
      method: "GET",
      headers: {
        ...baseHeaders(),
        "x-session-name": name,
        "x-session-password": PASSWORD,
      },
    }),
  );
  if (joined.response.status !== 200) {
    throw new Error(
      `join failed: ${joined.response.status} ${await joined.response.text()}`,
    );
  }
  await joined.response.json();

  const restored = await timed(() =>
    fetch(ENDPOINT, {
      method: "GET",
      headers: { ...baseHeaders(), "x-token": token },
    }),
  );
  if (restored.response.status !== 200) {
    throw new Error(
      `restore failed: ${restored.response.status} ${await restored.response.text()}`,
    );
  }
  await restored.response.json();

  const deleted = await timed(() =>
    fetch(ENDPOINT, {
      method: "DELETE",
      headers: { ...baseHeaders(), "x-token": token },
    }),
  );
  if (deleted.response.status !== 204) {
    throw new Error(`delete failed: ${deleted.response.status}`);
  }

  return {
    name,
    create: created.ms,
    join: joined.ms,
    restore: restored.ms,
    delete: deleted.ms,
  };
}

function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];
  const avg = values.reduce((sum, value) => sum + value, 0) / values.length;
  return {
    min: Math.round(sorted[0]),
    max: Math.round(sorted[sorted.length - 1]),
    avg: Math.round(avg),
    median: Math.round(median),
  };
}

const samples = [];
for (let i = 1; i <= SAMPLES; i++) {
  const sample = await runSample(i);
  samples.push(sample);
  console.log(
    `sample ${i}: create ${sample.create.toFixed(0)}ms | join ${sample.join.toFixed(0)}ms | restore ${sample.restore.toFixed(0)}ms | delete ${sample.delete.toFixed(0)}ms`,
  );
}

const createStats = stats(samples.map((s) => s.create));
const joinStats = stats(samples.map((s) => s.join));
const restoreStats = stats(samples.map((s) => s.restore));
const deleteStats = stats(samples.map((s) => s.delete));

console.log("\n## Summary Statistics (Milliseconds)\n");
console.log(
  "| Operation | Min (ms) | Max (ms) | Avg (ms) | Median (ms) |",
);
console.log("| :--- | :--- | :--- | :--- | :--- |");
console.log(
  `| POST /sessions (create) | ${createStats.min} | ${createStats.max} | ${createStats.avg} | ${createStats.median} |`,
);
console.log(
  `| GET /sessions (join, creds) | ${joinStats.min} | ${joinStats.max} | ${joinStats.avg} | ${joinStats.median} |`,
);
console.log(
  `| GET /sessions (restore, token) | ${restoreStats.min} | ${restoreStats.max} | ${restoreStats.avg} | ${restoreStats.median} |`,
);
console.log(
  `| DELETE /sessions (terminate) | ${deleteStats.min} | ${deleteStats.max} | ${deleteStats.avg} | ${deleteStats.median} |`,
);

console.log("\n## Individual Samples (Milliseconds)\n");
console.log(
  "| Sample # | Session Identifier | Create | Join (Creds) | Restore (Token) | Delete |",
);
console.log("| :--- | :--- | :--- | :--- | :--- | :--- |");
samples.forEach((sample, index) => {
  console.log(
    `| ${index + 1} | \`${sample.name}\` | ${sample.create.toFixed(0)} | ${sample.join.toFixed(0)} | ${sample.restore.toFixed(0)} | ${sample.delete.toFixed(0)} |`,
  );
});
