// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { DEFAULT_OPTIONS } from '@/core/diff'
import AppHeader from '../AppHeader.vue'
import DiffToolbar from '../DiffToolbar.vue'
import ExportBar from '../ExportBar.vue'
import StatsBar from '../StatsBar.vue'

describe('AppHeader', () => {
  it.each([
    [true, 'Light'],
    [false, 'Dark'],
  ])('offers the other theme when dark is %s', async (isDark, label) => {
    const wrapper = mount(AppHeader, { props: { isDark } })
    expect(wrapper.get('button').text()).toContain(label)

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('toggleTheme')).toHaveLength(1)
  })
})

describe('DiffToolbar', () => {
  it('updates the options, view, language and collapse state', async () => {
    const options = { ...DEFAULT_OPTIONS }
    const wrapper = mount(DiffToolbar, {
      props: {
        options,
        view: 'split',
        language: 'auto',
        collapse: true,
        detected: 'php',
      },
    })
    const [precision, language] = wrapper.findAll('select')
    const [ignoreWhitespace, , , collapse] = wrapper.findAll('input')

    await precision?.setValue('char')
    await language?.setValue('css')
    await ignoreWhitespace?.setValue(true)
    await collapse?.setValue(false)
    await wrapper.findAll('button')[1]?.trigger('click')

    expect(options).toMatchObject({ precision: 'char', ignoreWhitespace: true })
    expect(wrapper.emitted('update:language')).toEqual([['css']])
    expect(wrapper.emitted('update:collapse')).toEqual([[false]])
    expect(wrapper.emitted('update:view')).toEqual([['unified']])
  })
})

describe('StatsBar and ExportBar', () => {
  it('emits the navigation events', async () => {
    const stats = { added: 1, removed: 2, modified: 3, unchanged: 4, similarity: 50 }
    const wrapper = mount(StatsBar, { props: { stats, position: 0, total: 2 } })

    for (const button of wrapper.findAll('button')) await button.trigger('click')

    expect(wrapper.text()).toContain('1 / 2 changes')
    expect(Object.keys(wrapper.emitted())).toEqual(expect.arrayContaining(['previous', 'next']))
  })

  it('emits the export events', async () => {
    const wrapper = mount(ExportBar, { props: { message: 'Done', disabled: false } })

    for (const button of wrapper.findAll('button')) await button.trigger('click')

    expect(Object.keys(wrapper.emitted())).toEqual(
      expect.arrayContaining(['copy', 'patch', 'report']),
    )
  })
})
