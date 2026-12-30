"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  fidelizacionApi,
  BilleteraPuntos,
} from "@/librerias/api/fidelizacion.api";
import {
  PREMIOS_ZETA_PREMIA,
  CATEGORIAS_CONFIG,
  PremioCanje,
  obtenerCatalogoPremios,
  obtenerCategorias,
} from "../premios-data";
import {
  agregarAlCarritoCanjes,
  obtenerCarritoCanjes,
} from "../carrito-canjes";
import { CarritoCanjesDrawer } from "../carrito-drawer";
import {
  ArrowLeft,
  Gift,
  Sparkles,
  ShieldCheck,
  Truck,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ShoppingBag,
  Ticket,
  ChevronRight,
  Flame,
  Award,
  Star,
  Minus,
  Plus,
} from "lucide-react";
import { RoleGuardAlert } from "@/components/auth/role-guard-alert";

type TabDetalle = "detalles" | "especificaciones" | "condiciones";

function ratingPorPremio(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 100;
  }
  return Number((4.6 + (hash % 5) * 0.1).toFixed(1));
}

export default function DetallePremioPage() {
  const params = useParams();
  const id = params?.id as string;

  const [billetera, setBilletera] = useState<BilleteraPuntos | null>(null);
  const [errorPermisos, setErrorPermisos] = useState<string | null>(null);
  const [cantidad, setCantidad] = useState<number>(1);
  const [tabActiva, setTabActiva] = useState<TabDetalle>("especificaciones");

  const [canjeExitoso, setCanjeExitoso] = useState<{
    premio: PremioCanje;
    codigoCupon: string;
  } | null>(null);
  const [copiado, setCopiado] = useState(false);

  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [cantCarrito, setCantCarrito] = useState(0);
  const [totalPuntosCarrito, setTotalPuntosCarrito] = useState(0);

  const [catalogo, setCatalogo] = useState<PremioCanje[]>(PREMIOS_ZETA_PREMIA);

  useEffect(() => {
    setCatalogo(obtenerCatalogoPremios());
    const handleSync = () => {
      setCatalogo(obtenerCatalogoPremios());
    };
    const handleCarritoSync = () => {
      const itms = obtenerCarritoCanjes();
      setCantCarrito(itms.reduce((acc, it) => acc + it.cantidad, 0));
      setTotalPuntosCarrito(
        itms.reduce((acc, it) => acc + it.premio.puntos * it.cantidad, 0)
      );
    };

    handleCarritoSync();

    window.addEventListener("catalogo_premios_actualizado", handleSync);
    window.addEventListener("carrito_canjes_actualizado", handleCarritoSync);

    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === "rappigas_catalogo_premios") {
        setCatalogo(obtenerCatalogoPremios());
      }
    };
    window.addEventListener("storage", handleStorageSync);

    return () => {
      window.removeEventListener("catalogo_premios_actualizado", handleSync);
      window.removeEventListener("carrito_canjes_actualizado", handleCarritoSync);
      window.removeEventListener("storage", handleStorageSync);
    };
  }, []);

  const premio = useMemo(() => {
    return catalogo.find((p) => p.id === id) || null;
  }, [catalogo, id]);

  const categoriaInfo = useMemo(() => {
    if (!premio) return null;
    const cats =
      typeof window !== "undefined" ? obtenerCategorias() : CATEGORIAS_CONFIG;
    return (
      cats.find((c) => c.id === premio.categoria) || {
        id: premio.categoria,
        nombre: premio.categoria,
        icono: "🎁",
        badgeCls: "bg-slate-100 text-slate-700",
      }
    );
  }, [premio]);

  const premiosRelacionados = useMemo(() => {
    if (!premio) return [];
    return catalogo
      .filter(
        (p) =>
          p.id !== premio.id &&
          (p.categoria === premio.categoria ||
            Math.abs(p.puntos - premio.puntos) <= 150)
      )
      .slice(0, 4);
  }, [catalogo, premio]);

  const cargarDatos = useCallback(async () => {
    try {
      setErrorPermisos(null);
      const b = await fidelizacionApi.obtenerBilletera().catch((err: any) => {
        if (err?.status === 403 || err?.message?.includes("permisos")) {
          setErrorPermisos(
            "Acceso restringido: Esta vista requiere permisos de Cliente Hogar (CLIENTE)."
          );
        }
        return null;
      });
      setBilletera(b);
    } catch {
      // Ignorar errores
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const saldo = billetera?.saldoPuntos ?? 0;
  const puntosTotales = premio ? premio.puntos * cantidad : 0;
  const alcanza = premio ? saldo >= puntosTotales : false;
  const puntosFaltantes = premio ? Math.max(0, puntosTotales - saldo) : 0;
  const porcentajeProgreso = premio
    ? Math.min(100, Math.round((saldo / puntosTotales) * 100))
    : 0;

  const handleCanjear = () => {
    if (!premio) return;
    agregarAlCarritoCanjes(premio, cantidad);
    setCarritoAbierto(true);
  };

  const handleCopiarCodigo = () => {
    if (!canjeExitoso) return;
    navigator.clipboard.writeText(canjeExitoso.codigoCupon);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  if (!premio) {
    return (
      <div className="w-full px-4 sm:px-8 py-14 max-w-4xl mx-auto text-center space-y-4">
        <div className="w-16 h-16 rounded-md bg-[#F2F0F1] text-primary flex items-center justify-center mx-auto">
          <Gift className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-slate-950 m-0">
          Premio no encontrado
        </h2>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          El artículo seleccionado no existe o ya no forma parte del catálogo
          activo de canjes.
        </p>
        <Link
          href="/cliente/canjes"
          className="inline-flex items-center gap-2 h-10 px-6 bg-primary hover:opacity-90 text-primary-foreground font-bold rounded-md text-xs transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al Catálogo</span>
        </Link>
      </div>
    );
  }

  const rating = ratingPorPremio(premio.id);

  return (
    <div className="w-full px-3 sm:px-5 lg:px-6 py-4 space-y-6 text-xs text-slate-800">
      {errorPermisos && (
        <RoleGuardAlert
          rolRequerido="CLIENTE"
          mensaje={errorPermisos}
          onExito={cargarDatos}
        />
      )}

      {/* BREADCRUMB + BARRA DE SALDO ESTILO SHOP.CO */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-black/[0.08]">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href="/cliente/canjes"
            className="h-9 px-3.5 rounded-md bg-[#F0F0F0] hover:bg-slate-200 text-slate-800 font-bold text-xs inline-flex items-center gap-1.5 transition shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Catálogo</span>
          </Link>

          <nav className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 font-medium min-w-0">
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <span className="text-slate-600 truncate">
              {categoriaInfo?.nombre}
            </span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            <span className="text-slate-950 font-bold truncate max-w-xs">
              {premio.nombre}
            </span>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="h-9 px-3.5 rounded-md bg-primary/10 border border-primary/25 text-primary font-black inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="font-mono text-xs">
              {Number(saldo).toLocaleString()} PTS
            </span>
          </div>

          <button
            type="button"
            onClick={() => setCarritoAbierto(true)}
            className="h-9 px-4 rounded-md bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Carrito ({cantCarrito})</span>
            {totalPuntosCarrito > 0 && (
              <span className="font-mono text-[10px] bg-white/20 px-1.5 py-0.5 rounded-md">
                {totalPuntosCarrito}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* BANNER CANJE EXITOSO */}
      {canjeExitoso && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Ticket className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md">
                  ¡Canje Realizado!
                </span>
                <h3 className="text-sm sm:text-base font-black text-emerald-950 mt-0.5 m-0">
                  {canjeExitoso.premio.nombre}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCanjeExitoso(null)}
              className="text-emerald-700 hover:text-emerald-950 font-bold p-1 cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div className="bg-white rounded-md p-3 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono font-black text-primary text-sm">
              {canjeExitoso.codigoCupon}
            </span>
            <button
              type="button"
              onClick={handleCopiarCodigo}
              className="px-3.5 py-1.5 bg-slate-950 text-white font-bold rounded-md text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              {copiado ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiado ? "Copiado" : "Copiar"}</span>
            </button>
          </div>
        </div>
      )}

      {/* FICHA PRINCIPAL ESTILO SHOP.CO PRODUCT DETAIL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* Columna izquierda: Galería / Imagen Principal (#F0EEED) */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative bg-[#F0EEED] rounded-lg sm:rounded-lg p-6 sm:p-10 aspect-square sm:aspect-[5/4] flex items-center justify-center overflow-hidden">
            <div className="absolute top-4 left-4 flex flex-wrap gap-1.5 z-10">
              {premio.destacado && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-primary text-primary-foreground text-[10px] font-bold uppercase">
                  <Sparkles className="w-3 h-3" />
                  <span>Top Destacado</span>
                </span>
              )}
              <span className="px-3 py-1 rounded-md bg-white text-slate-800 text-[10px] font-bold border border-black/[0.06]">
                {premio.marca}
              </span>
            </div>

            <span className="absolute top-4 right-4 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span>Stock ({premio.stock})</span>
            </span>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={premio.imagen}
              alt={premio.nombre}
              className="max-h-full max-w-full object-contain drop-shadow-xl hover:scale-105 transition-transform duration-300"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src =
                  "/products/balon-10kg-premium.png";
              }}
            />
          </div>

          {/* 3 mini garantías debajo de la imagen */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-white rounded-lg p-3 border border-black/[0.08] text-center space-y-1">
              <Truck className="w-4 h-4 text-primary mx-auto" />
              <p className="text-[11px] font-bold text-slate-900 m-0">
                Delivery S/ 0
              </p>
              <p className="text-[10px] text-slate-500 m-0 hidden sm:block">
                Directo a tu puerta
              </p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-black/[0.08] text-center space-y-1">
              <Award className="w-4 h-4 text-primary mx-auto" />
              <p className="text-[11px] font-bold text-slate-900 m-0">
                100% Original
              </p>
              <p className="text-[10px] text-slate-500 m-0 hidden sm:block">
                Garantía {premio.marca}
              </p>
            </div>
            <div className="bg-white rounded-lg p-3 border border-black/[0.08] text-center space-y-1">
              <ShieldCheck className="w-4 h-4 text-primary mx-auto" />
              <p className="text-[11px] font-bold text-slate-900 m-0">
                Canje Seguro
              </p>
              <p className="text-[10px] text-slate-500 m-0 hidden sm:block">
                Sin sorteos
              </p>
            </div>
          </div>
        </div>

        {/* Columna derecha: Título, Rating, Puntos, Stepper y CTA */}
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-primary uppercase tracking-wider">
              <span>{categoriaInfo?.icono}</span>
              <span>{categoriaInfo?.nombre}</span>
            </span>

            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-[-0.025em] text-slate-950 leading-[1.1] m-0">
              {premio.nombre}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-2">
              <div className="flex items-center text-amber-400">
                {[0, 1, 2, 3, 4].map((idx) => (
                  <Star
                    key={idx}
                    className={`w-4 h-4 ${
                      idx < 4
                        ? "fill-amber-400 text-amber-400"
                        : "fill-amber-400/60 text-amber-400"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-slate-800">
                {rating}/<span className="text-slate-400 font-medium">5</span>
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-slate-500 font-medium">
                Marca: <strong className="text-slate-800">{premio.marca}</strong>
              </span>
            </div>

            {/* Precio en puntos */}
            <div className="flex items-baseline flex-wrap gap-2.5 pt-1">
              <span className="text-3xl sm:text-4xl font-black text-slate-950 font-mono tracking-tight">
                {puntosTotales.toLocaleString()}
              </span>
              <span className="text-sm font-black text-primary uppercase">
                PTS
              </span>
              <span className="text-base font-semibold text-slate-400 line-through">
                S/ {(premio.valorSoles * cantidad).toFixed(2)}
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-bold">
                100% con puntos
              </span>
            </div>

            <p className="text-xs sm:text-[13.5px] text-slate-600 leading-relaxed pt-1 m-0">
              {premio.descripcion}
            </p>
          </div>

          {/* Progreso del cliente */}
          <div className="bg-[#F2F0F1] rounded-lg p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className={alcanza ? "text-emerald-700" : "text-slate-700"}>
                {alcanza
                  ? "¡Tienes puntos suficientes para canjear!"
                  : `Te faltan ${puntosFaltantes.toLocaleString()} puntos`}
              </span>
              <span className="font-mono text-slate-600">
                {saldo.toLocaleString()} / {puntosTotales.toLocaleString()} PTS
              </span>
            </div>
            <div className="w-full bg-white h-2 rounded-sm overflow-hidden">
              <div
                style={{ width: `${porcentajeProgreso}%` }}
                className={`h-full rounded-md transition-all duration-500 ${
                  alcanza ? "bg-emerald-500" : "bg-primary"
                }`}
              />
            </div>
          </div>

          {/* Stepper Cantidad + CTA principal estilo SHOP.CO */}
          <div className="pt-2 border-t border-black/[0.08] space-y-3">
            <div className="flex items-center gap-3">
              {/* Stepper pill */}
              <div className="h-11 px-2 rounded-md bg-[#F0F0F0] flex items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                  className="w-7 h-7 rounded-md hover:bg-white text-slate-800 flex items-center justify-center transition cursor-pointer"
                  aria-label="Disminuir cantidad"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono font-black text-sm text-slate-950 w-5 text-center">
                  {cantidad}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCantidad((c) => Math.min(Math.max(1, premio.stock), c + 1))
                  }
                  className="w-7 h-7 rounded-md hover:bg-white text-slate-800 flex items-center justify-center transition cursor-pointer"
                  aria-label="Aumentar cantidad"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleCanjear}
                className="flex-1 h-11 px-6 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer shadow-sm active:scale-[0.99]"
              >
                <Gift className="w-4 h-4" />
                <span>
                  {alcanza
                    ? `Canjear Ahora (${puntosTotales.toLocaleString()} PTS)`
                    : `Canjear / Agregar al Carrito (${puntosTotales.toLocaleString()} PTS)`}
                </span>
              </button>
            </div>

            {!alcanza && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-md bg-amber-50/80 border border-amber-200/80">
                <span className="text-[11.5px] font-semibold text-amber-900 inline-flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    Te faltan <strong>{puntosFaltantes.toLocaleString()} pts</strong> para completar este canje.
                  </span>
                </span>
                <Link
                  href="/cliente/tienda"
                  className="h-9 px-4 rounded-md bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 transition shrink-0"
                >
                  <Flame className="w-3.5 h-3.5 text-primary" />
                  <span>Pedir Gas y Sumar Puntos</span>
                </Link>
              </div>
            )}
          </div>

          {/* TABS ESTILO SHOP.CO (Detalles / Especificaciones / Condiciones) */}
          <div className="pt-2 space-y-4">
            <div className="grid grid-cols-3 border-b border-black/10">
              {(
                [
                  { id: "especificaciones", label: "Especificaciones" },
                  { id: "detalles", label: "Detalles" },
                  { id: "condiciones", label: "Cómo Funciona" },
                ] as { id: TabDetalle; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTabActiva(tab.id)}
                  className={`pb-3 text-xs font-bold transition border-b-2 -mb-px cursor-pointer ${
                    tabActiva === tab.id
                      ? "border-slate-950 text-slate-950"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {tabActiva === "especificaciones" && (
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="bg-white p-3 rounded-lg border border-black/[0.08]">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Marca
                  </span>
                  <span className="font-bold text-slate-900">{premio.marca}</span>
                </div>
                <div className="bg-white p-3 rounded-lg border border-black/[0.08]">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Categoría
                  </span>
                  <span className="font-bold text-slate-900">
                    {categoriaInfo?.nombre}
                  </span>
                </div>
                <div className="bg-white p-3 rounded-lg border border-black/[0.08]">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Código Cupón
                  </span>
                  <span className="font-bold text-primary font-mono">
                    {premio.codigoCupon}
                  </span>
                </div>
                <div className="bg-white p-3 rounded-lg border border-black/[0.08]">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Valor Referencial
                  </span>
                  <span className="font-bold text-slate-900">
                    S/ {premio.valorSoles.toFixed(2)}
                  </span>
                </div>
                {premio.especificaciones?.map((esp, idx) => (
                  <div
                    key={idx}
                    className="bg-white p-3 rounded-lg border border-black/[0.08]"
                  >
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      {esp.clave}
                    </span>
                    <span className="font-bold text-slate-900">{esp.valor}</span>
                  </div>
                ))}
              </div>
            )}

            {tabActiva === "detalles" && (
              <div className="bg-white rounded-lg p-4 border border-black/[0.08] space-y-2 text-xs text-slate-600 leading-relaxed">
                <p className="m-0">{premio.descripcion}</p>
                <p className="m-0">
                  Este premio forma parte del programa oficial{" "}
                  <strong className="text-slate-900">Club RappiPuntos</strong> y
                  se entrega verificado directamente en tu domicilio.
                </p>
              </div>
            )}

            {tabActiva === "condiciones" && (
              <ul className="bg-white rounded-lg p-4 pl-8 border border-black/[0.08] list-disc space-y-1.5 text-xs text-slate-600 leading-relaxed m-0">
                <li>
                  El canje descuenta los puntos inmediatamente de tu billetera
                  digital.
                </li>
                <li>
                  Se genera un código de canje válido por 30 días para tu
                  próximo despacho.
                </li>
                <li>
                  El premio se entrega en tu dirección registrada sin costo de
                  envío adicional.
                </li>
                <li>Sujeto a stock disponible a nivel nacional.</li>
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* TAMBIÉN TE PODRÍA GUSTAR (ESTILO SHOP.CO) */}
      {premiosRelacionados.length > 0 && (
        <section className="pt-6 border-t border-black/10 space-y-5">
          <div className="flex items-end justify-between gap-2">
            <div>
              <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-primary block">
                Recomendados para ti
              </span>
              <h2 className="text-xl sm:text-2xl font-black uppercase tracking-[-0.025em] text-slate-950 m-0">
                También te podría gustar
              </h2>
            </div>

            <Link
              href="/cliente/canjes"
              className="h-9 px-4 rounded-md border border-black/15 bg-white hover:bg-slate-950 hover:text-white text-slate-900 text-xs font-bold inline-flex items-center gap-1 transition shrink-0"
            >
              <span>Ver todos</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {premiosRelacionados.map((rel) => {
              const relAlcanza = saldo >= rel.puntos;
              const relRating = ratingPorPremio(rel.id);
              return (
                <Link
                  key={rel.id}
                  href={`/cliente/canjes/${rel.id}`}
                  className="bg-white rounded-lg border border-black/[0.08] hover:border-primary/40 hover:shadow-lg transition flex flex-col justify-between overflow-hidden group"
                >
                  <div>
                    <div className="w-full aspect-square bg-[#F0EEED] p-4 flex items-center justify-center overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={rel.imagen}
                        alt={rel.nombre}
                        className="max-h-full max-w-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            "/products/balon-10kg-premium.png";
                        }}
                      />
                    </div>

                    <div className="p-3 sm:p-4 space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">
                        {rel.marca}
                      </span>
                      <h3 className="font-bold text-xs sm:text-sm text-slate-950 line-clamp-2 group-hover:text-primary transition m-0">
                        {rel.nombre}
                      </h3>
                      <div className="flex items-center gap-1 text-[10.5px] text-slate-500">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{relRating}/5</span>
                      </div>
                    </div>
                  </div>

                  <div className="px-3 sm:px-4 pb-3 sm:pb-4 flex items-center justify-between gap-1">
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm sm:text-base font-black text-slate-950 font-mono">
                        {rel.puntos}
                      </span>
                      <span className="text-[10px] font-extrabold text-primary">
                        PTS
                      </span>
                    </div>
                    <span
                      className={`text-[9.5px] font-bold px-2 py-0.5 rounded-md ${
                        relAlcanza
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-[#F0F0F0] text-slate-600"
                      }`}
                    >
                      {relAlcanza ? "¡Alcanza!" : `S/ ${rel.valorSoles.toFixed(0)}`}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Drawer del Carrito de Canjes */}
      <CarritoCanjesDrawer
        abierto={carritoAbierto}
        onCerrar={() => setCarritoAbierto(false)}
        saldoPuntos={saldo}
        onPuntosActualizados={(nuevo) => {
          if (billetera) {
            setBilletera({ ...billetera, saldoPuntos: nuevo });
          }
        }}
      />
    </div>
  );
}
