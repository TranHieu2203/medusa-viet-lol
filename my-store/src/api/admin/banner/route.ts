import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { readBannerRaw, writeBanner, type BannerSlide } from "../../../utils/banner"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const knex = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const slides = await readBannerRaw(knex)
  res.json({ slides })
}

function normalizeSlidePayload(raw: Record<string, unknown>, index: number): BannerSlide {
  return {
    title: typeof raw.title === "string" ? raw.title : "",
    description: typeof raw.description === "string" ? raw.description : "",
    imageDesktop: typeof raw.imageDesktop === "string" ? raw.imageDesktop : "",
    imageMobile: typeof raw.imageMobile === "string" ? raw.imageMobile : "",
    link: typeof raw.link === "string" ? raw.link : "",
    order: typeof raw.order === "number" ? raw.order : index,
    enabled: typeof raw.enabled === "boolean" ? raw.enabled : true,
  }
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const body = req.body as { slides?: unknown }
  if (!body || !Array.isArray(body.slides)) {
    res.status(400).json({ error: "Body must contain slides array" })
    return
  }
  const knex = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const slides = (body.slides as Record<string, unknown>[]).map((item, i) =>
    normalizeSlidePayload(item, i)
  )
  await writeBanner(knex, slides)
  res.json({ slides })
}
