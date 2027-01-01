import { execFileSync } from 'node:child_process';
import { staffAppRoot, toWslPath } from '../repoPaths';

// Online discretion is required when the date received is more than 3 months
// after the citizen submitted. A freshly submitted application cannot show that
// question, so the submitted timestamp is moved back in the staff database.
export function backdateOnlineApplication(reference: string, monthsAgo: number) {
  const staffRoot = toWslPath(staffAppRoot());
  const script = `
    export PATH="$HOME/.rbenv/bin:$HOME/.rbenv/shims:$PATH"
    if command -v rbenv >/dev/null 2>&1; then
      eval "$(rbenv init - bash)"
    fi
    cd ${JSON.stringify(staffRoot)}
    bundle exec rails runner '
      application = OnlineApplication.find_by!(reference: ${JSON.stringify(reference)})
      submitted = ${monthsAgo}.months.ago
      application.update_columns(created_at: submitted, updated_at: submitted)
    '
  `;
  execFileSync('wsl.exe', ['-d', 'Ubuntu', '--', 'bash', '-lc', script], {
    encoding: 'utf8',
  });
}
