import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { createConnection } from "mysql2/promise";
import { ensureAdmin } from "./createAdmin";

const envCandidates = [
  path.resolve(__dirname, "..", ".env"),
  path.resolve(__dirname, "..", "..", ".env"),
];
const resolvedEnvPath = envCandidates.find((candidate) => fs.existsSync(candidate));
if (resolvedEnvPath) {
  dotenv.config({ path: resolvedEnvPath });
} else {
  dotenv.config();
}

function resolveProjectRoot() {
  const candidates = [path.resolve(__dirname, ".."), path.resolve(__dirname, "..", "..")];
  return candidates.find((candidate) => fs.existsSync(path.join(candidate, "package.json"))) ?? candidates[0];
}

function getDatabaseName() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) return "horse_federation";

  try {
    const parsed = new URL(databaseUrl);
    const name = parsed.pathname.replace(/^\/+/, "");
    return name || "horse_federation";
  } catch {
    return "horse_federation";
  }
}

async function ensureDatabaseExists() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not defined.");
  }

  const parsed = new URL(databaseUrl);
  const databaseName = getDatabaseName();

  const connection = await createConnection({
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: parsed.username || "root",
    password: parsed.password ? decodeURIComponent(parsed.password) : "",
  });

  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\``);
  await connection.end();
  console.log(`Ensured database exists: ${databaseName}`);
}

function ensureDatabaseSchema() {
  const projectRoot = resolveProjectRoot();
  console.log("Applying Prisma schema to the database...");
  execSync("npx prisma db push --accept-data-loss", {
    cwd: projectRoot,
    stdio: "inherit",
  });
}

async function bootstrap() {
  await ensureDatabaseExists();
  ensureDatabaseSchema();
  await ensureAdmin();
}

bootstrap().catch((error) => {
  console.error("Bootstrap failed:", error);
  process.exitCode = 1;
});
