import type { Register } from 'claude-code'

import { hasBoxes, parse, type Kind } from './parse'

const STYLE: Record<Kind, { icon: string; label: string; color: string }> = {
  checked: { icon: '✓', label: 'Checked', color: 'green' },
  inferred: { icon: '~', label: 'Inferred', color: 'yellow' },
  unchecked: { icon: '?', label: 'Not checked', color: 'red' },
  actions: { icon: '→', label: 'Actions left', color: 'cyan' },
}

const INSTRUCTIONS = `# Verification report

When you finish a task that changed code, integrated a feature, fixed a bug, or investigated how something behaves, end your final reply with a verification report in exactly this shape:

**✓ Checked**
- What you confirmed directly: code you read, commands or tests you ran and their outcome. Name files and symbols.

**~ Inferred**
- What you believe from evidence without confirming it. Say what the belief rests on.

**? Not checked**
- What you did not verify and that could matter: untested paths, code you did not read, environments you did not run.

**→ Actions left**
- What still has to happen for the task to be done: steps the user must take (push, reload, approve, test on their machine) and follow-ups you did not do. Say who does each one.

Rules:
- Keep the four headings verbatim, each on its own line, each followed only by "- " bullets.
- Put a section with nothing in it as a single bullet "- Nothing."
- Be honest: a claim goes under Checked only if you actually observed it in this session.
- Skip the report for pure questions, chit-chat, and replies where no work was done.`

export const register: Register = on => {
  on('prompt.compose', async ($, e, next) => {
    const result = await next(e)
    return {
      sections: [
        ...result.sections,
        { id: 'verify-boxes:report', text: INSTRUCTIONS, scope: 'session' as const },
      ],
    }
  })

  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    if (e.props.isSummary) return next(e)

    const segments = parse(e.props.text)
    if (!hasBoxes(segments)) return next(e)

    const { Box, Text, Markdown } = $.ui.resolve(e)
    const [first, ...rest] = segments

    // The engine draws the opening text so the reply keeps its bullet.
    const head =
      first?.type === 'text' ? await next({ ...e, props: { ...e.props, text: first.text } }) : null
    const tail = head ? rest : segments

    return (
      <Box flexDirection="column">
        {head}
        {tail.map((s, i) => {
          if (s.type === 'text') {
            return (
              <Box key={`t${i}`} marginTop={1}>
                <Markdown text={s.text} />
              </Box>
            )
          }
          const st = STYLE[s.kind]
          const followsBox = tail[i - 1]?.type === 'box'
          return (
            <Box
              key={`b${i}`}
              flexDirection="column"
              borderStyle="round"
              borderColor={st.color}
              paddingX={1}
              marginTop={followsBox ? 0 : 1}
            >
              <Text bold color={st.color}>
                {st.icon} {st.label}
              </Text>
              <Markdown text={s.body || '- Nothing.'} />
            </Box>
          )
        })}
      </Box>
    )
  })
}
