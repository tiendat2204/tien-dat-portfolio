// The h2 headings of an MDX source, with the ids rehype-slug gives them (github-slugger's rule).
export function articleSections (source: string) {
  const text = source.replace(/^(```|~~~)[\s\S]*?^\1/gm, '')
  const seen = new Map<string, number>()
  return [...text.matchAll(/^#{1,2} +(.+?)\s*$/gm)].flatMap(([line, label]) => {
    const slug = label.toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '').replace(/ /g, '-')
    const repeat = seen.get(slug) ?? 0
    seen.set(slug, repeat + 1)
    // `# Title` repeats the page's own title.
    return line.startsWith('## ') ? [{ id: repeat ? `${slug}-${repeat}` : slug, label }] : []
  })
}
