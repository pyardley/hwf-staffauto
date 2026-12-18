export function publicUrl(path = '/') {
  const origin = (process.env.PUBLIC_BASE_URL ?? 'http://127.0.0.1:3000').replace(/\/$/, '');
  return new URL(path, `${origin}/`).toString();
}
