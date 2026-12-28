"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { LoginForm } from "@/components/login-form";
import { RegistroClienteForm } from "@/components/registro-cliente-form";
import { MobileLoginUber } from "@/components/mobile-login-uber";
import { ThemeToggle } from "@/components/theme-toggle";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  ShieldCheck,
  UserPlus,
  LogIn,
  Scale,
  Truck,
  Gift,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const [tabActiva, setTabActiva] = useState<"login" | "registro">("login");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("modo") === "registro") {
        setTabActiva("registro");
      }
    }
  }, []);

  return (
    <TooltipProvider delayDuration={200}>
      {/* ================================================================= */}
      {/* VISTA MÓVIL ESTILO UBER EATS (< lg)                               */}
      {/* ================================================================= */}
      <MobileLoginUber initialTab={tabActiva} />

      <div className="hidden lg:grid min-h-svh lg:h-svh lg:overflow-hidden w-full grid-cols-12 bg-[#F8FAFC] dark:bg-neutral-950 font-sans">
        {/* ================================================================= */}
        {/* PANEL IZQUIERDO DE MARCA (SOLO DESKTOP >= lg)                     */}
        {/* ================================================================= */}
        <aside className="hidden lg:flex lg:col-span-5 relative overflow-hidden flex-col justify-between p-8 xl:p-10 text-white bg-gradient-to-br from-[#000247] via-[#000365] to-[#000480]">
          {/* Cuadrícula sutil + brillo radial discreto */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-blue-500/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[#FF5722]/20 blur-3xl"
          />

          {/* Logo superior */}
          <div className="relative z-10 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center bg-white rounded-xl px-3.5 py-2 shadow-lg hover:scale-[1.02] transition-transform"
              title="Ir a RappiGas"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/img/logo/Logo_rappi_gas.png"
                alt="Logo RappiGas Perú"
                className="h-8 w-auto object-contain"
              />
            </Link>
          </div>

          {/* Mensaje principal + 3 beneficios (compacto) */}
          <div className="relative z-10 space-y-6 my-auto py-4">
            <div className="space-y-2">
              <span className="inline-flex items-center text-[10.5px] font-bold uppercase tracking-wider text-orange-300">
                RappiGas Perú
              </span>
              <h2 className="text-2xl xl:text-[30px] font-extrabold leading-[1.15] tracking-tight text-white">
                Gas con peso exacto y premios
              </h2>
              <p className="text-[13px] text-white/75 leading-relaxed max-w-xs">
                Pide cerca de ti y acumula puntos desde tu primer balón.
              </p>
            </div>

            <div className="space-y-3.5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-[#FF8A65]">
                  <Scale className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[13px] font-bold text-white leading-tight">
                    Balanza digital verificada
                  </div>
                  <div className="text-[11.5px] text-white/70">
                    10 kg exactos en tu puerta.
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-[#FF8A65]">
                  <Truck className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[13px] font-bold text-white leading-tight">
                    Delivery 100% gratis
                  </div>
                  <div className="text-[11.5px] text-white/70">
                    25-35 min · Yape, Plin o POS.
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-[#FF8A65]">
                  <Gift className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[13px] font-bold text-white leading-tight">
                    Gana Rappipuntos
                  </div>
                  <div className="text-[11.5px] text-white/70">
                    Canjea balones y premios gratis.
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Pie del panel de marca */}
          <div className="relative z-10 flex items-center justify-between gap-3 pt-4 border-t border-white/15 text-[11.5px] text-white/75">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Osinergmin &amp; SSL seguro
            </span>
            <Link
              href="/auth/registro-empresa"
              className="font-semibold text-white hover:text-orange-300 underline underline-offset-4 transition"
            >
              Afiliar distribuidora
            </Link>
          </div>
        </aside>

        {/* ================================================================= */}
        {/* PANEL DERECHO: FORMULARIO (PC SPLIT + MÓVIL ESTILO APP NATIVA)    */}
        {/* ================================================================= */}
        <div className="lg:col-span-7 flex flex-col min-h-svh lg:h-svh lg:overflow-y-auto bg-[#000365] lg:bg-[#F6F8FC] lg:dark:bg-neutral-950">
          {/* Header SOLO MÓVIL estilo app nativa */}
          <header className="lg:hidden relative overflow-hidden flex flex-col shrink-0 px-4 pt-4 pb-10 sm:px-6 bg-gradient-to-br from-[#000247] via-[#000365] to-[#000480]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-[#FF5722]/25 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
                backgroundSize: "30px 30px",
              }}
            />
            <div className="relative z-10 flex items-center justify-between w-full">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/90 hover:text-white transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Inicio</span>
              </Link>
              <ThemeToggle />
            </div>

            <div className="relative z-10 flex flex-col items-center text-center pt-4 space-y-2.5">
              <Link
                href="/"
                className="inline-flex items-center bg-white rounded-2xl px-4 py-2 shadow-lg"
                title="Ir a RappiGas"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/img/logo/Logo_rappi_gas.png"
                  alt="Logo RappiGas Perú"
                  className="h-7 w-auto object-contain"
                />
              </Link>
              <div>
                <h1 className="text-xl font-extrabold text-white tracking-tight">
                  {tabActiva === "login"
                    ? "Bienvenido de vuelta"
                    : "Crea tu cuenta gratis"}
                </h1>
                <p className="text-xs text-white/75 mt-0.5">
                  {tabActiva === "login"
                    ? "Pide tu gas y revisa tus RappiPuntos"
                    : "Acumula puntos y canjea premios"}
                </p>
              </div>
            </div>
          </header>

          {/* Top bar SOLO PC (limpio, sin franja azul) */}
          <header className="hidden lg:flex shrink-0 items-center justify-between px-10 py-4 bg-transparent">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-[#000365] dark:hover:text-white transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Volver al inicio</span>
            </Link>
            <ThemeToggle />
          </header>

          {/* Bottom-sheet en móvil / Tarjeta flotante elegante en PC */}
          <main className="relative z-10 flex-1 flex flex-col items-center lg:justify-center -mt-6 lg:mt-0 bg-white dark:bg-neutral-900 lg:bg-transparent lg:dark:bg-transparent rounded-t-[28px] lg:rounded-none px-5 pt-6 pb-6 lg:px-8 lg:pb-8 shadow-[0_-12px_32px_rgba(0,0,0,0.12)] lg:shadow-none">
            <div className="w-full max-w-[430px] bg-transparent lg:bg-white lg:dark:bg-neutral-900 lg:rounded-3xl lg:border lg:border-slate-200/90 lg:dark:border-neutral-800 lg:shadow-[0_24px_60px_rgba(0,4,128,0.08)] lg:p-7">
              {/* Pestañas limpias */}
              <div className="grid grid-cols-2 p-1 bg-slate-100 dark:bg-neutral-800 rounded-xl mb-5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setTabActiva("login")}
                  className={cn(
                    "h-9 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer",
                    tabActiva === "login"
                      ? "bg-white dark:bg-neutral-900 text-[#000365] dark:text-white shadow-xs font-bold"
                      : "text-slate-500 hover:text-[#000365] dark:text-neutral-400"
                  )}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Iniciar Sesión</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTabActiva("registro")}
                  className={cn(
                    "h-9 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer",
                    tabActiva === "registro"
                      ? "bg-white dark:bg-neutral-900 text-[#FF5722] shadow-xs font-bold"
                      : "text-slate-500 hover:text-[#000365] dark:text-neutral-400"
                  )}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Crear Cuenta</span>
                </button>
              </div>

              {/* Encabezado limpio (SOLO PC; en móvil va arriba en el header de app) */}
              <div className="hidden lg:block mb-5 text-center space-y-1">
                <h1 className="text-xl font-extrabold tracking-tight text-[#000365] dark:text-white">
                  {tabActiva === "login"
                    ? "Bienvenido de vuelta"
                    : "Crea tu cuenta gratis"}
                </h1>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  {tabActiva === "login"
                    ? "Ingresa tus datos para pedir gas y ver tus puntos."
                    : "Regístrate en segundos para acumular y canjear premios."}
                </p>
              </div>

              {tabActiva === "login" ? (
                <LoginForm onSwitchToRegister={() => setTabActiva("registro")} />
              ) : (
                <RegistroClienteForm onSwitchToLogin={() => setTabActiva("login")} />
              )}
            </div>

            {/* Footer compacto */}
            <div className="mt-auto pt-5 lg:mt-5 lg:pt-0 flex flex-col items-center gap-1.5 text-center text-xs text-slate-500 dark:text-neutral-400">
              <p className="lg:hidden">
                ¿Eres distribuidor?{" "}
                <Link
                  href="/auth/registro-empresa"
                  className="font-bold text-[#000365] dark:text-orange-400 underline underline-offset-4"
                >
                  Afiliar distribuidora
                </Link>
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  SSL Seguro
                </span>
                <span>·</span>
                <span>Osinergmin</span>
                <span>·</span>
                <span>RappiGas © 2026</span>
              </div>
            </div>
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
