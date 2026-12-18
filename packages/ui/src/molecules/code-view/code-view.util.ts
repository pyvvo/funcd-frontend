export type CodeLanguageType = 'yaml' | 'cedar';

export type TokenKindType =
  | 'comment'
  | 'key'
  | 'string'
  | 'keyword'
  | 'annotation'
  | 'number'
  | 'type';

export interface ICodeToken {
  text: string;
  kind?: TokenKindType;
}

// A YAML scalar's kind: a number, a word YAML reads as a value (true, false, null), a flow collection left plain, or a
// string, quoted or not.
const scalarKind = (value: string): TokenKindType | undefined => {
  if (/^-?\d+(\.\d+)?$/.test(value)) return 'number';
  if (/^(true|false|null|~)$/.test(value)) return 'keyword';
  if (/^[[{]/.test(value)) return undefined;
  return 'string';
};

// Where a comment starts in a YAML value: a # at its start or after a space, out of the quotes that open it.
const commentStart = (value: string) => {
  const quote = /^\s*(["'])/.exec(value);
  const from = quote ? value.indexOf(quote[1], quote[0].length) + 1 : 0;
  const at = value.slice(from).search(/(^|\s)#/);
  return at === -1 ? -1 : from + at;
};

// A YAML line: its indent and list dash, a key and its colon, then the value and a comment after it.
const yamlTokens = (line: string): ICodeToken[] => {
  const [, indent = '', dash = '', rest = ''] =
    /^(\s*)(-\s+)?(.*)$/.exec(line) ?? [];
  const tokens: ICodeToken[] = [{ text: indent }, { text: dash }];
  if (rest.startsWith('#')) return [...tokens, { text: rest, kind: 'comment' }];
  const key = /^((?:"[^"]*"|'[^']*'|[^\s#'"][^:#]*?)\s*)(:)(?=\s|$)(.*)$/.exec(
    rest
  );
  const value = key ? (key[3] ?? '') : rest;
  if (key) tokens.push({ text: key[1] ?? '', kind: 'key' }, { text: ':' });
  const at = commentStart(value);
  const body = at === -1 ? value : value.slice(0, at);
  const [, lead = '', scalar = '', trail = ''] =
    /^(\s*)(.*?)(\s*)$/.exec(body) ?? [];
  tokens.push(
    { text: lead },
    { text: scalar, kind: scalar ? scalarKind(scalar) : undefined },
    { text: trail }
  );
  if (at !== -1) tokens.push({ text: value.slice(at), kind: 'comment' });
  return tokens;
};

// Cedar's words, the strings, the annotations (@id), the entity types (before :: or after is) and the comments.
const cedarPattern =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*")|(@[A-Za-z_]\w*)|([A-Za-z_]\w*(?=::)|(?<=\bis\s+)[A-Za-z_]\w*)|\b(permit|forbid|when|unless|principal|action|resource|context|in|is|has|like|if|then|else|true|false)\b|\b(\d+)\b/g;

const cedarKinds: TokenKindType[] = [
  'comment',
  'string',
  'annotation',
  'type',
  'keyword',
  'number'
];

const cedarTokens = (line: string): ICodeToken[] => {
  const tokens: ICodeToken[] = [];
  let at = 0;
  for (const match of line.matchAll(cedarPattern)) {
    const start = match.index ?? 0;
    tokens.push({ text: line.slice(at, start) });
    const group = match.slice(1).findIndex((text) => text !== undefined);
    tokens.push({ text: match[0], kind: cedarKinds[group] });
    at = start + match[0].length;
  }
  tokens.push({ text: line.slice(at) });
  return tokens;
};

const tokenizers = {
  yaml: yamlTokens,
  cedar: cedarTokens
} satisfies Record<CodeLanguageType, (line: string) => ICodeToken[]>;

/** A line's tokens in a language, the empty ones left out: joined, their texts give the line back. */
export const tokenize = (
  line: string,
  language: CodeLanguageType
): ICodeToken[] =>
  tokenizers[language](line).filter((token) => token.text !== '');
