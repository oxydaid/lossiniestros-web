export type ChatKind = 'me' | 'do' | 'ooc' | 'say';

export interface ChatLine {
  kind: ChatKind;
  text: string;
}

// Accepts typed commands (/me, /do) and pasted SA-MP chatlog lines ("* Name ..." / "* ... (( Name ))").
export function parseChatlog(raw: string): ChatLine[] {
  return raw
    .split('\n')
    .map((line) => line.replace(/^\s*\[\d{1,2}:\d{2}(:\d{2})?\]\s*/, '').trim())
    .filter(Boolean)
    .map((line): ChatLine => {
      if (/^\/me\s+/i.test(line)) return { kind: 'me', text: `* ${line.replace(/^\/me\s+/i, '')}` };
      if (/^\/do\s+/i.test(line)) return { kind: 'do', text: `* ${line.replace(/^\/do\s+/i, '')}` };
      if (line.startsWith('* ')) return { kind: /\(\(.*\)\)$/.test(line) ? 'do' : 'me', text: line };
      if (line.startsWith('((')) return { kind: 'ooc', text: line };
      return { kind: 'say', text: line };
    });
}
