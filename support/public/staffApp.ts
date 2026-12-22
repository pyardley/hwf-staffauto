import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const startScript = '/mnt/c/Users/PaulYardley/Projects/HMCTS_PET/HwF/hwf-staffauto/support/public/start-staffapp.sh';

export async function stopStaffApp() {
  await execFileAsync('wsl.exe', [
    '-d',
    'Ubuntu',
    '--',
    'bash',
    '/mnt/c/Users/PaulYardley/Projects/HMCTS_PET/HwF/hwf-staffauto/support/public/stop-staffapp.sh',
  ]);
  await waitForStaff(false);
}

export async function startStaffApp() {
  // Keep the WSL process attached to Puma. A short-lived wsl.exe command
  // tears down background jobs when that command exits.
  const child = spawn('wsl.exe', ['-d', 'Ubuntu', '--', 'bash', startScript], {
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });
  child.unref();
  await waitForStaff(true);
}

async function waitForStaff(up: boolean) {
  const deadline = Date.now() + 120_000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch('http://127.0.0.1:3001/users/sign_in');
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
