import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { staffAppRoot, suiteFile, toWslPath } from '../repoPaths';

const execFileAsync = promisify(execFile);

function staffOrigin() {
  return (process.env.BASE_URL ?? 'http://127.0.0.1:3001/').replace(/\/$/, '');
}

function staffPort() {
  const url = new URL(`${staffOrigin()}/`);
  return url.port || (url.protocol === 'https:' ? '443' : '80');
}

export async function stopStaffApp() {
  await execFileAsync('wsl.exe', [
    '-d',
    'Ubuntu',
    '--',
    'bash',
    suiteFile('support', 'public', 'stop-staffapp.sh'),
    staffPort(),
  ]);
  await waitForStaff(false);
}

export async function startStaffApp() {
  // Keep the WSL process attached to Puma. A short-lived wsl.exe command
  // tears down background jobs when that command exits.
  const child = spawn(
    'wsl.exe',
    [
      '-d',
      'Ubuntu',
      '--',
      'bash',
      suiteFile('support', 'public', 'start-staffapp.sh'),
      toWslPath(staffAppRoot()),
      staffPort(),
    ],
    {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    },
  );
  child.unref();
  await waitForStaff(true);
}

async function waitForStaff(up: boolean) {
  const deadline = Date.now() + 120_000;
  const signInUrl = `${staffOrigin()}/users/sign_in`;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(signInUrl);
      if (up && response.ok) {
        return;
      }
    } catch {
      if (!up) {
        return;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(up ? 'Staff app did not start' : 'Staff app did not stop');
}
