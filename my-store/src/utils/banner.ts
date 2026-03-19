import type { Knex } from "knex"

export type BannerSlide = {
  title: string
  description: string
  imageDesktop: string
  imageMobile: string
  link: string
  order: number
  enabled: boolean
}

const TABLE = "banner_slide"

/** Knex-compatible; PG_CONNECTION from container is Knex. */
function ensureBannerTable(knex: Knex): Promise<void> {
  return knex.raw(`
    CREATE TABLE IF NOT EXISTS banner_slide (
      id serial PRIMARY KEY,
      title text NOT NULL DEFAULT '',
      description text NOT NULL DEFAULT '',
      image_desktop text NOT NULL DEFAULT '',
      image_mobile text NOT NULL DEFAULT '',
      link text NOT NULL DEFAULT '',
      "order" integer NOT NULL DEFAULT 0,
      enabled boolean NOT NULL DEFAULT true
    )
  `).then(() => undefined)
}

function rowToSlide(row: Record<string, unknown>): BannerSlide {
  return {
    title: typeof row.title === "string" ? row.title : "",
    description: typeof row.description === "string" ? row.description : "",
    imageDesktop: typeof row.image_desktop === "string" ? row.image_desktop : "",
    imageMobile: typeof row.image_mobile === "string" ? row.image_mobile : "",
    link: typeof row.link === "string" ? row.link : "",
    order: typeof row.order === "number" ? row.order : 0,
    enabled: row.enabled === true,
  }
}

function slideToRow(slide: BannerSlide, index: number): Record<string, unknown> {
  return {
    title: slide.title ?? "",
    description: slide.description ?? "",
    image_desktop: slide.imageDesktop ?? "",
    image_mobile: slide.imageMobile ?? "",
    link: slide.link ?? "",
    order: typeof slide.order === "number" ? slide.order : index,
    enabled: !!slide.enabled,
  }
}

/** Returns only enabled slides, sorted by order. Used by store API. */
export async function readBanner(knex: Knex): Promise<BannerSlide[]> {
  try {
    await ensureBannerTable(knex)
    const rows = await knex(TABLE)
      .where({ enabled: true })
      .orderBy("order", "asc")
      .select("*")
    return rows.map(rowToSlide)
  } catch {
    return []
  }
}

/** Returns all slides (ordered). Used by admin API. */
export async function readBannerRaw(knex: Knex): Promise<BannerSlide[]> {
  try {
    await ensureBannerTable(knex)
    const rows = await knex(TABLE).orderBy("order", "asc").select("*")
    return rows.map(rowToSlide)
  } catch {
    return []
  }
}

export async function writeBanner(knex: Knex, slides: BannerSlide[]): Promise<void> {
  await ensureBannerTable(knex)
  const normalized = slides.map((s, i) => ({
    ...s,
    order: typeof s.order === "number" ? s.order : i,
    enabled: typeof s.enabled === "boolean" ? s.enabled : true,
  }))
  await knex(TABLE).del()
  if (normalized.length > 0) {
    await knex(TABLE).insert(normalized.map((s, i) => slideToRow(s, i)))
  }
}
