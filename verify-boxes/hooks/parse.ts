export type Kind = 'checked' | 'inferred' | 'unchecked' | 'actions'

export type Segment =
  | { type: 'text'; text: string }
  | { type: 'box'; kind: Kind; body: string }

// A heading line such as "**✓ Checked**", "### ~ Inferred", "? Not checked:" or "**→ Actions left**".
const HEADING =
  /^\s*(?:#{1,6}\s*)?(?:\*\*)?\s*(✓|✔|~|\?|→)?\s*(checked|inferred|not checked|actions left)\s*:?\s*(?:\*\*)?\s*:?\s*$/i

const KIND_BY_LABEL: Record<string, Kind> = {
  checked: 'checked',
  inferred: 'inferred',
  'not checked': 'unchecked',
  'actions left': 'actions',
}

const headingKind = (line: string): Kind | undefined => {
  const m = HEADING.exec(line)
  // A bare word ("Checked") is prose; a heading needs an icon, bold or #.
  const isMarked = Boolean(m?.[1]) || /\*\*|#/.test(line)
  return m?.[2] && isMarked ? KIND_BY_LABEL[m[2].toLowerCase()] : undefined
}

// A line that keeps a box open: a list item, an indented continuation, or blank.
const isBoxLine = (line: string) => /^\s*$|^\s*[-*+]\s|^\s*\d+[.)]\s|^\s{2,}\S/.test(line)

/**
 * Splits a reply into plain markdown and verification boxes. A box opens at a
 * heading line and holds the list under it; it closes at the next heading or
 * at the first line that is not part of a list.
 */
export const parse = (text: string): Segment[] => {
  const lines = text.split('\n')
  const out: Segment[] = []
  let plain: string[] = []
  let box: { kind: Kind; body: string[] } | null = null

  const flushPlain = () => {
    const t = plain.join('\n').trim()
    if (t) out.push({ type: 'text', text: t })
    plain = []
  }
  const flushBox = () => {
    if (box) out.push({ type: 'box', kind: box.kind, body: box.body.join('\n').trim() })
    box = null
  }

  for (const line of lines) {
    const kind = headingKind(line)
    if (kind) {
      flushBox()
      flushPlain()
      box = { kind, body: [] }
    } else if (box && isBoxLine(line)) {
      box.body.push(line)
    } else {
      flushBox()
      plain.push(line)
    }
  }
  flushBox()
  flushPlain()
  return out
}

export const hasBoxes = (segments: Segment[]) => segments.some(s => s.type === 'box')
