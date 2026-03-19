import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { readBanner } from "../../../utils/banner"

/** Public API for storefront — GET /store/banner */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const knex = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION)
  const slides = await readBanner(knex)
  res.json({ slides })
}
