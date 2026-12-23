const COMMENT_PREFIXES = {
  javascript: ['//', '/*', '*'],
  cpp: ['//', '/*', '*'],
  java: ['//', '/*', '*'],
  python: ['#'],
}

export function getFeatures(lines, language) {
  const prefixes = COMMENT_PREFIXES[language]

  let blankLines = 0
  let commentLines = 0

  for (const line of lines) {
    const trimmed = line.trim()

    if (trimmed === '') {
      blankLines++
    } else if (prefixes.some((p) => trimmed.startsWith(p))) {
      commentLines++
    }
  }

  const totalLines = lines.length
  const codeLines = totalLines - blankLines - commentLines
  const nonBlank = codeLines + commentLines
  const commentRatio = nonBlank === 0 ? 0 : commentLines / nonBlank

  return { totalLines, blankLines, commentLines, codeLines, commentRatio }
}