import { notFound } from "next/navigation"

/** Any unknown address inside a language shows the not-found page in that language. */
export default function CatchAll() {
  notFound()
}
