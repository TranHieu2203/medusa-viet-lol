/**
 * Cấu hình banner/hero trang chủ — hỗ trợ nhiều ảnh chạy (carousel).
 * Chỉnh mảng defaultSlides bên dưới: thêm/bớt slide, đổi title/subtitle/ảnh/nút.
 */

export type BannerSlide = {
  title: string
  subtitle: string
  /** Đường dẫn ảnh (public folder hoặc URL). Để trống dùng màu nền. */
  imageUrl: string
  buttonLabel: string
  buttonUrl: string
}

/** Danh sách slide — slide nào cũng được, tự chạy lần lượt. */
const defaultSlides: BannerSlide[] = [
  {
    title: "Tây Á Group",
    subtitle: "Saffron & Quà tặng cao cấp",
    imageUrl: "",
    buttonLabel: "Mua sắm ngay",
    buttonUrl: "/store",
  },
  {
    title: "Mỹ phẩm Taya",
    subtitle: "Kem chống nắng, Serum B5, Xịt khoáng",
    imageUrl: "",
    buttonLabel: "Xem danh mục",
    buttonUrl: "/categories/my-pham",
  },
  {
    title: "Quà doanh nghiệp",
    subtitle: "Quà Trung Thu, Quà Tết — thiết kế theo yêu cầu",
    imageUrl: "",
    buttonLabel: "Khám phá",
    buttonUrl: "/categories/qua-doanh-nghiep",
  },
]

/** Thời gian mỗi slide (ms). */
export const BANNER_AUTOPLAY_MS = 5000

export const bannerSlides: BannerSlide[] = defaultSlides
