"use client"

import { Popover, PopoverPanel, Transition } from "@headlessui/react"
import { ArrowRightMini, BarsThree } from "@medusajs/icons"
import { Text, clx, useToggleState } from "@medusajs/ui"
import { Fragment } from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CountrySelect from "../country-select"
import LanguageSelect from "../language-select"
import { HttpTypes } from "@medusajs/types"
import { Locale } from "@lib/data/locales"

const SideMenuItems = {
  Home: "/",
  Store: "/store",
  Account: "/account",
  Cart: "/cart",
}

type SideMenuProps = {
  regions: HttpTypes.StoreRegion[] | null
  locales: Locale[] | null
  currentLocale: string | null
  productCategories?: HttpTypes.StoreProductCategory[] | null
}

const SideMenu = ({ regions, locales, currentLocale, productCategories }: SideMenuProps) => {
  const countryToggleState = useToggleState()
  const languageToggleState = useToggleState()

  return (
    <div className="h-full">
      <div className="flex items-center h-full">
        <Popover className="h-full flex">
          {({ open, close }) => (
            <>
              <div className="relative flex h-full">
                <Popover.Button
                  data-testid="nav-menu-button"
                  className="relative h-full flex items-center px-2 transition-all ease-out duration-200 focus:outline-none hover:text-ui-fg-base"
                  aria-label="Mở menu"
                >
                  <BarsThree className="w-6 h-6" />
                </Popover.Button>
              </div>

              {open && (
                <div
                  className="fixed inset-0 z-[50] bg-black/20 pointer-events-auto"
                  onClick={close}
                  data-testid="side-menu-backdrop"
                />
              )}

              <Transition
                show={open}
                as={Fragment}
                enter="transition ease-out duration-200"
                enterFrom="opacity-0 -translate-y-2"
                enterTo="opacity-100 translate-y-0"
                leave="transition ease-in duration-150"
                leaveFrom="opacity-100 translate-y-0"
                leaveTo="opacity-0 -translate-y-2"
              >
                <PopoverPanel className="fixed left-0 right-0 top-14 z-[51] max-h-[calc(100vh-3.5rem)] overflow-y-auto bg-white border-b border-ui-border-base shadow-lg content-container">
                  <div
                    data-testid="nav-menu-popup"
                    className="flex flex-col py-4"
                  >
                    <nav className="flex flex-col gap-0.5">
                      {Object.entries(SideMenuItems).map(([name, href]) => (
                        <LocalizedClientLink
                          key={name}
                          href={href}
                          className="py-3 px-3 rounded-md text-base font-medium text-ui-fg-base hover:bg-ui-bg-subtle-hover hover:text-ui-fg-base transition-colors"
                          onClick={close}
                          data-testid={`${name.toLowerCase()}-link`}
                        >
                          {name}
                        </LocalizedClientLink>
                      ))}

                      {productCategories && productCategories.length > 0 && (
                        <>
                          <div className="pt-4 mt-2 border-t border-ui-border-base">
                            <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-ui-fg-muted">
                              Danh mục
                            </p>
                          </div>
                          {productCategories
                            .filter((c) => !c.parent_category)
                            .map((c) => (
                              <div key={c.id} className="flex flex-col gap-0.5">
                                <LocalizedClientLink
                                  href={`/categories/${c.handle}`}
                                  className="py-2.5 px-3 rounded-md text-base font-medium text-ui-fg-base hover:bg-ui-bg-subtle-hover transition-colors"
                                  onClick={close}
                                  data-testid="category-link"
                                >
                                  {c.name}
                                </LocalizedClientLink>
                                {c.category_children && c.category_children.length > 0 && (
                                  <ul className="flex flex-col gap-0.5 pl-4 pb-2">
                                    {c.category_children.map((child) => (
                                      <li key={child.id}>
                                        <LocalizedClientLink
                                          href={`/categories/${child.handle}`}
                                          className="block py-2 px-3 rounded-md text-sm text-ui-fg-subtle hover:bg-ui-bg-subtle-hover hover:text-ui-fg-base transition-colors"
                                          onClick={close}
                                        >
                                          {child.name}
                                        </LocalizedClientLink>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            ))}
                        </>
                      )}
                    </nav>

                    <div className="mt-4 pt-4 border-t border-ui-border-base flex flex-col gap-2">
                      {!!locales?.length && (
                        <div
                          className="flex items-center justify-between py-1"
                          onMouseEnter={languageToggleState.open}
                          onMouseLeave={languageToggleState.close}
                        >
                          <LanguageSelect
                            toggleState={languageToggleState}
                            locales={locales}
                            currentLocale={currentLocale}
                          />
                          <ArrowRightMini
                            className={clx(
                              "w-4 h-4 text-ui-fg-muted transition-transform duration-150",
                              languageToggleState.state ? "-rotate-90" : ""
                            )}
                          />
                        </div>
                      )}
                      <div
                        className="flex items-center justify-between py-1"
                        onMouseEnter={countryToggleState.open}
                        onMouseLeave={countryToggleState.close}
                      >
                        {regions && (
                          <CountrySelect
                            toggleState={countryToggleState}
                            regions={regions}
                          />
                        )}
                        <ArrowRightMini
                          className={clx(
                            "w-4 h-4 text-ui-fg-muted transition-transform duration-150",
                            countryToggleState.state ? "-rotate-90" : ""
                          )}
                        />
                      </div>
                      <Text className="text-xs text-ui-fg-muted pt-1">
                        © {new Date().getFullYear()} Tây Á Group
                      </Text>
                    </div>
                  </div>
                </PopoverPanel>
              </Transition>
            </>
          )}
        </Popover>
      </div>
    </div>
  )
}

export default SideMenu
