/**
 * Postgres محلی برای محیط توسعه — اجرای مستقیم باینری‌های رسمی PostgreSQL.
 *
 *   npm run db:dev
 *
 * نکته: باینری‌های PostgreSQL روی ویندوز مسیرهای غیر ASCII (مثل D:\سایت) را
 * نمی‌پذیرند؛ به همین دلیل باینری‌ها از طریق یک junction ASCII اجرا می‌شوند و
 * داده‌های کلاستر در مسیر موقت ASCII نگهداری می‌شود (قابل تغییر با PG_DATA_DIR).
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

const root = process.cwd();
const realNative = path.join(root, 'node_modules', '@embedded-postgres', 'windows-x64', 'native');
const realData = path.join(root, '.pgdata');
const port = String(process.env.PG_PORT ?? '55432');
const user = process.env.PG_USER ?? 'postgres';
const password = process.env.PG_PASSWORD ?? 'postgres';

function fail(message) {
  console.error(`[db] ${message}`);
  process.exit(1);
}

if (!fs.existsSync(path.join(realNative, 'bin'))) {
  fail(`باینری‌های PostgreSQL در ${realNative} پیدا نشد. ابتدا npm install را اجرا کنید.`);
}

const asciiBase = path.join(os.tmpdir(), 'estate-pg');
const serverLog = path.join(asciiBase, 'server.log');
fs.mkdirSync(asciiBase, { recursive: true });

/** junction بساز/بازاستفاده کن تا مسیر اجرا ASCII باشد */
function ensureJunction(linkPath, targetPath) {
  if (fs.existsSync(linkPath)) return linkPath;
  try {
    fs.symlinkSync(targetPath, linkPath, 'junction');
    return linkPath;
  } catch (error) {
    fail(`ساخت junction ناموفق بود (${linkPath}): ${error.message}`);
  }
}

fs.mkdirSync(realData, { recursive: true });

const binDir = path.join(ensureJunction(path.join(asciiBase, 'native'), realNative), 'bin');
// داده‌ها باید در مسیر واقعی ASCII باشند؛ junction برای دایرکتوری داده پشتیبانی نمی‌شود
const dataDir = process.env.PG_DATA_DIR ?? path.join(asciiBase, 'data');
const exe = (name) => path.join(binDir, `${name}.exe`);

if (!fs.existsSync(path.join(dataDir, 'PG_VERSION'))) {
  const pwFile = path.join(asciiBase, 'pw.tmp');
  fs.writeFileSync(pwFile, password, 'utf8');
  console.log('[db] initialising cluster in', dataDir);
  const init = spawnSync(
    exe('initdb'),
    [
      '-D',
      dataDir,
      '-U',
      user,
      '-A',
      'scram-sha-256',
      '--pwfile',
      pwFile,
      '-E',
      'UTF8',
      '--locale=C',
    ],
    { stdio: 'inherit' },
  );
  fs.rmSync(pwFile, { force: true });
  if (init.status !== 0) fail(`initdb با کد ${init.status} شکست خورد.`);
}

/** پورت و آدرس گوش‌دادن در postgresql.conf تنظیم می‌شوند تا مشکل کوتیشن -o پیش نیاید */
function configureCluster() {
  const confPath = path.join(dataDir, 'postgresql.conf');
  const marker = '# estate-dev-config';
  const existing = fs.existsSync(confPath) ? fs.readFileSync(confPath, 'utf8') : '';
  if (existing.includes(marker)) return;
  fs.appendFileSync(
    confPath,
    `\n${marker}\nport = ${port}\nlisten_addresses = '127.0.0.1'\n`,
    'utf8',
  );
}

configureCluster();

const running = spawnSync(exe('pg_ctl'), ['-D', dataDir, 'status'], { stdio: 'ignore' }).status === 0;

if (!running) {
  console.log(`[db] starting postgres on 127.0.0.1:${port}`);
  const start = spawnSync(exe('pg_ctl'), ['-D', dataDir, '-l', serverLog, '-w', 'start'], {
    stdio: 'inherit',
  });
  if (start.status !== 0) fail(`pg_ctl start با کد ${start.status} شکست خورد. جزئیات: ${serverLog}`);
} else {
  console.log('[db] cluster was already running');
}

async function waitPort(timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const ok = await new Promise((resolve) => {
      const socket = net.connect({ host: '127.0.0.1', port: Number(port) });
      socket.once('connect', () => {
        socket.destroy();
        resolve(true);
      });
      socket.once('error', () => resolve(false));
    });
    if (ok) return true;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}

if (!(await waitPort())) fail(`پورت ${port} باز نشد. لاگ سرور: ${serverLog}`);

console.log(
  `[db] ready → postgresql+pg8000://${user}:***@127.0.0.1:${port}/estate  (ساخت جداول: npm run db:init)`,
);

const shutdown = () => {
  console.log('\n[db] stopping cluster…');
  spawnSync(exe('pg_ctl'), ['-D', dataDir, '-m', 'fast', 'stop'], { stdio: 'inherit' });
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

await new Promise(() => undefined);
