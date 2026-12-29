import path from 'node:path';

export const suiteRoot = path.resolve(__dirname, '..');

export function staffAppRoot() {
  return process.env.STAFF_APP_ROOT ?? path.resolve(suiteRoot, '..', 'hwf-staffapp');
}

export function publicAppRoot() {
  return process.env.PUBLIC_APP_ROOT ?? path.resolve(suiteRoot, '..', 'hwf-publicapp');
}

export function letterTemplatesDoc() {
  return (
    process.env.LETTER_TEMPLATES_DOC ??
    path.resolve(suiteRoot, '..', '..', '..', 'HwF_Public', 'LetterTemplates.md')
  );
}

export function toWslPath(filePath: string) {
  const resolved = path.resolve(filePath);
  const drive = resolved.match(/^([A-Za-z]):[\\/](.*)$/);
  if (!drive) {
    return resolved.replace(/\\/g, '/');
  }
  return `/mnt/${drive[1].toLowerCase()}/${drive[2].replace(/\\/g, '/')}`;
}

export function suiteFile(...parts: string[]) {
  return toWslPath(path.join(suiteRoot, ...parts));
}
