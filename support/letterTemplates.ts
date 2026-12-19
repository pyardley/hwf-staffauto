import fs from 'fs';
import path from 'path';

const DEFAULT_GUIDE = 'C:\\Users\\PaulYardley\\Projects\\HwF_Public\\LetterTemplates.md';

export type LetterTemplate = {
  key: string;
  text: string;
};

export function loadLetterTemplates(): LetterTemplate[] {
  const guidePath = process.env.LETTER_TEMPLATES_DOC ?? DEFAULT_GUIDE;
  const guide = fs.readFileSync(guidePath, 'utf8');
  const staffApp = process.env.STAFF_APP_ROOT ?? path.resolve(process.cwd(), '..', 'hwf-staffapp');
  const yamlPaths = [...guide.matchAll(/`(config\/locales\/[^`]+\.ya?ml)`/g)].map((match) =>
    path.join(staffApp, match[1]),
  );
  if (yamlPaths.length === 0) {
    throw new Error(`No locale YAML paths found in ${guidePath}`);
  }

  const templates: LetterTemplate[] = [];
  for (const yamlPath of yamlPaths) {
    const blocks = parseBlockScalars(fs.readFileSync(yamlPath, 'utf8'));
    for (const [key, html] of blocks) {
      if (!key.endsWith('_html')) {
        continue;
      }
      templates.push({ key, text: htmlToText(html) });
    }
  }
  return templates;
}

// Whole-template match. Placeholders become non-greedy gaps. The most specific
// matching key is returned.
export function matchLetterTemplate(letterText: string, templates = loadLetterTemplates()): string {
  const page = tightenPunctuation(normalize(letterText));
  if (!page) {
    return '';
  }

  const matches = templates
    .map((template) => ({ key: template.key, text: tightenPunctuation(template.text) }))
    .map((template) => ({ ...template, parts: staticParts(template.text) }))
    .filter(({ parts }) => parts.length > 0 && parts.every((part) => page.includes(part)))
    .filter(({ text }) => templateRegExp(text).test(page))
    .sort((left, right) => staticLength(right.parts) - staticLength(left.parts));

  return matches[0]?.key ?? '';
}

// A tag replaced by a space leaves "link ." where the page shows "link."
function tightenPunctuation(value: string) {
  return value.replace(/ ([.,;:!?])/g, '$1');
}

function staticParts(templateText: string) {
  return templateText.split(/%\{[^}]+\}/).filter((part) => part.length > 0);
}

function staticLength(parts: string[]) {
  return parts.reduce((total, part) => total + part.length, 0);
}

function templateRegExp(templateText: string) {
  const pieces = templateText.split(/(%\{[^}]+\})/);
  let pattern = '';
  for (const piece of pieces) {
    if (!piece) {
      continue;
    }
    // Empty interpolations, such as a blank children count, drop the spaces
    // that sit beside the placeholder in the template.
    pattern += /^%\{[^}]+\}$/.test(piece) ? '\\s*.*?\\s*' : escapeRegExp(piece.trim());
  }
  pattern = pattern.replace(/(?:\\s\*\.\*\?\\s\*)+/g, '\\s*.*?\\s*');
  return new RegExp(`^${pattern}$`);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function htmlToText(html: string) {
  const withoutTags = html.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ');
  return normalize(decodeEntities(withoutTags));
}

function normalize(value: string) {
  return value
    .replace(/\u00a0/g, ' ')
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function decodeEntities(value: string) {
  return value
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&pound;/g, '£')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"');
}

// Literal and folded YAML blocks only. Drops the locale root so keys match I18n.
function parseBlockScalars(source: string): Map<string, string> {
  const lines = source.split(/\r?\n/);
  const stack: { indent: number; key: string }[] = [];
  const blocks = new Map<string, string>();

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) {
      continue;
    }
    const match = /^(\s*)([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!match) {
      continue;
    }
    const indent = match[1].length;
    const key = match[2];
    const rest = match[3].trim();
    while (stack.length > 0 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }
    stack.push({ indent, key });
    if (!rest.startsWith('|') && !rest.startsWith('>')) {
      continue;
    }

    const body: string[] = [];
    while (i + 1 < lines.length) {
      const next = lines[i + 1];
      if (!next.trim()) {
        let lookAhead = i + 1;
        while (lookAhead + 1 < lines.length && !lines[lookAhead + 1].trim()) {
          lookAhead++;
        }
        if (lookAhead + 1 >= lines.length) {
          break;
        }
        const peekIndent = /^(\s*)/.exec(lines[lookAhead + 1])?.[1].length ?? 0;
        if (peekIndent <= indent) {
          break;
        }
        body.push('');
        i++;
        continue;
      }
      const nextIndent = /^(\s*)/.exec(next)?.[1].length ?? 0;
      if (nextIndent <= indent) {
        break;
      }
      body.push(next.trim());
      i++;
    }

    const i18nKey = stack
      .slice(1)
      .map((entry) => entry.key)
      .join('.');
    blocks.set(i18nKey, body.join('\n'));
  }
  return blocks;
}
