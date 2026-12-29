"use client"
import React from "react"
import { create } from "zustand"
import { cn } from "@/lib/utils"
import { configuracionVisualApi } from "@/librerias/api/configuracion-visual.api"

const DEFAULT_PRIMARY_COLOR = "#14A3A8"
let hayCambiosSinGuardar = false

function getContrastHex(hexColor: string): string {
  const hex = hexColor.replace("#", "")
  if (hex.length === 6) {
    const r = parseInt(hex.substring(0, 2), 16)
    const g = parseInt(hex.substring(2, 4), 16)
    const b = parseInt(hex.substring(4, 6), 16)
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
    return luminance > 0.6 ? "#09090b" : "#ffffff"
  }
  return "#ffffff"
}

function applyPrimaryCssVars(hexColor: string) {
  if (typeof document === "undefined") return
  const root = document.documentElement
  if (hexColor) {
    const fg = getContrastHex(hexColor)
    root.style.setProperty("--primary", hexColor)
    root.style.setProperty("--primary-foreground", fg)
    root.style.setProperty("--ring", hexColor)
    root.style.setProperty("--sidebar-primary", hexColor)
    root.style.setProperty("--sidebar-primary-foreground", fg)
    root.style.setProperty("--sidebar-ring", hexColor)
  } else {
    root.style.removeProperty("--primary")
    root.style.removeProperty("--primary-foreground")
    root.style.removeProperty("--ring")
    root.style.removeProperty("--sidebar-primary")
    root.style.removeProperty("--sidebar-primary-foreground")
    root.style.removeProperty("--sidebar-ring")
  }
}

function sincronizarConServidor(_getState: () => UIThemeState) {
  if (typeof window === "undefined") return
  // Modo borrador: no envía PUT automático; se guarda explícitamente con "Guardar cambios"
  hayCambiosSinGuardar = true
}

export interface UIThemeState {
  theme: string
  primaryColor: string
  radius: string
  sidebarStyle: string
  customLogoUrl: string
  customLogoHeight: number // in pixels, default 40
  customLogoSidebarAlign: "left" | "center" | "right"
  customLogoSidebarOffset: number // in pixels (-20 to 40, default 0)
  customFaviconUrl: string
  
  // Web Logo Configuration
  customWebLogoUrl: string
  customWebLogoHeight: number // in pixels, default 44
  
  // WhatsApp Configuration
  whatsappNumber: string // ej: "51999999999" o "+51 999 999 999"
  whatsappDefaultMessage: string // ej: "Hola RappiGas, deseo pedir un balón de gas"
  whatsappEnabled: boolean // true / false

  // Text Scale / Font Size Configuration
  fontScale: number // percentage: 80 to 130, default 100 (Global)
  sidebarFontScale: number // percentage: 80 to 130, default 100 (Sidebar Navigation)
  contentFontScale: number // percentage: 80 to 130, default 100 (Internal Workspace Content)

  // Sidebar Icon Color Configuration ('default' | 'black' | 'primary' | 'orange' | 'blue' | 'emerald' | 'violet' | 'amber' | 'red' | 'muted' | hex)
  sidebarIconColor: string

  // Header Superior Style ('default' | 'primary' | 'dark' | 'tinted' | hex)
  headerStyle: string

  setTheme: (theme: string) => void
  setPrimaryColor: (color: string) => void
  setRadius: (radius: string) => void
  setFontScale: (scale: number) => void
  resetFontScale: () => void
  setSidebarFontScale: (scale: number) => void
  resetSidebarFontScale: () => void
  setContentFontScale: (scale: number) => void
  resetContentFontScale: () => void
  resetAllFontScales: () => void
  setSidebarIconColor: (color: string) => void
  resetSidebarIconColor: () => void
  setHeaderStyle: (style: string) => void
  resetHeaderStyle: () => void
  setSidebarStyle: (style: string) => void
  setCustomLogoUrl: (url: string) => void
  setCustomLogoHeight: (height: number) => void
  setCustomLogoSidebarAlign: (align: "left" | "center" | "right") => void
  setCustomLogoSidebarOffset: (offset: number) => void
  setCustomFaviconUrl: (url: string) => void
  setCustomWebLogoUrl: (url: string) => void
  setCustomWebLogoHeight: (height: number) => void
  resetWebLogo: () => void
  setWhatsappNumber: (number: string) => void
  setWhatsappDefaultMessage: (message: string) => void
  setWhatsappEnabled: (enabled: boolean) => void
  resetWhatsapp: () => void
  resetLogo: () => void
  resetToDefaults: () => void
  guardarEnServidor: () => Promise<void>
  loadLocalTheme: () => void
  loadTheme: () => void
}

export const useUIThemeStore = create<UIThemeState>((set, get) => ({
  theme: "",
  primaryColor: DEFAULT_PRIMARY_COLOR, // default RappiGas brand teal
  radius: "0.625rem",
  fontScale: 100, // 100% default (Global)
  sidebarFontScale: 100, // 100% default (Sidebar Navigation)
  contentFontScale: 100, // 100% default (Internal Content)
  sidebarIconColor: "default", // 'default' | 'black' | 'primary' | 'orange' | 'blue' | 'emerald' | 'violet' | 'amber' | 'red' | 'muted' | hex
  headerStyle: "default",
  sidebarStyle: "default",
  customLogoUrl: "",
  customLogoHeight: 44, // 44px default
  customLogoSidebarAlign: "left", // Default aligned to the left
  customLogoSidebarOffset: 8, // 8px default padding from left
  customFaviconUrl: "",
  customWebLogoUrl: "",
  customWebLogoHeight: 52, // 52px default (proporcional para cabecera web)
  whatsappNumber: "51999999999",
  whatsappDefaultMessage: "Hola RappiGas, deseo pedir un balón de gas",
  whatsappEnabled: true,

  setTheme: (theme) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-theme", theme)
    }
    set({ theme })
    sincronizarConServidor(get)
  },

  setPrimaryColor: (primaryColor) => {
    const normalized = primaryColor.trim()
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-primary-color", normalized)
    }
    applyPrimaryCssVars(normalized)
    hayCambiosSinGuardar = true
    set({ primaryColor: normalized })
  },

  setRadius: (radius) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-radius", radius)
    }
    set({ radius })
    sincronizarConServidor(get)
  },

  setFontScale: (fontScale) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-font-scale", fontScale.toString())
    }
    set({ fontScale })
    sincronizarConServidor(get)
  },

  resetFontScale: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("ui-font-scale")
    }
    set({ fontScale: 100 })
    sincronizarConServidor(get)
  },

  setSidebarFontScale: (sidebarFontScale) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-sidebar-font-scale", sidebarFontScale.toString())
    }
    set({ sidebarFontScale })
    sincronizarConServidor(get)
  },

  resetSidebarFontScale: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("ui-sidebar-font-scale")
    }
    set({ sidebarFontScale: 100 })
    sincronizarConServidor(get)
  },

  setContentFontScale: (contentFontScale) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-content-font-scale", contentFontScale.toString())
    }
    set({ contentFontScale })
    sincronizarConServidor(get)
  },

  resetContentFontScale: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("ui-content-font-scale")
    }
    set({ contentFontScale: 100 })
    sincronizarConServidor(get)
  },

  resetAllFontScales: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("ui-font-scale")
      localStorage.removeItem("ui-sidebar-font-scale")
      localStorage.removeItem("ui-content-font-scale")
    }
    set({ fontScale: 100, sidebarFontScale: 100, contentFontScale: 100 })
    sincronizarConServidor(get)
  },

  setSidebarIconColor: (sidebarIconColor) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-sidebar-icon-color", sidebarIconColor)
    }
    set({ sidebarIconColor })
    sincronizarConServidor(get)
  },

  resetSidebarIconColor: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("ui-sidebar-icon-color")
    }
    set({ sidebarIconColor: "default" })
    sincronizarConServidor(get)
  },

  setHeaderStyle: (headerStyle) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-header-style", headerStyle)
    }
    set({ headerStyle })
  },

  resetHeaderStyle: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("ui-header-style")
    }
    set({ headerStyle: "default" })
  },

  setSidebarStyle: (sidebarStyle) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-sidebar-style", sidebarStyle)
    }
    set({ sidebarStyle })
  },

  setCustomLogoUrl: (customLogoUrl) => {
    if (typeof window !== "undefined") {
      try {
        if (customLogoUrl) {
          localStorage.setItem("ui-custom-logo", customLogoUrl)
        } else {
          localStorage.removeItem("ui-custom-logo")
        }
      } catch (err) {
        console.warn("No se pudo guardar ui-custom-logo en localStorage:", err)
      }
    }
    set({ customLogoUrl })
  },

  setCustomLogoHeight: (customLogoHeight) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-custom-logo-height", customLogoHeight.toString())
    }
    set({ customLogoHeight })
  },

  setCustomLogoSidebarAlign: (customLogoSidebarAlign) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-custom-logo-align", customLogoSidebarAlign)
    }
    set({ customLogoSidebarAlign })
  },

  setCustomLogoSidebarOffset: (customLogoSidebarOffset) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-custom-logo-offset", customLogoSidebarOffset.toString())
    }
    set({ customLogoSidebarOffset })
  },

  setCustomFaviconUrl: (customFaviconUrl) => {
    if (typeof window !== "undefined") {
      try {
        if (customFaviconUrl) {
          localStorage.setItem("ui-custom-favicon", customFaviconUrl)
        } else {
          localStorage.removeItem("ui-custom-favicon")
        }
      } catch (err) {
        console.warn("No se pudo guardar ui-custom-favicon en localStorage:", err)
      }
    }
    set({ customFaviconUrl })
  },

  setCustomWebLogoUrl: (customWebLogoUrl) => {
    if (typeof window !== "undefined") {
      try {
        if (customWebLogoUrl) {
          localStorage.setItem("ui-custom-web-logo", customWebLogoUrl)
        } else {
          localStorage.removeItem("ui-custom-web-logo")
        }
      } catch (err) {
        console.warn("No se pudo guardar ui-custom-web-logo en localStorage:", err)
      }
    }
    set({ customWebLogoUrl })
  },

  setCustomWebLogoHeight: (customWebLogoHeight) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-custom-web-logo-height", customWebLogoHeight.toString())
    }
    set({ customWebLogoHeight })
  },

  resetWebLogo: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("ui-custom-web-logo")
      localStorage.removeItem("ui-custom-web-logo-height")
    }
    set({
      customWebLogoUrl: "",
      customWebLogoHeight: 52,
    })
  },

  setWhatsappNumber: (whatsappNumber) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-whatsapp-number", whatsappNumber)
    }
    set({ whatsappNumber })
    sincronizarConServidor(get)
  },

  setWhatsappDefaultMessage: (whatsappDefaultMessage) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-whatsapp-message", whatsappDefaultMessage)
    }
    set({ whatsappDefaultMessage })
    sincronizarConServidor(get)
  },

  setWhatsappEnabled: (whatsappEnabled) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ui-whatsapp-enabled", String(whatsappEnabled))
    }
    set({ whatsappEnabled })
    sincronizarConServidor(get)
  },

  resetWhatsapp: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("ui-whatsapp-number")
      localStorage.removeItem("ui-whatsapp-message")
      localStorage.removeItem("ui-whatsapp-enabled")
    }
    set({
      whatsappNumber: "51999999999",
      whatsappDefaultMessage: "Hola RappiGas, deseo pedir un balón de gas",
      whatsappEnabled: true,
    })
    sincronizarConServidor(get)
  },

  resetLogo: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("ui-custom-logo")
      localStorage.removeItem("ui-custom-logo-height")
      localStorage.removeItem("ui-custom-web-logo")
      localStorage.removeItem("ui-custom-web-logo-height")
      localStorage.removeItem("ui-custom-logo-align")
      localStorage.removeItem("ui-custom-logo-offset")
      localStorage.removeItem("ui-custom-favicon")
    }
    set({
      customLogoUrl: "",
      customLogoHeight: 44,
      customLogoSidebarAlign: "left",
      customLogoSidebarOffset: 8,
      customFaviconUrl: "",
    })
  },

  resetToDefaults: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("ui-theme")
      localStorage.removeItem("ui-primary-color")
      localStorage.removeItem("ui-radius")
      localStorage.removeItem("ui-font-scale")
      localStorage.removeItem("ui-sidebar-font-scale")
      localStorage.removeItem("ui-content-font-scale")
      localStorage.removeItem("ui-sidebar-style")
      localStorage.removeItem("ui-custom-logo")
      localStorage.removeItem("ui-custom-logo-height")
      localStorage.removeItem("ui-custom-web-logo")
      localStorage.removeItem("ui-custom-web-logo-height")
      localStorage.removeItem("ui-custom-logo-align")
      localStorage.removeItem("ui-custom-logo-offset")
      localStorage.removeItem("ui-custom-favicon")
      localStorage.removeItem("ui-sidebar-icon-color")
      localStorage.removeItem("ui-header-style")
      localStorage.removeItem("ui-whatsapp-number")
      localStorage.removeItem("ui-whatsapp-message")
      localStorage.removeItem("ui-whatsapp-enabled")
    }
    applyPrimaryCssVars(DEFAULT_PRIMARY_COLOR)
    set({
      theme: "",
      primaryColor: DEFAULT_PRIMARY_COLOR,
      radius: "0.625rem",
      fontScale: 100,
      sidebarFontScale: 100,
      contentFontScale: 100,
      sidebarIconColor: "default",
      headerStyle: "default",
      sidebarStyle: "default",
      customLogoUrl: "",
      customLogoHeight: 44,
      customLogoSidebarAlign: "left",
      customLogoSidebarOffset: 8,
      customFaviconUrl: "",
      whatsappNumber: "51999999999",
      whatsappDefaultMessage: "Hola RappiGas, deseo pedir un balón de gas",
      whatsappEnabled: true,
    })
    sincronizarConServidor(get)
  },

  guardarEnServidor: async () => {
    const s = get()
    await configuracionVisualApi.actualizarAdmin({
      theme: s.theme,
      primaryColor: s.primaryColor,
      radius: s.radius,
      fontScale: s.fontScale,
      sidebarFontScale: s.sidebarFontScale,
      contentFontScale: s.contentFontScale,
      sidebarIconColor: s.sidebarIconColor,
      whatsappNumber: s.whatsappNumber,
      whatsappMessage: s.whatsappDefaultMessage,
      whatsappEnabled: s.whatsappEnabled,
    })
    hayCambiosSinGuardar = false
  },

  loadLocalTheme: () => {
    if (typeof window === "undefined") return
    const savedTheme = localStorage.getItem("ui-theme") || ""
    const savedPrimary = localStorage.getItem("ui-primary-color") || DEFAULT_PRIMARY_COLOR
    const savedRadius = localStorage.getItem("ui-radius") || "0.625rem"
    const savedFontScale = localStorage.getItem("ui-font-scale")
    const savedSidebarFontScale = localStorage.getItem("ui-sidebar-font-scale")
    const savedContentFontScale = localStorage.getItem("ui-content-font-scale")
    const savedSidebarIconColor = localStorage.getItem("ui-sidebar-icon-color") || "default"
    const savedHeaderStyle = localStorage.getItem("ui-header-style") || "default"
    const savedSidebar = localStorage.getItem("ui-sidebar-style") || "default"
    const savedLogo = localStorage.getItem("ui-custom-logo") || ""
    const savedLogoHeight = localStorage.getItem("ui-custom-logo-height")
    const savedWebLogo = localStorage.getItem("ui-custom-web-logo") || ""
    const savedWebLogoHeight = localStorage.getItem("ui-custom-web-logo-height")
    const savedLogoAlign = localStorage.getItem("ui-custom-logo-align") as "left" | "center" | "right" | null
    const savedLogoOffset = localStorage.getItem("ui-custom-logo-offset")
    const savedFavicon = localStorage.getItem("ui-custom-favicon") || ""
    const savedWhatsappNumber = localStorage.getItem("ui-whatsapp-number") || "51999999999"
    const savedWhatsappMsg = localStorage.getItem("ui-whatsapp-message") || "Hola RappiGas, deseo pedir un balón de gas"
    const savedWhatsappEnabled = localStorage.getItem("ui-whatsapp-enabled") !== "false"

    applyPrimaryCssVars(savedPrimary)

    set({
      theme: savedTheme,
      primaryColor: savedPrimary,
      radius: savedRadius,
      fontScale: savedFontScale ? parseInt(savedFontScale, 10) : 100,
      sidebarFontScale: savedSidebarFontScale ? parseInt(savedSidebarFontScale, 10) : 100,
      contentFontScale: savedContentFontScale ? parseInt(savedContentFontScale, 10) : 100,
      sidebarIconColor: savedSidebarIconColor,
      headerStyle: savedHeaderStyle,
      sidebarStyle: savedSidebar,
      customLogoUrl: savedLogo,
      customLogoHeight: savedLogoHeight ? parseInt(savedLogoHeight, 10) : 44,
      customWebLogoUrl: savedWebLogo,
      customWebLogoHeight: savedWebLogoHeight ? parseInt(savedWebLogoHeight, 10) : 52,
      customLogoSidebarAlign: savedLogoAlign || "left",
      customLogoSidebarOffset: savedLogoOffset ? parseInt(savedLogoOffset, 10) : 8,
      customFaviconUrl: savedFavicon,
      whatsappNumber: savedWhatsappNumber,
      whatsappDefaultMessage: savedWhatsappMsg,
      whatsappEnabled: savedWhatsappEnabled,
    })
  },

  loadTheme: () => {
    if (typeof window === "undefined") return
    get().loadLocalTheme()

    // Sincronizar desde PostgreSQL solo en carga inicial; nunca sobrescribir cambios locales sin guardar
    configuracionVisualApi
      .obtenerPublica()
      .then((remota) => {
        if (!remota || hayCambiosSinGuardar) return
        const nextTheme = remota.theme ?? ""
        const nextPrimary = remota.primaryColor || DEFAULT_PRIMARY_COLOR
        const nextRadius = remota.radius || "0.625rem"
        const nextFontScale = remota.fontScale ?? 100
        const nextSidebarFontScale = remota.sidebarFontScale ?? 100
        const nextContentFontScale = remota.contentFontScale ?? 100
        const nextSidebarIconColor = remota.sidebarIconColor || "default"
        const nextWhatsappNumber = remota.whatsappNumber || "51999999999"
        const nextWhatsappMsg = remota.whatsappMessage || "Hola RappiGas, deseo pedir un balón de gas"
        const nextWhatsappEnabled = remota.whatsappEnabled !== false

        const setIfChanged = (key: string, value: string) => {
          if (localStorage.getItem(key) !== value) {
            localStorage.setItem(key, value)
          }
        }

        setIfChanged("ui-theme", nextTheme)
        setIfChanged("ui-primary-color", nextPrimary)
        setIfChanged("ui-radius", nextRadius)
        setIfChanged("ui-font-scale", String(nextFontScale))
        setIfChanged("ui-sidebar-font-scale", String(nextSidebarFontScale))
        setIfChanged("ui-content-font-scale", String(nextContentFontScale))
        setIfChanged("ui-sidebar-icon-color", nextSidebarIconColor)
        setIfChanged("ui-whatsapp-number", nextWhatsappNumber)
        setIfChanged("ui-whatsapp-message", nextWhatsappMsg)
        setIfChanged("ui-whatsapp-enabled", String(nextWhatsappEnabled))

        applyPrimaryCssVars(nextPrimary)

        set({
          theme: nextTheme,
          primaryColor: nextPrimary,
          radius: nextRadius,
          fontScale: nextFontScale,
          sidebarFontScale: nextSidebarFontScale,
          contentFontScale: nextContentFontScale,
          sidebarIconColor: nextSidebarIconColor,
          whatsappNumber: nextWhatsappNumber,
          whatsappDefaultMessage: nextWhatsappMsg,
          whatsappEnabled: nextWhatsappEnabled,
        })
      })
      .catch(() => {
        // Mantener fallback localStorage si el backend no responde
      })
  },
}))

export interface SidebarIconColorOption {
  id: string
  nombre: string
  desc: string
  hex?: string
  bgPreview: string
  borderPreview?: string
}

export const SIDEBAR_ICON_COLORS: SidebarIconColorOption[] = [
  {
    id: "default",
    nombre: "Original / Multicolor",
    desc: "Colores temáticos por sección (predeterminado)",
    bgPreview: "bg-gradient-to-tr from-orange-500 via-sky-500 to-emerald-500",
  },
  {
    id: "black",
    nombre: "Negro / Monocromático",
    desc: "Negro de alto contraste (blanco en modo oscuro)",
    bgPreview: "bg-neutral-950 dark:bg-neutral-100",
    borderPreview: "border-neutral-700",
  },
  {
    id: "primary",
    nombre: "Primario del Sistema",
    desc: "Color primario activo de la marca",
    bgPreview: "bg-primary",
  },
  {
    id: "orange",
    nombre: "Naranja RappiGas",
    desc: "Tono enérgico oficial (#EA580C)",
    hex: "#ea580c",
    bgPreview: "bg-orange-500",
  },
  {
    id: "blue",
    nombre: "Azul Corporativo",
    desc: "Tono ejecutivo de confianza (#2563EB)",
    hex: "#2563eb",
    bgPreview: "bg-blue-600",
  },
  {
    id: "emerald",
    nombre: "Verde Esmeralda",
    desc: "Seguridad y pesaje exacto (#059669)",
    hex: "#059669",
    bgPreview: "bg-emerald-600",
  },
  {
    id: "violet",
    nombre: "Violeta Moderno",
    desc: "Estilo digital refinado (#7C3AED)",
    hex: "#7c3aed",
    bgPreview: "bg-violet-600",
  },
  {
    id: "amber",
    nombre: "Ámbar Cálido",
    desc: "Llama dorada comercial (#D97706)",
    hex: "#d97706",
    bgPreview: "bg-amber-500",
  },
  {
    id: "red",
    nombre: "Rojo Carmesí",
    desc: "Alta urgencia y dinamismo (#DC2626)",
    hex: "#dc2626",
    bgPreview: "bg-red-600",
  },
  {
    id: "muted",
    nombre: "Gris Neutro",
    desc: "Minimalismo sobrio y atenuado",
    bgPreview: "bg-muted-foreground",
  },
]

/**
 * Clones and applies the configured icon color override to sidebar icons
 * without introducing wrapper <div>/<span> elements, ensuring that
 * icon-only collapsed sidebar mode retains its exact layout and visibility.
 */
export function renderSidebarIcon(icon: React.ReactNode, colorMode?: string): React.ReactNode {
  if (!icon || !React.isValidElement(icon)) return icon
  if (!colorMode || colorMode === "default") return icon

  const el = icon as React.ReactElement<{ className?: string; style?: React.CSSProperties }>

  if (colorMode.startsWith("#")) {
    return React.cloneElement(el, {
      style: { ...(el.props.style || {}), color: colorMode },
      className: cn(el.props.className, "!text-[currentColor]"),
    })
  }

  const colorClassMap: Record<string, string> = {
    black: "!text-neutral-950 dark:!text-neutral-100",
    primary: "!text-primary",
    orange: "!text-orange-500",
    blue: "!text-blue-500",
    emerald: "!text-emerald-500",
    violet: "!text-violet-500",
    amber: "!text-amber-500",
    red: "!text-red-500",
    muted: "!text-muted-foreground",
  }

  const colorClass = colorClassMap[colorMode]
  if (!colorClass) return icon

  return React.cloneElement(el, {
    className: cn(el.props.className, colorClass),
  })
}