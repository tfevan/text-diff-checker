// @vitest-environment jsdom
import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, useTemplateRef } from 'vue'
import { useVirtualList } from '../useVirtualList'
import type { VirtualList } from '../useVirtualList'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('useVirtualList', () => {
  it('measures rows and remeasures them when the width changes', async () => {
    let resize: (width: number) => void = () => undefined
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: (entries: { contentRect: { width: number } }[]) => void) {
          resize = (width) => {
            callback([{ contentRect: { width } }])
          }
        }
        observe = vi.fn()
        disconnect = vi.fn()
      },
    )
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(48)

    const keys = Array.from({ length: 100 }, (_, i) => String(i))
    let list: VirtualList | undefined
    const wrapper = mount(
      defineComponent(() => {
        const container = useTemplateRef<HTMLElement>('box')
        list = useVirtualList(container, () => keys)

        return () =>
          h(
            'div',
            { ref: 'box' },
            keys
              .slice(list?.range.value.start, list?.range.value.end)
              .map((key) => h('p', { key, 'data-key': key })),
          )
      }),
    )
    await flushPromises()
    const measured = list?.paddingBottom.value

    resize(500)
    await flushPromises()
    await list?.scrollToIndex(50)

    expect(measured).toBeGreaterThan(0)
    expect(list?.range.value.start).toBeGreaterThan(0)
    wrapper.unmount()
  })
})
