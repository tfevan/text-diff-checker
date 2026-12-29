export interface Faq {
  question: string
  answer: string
}

export const FAQS: readonly Faq[] = [
  {
    question: 'Is my text uploaded to a server?',
    answer:
      'No. The comparison runs entirely in your browser, so your text and files never leave your device.',
  },
  {
    question: 'Which files can I compare?',
    answer:
      'Any plain text file up to 2 MB, including source code, JSON, CSV and Markdown. Binary files such as images or PDFs are not supported.',
  },
  {
    question: 'Which programming languages are highlighted?',
    answer:
      'Bash, CSS, Go, HTML, Java, JavaScript, JSON, Markdown, PHP, Python, Rust, SQL, TypeScript, XML and YAML. The language is detected automatically, or you can choose it.',
  },
  {
    question: 'Can I ignore whitespace or letter case?',
    answer:
      'Yes. You can ignore whitespace, letter case and blank lines, and highlight changes by word or by character.',
  },
  {
    question: 'Can I apply the downloaded patch with Git?',
    answer:
      'Yes. The patch is a unified diff for git apply. It always uses the exact text, even when ignore options are on.',
  },
  {
    question: 'Is it free?',
    answer: 'Yes. It is free to use and open source under the MIT license.',
  },
]
