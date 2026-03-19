const baseUrl = import.meta.env.VITE_BACKEND_URL || ""

export type BannerSlide = {
  title: string
  description: string
  imageDesktop: string
  imageMobile: string
  link: string
  order: number
  enabled: boolean
}

export async function getBanner(): Promise<{ slides: BannerSlide[] }> {
  const res = await fetch(`${baseUrl}/admin/banner`, { credentials: "include" })
  if (!res.ok) throw new Error("Failed to load banner")
  return res.json()
}

export async function saveBanner(slides: BannerSlide[]): Promise<{ slides: BannerSlide[] }> {
  const res = await fetch(`${baseUrl}/admin/banner`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ slides }),
  })
  if (!res.ok) throw new Error("Failed to save banner")
  return res.json()
}
