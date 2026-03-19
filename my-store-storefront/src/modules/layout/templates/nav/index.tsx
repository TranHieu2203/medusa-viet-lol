import { Suspense } from "react"

import { listRegions } from "@lib/data/regions"
import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listCategories } from "@lib/data/categories"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import SideMenu from "@modules/layout/components/side-menu"

export default async function Nav() {
  const [regions, locales, currentLocale, productCategories] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
    listCategories(),
  ])

  return (
    <div className="sticky top-0 inset-x-0 z-50 bg-white border-b border-ui-border-base">
      <header className="relative">
        <nav className="content-container flex items-center justify-between h-14 md:h-16 w-full text-base text-ui-fg-subtle">
          {/* Logo + mobile menu trigger */}
          <div className="flex items-center gap-x-3 md:gap-x-8 shrink-0">
            <LocalizedClientLink
              href="/"
              className="flex items-center hover:opacity-90"
              data-testid="nav-store-link"
            >
              <img
                src="/logo-taya.png"
                alt="Tây Á Group"
                className="h-9 md:h-10 w-auto object-contain"
              />
            </LocalizedClientLink>
            <div className="flex md:hidden h-full">
              <SideMenu
                regions={regions}
                locales={locales}
                currentLocale={currentLocale}
                productCategories={productCategories ?? null}
              />
            </div>
          </div>

          {/* Desktop: full top menu (Fortnum & Mason style) */}
          <div className="hidden md:flex flex-1 items-center justify-center gap-x-6 lg:gap-x-8 h-full">
            <LocalizedClientLink
              href="/"
              className="hover:text-ui-fg-base font-medium"
              data-testid="nav-home-link"
            >
              Home
            </LocalizedClientLink>
            <LocalizedClientLink
              href="/store"
              className="hover:text-ui-fg-base font-medium"
              data-testid="nav-store-page-link"
            >
              Store
            </LocalizedClientLink>
            {productCategories &&
              productCategories
                .filter((c) => !c.parent_category)
                .slice(0, 8)
                .map((c) => {
                  const hasChildren =
                    c.category_children && c.category_children.length > 0
                  return (
                    <div
                      key={c.id}
                      className="group relative h-full flex items-center"
                    >
                      <LocalizedClientLink
                        href={`/categories/${c.handle}`}
                        className="hover:text-ui-fg-base font-medium py-2"
                        data-testid="nav-category-link"
                      >
                        {c.name}
                      </LocalizedClientLink>
                      {hasChildren && (
                        <div className="absolute left-0 top-full -mt-1 pt-1 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-[opacity,visibility] duration-150 z-50">
                          <div className="min-w-[200px] rounded-md border border-ui-border-base bg-white py-2 shadow-lg">
                            {c.category_children!.map((child) => (
                              <LocalizedClientLink
                                key={child.id}
                                href={`/categories/${child.handle}`}
                                className="block px-4 py-2 text-sm text-ui-fg-base hover:bg-ui-bg-subtle-hover hover:text-ui-fg-base"
                                data-testid="nav-category-sublink"
                              >
                                {child.name}
                              </LocalizedClientLink>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
          </div>

          {/* Right: Account + Cart */}
          <div className="flex items-center gap-x-4 md:gap-x-6 shrink-0">
            <LocalizedClientLink
              href="/account"
              className="hidden small:block hover:text-ui-fg-base font-medium"
              data-testid="nav-account-link"
            >
              Account
            </LocalizedClientLink>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="hover:text-ui-fg-base flex gap-2"
                  href="/cart"
                  data-testid="nav-cart-link"
                >
                  Cart (0)
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
    </div>
  )
}
