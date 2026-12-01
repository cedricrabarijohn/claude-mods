import { expect, test } from 'claude-code/testing'

const REPLY = `Done. The importer now retries.

**✓ Checked**
- \`store.ts\` writes with appendFile.
- Tests pass.

**~ Inferred**
- Startup replay goes through readAll.

**? Not checked**
- Snapshot loading.

**→ Actions left**
- You: run \`/reload-plugins\`.`

const site = (text: string, surface: 'terminal' | 'desktop') => ({
  plugin: 'verify-boxes',
  component: 'AssistantMessage',
  surface,
  props: { text, isFirstOfReply: true },
}) as const

test('a reply with a report draws four colored boxes', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount(site(REPLY, surface))
    expect((await ui.find({ type: 'Text', text: /✓ Checked/ }))?.text).toBe('✓ Checked')
    expect(await ui.find({ type: 'Text', text: /~ Inferred/ })).toBeTruthy()
    expect(await ui.find({ type: 'Text', text: /\? Not checked/ })).toBeTruthy()
    expect(await ui.find({ type: 'Markdown', text: /Snapshot loading/ })).toBeTruthy()
    expect(await ui.find({ type: 'Text', text: /→ Actions left/ })).toBeTruthy()
    expect(await ui.find({ type: 'Markdown', text: /reload-plugins/ })).toBeTruthy()
    await ui.unmount()
  }
})

test('a reply without a report is left to the engine', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })

  const ui = await $.ui.mount(site('Just an answer. It was checked twice.', 'terminal'))
  expect((await ui.find({ type: 'Text' }))?.text).toBe('engine')
  expect(await ui.find({ type: 'Text', text: /Checked/ })).toBeFalsy()
  await ui.unmount()
})
