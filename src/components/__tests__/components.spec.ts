// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { buildComparison } from '@/core/comparison'
import { DEFAULT_OPTIONS } from '@/core/diff'
import DiffViewer from '../DiffViewer.vue'
import TextEditor from '../TextEditor.vue'

const lines = Array.from({ length: 500 }, (_, i) => `line ${String(i)}`)
const comparison = buildComparison({
  original: lines.join('\n'),
  modified: lines.map((line, i) => (i === 250 ? 'changed' : line)).join('\n'),
  options: { ...DEFAULT_OPTIONS },
  language: 'plaintext',
})

const viewer = (view: 'split' | 'unified', collapse: boolean) =>
  mount(DiffViewer, { props: { comparison, view, collapse, activeRow: null } })

describe('DiffViewer', () => {
  it.each(['split', 'unified'] as const)('renders only a window of rows in %s view', (view) => {
    const rendered = viewer(view, false).findAll('[data-key]')

    expect(rendered.length).toBeGreaterThan(0)
    expect(rendered.length).toBeLessThan(60)
  })

  it('expands a collapsed block', async () => {
    const wrapper = viewer('split', true)
    expect(wrapper.text()).toContain('Show 247 unchanged lines')

    await wrapper.get('button').trigger('click')

    expect(wrapper.text()).toContain('line 0')
  })

  it('scrolls to the active change', async () => {
    const wrapper = viewer('unified', false)

    await wrapper.setProps({ activeRow: 250 })
    await flushPromises()

    expect(wrapper.text()).toContain('changed')
  })
})

describe('TextEditor', () => {
  const editor = (modelValue: string) =>
    mount(TextEditor, { props: { modelValue, label: 'Original', placeholder: '' } })

  it('counts lines and clears the text', async () => {
    const wrapper = editor('a\nb')
    expect(wrapper.text()).toContain('2 lines')

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([['']])
  })

  it('loads a dropped file and reports a rejected one', async () => {
    const wrapper = editor('')
    const drop = (content: string): Promise<void> =>
      wrapper.trigger('drop', { dataTransfer: { files: [new File([content], 'a.txt')] } })

    await drop('hello')
    await expect.poll(() => wrapper.emitted('update:modelValue')).toEqual([['hello']])

    await drop('\0')
    await expect.poll(() => wrapper.find('[role="alert"]').exists()).toBe(true)
  })
})
