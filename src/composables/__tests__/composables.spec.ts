// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, effectScope, h, nextTick } from 'vue'
import { compareTexts } from '@/core/diff'
import { useChangeNavigation } from '../useChangeNavigation'
import { useDiff } from '../useDiff'
import { useExport } from '../useExport'
import { useShortcuts } from '../useShortcuts'
import { useTheme } from '../useTheme'

/** Stands in for the real worker, which jsdom cannot run. */
const { FakeWorker } = vi.hoisted(() => ({
  FakeWorker: class {
    static instances: InstanceType<typeof this>[] = []
    onmessage: ((event: { data: unknown }) => void) | null = null
    onerror: (() => void) | null = null
    postMessage = vi.fn()
    terminate = vi.fn()

    constructor() {
      FakeWorker.instances.push(this)
    }
  },
}))

vi.mock('@/workers/diff.worker?worker', () => ({ default: FakeWorker }))

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('useDiff', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    FakeWorker.instances = []
  })

  it('debounces input, cancels outdated runs and reports failures', async () => {
    const scope = effectScope()
    const state = scope.run(useDiff)
    if (!state) throw new Error('No state')

    state.original.value = 'a'
    await nextTick()
    vi.runAllTimers()
    state.modified.value = 'b'
    await nextTick()
    vi.runAllTimers()

    const [first, second] = FakeWorker.instances
    expect(first?.terminate).toHaveBeenCalled()
    expect(second?.postMessage).toHaveBeenCalledWith(
      expect.objectContaining({ original: 'a', modified: 'b' }),
    )

    second?.onmessage?.({ data: { language: 'css' } })
    expect(state.comparison.value.language).toBe('css')
    expect(state.isBusy.value).toBe(false)

    second?.onerror?.()
    expect(state.error.value).not.toBe('')

    state.swap()
    expect(state.original.value).toBe('b')
    state.clear()
    expect(state.isEmpty.value).toBe(true)
    scope.stop()
  })
})

describe('useChangeNavigation', () => {
  it('wraps around in both directions', () => {
    const { rows } = compareTexts('a\nb\nc', 'x\nb\ny')
    const navigation = useChangeNavigation(() => rows)

    navigation.previous()
    expect(navigation.activeRow.value).toBe(2)
    navigation.next()
    expect(navigation.activeRow.value).toBe(0)
  })

  it('does nothing without changes', () => {
    const navigation = useChangeNavigation(() => [])
    navigation.next()

    expect(navigation.activeRow.value).toBeNull()
  })
})

describe('useShortcuts', () => {
  it('runs only Alt combinations and unbinds on unmount', () => {
    const action = vi.fn()
    const wrapper = mount(
      defineComponent(() => {
        useShortcuts({ KeyS: action })
        return () => h('div')
      }),
    )
    const press = (init: KeyboardEventInit): boolean =>
      window.dispatchEvent(new KeyboardEvent('keydown', init))

    press({ code: 'KeyS' })
    press({ code: 'KeyX', altKey: true })
    press({ code: 'KeyS', altKey: true })
    wrapper.unmount()
    press({ code: 'KeyS', altKey: true })

    expect(action).toHaveBeenCalledTimes(1)
  })
})

describe('useTheme', () => {
  it('follows the system, then remembers the choice', async () => {
    localStorage.clear()
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const { isDark, toggle } = useTheme()
    expect(isDark.value).toBe(true)

    toggle()
    await nextTick()

    expect(localStorage.getItem('theme')).toBe('light')
    expect(useTheme().isDark.value).toBe(false)
  })
})

describe('useExport', () => {
  const setup = (original: string, modified: string): ReturnType<typeof useExport> =>
    useExport(
      () => ({ original, modified }),
      () => compareTexts(original, modified),
    )

  it('copies the patch and explains a blocked clipboard', async () => {
    const writeText = vi.fn().mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error())
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const actions = setup('a', 'b')

    await actions.copyPatch()
    expect(actions.message.value).toBe('Patch copied.')
    await actions.copyPatch()
    expect(actions.message.value).toContain('blocked')
  })

  it('downloads files, but no empty patch', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:test')
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)

    setup('a', 'b').downloadPatch()
    setup('a', 'b').downloadReport()
    const identical = setup('a', 'a')
    identical.downloadPatch()
    await identical.copyPatch()

    expect(click).toHaveBeenCalledTimes(2)
    expect(identical.message.value).toContain('identical')
  })
})
