import ExcelJS from "exceljs"
import spec from "./columns.json"

/**
 * Reads the catalogue spreadsheet into typed rows.
 *
 * In every cell: empty means "leave the website's value alone", and a single
 * "-" means "clear it". Columns are found by their English heading, so staff
 * can reorder or hide columns without breaking the import.
 */

export type Row = {
  _row: number
  handle: string
  item_number?: string | null
  status?: "published" | "draft"
  facts_checked?: boolean
  collection?: string | null
  categories?: string[]
  title_en?: string
  description_en?: string | null
  dimensions_en?: string | null
  metal_en?: string | null
  stones_en?: string | null
  gold_weight_g?: number | null
  price_hkd?: number | "on request" | null
  sizes?: string[] | null
  stock?: number | Record<string, number> | null
  lead_min?: number
  lead_max?: number
  antique?: boolean
  appointment_only?: boolean
  photo_folder?: string
  photos_clean?: boolean
  [key: string]: any
}

export type SheetIssue = { row: number; column: string; message: string }

const CLEAR = "-"

function cellText(v: ExcelJS.CellValue): string {
  if (v === null || v === undefined) return ""
  if (typeof v === "object") {
    if ("richText" in v) return v.richText.map((r) => r.text).join("").trim()
    if ("result" in v) return cellText(v.result as ExcelJS.CellValue)
    if ("text" in v) return String((v as any).text).trim()
    if (v instanceof Date) return v.toISOString()
  }
  return String(v).trim()
}

export async function parseSheet(
  file: string,
  known: { categories: Set<string>; collections: Set<string> }
): Promise<{ rows: Row[]; issues: SheetIssue[] }> {
  const wb = new ExcelJS.Workbook()
  await wb.xlsx.readFile(file)
  const ws = wb.getWorksheet(spec.sheet)
  if (!ws) throw new Error(`The file has no sheet called "${spec.sheet}".`)

  const header = ws.getRow(spec.header_row)
  const colOf = new Map<string, number>()
  header.eachCell((cell, col) => {
    const label = cellText(cell.value)
    const c = spec.columns.find((x) => x.label === label)
    if (c) colOf.set(c.key, col)
  })
  if (!colOf.has("handle")) throw new Error(`Column "Web handle" is missing from row ${spec.header_row}.`)

  const label = (key: string) => spec.columns.find((c) => c.key === key)!.label
  const issues: SheetIssue[] = []
  const rows: Row[] = []
  const seen = new Map<string, number>()

  for (let r = spec.first_data_row; r <= ws.rowCount; r++) {
    const raw: Record<string, string> = {}
    for (const c of spec.columns) {
      if ((c as any).ignored) continue
      const col = colOf.get(c.key)
      if (col) raw[c.key] = cellText(ws.getRow(r).getCell(col).value)
    }
    const filled = Object.values(raw).some(Boolean)
    if (!filled) continue
    const bad = (key: string, message: string) => issues.push({ row: r, column: label(key), message })

    const handle = raw.handle?.toLowerCase()
    if (!handle) {
      bad("handle", "Every row needs a web handle.")
      continue
    }
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(handle)) bad("handle", `"${raw.handle}" may only use lowercase letters, numbers and dashes.`)
    if (seen.has(handle)) bad("handle", `"${handle}" is also used on row ${seen.get(handle)}.`)
    seen.set(handle, r)

    const row: Row = { _row: r, handle }
    const text = (key: string, nullable = true) => {
      const v = raw[key]
      if (!v) return
      if (v === CLEAR) {
        if (nullable) row[key] = null
        else bad(key, "This cannot be cleared.")
        return
      }
      row[key] = v
    }
    const yesNo = (key: string) => {
      const v = raw[key]?.toLowerCase()
      if (!v) return
      if (["yes", "y", "是", "true"].includes(v)) row[key] = true
      else if (["no", "n", "否", "false"].includes(v)) row[key] = false
      else bad(key, `Use yes or no, not "${raw[key]}".`)
    }
    const num = (key: string, opts: { int?: boolean; max: number; nullable?: boolean }) => {
      const v = raw[key]
      if (!v) return
      if (v === CLEAR && opts.nullable) return void (row[key] = null)
      const n = Number(v.replace(/,/g, ""))
      if (!Number.isFinite(n) || n < 0 || n > opts.max || (opts.int && !Number.isInteger(n))) {
        return bad(key, `"${v}" is not a valid ${opts.int ? "whole " : ""}number.`)
      }
      row[key] = n
    }

    for (const k of ["item_number", "description_en", "dimensions_en", "metal_en", "stones_en",
      "title_zh_hk", "title_zh_cn", "description_zh_hk", "description_zh_cn",
      "metal_zh_hk", "metal_zh_cn", "stones_zh_hk", "stones_zh_cn"]) text(k)
    text("title_en", false)
    text("photo_folder", false)
    for (const k of ["facts_checked", "antique", "appointment_only", "photos_clean"]) yesNo(k)
    num("gold_weight_g", { max: 5000, nullable: true })
    num("lead_min", { int: true, max: 52 })
    num("lead_max", { int: true, max: 52 })
    if (row.lead_min !== undefined && row.lead_max !== undefined && row.lead_min > row.lead_max) {
      bad("lead_min", "The shortest lead time is longer than the longest.")
    }

    if (raw.status) {
      const s = raw.status.toLowerCase()
      if (s === "published" || s === "draft") row.status = s
      else bad("status", `Use published or draft, not "${raw.status}".`)
    }

    if (raw.collection) {
      if (raw.collection === CLEAR) row.collection = null
      else if (known.collections.has(raw.collection.toLowerCase())) row.collection = raw.collection.toLowerCase()
      else bad("collection", `Unknown collection "${raw.collection}". See the Lists sheet.`)
    }

    if (raw.categories) {
      const list = raw.categories.split(/[,，]/).map((s) => s.trim().toLowerCase()).filter(Boolean)
      const unknown = list.filter((h) => !known.categories.has(h))
      if (unknown.length) bad("categories", `Unknown categor${unknown.length > 1 ? "ies" : "y"} ${unknown.join(", ")}. See the Lists sheet.`)
      else row.categories = [...new Set(list)]
    }

    if (raw.price_hkd) {
      const v = raw.price_hkd.toLowerCase()
      if (v === CLEAR) row.price_hkd = null
      else if (v === "on request" || v === "价格面议" || v === "價格面議") row.price_hkd = "on request"
      else {
        const n = Number(v.replace(/[,\s]|hk\$|\$/g, ""))
        if (!Number.isFinite(n) || n <= 0 || n > 100_000_000) bad("price_hkd", `"${raw.price_hkd}" is not a price.`)
        else row.price_hkd = n
      }
    }

    if (raw.sizes) {
      const v = raw.sizes.toLowerCase()
      if (v === CLEAR || v === "one size" || v === "均码") row.sizes = []
      else {
        const list = raw.sizes.split(/[,，]/).map((s) => s.trim()).filter(Boolean)
        if (new Set(list).size !== list.length) bad("sizes", "A size is listed twice.")
        else if (list.some((s) => s.length > 20)) bad("sizes", "A size is longer than 20 characters.")
        else row.sizes = list
      }
    }

    if (raw.stock) {
      const v = raw.stock
      if (v === CLEAR) row.stock = null
      else if (/^\d+$/.test(v)) row.stock = parseInt(v, 10)
      else {
        const pairs = v.split(/[,，]/).map((s) => s.trim()).filter(Boolean).map((p) => p.split(/[:：]/).map((x) => x.trim()))
        if (pairs.some((p) => p.length !== 2 || !p[0] || !/^\d+$/.test(p[1]))) bad("stock", `Use a number, or size:number pairs like 50:1, 52:0.`)
        else row.stock = Object.fromEntries(pairs.map(([s, n]) => [s, parseInt(n, 10)]))
      }
    }

    rows.push(row)
  }
  return { rows, issues }
}
