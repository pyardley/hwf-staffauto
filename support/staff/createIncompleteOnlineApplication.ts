import { execFileSync } from 'node:child_process';
import path from 'node:path';

const staffAppRoot = process.env.STAFF_APP_ROOT ?? path.resolve(process.cwd(), '..', 'hwf-staffapp');

function wslPath(windowsPath: string) {
  const normalised = windowsPath.replace(/\\/g, '/');
  const match = normalised.match(/^([A-Za-z]):\/(.*)$/);
  if (!match) {
    return normalised;
  }
  return `/mnt/${match[1].toLowerCase()}/${match[2]}`;
}

// The public form will not submit without income. An incomplete online
// application is created in the staff database, matching the RSpec factory.
export function createIncompleteOnlineApplication() {
  const script = `
    export PATH="$HOME/.rbenv/bin:$HOME/.rbenv/shims:$PATH"
    if command -v rbenv >/dev/null 2>&1; then
      eval "$(rbenv init - bash)"
    fi
    cd ${JSON.stringify(wslPath(staffAppRoot))}
    bundle exec rails runner '
      reference = "HWF-#{SecureRandom.hex(3).upcase.scan(/.{1,3}/).join("-")}"
      OnlineApplication.create!(
        married: false,
        min_threshold_exceeded: false,
        benefits: false,
        refund: false,
        email_contact: false,
        phone_contact: false,
        post_contact: false,
        feedback_opt_in: true,
        ni_number: "SN789654B",
        date_of_birth: Date.new(1976, 3, 10),
        first_name: "Peter",
        last_name: "Smith",
        address: "102 Petty France, London",
        postcode: "SW1H 9AJ",
        income: nil,
        income_min_threshold_exceeded: nil,
        income_max_threshold_exceeded: nil,
        reference: reference
      )
      puts reference
    '
  `;
  const output = execFileSync('wsl.exe', ['-d', 'Ubuntu', '--', 'bash', '-lc', script], {
    encoding: 'utf8',
  });
  const reference = output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => /^HWF(?:-[A-Z0-9]{3})+$/.test(line));
  if (!reference) {
    throw new Error(`No incomplete online reference in:\n${output}`);
  }
  return reference;
}
