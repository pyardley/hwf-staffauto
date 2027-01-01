import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { staffAppRoot, toWslPath } from '../repoPaths';

const execFileAsync = promisify(execFile);

export function newThrowawayOfficeName() {
  return `Playwright Office ${Date.now()}`;
}

export async function removeThrowawayOffice(name: string) {
  const staffRoot = toWslPath(staffAppRoot());
  const code = `office = Office.find_by(name: ${rubyString(name)}); office&.office_jurisdictions&.delete_all; office&.destroy`;
  await execFileAsync(
    'wsl.exe',
    [
      '-d',
      'Ubuntu',
      '--',
      'bash',
      '-lc',
      `export PATH="$HOME/.rbenv/bin:$HOME/.rbenv/shims:$PATH"; eval "$(rbenv init - bash)"; cd ${bashString(staffRoot)}; bundle exec rails runner ${bashString(code)}`,
    ],
    { timeout: 120_000, maxBuffer: 10 * 1024 * 1024 },
  );
}

function rubyString(value: string) {
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function bashString(value: string) {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}
