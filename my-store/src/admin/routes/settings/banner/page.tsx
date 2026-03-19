import { defineRouteConfig } from "@medusajs/admin-sdk"
import { ImageSquare } from "@medusajs/icons"
import {
  Container,
  Heading,
  Button,
  Input,
  Label,
  toast,
  clx,
  Checkbox,
} from "@medusajs/ui"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { getBanner, saveBanner, type BannerSlide } from "../../../lib/sdk"
import { useState, useEffect } from "react"

const emptySlide: BannerSlide = {
  title: "",
  description: "",
  imageDesktop: "",
  imageMobile: "",
  link: "",
  order: 0,
  enabled: true,
}

const BannerSettingPage = () => {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ["admin-banner"],
    queryFn: getBanner,
  })
  const saveMutation = useMutation({
    mutationFn: saveBanner,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-banner"] })
      toast.success("Đã lưu banner")
    },
    onError: (e: Error) => {
      toast.error(e.message || "Lưu thất bại")
    },
  })

  const [slides, setSlides] = useState<BannerSlide[]>([])

  useEffect(() => {
    if (data?.slides?.length) {
      setSlides(data.slides)
    } else if (data && !isLoading) {
      setSlides([{ ...emptySlide, order: 0 }])
    }
  }, [data, isLoading])

  const updateSlide = (
    i: number,
    field: keyof BannerSlide,
    value: string | number | boolean
  ) => {
    setSlides((prev) => {
      const next = [...prev]
      next[i] = { ...next[i], [field]: value }
      return next
    })
  }

  const addSlide = () => {
    setSlides((prev) => {
      const maxOrder = prev.length ? Math.max(...prev.map((s) => s.order), -1) + 1 : 0
      return [...prev, { ...emptySlide, order: maxOrder }]
    })
  }

  const removeSlide = (i: number) => {
    setSlides((prev) => prev.filter((_, idx) => idx !== i))
  }

  const onSave = () => {
    const cleaned = displaySlides.map((s, i) => ({
      title: s.title || "Tiêu đề",
      description: s.description ?? "",
      imageDesktop: s.imageDesktop ?? "",
      imageMobile: s.imageMobile ?? "",
      link: s.link ?? "",
      order: typeof s.order === "number" ? s.order : i,
      enabled: !!s.enabled,
    }))
    saveMutation.mutate(cleaned)
  }

  const displaySlides =
    slides.length > 0 ? slides : (data?.slides?.length ? data.slides : [{ ...emptySlide, order: 0 }])

  if (isLoading) {
    return (
      <Container className="divide-y p-0">
        <div className="px-6 py-4">
          <span className="text-ui-fg-subtle">Đang tải...</span>
        </div>
      </Container>
    )
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between px-6 py-4">
        <Heading level="h1">Thiết lập Banner trang chủ</Heading>
        <Button onClick={onSave} disabled={saveMutation.isPending}>
          {saveMutation.isPending ? "Đang lưu..." : "Lưu"}
        </Button>
      </div>
      <div className="px-6 py-4 space-y-6">
        <p className="text-ui-fg-subtle text-sm">
          Các slide hiển thị trên carousel trang chủ. Thứ tự = số nhỏ hiển thị trước. Tắt bật/tắt để ẩn slide khỏi storefront.
        </p>
        {displaySlides.map((slide, i) => (
          <div
            key={i}
            className={clx(
              "p-4 rounded-lg border border-ui-border-base bg-ui-bg-subtle space-y-3"
            )}
          >
            <div className="flex justify-between items-center">
              <Label className="text-ui-fg-base font-medium">Slide {i + 1}</Label>
              <Button
                variant="transparent"
                size="small"
                onClick={() => removeSlide(i)}
                disabled={displaySlides.length <= 1}
              >
                Xóa
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-3 small:grid-cols-2">
              <div>
                <Label className="text-ui-fg-subtle mb-1 block">Tiêu đề</Label>
                <Input
                  value={slide.title}
                  onChange={(e) => updateSlide(i, "title", e.target.value)}
                  placeholder="Tiêu đề"
                />
              </div>
              <div className="small:col-span-2">
                <Label className="text-ui-fg-subtle mb-1 block">Mô tả</Label>
                <Input
                  value={slide.description}
                  onChange={(e) => updateSlide(i, "description", e.target.value)}
                  placeholder="Mô tả"
                />
              </div>
              <div>
                <Label className="text-ui-fg-subtle mb-1 block">URL ảnh desktop</Label>
                <Input
                  value={slide.imageDesktop}
                  onChange={(e) => updateSlide(i, "imageDesktop", e.target.value)}
                  placeholder="https://... hoặc /image.png"
                />
              </div>
              <div>
                <Label className="text-ui-fg-subtle mb-1 block">URL ảnh mobile</Label>
                <Input
                  value={slide.imageMobile}
                  onChange={(e) => updateSlide(i, "imageMobile", e.target.value)}
                  placeholder="https://... (để trống dùng ảnh desktop)"
                />
              </div>
              <div>
                <Label className="text-ui-fg-subtle mb-1 block">Link điều hướng</Label>
                <Input
                  value={slide.link}
                  onChange={(e) => updateSlide(i, "link", e.target.value)}
                  placeholder="/store hoặc https://..."
                />
              </div>
              <div>
                <Label className="text-ui-fg-subtle mb-1 block">Thứ tự (số nhỏ = trước)</Label>
                <Input
                  type="number"
                  value={slide.order}
                  onChange={(e) => updateSlide(i, "order", Number(e.target.value) || 0)}
                  placeholder="0"
                />
              </div>
              <div className="small:col-span-2 flex items-center gap-2">
                <Checkbox
                  id={`enabled-${i}`}
                  checked={!!slide.enabled}
                  onCheckedChange={(checked) =>
                    updateSlide(i, "enabled", checked === true)
                  }
                />
                <Label htmlFor={`enabled-${i}`} className="cursor-pointer">
                  Bật hiển thị trên storefront
                </Label>
              </div>
            </div>
          </div>
        ))}
        <Button variant="secondary" onClick={addSlide}>
          Thêm slide
        </Button>
        <div className="pt-2">
          <Button onClick={onSave} disabled={saveMutation.isPending}>
            {saveMutation.isPending ? "Đang lưu..." : "Lưu banner"}
          </Button>
        </div>
      </div>
    </Container>
  )
}

export const config = defineRouteConfig({
  label: "Banner",
  icon: ImageSquare,
})

export default BannerSettingPage
