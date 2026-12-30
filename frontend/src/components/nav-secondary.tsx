"use client"

import * as React from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { useUIThemeStore, renderSidebarIcon } from "@/store/ui-theme.store"

export function NavSecondary({
  items,
  isDarkMenu = false,
  ...props
}: {
  items: {
    title: string
    url: string
    icon: React.ReactNode
  }[]
  isDarkMenu?: boolean
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
  const { sidebarIconColor } = useUIThemeStore()
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <SidebarGroup {...props}>
      <SidebarGroupContent>
        <SidebarMenu className="space-y-1">
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                className={cn(
                  "rounded-xl transition-colors",
                  isMobile ? "h-10 px-3 gap-3 text-[13.5px]" : "h-9 px-2.5 gap-2.5 text-[12.5px]",
                  isDarkMenu
                    ? "text-slate-300 hover:!text-white hover:!bg-white/[0.06]"
                    : "text-slate-600 hover:!text-slate-900 hover:!bg-slate-100/80"
                )}
              >
                <Link
                  href={item.url}
                  onClick={() => isMobile && setOpenMobile(false)}
                >
                  {renderSidebarIcon(
                    item.icon,
                    sidebarIconColor && sidebarIconColor !== "default"
                      ? sidebarIconColor
                      : isDarkMenu
                      ? "#94a3b8"
                      : "default"
                  )}
                  <span className="truncate">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
