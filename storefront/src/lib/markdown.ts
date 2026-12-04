import "server-only"
import { marked } from "marked"
import sanitizeHtml from "sanitize-html"

/** Staff write pages in Markdown in the admin; the HTML is sanitised before it reaches the page. */
export function renderMarkdown(md: string): string {
  const html = marked.parse(md, { async: false, gfm: true, breaks: false }) as string
  return sanitizeHtml(html, {
    allowedTags: ["h2", "h3", "h4", "p", "ul", "ol", "li", "strong", "em", "a", "blockquote", "br", "hr", "table", "thead", "tbody", "tr", "th", "td"],
    allowedAttributes: { a: ["href", "title"] },
    allowedSchemes: ["https", "mailto", "tel"],
    allowedSchemesAppliedToAttributes: ["href"],
    allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attribs) => {
        const external = /^https?:\/\//.test(attribs.href || "")
        return { tagName, attribs: external ? { ...attribs, rel: "noopener noreferrer", target: "_blank" } : attribs }
      },
    },
  })
}

export type ShapedPage = {
  /** A note staff put first in italics (like "this page is a draft"), shown apart from the text. */
  note: string | null
  /** Everything before the first heading. */
  intro: string
  /** The sections, each a heading and what follows it. */
  sections: { heading: string; id: string; html: string }[]
  /** True when every heading is a question: the page reads as a list of questions that open. */
  questions: boolean
}

const decode = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim()

/**
 * Splits a rendered page into the parts the layout places on its own: a leading note, the opening text and the
 * sections under each "## " heading. Lists whose every line starts with a year ("2014: ...") become a timeline.
 * Everything still comes from what staff wrote; nothing is added.
 */
export function shapePage(html: string): ShapedPage {
  let rest = html.trim()
  let note: string | null = null
  const lead = rest.match(/^<p><em>([\s\S]*?)<\/em><\/p>/)
  if (lead) { note = lead[1]; rest = rest.slice(lead[0].length).trim() }

  rest = rest.replace(/<ul>([\s\S]*?)<\/ul>/g, (whole, inner: string) => {
    const items = inner.match(/<li>[\s\S]*?<\/li>/g) ?? []
    const dated = items.map((li) => li.match(/^<li>\s*(\d{4})\s*[:：]\s*([\s\S]*?)<\/li>$/))
    if (items.length < 2 || dated.some((d) => !d)) return whole
    return `<ol class="timeline">${dated.map((d) => `<li><span class="timeline-year tabular">${d![1]}</span><span class="timeline-text">${d![2]}</span></li>`).join("")}</ol>`
  })

  // Wide tables scroll inside their own frame on phones instead of widening the page.
  rest = rest.replace(/<table>/g, '<div class="table-frame" tabindex="0"><table>').replace(/<\/table>/g, "</table></div>")

  const parts = rest.split(/(?=<h2>)/)
  const intro = parts[0].startsWith("<h2>") ? "" : parts.shift()!.trim()
  const used = new Map<string, number>()
  const sections = parts.map((p, i) => {
    const m = p.match(/^<h2>([\s\S]*?)<\/h2>([\s\S]*)$/)!
    const heading = decode(m[1])
    let id = heading.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60) || `section-${i + 1}`
    const n = used.get(id) ?? 0
    used.set(id, n + 1)
    if (n) id = `${id}-${n + 1}`
    return { heading, id, html: m[2].trim() }
  })
  const questions = sections.length > 1 && sections.every((s) => /[?？]$/.test(s.heading))
  return { note, intro, sections, questions }
}
