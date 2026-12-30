"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"

import { Menu } from "@boxicons/react"

import { AppSidebar } from "@/components/app-sidebar"
import { NotificationDropdown } from "@/components/notification-dropdown"
import { AppLauncherDropdown } from "@/components/appLauncher-dropdown"
import { ThemeToggle } from "@/components/theme-toggle"
import { GlobalSearch } from "@/components/global-search"
import { UserDropdown } from "@/components/UserDropdown"
import { CartDropdown } from "@/components/CartDropdown"
import { RoleSwitcher } from "@/components/layout/role-switcher"
import { BottomNavCliente } from "@/components/layout/BottomNavCliente"
import { SupervisionEmpresaBanner } from "@/components/layout/supervision-empresa-banner"
import { useAuthStore } from "@/store/auth-store"
import { useUIThemeStore } from "@/store/ui-theme.store"

import Footer from "@/components/layout/Footer"

import {
  SidebarInset,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar"

import { Button } from "@/components/ui/button"
import { Truck, Navigation, ShoppingBag } from "lucide-react"

import { cn } from "@/lib/utils"

function esColorOscuro(hexColor: string): boolean {
  const hex = hexColor.replace("#", "")
  if (hex.length !== 6) return false
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 <= 0.62
}

function LayoutContent({
  children,
  scrolled,
}: {
  children: React.ReactNode
  scrolled: boolean
}) {
  const pathname = usePathname()
  const { toggleSidebar } = useSidebar()
  const { usuario } = useAuthStore()
  const { headerStyle, primaryColor } = useUIThemeStore()

  const headerEsPersonalizado = headerStyle?.startsWith("#")
  const headerEsOscuro =
    headerStyle === "dark" ||
    (headerStyle === "primary" && esColorOscuro(primaryColor || "#14a3a8")) ||
    (headerEsPersonalizado && esColorOscuro(headerStyle))

  const headerInlineStyle: React.CSSProperties | undefined =
    headerStyle === "primary"
      ? { backgroundColor: primaryColor || "#14a3a8" }
      : headerStyle === "tinted"
      ? {
          backgroundColor: `color-mix(in srgb, ${primaryColor || "#14a3a8"} 14%, var(--background))`,
        }
      : headerStyle === "dark"
      ? { backgroundColor: "#0f172a" }
      : headerEsPersonalizado
      ? { backgroundColor: headerStyle }
      : undefined

  const rolDetectado = pathname?.startsWith("/admin")
    ? "ADMIN"
    : pathname?.startsWith("/empresa")
    ? "EMPRESA"
    : pathname?.startsWith("/repartidor")
    ? "REPARTIDOR"
    : "CLIENTE"

  const rol = usuario?.rol || rolDetectado

  return (
    <SidebarInset>
      <header
        style={headerInlineStyle}
        className={cn(
          "sticky top-0 z-[60] flex h-16 w-full max-w-full min-w-0 shrink-0 items-center gap-2 border-b px-3 sm:px-6 shadow-sm transition-all duration-200 overflow-x-hidden",
          headerStyle === "default"
            ? scrolled
              ? "bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-md"
              : "bg-background"
            : scrolled
            ? "shadow-md border-transparent"
            : "border-black/10",
          headerEsOscuro &&
            "text-white border-white/15 [&>div>button]:text-white [&>div>button:hover]:bg-white/15 [&_.lucide]:text-white"
        )}
      >
        {/* Left */}
        <div className="flex items-center gap-1 shrink-0">
          <Button
            id="sidebar-toggle-button"
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-10 w-10 rounded-full hover:bg-muted/60 transition-colors"
          >
            <Menu className="size-6 block shrink-0" />
          </Button>

          <GlobalSearch />
        </div>

        {/* Center: Contextual Role Badge or Admin Role Switcher (oculto para CLIENTE para mantener el header limpio) */}
        {(rol === "ADMIN" || rol === "EMPRESA" || rol === "REPARTIDOR") && (
          <div className="mx-auto hidden md:block shrink-0">
            {rol === "ADMIN" ? (
              <RoleSwitcher />
            ) : rol === "EMPRESA" ? (
              <div className="flex items-center gap-2 text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full border border-primary/25">
                <Truck className="w-3.5 h-3.5" />
                <span>Panel de Distribuidora</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-800">
                <Navigation className="w-3.5 h-3.5" />
                <span>Ruta de Reparto</span>
              </div>
            )}
          </div>
        )}

        {/* Right */}
        <div className="ml-auto flex items-center gap-1 shrink-0">
          <ThemeToggle />
          <AppLauncherDropdown />
          <NotificationDropdown />
          <CartDropdown />
          <UserDropdown />
        </div>
      </header>

      <SupervisionEmpresaBanner />

      <div className="flex flex-1 flex-col bg-muted w-full max-w-full min-w-0 overflow-x-clip mx-0 text-xs app-content-scoped pb-16 md:pb-0">
        {children}
      </div>

      <div className="hidden md:block">
        <Footer />
      </div>

      <BottomNavCliente />
    </SidebarInset>
  )
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [scrolled, setScrolled] = useState(false)
  const { cargarSesionDesdeStorage } = useAuthStore()

  useEffect(() => {
    cargarSesionDesdeStorage()
  }, [cargarSesionDesdeStorage])

  // Sidebar states
  const [open, setOpen] = useState(true)
  const [hovered, setHovered] = useState(false)

  const isExpanded = open || hovered

  // Header scroll effect
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10)
    }

    window.addEventListener("scroll", onScroll)

    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  // Responsive sidebar
  useEffect(() => {
    const handleResize = () => {
      setOpen(window.innerWidth >= 1024)
    }

    handleResize()

    window.addEventListener("resize", handleResize)

    return () =>
      window.removeEventListener("resize", handleResize)
  }, [])

  return (
    <SidebarProvider
      open={isExpanded}
      onOpenChange={setOpen}
    >
      <AppSidebar onHoverChange={setHovered} />

      <LayoutContent scrolled={scrolled}>
        {children}
      </LayoutContent>
    </SidebarProvider>
  )
}