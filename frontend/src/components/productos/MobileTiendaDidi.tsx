"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  Gift,
  MapPin,
  Minus,
  Plus,
  Scale,
  Search,
  ShieldCheck,
  Store,
  X,
} from "lucide-react";

interface ProductoDidi {
  publicId: string;
  nombre: string;
  marca?: string;
  precio: number;
  puntos?: number;
  imagenUrl?: string;
  tipoGas?: string;
  descripcion?: string;
  [key: string]: unknown;
}

interface DistribuidoraDidi {
  publicId?: string;
  nombreComercial?: string;
  direccionFiscal?: string;
  tiempoMin?: number;
  tiempoMax?: number;
  [key: string]: unknown;
}

interface MobileTiendaDidiProps {
  distribuidoraSeleccionada: DistribuidoraDidi | null;
  distritoSeleccionado: string;
  busquedaTexto: string;
  filtroTipoGas: string;
  productosFiltrados: ProductoDidi[];
  cargandoProductos: boolean;
  carrito: Record<string, number>;
  totalItems: number;
  totalFinal: number;
  esRutaCliente: boolean;
  estaAutenticado: boolean;
  esClienteRol: boolean;
  onCambiarBusqueda: (val: string) => void;
  onCambiarTipoGas: (tipo: string) => void;
  onVolverMapa: () => void;
  onAbrirUbicacion: () => void;
  onAbrirFichaProducto: (prod: ProductoDidi) => void;
  onModificarCantidad: (publicId: string, delta: number) => void;
  onAbrirCarrito: () => void;
  onResetFiltrosYMapa: () => void;
}

const CATEGORIAS_CIRCULARES = [
  { id: "TODOS", label: "Todos", sub: "Todo", img: "/products/balon-10kg-premium.png" },
  { id: "GLP_10KG", label: "10 kg", sub: "Hogar", img: "/products/balon-10kg-solgas.png" },
  { id: "GLP_15KG", label: "15 kg", sub: "Negocio", img: "/products/balon-15kg-premium.png" },
  { id: "GLP_45KG", label: "45 kg", sub: "Industrial", img: "/products/balon-45kg-industrial.png" },
  { id: "VALVULA_ACCESORIO", label: "Accesorios", sub: "Seguridad", img: "/products/regulador-manometro.svg" },
];

export function MobileTiendaDidi({
  distribuidoraSeleccionada,
  distritoSeleccionado,
  busquedaTexto,
  filtroTipoGas,
  productosFiltrados,
  cargandoProductos,
  carrito,
  totalItems,
  totalFinal,
  esRutaCliente,
  estaAutenticado,
  esClienteRol,
  onCambiarBusqueda,
  onCambiarTipoGas,
  onVolverMapa,
  onAbrirUbicacion,
  onAbrirFichaProducto,
  onModificarCantidad,
  onAbrirCarrito,
  onResetFiltrosYMapa,
}: MobileTiendaDidiProps) {
  const [bannerIdx, setBannerIdx] = useState(0);

  const nombreTienda =
    distribuidoraSeleccionada?.nombreComercial || `Solgas Express ${distritoSeleccionado}`;
  const tiempoTexto = `${distribuidoraSeleccionada?.tiempoMin || 20}-${distribuidoraSeleccionada?.tiempoMax || 30} min`;

  const tituloSeccion =
    filtroTipoGas === "TODOS"
      ? "Más pedidos"
      : filtroTipoGas === "GLP_10KG"
      ? "Balones 10 kg"
      : filtroTipoGas === "GLP_15KG"
      ? "Balones 15 kg"
      : filtroTipoGas === "GLP_45KG"
      ? "Cilindros 45 kg"
      : "Accesorios";

  return (
    <div
      className={`lg:hidden bg-white px-3.5 pt-2.5 space-y-4 font-sans ${
        totalItems > 0
          ? esRutaCliente
            ? "pb-36"
            : "pb-24"
          : esRutaCliente
          ? "pb-24"
          : "pb-10"
      }`}
    >
      {/* ================================================================= */}
      {/* 1. BARRA DE BÚSQUEDA SUPERIOR ESTILO DIDI                         */}
      {/* ================================================================= */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onVolverMapa}
          aria-label="Volver al mapa"
          className="size-10 rounded-full bg-[#f4f4f4] hover:bg-[#e9e9e9] text-black flex items-center justify-center shrink-0 active:scale-95 transition cursor-pointer"
        >
          <ArrowLeft className="size-4.5" strokeWidth={2.2} />
        </button>

        <div className="relative flex-1 min-w-0">
          <Search className="size-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={busquedaTexto}
            onChange={(e) => onCambiarBusqueda(e.target.value)}
            placeholder="Buscar balón 10kg, rosca, válvula..."
            className="w-full h-10 pl-9 pr-8 rounded-xl bg-[#f4f4f4] focus:bg-white border border-transparent focus:border-neutral-300 text-[13.5px] text-black placeholder:text-neutral-500 outline-none transition"
          />
          {busquedaTexto && (
            <button
              type="button"
              onClick={() => onCambiarBusqueda("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-black p-1 cursor-pointer"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* 2. FILA DE ACCESOS RÁPIDOS (OUTLINED CHIPS ESTILO DIDI)           */}
      {/* ================================================================= */}
      <div className="flex items-center gap-2 overflow-x-auto pb-0.5 -mx-3.5 px-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={onVolverMapa}
          className="h-8.5 px-3 rounded-lg border border-neutral-200 bg-white text-[12px] font-semibold text-neutral-900 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 active:bg-neutral-50 cursor-pointer"
        >
          <Store className="size-3.5 text-neutral-700" />
          <span>Cambiar</span>
        </button>

        <button
          type="button"
          onClick={onAbrirUbicacion}
          className="h-8.5 px-3 rounded-lg border border-neutral-200 bg-white text-[12px] font-semibold text-neutral-900 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 active:bg-neutral-50 cursor-pointer"
        >
          <MapPin className="size-3.5 text-primary" />
          <span>{distritoSeleccionado}</span>
        </button>

        <Link
          href="/cliente/pedidos"
          className="h-8.5 px-3 rounded-lg border border-neutral-200 bg-white text-[12px] font-semibold text-neutral-900 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 active:bg-neutral-50"
        >
          <Clock className="size-3.5 text-neutral-700" />
          <span>Historial</span>
        </Link>

        <Link
          href="/cliente/puntos"
          className="h-8.5 px-3 rounded-lg border border-neutral-200 bg-white text-[12px] font-semibold text-neutral-900 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 active:bg-neutral-50"
        >
          <Gift className="size-3.5 text-amber-600" />
          <span>Puntos</span>
        </Link>
      </div>

      {/* ================================================================= */}
      {/* 3. BANNER PRINCIPAL REDONDEADO CON INDICADORES (DOTS)             */}
      {/* ================================================================= */}
      <div className="relative">
        <div
          onClick={() => setBannerIdx((prev) => (prev + 1) % 3)}
          className="relative w-full h-[142px] rounded-2xl overflow-hidden cursor-pointer select-none shadow-xs"
        >
          {bannerIdx === 0 && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/img/work/work-img2.png"
                alt={nombreTienda}
                className="w-full h-full object-cover object-[50%_22%]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#000365]/90 via-[#000365]/65 to-black/25" />
              <div className="absolute inset-0 p-4 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/95 text-[#000365] text-[10px] font-extrabold">
                    <ShieldCheck className="size-3 text-emerald-600" />
                    Autorizado Osinergmin
                  </span>
                </div>
                <div className="pb-2.5">
                  <h2 className="text-[17px] font-black leading-tight tracking-tight truncate">
                    {nombreTienda}
                  </h2>
                  <p className="text-[11.5px] text-white/90 font-medium mt-0.5">
                    Abierto · {tiempoTexto} · Envío S/ 0.00
                  </p>
                </div>
              </div>
            </>
          )}

          {bannerIdx === 1 && (
            <div className="w-full h-full bg-gradient-to-br from-[#000247] via-[#000365] to-[#1456B8] p-4 flex items-center justify-between text-white">
              <div className="space-y-1 max-w-[68%] pb-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-orange-300">
                  <Scale className="size-3" />
                  Garantía RappiGas
                </span>
                <h2 className="text-[16px] font-black leading-tight">
                  10 kg exactos con balanza digital
                </h2>
                <p className="text-[11px] text-white/80">
                  Pesaje verificado frente a tu puerta en cada entrega.
                </p>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/products/balon-10kg-premium.png"
                alt="Balón 10kg"
                className="h-24 w-auto object-contain drop-shadow-lg"
              />
            </div>
          )}

          {bannerIdx === 2 && (
            <div className="w-full h-full bg-primary p-4 flex items-center justify-between text-primary-foreground">
              <div className="space-y-1 max-w-[70%] pb-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider opacity-90">
                  <Gift className="size-3" />
                  Club RappiPuntos
                </span>
                <h2 className="text-[16px] font-black leading-tight">
                  ¡Gana puntos con cada balón!
                </h2>
                <p className="text-[11px] opacity-90">
                  Canjea balones gratis y premios sin sorteos.
                </p>
              </div>
              <div className="size-16 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                <Gift className="size-9" />
              </div>
            </div>
          )}

          {/* Dots del carrusel */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                type="button"
                aria-label={`Slide ${i + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setBannerIdx(i);
                }}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  bannerIdx === i ? "w-4 bg-white" : "w-1.5 bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 4. CATEGORÍAS MODERNAS EN TARJETAS LIMPIAS                        */}
      {/* ================================================================= */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <h3 className="text-[15px] font-extrabold text-slate-900 tracking-[-0.2px]">
              Categorías
            </h3>
            <span className="size-5 rounded-full bg-slate-100 flex items-center justify-center">
              <ChevronRight className="size-3.5 text-slate-600" />
            </span>
          </div>
          {filtroTipoGas !== "TODOS" && (
            <button
              type="button"
              onClick={() => onCambiarTipoGas("TODOS")}
              className="text-[11px] font-bold text-primary cursor-pointer"
            >
              Ver todas
            </button>
          )}
        </div>

        <div className="flex items-stretch gap-2.5 overflow-x-auto py-1 -mx-3.5 px-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIAS_CIRCULARES.map((cat) => {
            const activa = filtroTipoGas === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCambiarTipoGas(cat.id)}
                className={`flex flex-col items-center justify-between gap-1.5 shrink-0 w-[76px] px-2 py-2 rounded-2xl border transition cursor-pointer active:scale-95 ${
                  activa
                    ? "bg-primary/10 border-primary shadow-xs"
                    : "bg-[#f6f7f9] border-slate-200/70 hover:bg-slate-100"
                }`}
              >
                <div
                  className={`size-11 rounded-xl p-1 flex items-center justify-center overflow-hidden ${
                    activa ? "bg-white shadow-2xs" : "bg-white/90"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.img}
                    alt={cat.label}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/products/balon-10kg-premium.png";
                    }}
                    className="w-full h-full object-contain"
                  />
                </div>
                <span
                  className={`text-[11px] leading-tight text-center truncate w-full ${
                    activa ? "font-extrabold text-primary" : "font-semibold text-slate-700"
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ================================================================= */}
      {/* 5. GRID DE PRODUCTOS COMPACTOS ESTILO DIDI ("Más pedidos ›")      */}
      {/* ================================================================= */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <h3 className="text-[15.5px] font-extrabold text-black tracking-[-0.2px]">
              {tituloSeccion}
            </h3>
            <span className="size-5 rounded-full bg-[#f4f4f4] flex items-center justify-center">
              <ChevronRight className="size-3.5 text-neutral-700" />
            </span>
          </div>
          <span className="text-[11.5px] font-medium text-neutral-500">
            {productosFiltrados.length} productos
          </span>
        </div>

        {cargandoProductos ? (
          <div className="grid grid-cols-2 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="space-y-2 animate-pulse">
                <div className="aspect-square rounded-xl bg-neutral-100" />
                <div className="h-3 w-1/2 rounded bg-neutral-100" />
                <div className="h-3.5 w-4/5 rounded bg-neutral-100" />
                <div className="h-4 w-2/5 rounded bg-neutral-100" />
              </div>
            ))}
          </div>
        ) : productosFiltrados.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 py-10 px-4 text-center space-y-2">
            <p className="text-[13.5px] font-bold text-[#000365]">
              Esta distribuidora aún no tiene productos publicados.
            </p>
            <p className="text-[12px] text-neutral-500">
              Prueba cambiando los filtros o elige otra distribuidora en el mapa.
            </p>
            <button
              type="button"
              onClick={onResetFiltrosYMapa}
              className="mt-2 h-9 px-4 rounded-full bg-black text-white text-xs font-bold cursor-pointer"
            >
              Elegir otra distribuidora
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-5">
            {productosFiltrados.map((prod) => {
              const cantidad = carrito[prod.publicId] || 0;
              return (
                <div
                  key={prod.publicId}
                  onClick={() => onAbrirFichaProducto(prod)}
                  className="flex flex-col cursor-pointer group"
                >
                  {/* Imagen cuadrada redondeada estilo DiDi */}
                  <div
                    className={`relative aspect-square w-full rounded-xl bg-[#f5f5f5] p-3 flex items-center justify-center overflow-hidden border transition ${
                      cantidad > 0 ? "border-primary ring-1 ring-primary/25" : "border-transparent"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={prod.imagenUrl || "/products/balon-10kg-premium.png"}
                      alt={prod.nombre}
                      className="max-h-full max-w-full object-contain group-active:scale-95 transition"
                    />

                    {/* Badge discreto de puntos */}
                    {Boolean(prod.puntos) && (
                      <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-md bg-white/95 text-amber-700 text-[9.5px] font-extrabold shadow-2xs">
                        +{prod.puntos} pts
                      </span>
                    )}

                    {/* Botón flotante + o contador - 1 + */}
                    {cantidad > 0 ? (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="absolute bottom-2 right-2 h-8 px-1 rounded-full bg-white shadow-md border border-neutral-200 flex items-center gap-1"
                      >
                        <button
                          type="button"
                          onClick={() => onModificarCantidad(prod.publicId, -1)}
                          aria-label="Quitar uno"
                          className="size-6 rounded-full bg-neutral-100 text-black flex items-center justify-center cursor-pointer active:scale-95"
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="min-w-4 text-center text-[12px] font-black text-black">
                          {cantidad}
                        </span>
                        <button
                          type="button"
                          onClick={() => onModificarCantidad(prod.publicId, 1)}
                          aria-label="Agregar uno"
                          className="size-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center cursor-pointer active:scale-95"
                        >
                          <Plus className="size-3" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onModificarCantidad(prod.publicId, 1);
                        }}
                        aria-label={`Agregar ${prod.nombre}`}
                        className="absolute bottom-2 right-2 size-8 rounded-full bg-white hover:bg-primary text-black hover:text-primary-foreground shadow-md border border-neutral-200 flex items-center justify-center transition active:scale-95 cursor-pointer"
                      >
                        <Plus className="size-4" strokeWidth={2.5} />
                      </button>
                    )}
                  </div>

                  {/* Textos mínimos estilo DiDi */}
                  <div className="pt-2 space-y-0.5">
                    <p className="text-[11px] text-neutral-500 font-medium truncate">
                      {prod.marca || nombreTienda}
                    </p>
                    <h4 className="text-[12.5px] font-semibold text-black leading-snug line-clamp-2 min-h-[34px]">
                      {prod.nombre}
                    </h4>
                    <p className="text-[13.5px] font-extrabold text-black font-mono pt-0.5">
                      S/ {Number(prod.precio || 0).toFixed(2)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* 6. BARRA FLOTANTE DE COMPRA (ARRIBA DEL BOTTOMNAV)                */}
      {/* ================================================================= */}
      {totalItems > 0 && (
        <div
          className={`fixed inset-x-3 z-[60] ${
            esRutaCliente ? "bottom-[76px]" : "bottom-3"
          }`}
        >
          <button
            type="button"
            onClick={onAbrirCarrito}
            className="w-full h-12 px-4 rounded-xl bg-primary hover:opacity-90 text-primary-foreground shadow-2xl flex items-center justify-between gap-3 cursor-pointer transition active:scale-[0.99]"
          >
            <span className="inline-flex items-center gap-2.5 text-[13.5px] font-bold">
              <span className="size-6 rounded-md bg-white/20 text-xs font-black flex items-center justify-center">
                {totalItems}
              </span>
              <span>
                {estaAutenticado && esClienteRol
                  ? "Ir a Mi Carrito / Checkout"
                  : "Ver resumen y confirmar"}
              </span>
            </span>
            <span className="text-[13.5px] font-black font-mono">
              S/ {totalFinal.toFixed(2)} →
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
