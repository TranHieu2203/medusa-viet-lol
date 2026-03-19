"use server"

import { sdk } from "@lib/config"
import { getCacheOptions } from "./cookies"

export type BannerSlide = {
  title: string
  description: string
  imageDesktop: string
  imageMobile: string
  link: string
  order: number
  enabled: boolean
}

export async function getStoreBanner(): Promise<{ slides: BannerSlide[] }> {
  try {
    const next = {
      ...(await getCacheOptions("banner")),
    }
    const res = await sdk.client.fetch<{ slides: BannerSlide[] }>("/store/banner", {
      method: "GET",
      next,
      cache: "force-cache",
    })
    return res ?? { slides: [] }
  } catch {
    return { slides: [] }
  }
}
