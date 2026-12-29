import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { staffAppRoot, toWslPath } from '../repoPaths';

const execFileAsync = promisify(execFile);

export type ThrowawayUser = {
  email: string;
  password: string;
  name: string;
};

export function newThrowawayUser(): ThrowawayUser {
  const stamp = Date.now();
  return {
    email: `playwright.throwaway.${stamp}@hmcts.net`,
    password: `Throwaway${stamp}`,
    name: `Playwright Throwaway ${stamp}`,
  };
}

export async function createThrowawayUser(user: ThrowawayUser) {
  await runStaffRuby(
    `user = User.create!(email: ${rubyString(user.email)}, password: ${rubyString(user.password)}, password_confirmation: ${rubyString(user.password)}, role: 'user', name: ${rubyString(user.name)}, office_id: Office.first.id); user.confirm if user.respond_to?(:confirm)`,
  );
}

export async function softDeleteThrowawayUser(email: string) {
  await runStaffRuby(`User.find_by!(email: ${rubyString(email)}).destroy`);
}

export async function removeThrowawayUser(email: string) {
  await runStaffRuby(
    `user = User.with_deleted.find_by(email: ${rubyString(email)}); user&.really_destroy!`,
  );
}

async function runStaffRuby(code: string) {
  const staffRoot = toWslPath(staffAppRoot());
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
