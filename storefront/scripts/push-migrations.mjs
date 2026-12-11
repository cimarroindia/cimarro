import fs from "node:fs";
import path from "node:path";

const cwd = process.cwd();
const envPath = path.join(cwd, ".env.local");

if (!fs.existsSync(envPath)) {
  throw new Error(".env.local not found in " + cwd);
}

const env = {};
for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (match) {
    env[match[1]] = match[2].trim();
  }
}

const token = env.SUPABASE_ACCESS_TOKEN;
const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;

if (!token) {
  throw new Error("Missing SUPABASE_ACCESS_TOKEN in .env.local");
}
if (!supabaseUrl) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL in .env.local");
}

const projectRef = new URL(supabaseUrl).hostname.split(".")[0];
const endpoint = `https://api.supabase.com/v1/projects/${projectRef}/database/query`;

async function runQuery(query) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query }),
  });

  const text = await res.text();
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${text}`);
  }
  return text ? JSON.parse(text) : [];
}

async function main() {
  // 1. Ensure migration tracking table exists
  await runQuery(`
    create table if not exists public._cimarro_migrations (
      filename text primary key,
      applied_at timestamptz not null default now()
    );
  `);

  // 2. Check already-applied migrations
  const appliedRows = await runQuery(
    "select filename from public._cimarro_migrations;"
  );
  const applied = new Set(appliedRows.map((r) => r.filename));

  // 3. If categories already exists from initial setup, record 0001 & 0002
  const existingTables = await runQuery(
    "select table_name from information_schema.tables where table_schema = 'public';"
  );
  const tableNames = new Set(existingTables.map((r) => r.table_name));
  if (tableNames.has("categories") && !applied.has("0001_initial_schema.sql")) {
    await runQuery(
      "insert into public._cimarro_migrations (filename) values ('0001_initial_schema.sql'), ('0002_seed_catalog.sql') on conflict do nothing;"
    );
    applied.add("0001_initial_schema.sql");
    applied.add("0002_seed_catalog.sql");
  }

  const migrationsDir = path.join(cwd, "supabase", "migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    if (applied.has(file)) {
      console.log(`Skipping already applied: ${file}`);
      continue;
    }

    console.log(`Applying migration: ${file}...`);
    const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
    await runQuery(sql);
    await runQuery(
      `insert into public._cimarro_migrations (filename) values ('${file.replace(/'/g, "''")}') on conflict do nothing;`
    );
    console.log(`Applied: ${file}`);
  }

  // 4. Reload PostgREST schema cache so new tables are immediately visible
  await runQuery("NOTIFY pgrst, 'reload schema';");
  console.log("All migrations pushed and PostgREST schema cache reloaded.");
}

main().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});
