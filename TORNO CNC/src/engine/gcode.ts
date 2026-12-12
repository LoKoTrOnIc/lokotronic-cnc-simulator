export type Word = { letter: string; value: number; raw: string };

export type Block = {
  n?: number;
  words: Word[];
  comment?: string;
  raw: string;
  index: number;
};

const WORD_RE = /([A-Za-z])\s*([+-]?(?:\d+\.?\d*|\.\d+))/g;

export function stripComments(line: string): { text: string; comment?: string } {
  let comment: string | undefined;
  const paren = line.match(/\(([^)]*)\)/);
  if (paren) comment = paren[1];
  let text = line.replace(/\([^)]*\)/g, ' ');
  const semi = text.indexOf(';');
  if (semi >= 0) {
    comment = (comment ? comment + ' ' : '') + text.slice(semi + 1).trim();
    text = text.slice(0, semi);
  }
  return { text: text.trim(), comment };
}

export function parseProgram(source: string): Block[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  lines.forEach((raw, index) => {
    const { text, comment } = stripComments(raw);
    if (!text) {
      if (comment) blocks.push({ words: [], comment, raw, index });
      return;
    }
    const words: Word[] = [];
    WORD_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = WORD_RE.exec(text))) {
      words.push({
        letter: m[1].toUpperCase(),
        value: Number(m[2]),
        raw: m[0],
      });
    }
    const nWord = words.find((w) => w.letter === 'N');
    blocks.push({
      n: nWord?.value,
      words,
      comment,
      raw,
      index,
    });
  });
  return blocks;
}

export function highlightLine(line: string): { text: string; color: string }[] {
  const parts: { text: string; color: string }[] = [];
  const { text, comment } = stripComments(line);
  const tokenRe = /([A-Za-z])\s*([+-]?(?:\d+\.?\d*|\.\d+))|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(text))) {
    if (m[3]) {
      parts.push({ text: m[3], color: '#e8f0f8' });
      continue;
    }
    if (m[4]) {
      parts.push({ text: m[4], color: '#8aa0b5' });
      continue;
    }
    const letter = m[1].toUpperCase();
    let color = '#e8f0f8';
    if (letter === 'G') color = '#4dff88';
    else if (letter === 'M') color = '#c77dff';
    else if (letter === 'T') color = '#2ad4d4';
    else if (letter === 'S') color = '#ffe066';
    else if (letter === 'F') color = '#ff9f43';
    else if ('XYZUIKRPQW'.includes(letter)) color = '#4ecbff';
    else if (letter === 'N' || letter === 'O') color = '#c77dff';
    parts.push({ text: m[0], color });
  }
  if (comment) parts.push({ text: (text ? ' ' : '') + ';' + comment, color: '#6b7c8c' });
  if (!parts.length) parts.push({ text: line || ' ', color: '#8aa0b5' });
  return parts;
}
