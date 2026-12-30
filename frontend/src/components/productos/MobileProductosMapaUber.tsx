"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Loader2,
  MapPin,
  Navigation,
  Search,
  Store,
  X,
} from "lucide-react";

const MapaCoberturaDistribuidores = dynamic(
  () =>
    import("@/components/mapa/mapa-cobertura-distribuidores").then(
      (mod) => mod.MapaCoberturaDistribuidores
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex flex-col items-center justify-center bg-[#f2f3f5] text-neutral-500 animate-pulse">
        <MapPin className="w-7 h-7 text-black mb-2 animate-bounce" />
        <span className="text-xs font-medium">Cargando mapa de distribuidores...</span>
      </div>
    ),
  }
);

interface DistribuidoraItem {
  publicId: string;
  nombreComercial: string;
  direccionFiscal?: string;
  latitud: number;
  longitud: number;
  distanciaKm?: number;
  tiempoMin?: number;
  tiempoMax?: number;
  [key: string]: unknown;
}

interface MobileProductosMapaUberProps {
  esRutaCliente?: boolean;
  latitud: number;
  longitud: number;
  distritoSeleccionado: string;
  provinciaSeleccionada: string;
  direccionExacta: string;
  obteniendoGps: boolean;
  buscandoDireccion: boolean;
  ubicacionPendienteGuardar?: boolean;
  actualizandoDireccionPin?: boolean;
  direccionGuardadaAviso?: boolean;
  distribuidorasMapa: DistribuidoraItem[];
  distribuidoraSeleccionada: DistribuidoraItem | null;
  onCambiarDireccionExacta: (val: string) => void;
  onBuscarDireccion: (e: React.FormEvent) => void;
  onAbrirModalUbicacion: () => void;
  onUsarGps: () => void;
  onCambiarUbicacionMapa: (lat: number, lng: number) => void;
  onGuardarUbicacion?: () => void;
  onDescartarUbicacionPendiente?: () => void;
  onSeleccionarDistribuidora: (dist: DistribuidoraItem) => void;
  onVerTienda: (dist: DistribuidoraItem) => void;
}

export function MobileProductosMapaUber({
  esRutaCliente = false,
  latitud,
  longitud,
  distritoSeleccionado,
  provinciaSeleccionada,
  direccionExacta,
  obteniendoGps,
  buscandoDireccion,
  ubicacionPendienteGuardar = false,
  actualizandoDireccionPin = false,
  direccionGuardadaAviso = false,
  distribuidorasMapa,
  distribuidoraSeleccionada,
  onCambiarDireccionExacta,
  onBuscarDireccion,
  onAbrirModalUbicacion,
  onUsarGps,
  onCambiarUbicacionMapa,
  onGuardarUbicacion,
  onDescartarUbicacionPendiente,
  onSeleccionarDistribuidora,
  onVerTienda,
}: MobileProductosMapaUberProps) {
  const [sheetExpandido, setSheetExpandido] = useState(false);

  const etiquetaUbicacion =
    direccionExacta?.trim() || `${distritoSeleccionado}, ${provinciaSeleccionada}`;

  return (
    <div
      className={`lg:hidden relative isolate z-0 w-full overflow-hidden bg-[#f2f3f5] flex flex-col font-sans ${
        esRutaCliente
          ? "h-[calc(100dvh-134px)] md:h-[calc(100dvh-64px)]"
          : "h-[calc(100dvh-88px)] md:h-[calc(100dvh-98px)]"
      }`}
    >
      {/* ================================================================= */}
      {/* MAPA INTERACTIVO (SE ADAPTA PARA QUE TODO ENCAJE EN 1 PANTALLA)   */}
      {/* ================================================================= */}
      <div className="relative flex-1 w-full min-h-0">
        <MapaCoberturaDistribuidores
          latCliente={latitud}
          lngCliente={longitud}
          direccionCliente={
            direccionExacta
              ? `${direccionExacta} (${distritoSeleccionado}, ${provinciaSeleccionada})`
              : `Distrito de ${distritoSeleccionado}, ${provinciaSeleccionada}`
          }
          distribuidoras={distribuidorasMapa as never[]}
          distribuidoraSeleccionadaId={distribuidoraSeleccionada?.publicId}
          onSeleccionarDistribuidora={(dist) =>
            onSeleccionarDistribuidora(dist as unknown as DistribuidoraItem)
          }
          permitirMoverCliente={true}
          onCambiarUbicacionCliente={onCambiarUbicacionMapa}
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
            onClick={onAbrirModalUbicacion}
            className="pointer-events-auto flex-1 min-w-0 h-10 px-3.5 rounded-full bg-white text-black shadow-[0_2px_10px_rgba(0,0,0,0.14)] flex items-center gap-2 text-left active:scale-[0.99] transition cursor-pointer"
          >
            <MapPin className="size-4 text-primary shrink-0" />
            <span className="text-[12.5px] font-semibold truncate flex-1">
              {etiquetaUbicacion}
            </span>
            <ChevronDown className="size-3.5 text-neutral-500 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onUsarGps}
            disabled={obteniendoGps}
            aria-label="Usar mi ubicación GPS"
            className="pointer-events-auto size-10 rounded-full bg-white text-black shadow-[0_2px_10px_rgba(0,0,0,0.16)] flex items-center justify-center shrink-0 active:scale-95 transition cursor-pointer disabled:opacity-60"
          >
            <Navigation
              className={`size-4 ${obteniendoGps ? "animate-spin text-primary" : "text-primary"}`}
              strokeWidth={2.2}
            />
          </button>
        </div>

        {/* Aviso flotante cuando el usuario mueve la casita en el mapa móvil */}
        {ubicacionPendienteGuardar && (
          <div
            role="status"
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-[505] w-[calc(100%-24px)] max-w-[390px] bg-white rounded-2xl border border-primary/40 shadow-[0_8px_24px_rgba(0,0,0,0.18)] px-3 py-2.5 flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-2 duration-150"
          >
            <div className="size-8 rounded-xl bg-primary/10 border border-primary/30 text-primary flex items-center justify-center shrink-0">
              {actualizandoDireccionPin ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <MapPin className="size-4" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11.5px] font-bold text-[#03246b] leading-tight">
                Ubicación movida · actualiza tu dirección
              </p>
              <p className="text-[10.5px] text-neutral-500 truncate mt-0.5">
                {actualizandoDireccionPin
                  ? "Detectando nueva dirección..."
                  : etiquetaUbicacion}
              </p>
            </div>
            {onGuardarUbicacion && (
              <button
                type="button"
                disabled={actualizandoDireccionPin}
                onClick={onGuardarUbicacion}
                className="h-8 px-3 rounded-lg bg-primary hover:opacity-90 disabled:opacity-60 text-primary-foreground text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer active:scale-95 transition"
              >
                Guardar
              </button>
            )}
            {onDescartarUbicacionPendiente && (
              <button
                type="button"
                onClick={onDescartarUbicacionPendiente}
                aria-label="Descartar aviso"
                className="size-7 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 inline-flex items-center justify-center shrink-0 cursor-pointer transition"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        )}

        {!ubicacionPendienteGuardar && direccionGuardadaAviso && (
          <div
            role="status"
            className="absolute bottom-3 left-1/2 -translate-x-1/2 z-[505] bg-emerald-600 text-white rounded-full shadow-lg px-3.5 py-1.5 text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap animate-in fade-in slide-in-from-bottom-2 duration-150"
          >
            <Check className="size-3.5" />
            <span>Dirección actualizada y guardada</span>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* BOTTOM SHEET COMPACTO (ENCAJA HASTA "VER TIENDA" EN 1 PANTALLA)   */}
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

        {/* Buscador integrado */}
        <form
          onSubmit={onBuscarDireccion}
          className="flex items-center gap-2 mb-2 shrink-0"
        >
          <div className="relative flex-1 min-w-0">
            <Search className="size-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={direccionExacta}
              onChange={(e) => onCambiarDireccionExacta(e.target.value)}
              placeholder={`Buscar calle en ${distritoSeleccionado}`}
              className="w-full h-9 pl-8.5 pr-3 rounded-full bg-[#f3f3f3] text-[12.5px] font-medium text-black placeholder:text-neutral-500 outline-none focus:ring-2 focus:ring-primary transition"
            />
          </div>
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
            Distribuidores cercanos ({distribuidorasMapa.length})
          </h2>
          <button
            type="button"
            onClick={() => setSheetExpandido((prev) => !prev)}
            className="text-[11px] font-semibold text-neutral-600 underline underline-offset-2 cursor-pointer"
          >
            {sheetExpandido ? "Ver menos" : "Ver todos"}
          </button>
        </div>

        {/* Lista de distribuidores (horizontal compacta o vertical expandida) */}
        <div
          className={
            sheetExpandido
              ? "flex-1 overflow-y-auto divide-y divide-neutral-100 -mx-1 px-1 mb-2"
              : "flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden mb-2 shrink-0"
          }
        >
          {distribuidorasMapa.map((dist, idx) => {
            const esSeleccionado = dist.publicId === distribuidoraSeleccionada?.publicId;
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
                  onClick={() => onSeleccionarDistribuidora(dist)}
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
                      {typeof dist.distanciaKm === "number" && (
                        <span className="text-[11px] font-semibold text-neutral-600 shrink-0">
                          {dist.distanciaKm.toFixed(1)} km
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-500 truncate">
                      {dist.direccionFiscal} · {dist.tiempoMin ?? 20}-{dist.tiempoMax ?? 30} min
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onVerTienda(dist);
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
                onClick={() => onSeleccionarDistribuidora(dist)}
                className={`w-[218px] shrink-0 rounded-xl p-2 border flex items-center gap-2 cursor-pointer transition ${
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
                    {typeof dist.distanciaKm === "number"
                      ? `${dist.distanciaKm.toFixed(1)} km · `
                      : ""}
                    {dist.tiempoMin ?? 20}-{dist.tiempoMax ?? 30} min
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* CTA principal con color primario del sistema */}
        {distribuidoraSeleccionada && (
          <button
            type="button"
            onClick={() => onVerTienda(distribuidoraSeleccionada)}
            className="w-full h-11 px-4 rounded-xl bg-primary hover:opacity-90 text-primary-foreground text-[13px] font-bold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] transition shrink-0 shadow-sm"
          >
            <Store className="size-4 shrink-0" />
            <span className="truncate">
              Ver tienda: {distribuidoraSeleccionada.nombreComercial}
            </span>
            <ArrowRight className="size-4 shrink-0" />
          </button>
        )}
      </section>
    </div>
  );
}
