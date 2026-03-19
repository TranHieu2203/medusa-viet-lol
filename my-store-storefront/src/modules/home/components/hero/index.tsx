"use client"

import { useEffect, useState } from "react"
import { Button, Heading } from "@medusajs/ui"
import { ChevronLeftMini, ChevronRightMini } from "@medusajs/icons"

import { BANNER_AUTOPLAY_MS } from "@lib/config/banner"
import type { BannerSlide } from "@lib/data/banner"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/** Wrapper fade-in + slide nhẹ khi đổi slide */
const AnimatedSlide = ({
  children,
  direction = 0,
}: {
  children: React.ReactNode
  direction?: number
}) => {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true))
    return () => cancelAnimationFrame(id)
  }, [])
  return (
    <div
      className="absolute inset-0 transition-all duration-500 ease-out"
      style={{
        opacity: mounted ? 1 : 0,
        transform: mounted
          ? "translateY(0)"
          : `translateY(${direction >= 0 ? 12 : -12}px)`,
      }}
    >
      {children}
    </div>
  )
}

const SlideContent = ({ slide }: { slide: BannerSlide }) => {
  const { title, description, imageDesktop, imageMobile, link } = slide
  const desktopUrl = imageDesktop || imageMobile
  const mobileUrl = imageMobile || imageDesktop

  return (
    <>
      {/* Desktop image */}
      <div
        className="absolute inset-0 z-0 hidden small:block"
        style={
          desktopUrl
            ? {
                backgroundImage: `url(${desktopUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : { backgroundColor: "var(--ui-bg-subtle)" }
        }
      />
      {/* Mobile image */}
      <div
        className="absolute inset-0 z-0 block small:hidden"
        style={
          mobileUrl
            ? {
                backgroundImage: `url(${mobileUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : { backgroundColor: "var(--ui-bg-subtle)" }
        }
      />
      {(desktopUrl || mobileUrl) && (
        <div className="absolute inset-0 z-0 bg-black/40" aria-hidden />
      )}
      <div className="absolute inset-0 z-10 flex flex-col justify-center items-center text-center small:p-32 gap-6">
        <span>
          <Heading
            level="h1"
            className="text-3xl leading-10 text-ui-fg-base font-normal"
          >
            {title}
          </Heading>
          {description && (
            <Heading
              level="h2"
              className="text-3xl leading-10 text-ui-fg-subtle font-normal"
            >
              {description}
            </Heading>
          )}
        </span>
        {link && (
          <LocalizedClientLink href={link} data-testid="hero-slide-link">
            <Button variant="secondary">Xem thêm</Button>
          </LocalizedClientLink>
        )}
      </div>
    </>
  )
}

type HeroProps = {
  slides: BannerSlide[]
}

const Hero = ({ slides: slidesProp }: HeroProps) => {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(0)
  const slides = slidesProp ?? []
  const total = slides.length
  const current = total > 0 ? slides[index % total] : null

  const goTo = (nextIndex: number) => {
    const d = nextIndex > index ? 1 : nextIndex < index ? -1 : 0
    setDirection(d)
    setIndex(nextIndex)
  }

  useEffect(() => {
    if (total <= 1) return
    const t = setInterval(() => goTo((index + 1) % total), BANNER_AUTOPLAY_MS)
    return () => clearInterval(t)
  }, [total, index])

  if (total === 0) return null

  return (
    <div
      className="h-[75vh] w-full border-b border-ui-border-base relative bg-ui-bg-subtle overflow-hidden"
      data-testid="hero-banner"
    >
      <AnimatedSlide key={index} direction={direction}>
        <div data-testid="hero-slide">
          <SlideContent slide={current!} />
        </div>
      </AnimatedSlide>

      {total > 1 && (
        <>
          <button
            type="button"
            onClick={() => goTo((index - 1 + total) % total)}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-white/90 hover:bg-white shadow-md transition-transform hover:scale-105"
            aria-label="Slide trước"
          >
            <ChevronLeftMini className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => goTo((index + 1) % total)}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-white/90 hover:bg-white shadow-md transition-transform hover:scale-105"
            aria-label="Slide sau"
          >
            <ChevronRightMini className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                className={`
                  w-2.5 h-2.5 rounded-full transition-colors
                  ${i === index ? "bg-white" : "bg-white/50 hover:bg-white/70"}
                `}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default Hero
