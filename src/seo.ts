import { FAQS } from './faq.ts'

export const SITE_URL = 'https://text-diff.talhaf.com/'

/** JSON-LD for search engines, generated from the same data the page shows. */
export function createStructuredData(): string {
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'Text & Code Diff Checker',
        url: SITE_URL,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Any',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        author: { '@type': 'Person', name: 'Talha F.', url: 'https://talhaf.com/' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: FAQS.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  }

  // Escaping "<" keeps any content from closing the surrounding script tag.
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
