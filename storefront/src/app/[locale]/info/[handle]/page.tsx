import { notFound } from "next/navigation"
import type { Metadata } from "next"
import type { Locale } from "@/lib/i18n"
import { getDictionary } from "@/lib/dictionary"
import { getPage } from "@/lib/data/content"
import { renderMarkdown } from "@/lib/markdown"
import { pageMeta } from "@/lib/seo"

type Params = { params: Promise<{ locale: string; handle: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, handle } = await params
  const page = await getPage(handle, locale as Locale)
  return page ? pageMeta(locale as Locale, `/info/${handle}`, { title: page.title, description: page.seo_description }) : {}
}

export default async function InfoPage({ params }: Params) {
  const { locale: raw, handle } = await params
  const locale = raw as Locale
  if (!/^[a-z0-9-]{1,60}$/.test(handle)) notFound()
  const [t, page] = await Promise.all([getDictionary(locale), getPage(handle, locale)])
  if (!page) notFound()
  return (
    <div className="wrap">
      <article className="prose">
        <h1>{page.title}</h1>
        <div dangerouslySetInnerHTML={{ __html: renderMarkdown(page.body) }} />
      </article>
    </div>
  )
}
