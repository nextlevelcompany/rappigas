"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  MapPin,
  Navigation,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Store,
  X,
} from "lucide-react";
import type { DistribuidorNacional } from "@/components/mapa/mapa-nacional-cobertura";

const MapaNacionalCobertura = dynamic(
  () =>
    import("@/components/mapa/mapa-nacional-cobertura").then(
      (mod) => mod.MapaNacionalCobertura
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex flex-col items-center justify-center bg-[#f2f3f5] text-neutral-500 animate-pulse">
        <MapPin className="w-7 h-7 text-primary mb-2 animate-bounce" />
        <span className="text-xs font-medium">Cargando mapa nacional de cobertura...</span>
      </div>
    ),
  }
);

interface MobileCoberturaMapaUberProps {
  distribuidores: DistribuidorNacional[];
  distribuidorActivo: DistribuidorNacional | null;
  ubicacionBuscada: { lat: number; lng: number; etiqueta?: string; zoom?: number } | null;
  busquedaTexto: string;
  buscandoDireccion: boolean;
  buscandoGps: boolean;
  departamentos: string[];
  deptoSeleccionado: string;
  provincias: string[];
  provinciaSeleccionada: string;
  distritos: string[];
  distritoSeleccionado: string;
  marcas: string[];
  marcaSeleccionada: string;
  onCambiarBusquedaTexto: (val: string) => void;
  onBuscarEnMapa: (e: React.FormEvent) => void;
  onCambiarDepto: (val: string) => void;
  onCambiarProvincia: (val: string) => void;
  onCambiarDistrito: (val: string) => void;
  onCambiarMarca: (val: string) => void;
  onLimpiarFiltros: () => void;
  onUsarGps: () => void;
  onSeleccionarDistribuidor: (dist: DistribuidorNacional) => void;
  onPedirGas: (dist: DistribuidorNacional) => void;
}

export function MobileCoberturaMapaUber({
  distribuidores,
  distribuidorActivo,
  ubicacionBuscada,
  busquedaTexto,
  buscandoDireccion,
  buscandoGps,
  departamentos,
  deptoSeleccionado,
  provincias,
  provinciaSeleccionada,
  distritos,
  distritoSeleccionado,
  marcas,
  marcaSeleccionada,
  onCambiarBusquedaTexto,
  onBuscarEnMapa,
  onCambiarDepto,
  onCambiarProvincia,
  onCambiarDistrito,
  onCambiarMarca,
  onLimpiarFiltros,
  onUsarGps,
  onSeleccionarDistribuidor,
  onPedirGas,
}: MobileCoberturaMapaUberProps) {
  const [sheetExpandido, setSheetExpandido] = useState(false);
  const [modalFiltrosAbierto, setModalFiltrosAbierto] = useState(false);

  const etiquetaUbicacion =
    distritoSeleccionado !== "TODOS"
      ? `${distritoSeleccionado}, ${deptoSeleccionado}`
      : provinciaSeleccionada !== "TODAS"
      ? `${provinciaSeleccionada}, ${deptoSeleccionado}`
      : deptoSeleccionado !== "TODOS"
      ? `Región ${deptoSeleccionado}`
      : "Todo el Perú (Nacional)";

  const tieneFiltrosActivos =
    deptoSeleccionado !== "TODOS" ||
    marcaSeleccionada !== "Todas" ||
    busquedaTexto.trim().length > 0;

  const distDestacado = distribuidorActivo || distribuidores[0] || null;

  return (
    <div className="lg:hidden relative isolate z-0 w-full overflow-hidden bg-[#f2f3f5] flex flex-col font-sans h-[calc(100dvh-88px)] md:h-[calc(100dvh-98px)]">
      {/* ================================================================= */}
      {/* MAPA INTERACTIVO (OCUPA EL RESTO DE LA PANTALLA MÓVIL)            */}
      {/* ================================================================= */}
      <div className="relative flex-1 w-full min-h-0">
        <MapaNacionalCobertura
          distribuidores={distribuidores}
          distribuidorSeleccionadoId={distribuidorActivo?.publicId}
          onSeleccionarDistribuidor={onSeleccionarDistribuidor}
          onPedirGas={onPedirGas}
          ubicacionBuscada={ubicacionBuscada}
          estiloMapa="plomo"
          desplazarControlesTop={true}
        />

        {/* Controles flotantes estilo Uber Eats sobre el mapa */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] px-3 pt-3 flex items-center gap-2">
          <Link
            href="/"
            aria-label="Volver al inicio"
            className="pointer-events-auto size-10 rounded-full bg-white text-black shadow-[0_2px_10px_rgba(0,0,0,0.16)] flex items-center justify-center shrink-0 active:scale-95 transition"
          >
            <ArrowLeft className="size-4" strokeWidth={2.3} />
          </Link>

          <button
            type="button"
            onClick={() => setModalFiltrosAbierto(true)}
            className="pointer-events-auto flex-1 min-w-0 h-10 px-3.5 rounded-full bg-white text-black shadow-[0_2px_10px_rgba(0,0,0,0.14)] flex items-center gap-2 text-left active:scale-[0.99] transition cursor-pointer"
          >
            <MapPin className="size-4 text-primary shrink-0" />
            <span className="text-[12.5px] font-semibold truncate flex-1">
              {etiquetaUbicacion}
            </span>
            {marcaSeleccionada !== "Todas" && (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-primary/10 text-primary shrink-0">
                {marcaSeleccionada}
              </span>
            )}
            <ChevronDown className="size-3.5 text-neutral-500 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onUsarGps}
            disabled={buscandoGps}
            aria-label="Usar mi ubicación GPS"
            className="pointer-events-auto size-10 rounded-full bg-white text-black shadow-[0_2px_10px_rgba(0,0,0,0.16)] flex items-center justify-center shrink-0 active:scale-95 transition cursor-pointer disabled:opacity-60"
          >
            <Navigation
              className={`size-4 text-primary ${buscandoGps ? "animate-spin" : ""}`}
              strokeWidth={2.2}
            />
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* BOTTOM SHEET COMPACTO (MISMO DISEÑO QUE /productos MÓVIL)         */}
      {/* ================================================================= */}
      <section
        className={`relative z-[510] w-full bg-white rounded-t-[22px] shadow-[0_-6px_24px_rgba(0,0,0,0.12)] px-3.5 pt-1.5 pb-2.5 flex flex-col shrink-0 transition-all ${
          sheetExpandido ? "max-h-[68%]" : ""
        }`}
      >
        {/* Grab handle */}
        <button
          type="button"
          onClick={() => setSheetExpandido((prev) => !prev)}
          aria-label="Expandir o contraer distribuidores"
          className="w-full flex flex-col items-center justify-center pb-1.5 pt-0.5 cursor-pointer shrink-0"
        >
          <span className="w-9 h-1 rounded-full bg-neutral-300" />
        </button>

        {/* Buscador integrado + botón filtros */}
        <form onSubmit={onBuscarEnMapa} className="flex items-center gap-2 mb-2 shrink-0">
          <div className="relative flex-1 min-w-0">
            <Search className="size-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busquedaTexto}
              onChange={(e) => onCambiarBusquedaTexto(e.target.value)}
              placeholder="Buscar distrito, ciudad o marca..."
              className="w-full h-9 pl-8.5 pr-3 rounded-full bg-[#f3f3f3] text-[12.5px] font-medium text-black placeholder:text-neutral-500 outline-none focus:ring-2 focus:ring-primary transition"
            />
          </div>

          <button
            type="button"
            onClick={() => setModalFiltrosAbierto(true)}
            aria-label="Filtrar por región y marca"
            className={`size-9 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition ${
              tieneFiltrosActivos
                ? "bg-primary/10 border-primary text-primary"
                : "bg-[#f3f3f3] border-transparent text-neutral-700"
            }`}
          >
            <SlidersHorizontal className="size-3.5" />
          </button>

          <button
            type="submit"
            disabled={buscandoDireccion}
            className="h-9 px-3.5 rounded-full bg-primary hover:opacity-90 text-primary-foreground text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 transition"
          >
            {buscandoDireccion ? "..." : "Buscar"}
          </button>
        </form>

        {/* Título + contador */}
        <div className="flex items-center justify-between mb-1.5 shrink-0">
          <h2 className="text-[13.5px] font-bold tracking-[-0.2px] text-black">
            Distribuidores ({distribuidores.length})
          </h2>
          <div className="flex items-center gap-2.5">
            {tieneFiltrosActivos && (
              <button
                type="button"
                onClick={onLimpiarFiltros}
                className="text-[11px] font-semibold text-primary cursor-pointer"
              >
                Limpiar
              </button>
            )}
            <button
              type="button"
              onClick={() => setSheetExpandido((prev) => !prev)}
              className="text-[11px] font-semibold text-neutral-600 underline underline-offset-2 cursor-pointer"
            >
              {sheetExpandido ? "Ver menos" : "Ver todos"}
            </button>
          </div>
        </div>

        {/* Lista de distribuidores (horizontal compacta o vertical expandida) */}
        <div
          className={
            sheetExpandido
              ? "flex-1 overflow-y-auto divide-y divide-neutral-100 -mx-1 px-1 mb-2"
              : "flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden mb-2 shrink-0"
          }
        >
          {distribuidores.length === 0 ? (
            <div className="w-full py-4 text-center space-y-1.5">
              <p className="text-xs font-bold text-[#0B304D]">
                No hay distribuidores con ese filtro
              </p>
              <button
                type="button"
                onClick={onLimpiarFiltros}
                className="h-7 px-3 rounded-full bg-primary text-primary-foreground text-[11px] font-semibold cursor-pointer"
              >
                Ver todo el Perú
              </button>
            </div>
          ) : (
            distribuidores.map((dist, idx) => {
              const esSeleccionado = dist.publicId === distribuidorActivo?.publicId;
              const thumbSrc =
                idx % 3 === 0
                  ? "/products/balon-10kg-premium.png"
                  : idx % 3 === 1
                  ? "/products/balon-10kg-solgas.png"
                  : "/products/balon-10kg-rosca.png";

              if (sheetExpandido) {
                return (
                  <div
                    key={dist.publicId}
                    onClick={() => onSeleccionarDistribuidor(dist)}
                    className={`py-2.5 flex items-center gap-3 cursor-pointer ${
                      esSeleccionado ? "bg-primary/10 -mx-2 px-2 rounded-xl" : ""
                    }`}
                  >
                    <div className="size-12 rounded-xl bg-neutral-100 border border-neutral-200/80 flex items-center justify-center p-1 shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumbSrc}
                        alt={dist.nombreComercial}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-bold text-black truncate">
                          {dist.nombreComercial}
                        </p>
                        <span className="text-[11px] font-bold text-primary shrink-0">
                          S/ {(dist.precioDesde ?? 45).toFixed(2)}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 truncate">
                        {dist.distrito}, {dist.departamento} · {dist.tiempoMin ?? 20}-{dist.tiempoMax ?? 35} min
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onPedirGas(dist);
                      }}
                      className="h-8 px-3 rounded-full bg-primary hover:opacity-90 text-primary-foreground text-[11px] font-semibold shrink-0 cursor-pointer transition"
                    >
                      Pedir
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={dist.publicId}
                  onClick={() => onSeleccionarDistribuidor(dist)}
                  className={`w-[222px] shrink-0 rounded-xl p-2 border flex items-center gap-2 cursor-pointer transition ${
                    esSeleccionado
                      ? "bg-primary/10 border-primary shadow-xs"
                      : "bg-[#f8f8f8] border-neutral-200/80"
                  }`}
                >
                  <div className="size-10 rounded-lg bg-white border border-neutral-200/80 flex items-center justify-center p-1 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={thumbSrc}
                      alt={dist.nombreComercial}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-bold text-black truncate">
                      {dist.nombreComercial}
                    </p>
                    <p className="text-[10px] text-neutral-500 truncate">
                      {dist.distrito} · {dist.tiempoMin ?? 20}-{dist.tiempoMax ?? 35} min · S/{" "}
                      {(dist.precioDesde ?? 45).toFixed(0)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* CTA principal con color primario del sistema */}
        {distDestacado && (
          <button
            type="button"
            onClick={() => onPedirGas(distDestacado)}
            className="w-full h-11 px-4 rounded-xl bg-primary hover:opacity-90 text-primary-foreground text-[13px] font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] transition shrink-0 shadow-sm"
          >
            <Store className="size-4 shrink-0" />
            <span className="truncate">
              Ver tienda: {distDestacado.nombreComercial}
            </span>
            <ArrowRight className="size-4 shrink-0" />
          </button>
        )}
      </section>

      {/* ================================================================= */}
      {/* MODAL DE FILTROS DE COBERTURA (REGIÓN, PROVINCIA, DISTRITO, MARCA) */}
      {/* ================================================================= */}
      {modalFiltrosAbierto && (
        <div
          className="fixed inset-0 z-[1100] bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setModalFiltrosAbierto(false)}
        >
          <div
            className="bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md p-4 space-y-3.5 animate-in fade-in slide-in-from-bottom-4 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="size-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <MapPin className="size-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#000365] leading-tight">
                    Filtrar cobertura nacional
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {distribuidores.length} distribuidores disponibles
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalFiltrosAbierto(false)}
                aria-label="Cerrar filtros"
                className="size-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <label className="block space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                  Departamento
                </span>
                <select
                  value={deptoSeleccionado}
                  onChange={(e) => onCambiarDepto(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs font-bold focus:outline-hidden focus:border-primary"
                >
                  <option value="TODOS">Todo el Perú (Nacional)</option>
                  {departamentos.map((dep) => (
                    <option key={dep} value={dep}>
                      {dep}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="block space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                    Provincia
                  </span>
                  <select
                    value={provinciaSeleccionada}
                    onChange={(e) => onCambiarProvincia(e.target.value)}
                    disabled={deptoSeleccionado === "TODOS" || provincias.length === 0}
                    className="w-full h-10 px-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs font-bold disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="TODAS">Todas</option>
                    {provincias.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                    Distrito
                  </span>
                  <select
                    value={distritoSeleccionado}
                    onChange={(e) => onCambiarDistrito(e.target.value)}
                    disabled={provinciaSeleccionada === "TODAS" || distritos.length === 0}
                    className="w-full h-10 px-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-xs font-bold disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="TODOS">Todos</option>
                    {distritos.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                  Marca de gas
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {marcas.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onCambiarMarca(m)}
                      className={`h-8 px-3 rounded-full text-xs font-bold border transition cursor-pointer ${
                        marcaSeleccionada === m
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-white text-slate-600 border-slate-200"
                      }`}
                    >
                      {m === "Todas" ? "Todas" : m}
                    </button>
                  ))}
                </div>
              </label>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  onLimpiarFiltros();
                  setModalFiltrosAbierto(false);
                }}
                className="h-10 px-3.5 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
                <span>Limpiar</span>
              </button>
              <button
                type="button"
                onClick={() => setModalFiltrosAbierto(false)}
                className="flex-1 h-10 rounded-xl bg-[#000480] hover:bg-[#000365] text-white text-xs font-bold cursor-pointer transition"
              >
                Ver {distribuidores.length} distribuidores
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
