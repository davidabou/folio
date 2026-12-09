export const DAY = 86_400_000

// 0 → "01"
export const rowNumber = (index: number) => String(index + 1).padStart(2, '0')

export function plural(count: number, noun: string) {
  return `${count} ${noun}${count === 1
    ? ''
    : 's'}`
}

// Minutes to read a Markdown body, at 230 words a minute; 0 when it holds no text.
// The body is minimark: text nodes are strings, elements are [tag, props, ...children]
export function readingMinutes(nodes: unknown[]) {
  let words = 0
  const walk = (node: unknown) => {
    if (typeof node === 'string') words += node.split(/\s+/).filter(Boolean).length
    else if (Array.isArray(node)) node.slice(2).forEach(walk)
  }
  nodes.forEach(walk)
  return words && Math.max(1, Math.round(words / 230))
}
