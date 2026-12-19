import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { ensureReady } from './db';

const DB_PATH = process.env.DB_PATH || path.resolve('./database/testSphere.db');

async function main(): Promise<void> {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
    console.log('Removed existing database at', DB_PATH);
  }

  await ensureReady();

  execSync(`npx tsx src/database/seed.ts`, { stdio: 'inherit', cwd: path.resolve(__dirname, '..') });

  console.log('Database reset complete.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Failed to reset database:', err);
  process.exit(1);
});
