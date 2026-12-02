export function highlight(line: string) {
  const parts = line.split(/(#[^\n]*|"[^"]*"|\b(?:def|for|in|if|return)\b|\b(?:int|list|enumerate)\b|\btwo_sum\b|\b\d+\b)/g)
  return parts.map(text => {
    let kind = 'plain'
    if (text.startsWith('#')) kind = 'comment'
    else if (text.startsWith('"')) kind = 'string'
    else if (/^(def|for|in|if|return)$/.test(text)) kind = 'keyword'
    else if (/^(int|list|enumerate|two_sum)$/.test(text)) kind = 'function'
    else if (/^\d+$/.test(text)) kind = 'number'
    return { text, kind }
  })
}
