import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { Page } from '@playwright/test';
import { publicAppRoot, suiteFile, toWslPath } from '../repoPaths';

const execFileAsync = promisify(execFile);

export async function expirePublicSession(page: Page) {
  const appId = page.url().match(/\/applications\/([^/]+)/)?.[1];
  if (!appId) {
    throw new Error(`No application id in ${page.url()}`);
  }

  await execFileAsync('wsl.exe', [
    '-d',
    'Ubuntu',
    '--',
    'bash',
    suiteFile('support', 'public', 'expire-public-session.sh'),
    toWslPath(publicAppRoot()),
    suiteFile('support', 'public', 'expire-public-session.rb'),
    appId,
  ]);
}
