import type { MinimarkNode } from '@nuxt/content'

const WORDS_PER_MINUTE = 200
export const DAY = 86_400_000

export const rowNumber = (index: number) => String(index + 1).padStart(2, '0')

export function plural(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}

// The body is minimark: text nodes are strings, elements are [tag, props, ...children]
export function readingMinutes(nodes: MinimarkNode[]) {
  let words = 0
  const walk = (node: unknown) => {
    if (typeof node === 'string') words += node.split(/\s+/).filter(Boolean).length
    else if (Array.isArray(node)) node.slice(2).forEach(walk)
  }
  nodes.forEach(walk)
  return words && Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}
