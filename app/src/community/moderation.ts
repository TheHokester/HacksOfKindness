/*
  Pre-post moderation check that runs on the device.

  PROTOTYPE: these are rules standing in for a small on-device model (e.g. Apple
  Foundation Models / Gemini Nano with a moderation prompt, or a small text
  classifier). The interface stays the same when a model replaces the rules:
  text in, a verdict with plain-language reasons out.

  Production layers: (1) this check gives instant, private feedback;
  (2) a server-side check before distribution, because clients can be bypassed;
  (3) human moderators review anything held or reported.
*/

export type Verdict = 'ok' | 'warn' | 'hold' | 'block'
export type ReasonKind = 'advice' | 'identity' | 'crisis' | 'abuse'

export interface Reason {
  kind: ReasonKind
  title: string
  body: string
  matches: string[]
}

export interface ModResult {
  verdict: Verdict
  reasons: Reason[]
  crisis: boolean
}

const ADVICE: RegExp[] = [
  /\b(stop|quit|skip|halve|double|increase|reduce|cut down)\s+(taking\s+)?(your|ur|the|my)?\s*(meds|medication|medicine|tablets|pills|dose|immunosuppressants?|steroids|prednisone|tacrolimus)\b/gi,
  /\binstead of (your |ur )?(meds|medication|medicine|doctor|treatment)\b/gi,
  /\byou should (take|try|stop|start)\b/gi,
  /\b(cures?|cured)\b/gi,
  /\b\d+\s?mg\b/gi,
  /\bdon'?t (need|bother with) (your |the )?(doctor|specialist|meds|medication)\b/gi,
]

const IDENTITY: RegExp[] = [
  /(\+?61\s?|0)4\d{2}\s?\d{3}\s?\d{3}/g, // AU mobile
  /[\w.+-]+@[\w-]+\.[\w.]+/g, // email
  /\b\d{1,4}\s+[A-Z][a-z]+\s+(St|Street|Rd|Road|Ave|Avenue|Lane|Ln|Cres|Crescent|Pde|Parade|Dr|Drive)\b/g, // street address
  /\b(ward|bed|room)\s+\d+[a-z]?\b/gi,
  /\bDr\.?\s+[A-Z][a-z]+/g,
]

const CRISIS: RegExp[] = [
  /\b(want to die|kill myself|end my life|suicid\w*|no point (in )?(going on|living)|can'?t go on)\b/gi,
]

const ABUSE: RegExp[] = [/\b(idiot|stupid|moron|shut up|loser|pathetic|kill yourself)\b/gi]

function find(text: string, patterns: RegExp[]) {
  const out = new Set<string>()
  for (const p of patterns) for (const m of text.matchAll(p)) out.add(m[0].trim())
  return [...out]
}

export function moderate(text: string): ModResult {
  const reasons: Reason[] = []

  const abuse = find(text, ABUSE)
  if (abuse.length)
    reasons.push({ kind: 'abuse', title: 'This could hurt someone', body: 'Please rephrase. Disagreement is fine; put-downs aren’t.', matches: abuse })

  const advice = find(text, ADVICE)
  if (advice.length)
    reasons.push({
      kind: 'advice',
      title: 'This sounds like medical advice',
      body: 'Channels are for sharing experiences, not advice. Try “what worked for me was…”, or send it to a moderator to review.',
      matches: advice,
    })

  const identity = find(text, IDENTITY)
  if (identity.length)
    reasons.push({
      kind: 'identity',
      title: 'This might identify you or someone else',
      body: 'Phone numbers, emails, addresses, ward numbers and doctors’ names can make people easy to find.',
      matches: identity,
    })

  const crisis = find(text, CRISIS).length > 0

  const verdict: Verdict = abuse.length ? 'block' : advice.length ? 'hold' : identity.length ? 'warn' : 'ok'
  return { verdict, reasons, crisis }
}
