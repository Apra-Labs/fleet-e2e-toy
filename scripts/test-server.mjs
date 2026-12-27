#!/usr/bin/env node
// Starts, stops and checks the test server, the same way on Linux, macOS and Windows
// (Git Bash, PowerShell or cmd). Usage: node scripts/test-server.mjs start|stop|check
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';

const PORT = Number(process.env.TEST_PORT || 3001);
const RUN = path.resolve('.run');
const PID_FILE = path.join(RUN, 'server.pid');
const URL = `http://127.0.0.1:${PORT}/health`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function answers() {
  try { const r = await fetch(URL, { signal: AbortSignal.timeout(2000) }); return r.status; } catch { return 0; }
}
/** Whether any program listens on the port, also one that no longer answers. */
function listening() {
  return new Promise((resolve) => {
    const s = net.connect({ port: PORT, host: '127.0.0.1' });
    const end = (v) => { s.destroy(); resolve(v); };
    s.once('connect', () => end(true)); s.once('error', () => end(false)); s.setTimeout(2000, () => end(false));
  });
}
function alive(pid) { try { process.kill(pid, 0); return true; } catch { return false; } }

async function start() {
  if (await listening()) { console.error(`port ${PORT} is in use; run "stop" first`); process.exit(1); }
  fs.mkdirSync(RUN, { recursive: true });
  const log = fs.openSync(path.join(RUN, 'server.log'), 'a');
  // node runs ts-node directly: no npm or shell in between, so the recorded pid is the real server's.
  const child = spawn(process.execPath, [path.resolve('node_modules/ts-node/dist/bin.js'), 'src/index.ts'], {
    detached: true, stdio: ['ignore', log, log], env: { ...process.env, PORT: String(PORT) }, windowsHide: true,
  });
  fs.writeFileSync(PID_FILE, String(child.pid));
  child.unref();
  for (let i = 0; i < 30; i++) { if ((await answers()) === 200) { console.log(`started, pid ${child.pid}, port ${PORT}`); return; } await sleep(1000); }
  console.error(`the server did not answer on ${URL} within 30 s; see .run/server.log`); process.exit(1);
}

async function stop() {
  if (!fs.existsSync(PID_FILE)) { console.log('nothing recorded, nothing to stop'); return; }
  const pid = Number(fs.readFileSync(PID_FILE, 'utf8').trim());
  // With the port free the server is gone, and its pid may belong to another program by now.
  if (Number.isInteger(pid) && pid > 0 && (await listening()) && alive(pid)) {
    console.log(`stopping pid ${pid}`);
    if (process.platform === 'win32') {
      try { execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' }); } catch { /* already gone */ }
    } else {
      // The server was started detached, so it leads its own process group: stop the whole group.
      try { process.kill(-pid, 'SIGTERM'); } catch { try { process.kill(pid, 'SIGTERM'); } catch { /* gone */ } }
      for (let i = 0; i < 10 && alive(pid); i++) await sleep(500);
      try { process.kill(-pid, 'SIGKILL'); } catch { /* gone */ }
    }
  }
  fs.rmSync(PID_FILE, { force: true });
  for (let i = 0; i < 10 && (await listening()); i++) await sleep(500);
  if (await listening()) { console.error(`port ${PORT} is still in use, by a program that this script did not start`); process.exit(1); }
  console.log('stopped');
}

async function check() {
  if (await listening()) { console.log(`port ${PORT} is in use`); process.exit(1); }
  console.log(`port ${PORT} is free`);
}

const cmd = process.argv[2];
if (cmd === 'start') await start(); else if (cmd === 'stop') await stop(); else if (cmd === 'check') await check();
else { console.error('usage: node scripts/test-server.mjs start|stop|check'); process.exit(2); }
