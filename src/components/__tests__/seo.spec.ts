// @vitest-environment jsdom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { FAQS } from '@/faq'
import { createStructuredData } from '@/seo'
import AppFooter from '../AppFooter.vue'
import FaqSection from '../FaqSection.vue'

describe('FaqSection', () => {
  it('lists every question and matches the structured data', () => {
    const wrapper = mount(FaqSection)
    const data = JSON.parse(createStructuredData()) as {
      '@graph': { mainEntity?: unknown[] }[]
    }

    expect(wrapper.findAll('details')).toHaveLength(FAQS.length)
    expect(data['@graph'][1]?.mainEntity).toHaveLength(FAQS.length)
  })
})

describe('AppFooter', () => {
  it('links to the author', () => {
    const link = mount(AppFooter).get('a')

    expect(link.attributes('href')).toBe('https://talhaf.com/')
    expect(link.text()).toBe('Talha F.')
  })
})
