"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  MapPin,
  Navigation,
  Pencil,
  RefreshCw,
  Scale,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import type { EmpresaDetalle } from "@/librerias/api/empresas.api";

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
        <span className="text-xs font-medium">Cargando mapa...</span>
      </div>
    ),
  }
);

export interface ZonaRapida {
  nombre: string;
  ciudad: string;
  lat: number;
  lng: number;
  dir: string;
}

export const ZONAS_RAPIDAS_PERU: ZonaRapida[] = [
  {
    nombre: "Los Olivos",
    ciudad: "Lima",
    lat: -11.9912,
    lng: -77.0711,
    dir: "Av. Antúnez de Mayolo 1240, Los Olivos",
  },
  {
    nombre: "Miraflores",
    ciudad: "Lima",
    lat: -12.1225,
    lng: -77.03,
    dir: "Av. José Larco 880, Miraflores",
  },
  {
    nombre: "San Isidro",
    ciudad: "Lima",
    lat: -12.0975,
    lng: -77.0375,
    dir: "Av. Camino Real 450, San Isidro",
  },
  {
    nombre: "Surco",
    ciudad: "Lima",
    lat: -12.1425,
    lng: -76.9875,
    dir: "Av. Primavera 1020, Santiago de Surco",
  },
  {
    nombre: "SMP",
    ciudad: "Lima",
    lat: -12.0125,
    lng: -77.0675,
    dir: "Av. Perú 2840, San Martín de Porres",
  },
  {
    nombre: "Arequipa",
    ciudad: "Arequipa",
    lat: -16.4,
    lng: -71.5369,
    dir: "Av. Ejército 620, Yanahuara, Arequipa",
  },
  {
    nombre: "Trujillo",
    ciudad: "La Libertad",
    lat: -8.11,
    lng: -79.03,
    dir: "Av. España 1850, Trujillo",
  },
  {
    nombre: "Cusco",
    ciudad: "Cusco",
    lat: -13.5225,
    lng: -71.965,
    dir: "Av. de la Cultura 2400, Wanchaq, Cusco",
  },
];

interface MobilePedirMapaUberProps {
  latitud: number;
  longitud: number;
  direccionTexto: string;
  referenciaTexto: string;
  obteniendoGps: boolean;
  cargandoDistribuidores: boolean;
  distribuidorasDisponibles: EmpresaDetalle[];
  distribuidoraSeleccionadaId?: string | null;
  onCambiarDireccion: (dir: string) => void;
  onCambiarReferencia: (ref: string) => void;
  onCambiarCoordenadas: (lat: number, lng: number) => void;
  onSeleccionarZona: (zona: ZonaRapida) => void;
  onSeleccionarDistribuidora: (dist: EmpresaDetalle) => void;
  onUsarGps: () => void;
  onConfirmar: () => void;
}

export function MobilePedirMapaUber({
  latitud,
  longitud,
  direccionTexto,
  referenciaTexto,
  obteniendoGps,
  cargandoDistribuidores,
  distribuidorasDisponibles,
  distribuidoraSeleccionadaId,
  onCambiarDireccion,
  onCambiarReferencia,
  onCambiarCoordenadas,
  onSeleccionarZona,
  onSeleccionarDistribuidora,
  onUsarGps,
  onConfirmar,
}: MobilePedirMapaUberProps) {
  const [sheetExpandido, setSheetExpandido] = useState(false);
  const [modalDireccionAbierto, setModalDireccionAbierto] = useState(false);

  const direccionCorta =
    direccionTexto.length > 30
      ? `${direccionTexto.slice(0, 30)}...`
      : direccionTexto || "Elegir dirección";

  return (
    <div className="lg:hidden relative isolate z-0 w-full h-svh overflow-hidden bg-[#f2f3f5] flex flex-col font-sans">
      {/* ================================================================= */}
      {/* MAPA FULLSCREEN INTERACTIVO (PARTE SUPERIOR)                      */}
      {/* ================================================================= */}
      <div className="relative flex-1 w-full min-h-[45svh]">
        <MapaCoberturaDistribuidores
          latCliente={latitud}
          lngCliente={longitud}
          direccionCliente={direccionTexto}
          distribuidoras={distribuidorasDisponibles}
          distribuidoraSeleccionadaId={distribuidoraSeleccionadaId}
          onSeleccionarDistribuidora={onSeleccionarDistribuidora}
          onCambiarUbicacionCliente={onCambiarCoordenadas}
          permitirMoverCliente={true}
          estiloMapa="plomo"
          desplazarControlesTop={true}
        />

        {/* Controles flotantes estilo Uber Eats sobre el mapa */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[500] px-3.5 pt-3.5 flex items-center gap-2">
          <Link
            href="/"
            aria-label="Volver al inicio"
            className="pointer-events-auto size-10 rounded-full bg-white text-black shadow-[0_2px_10px_rgba(0,0,0,0.16)] flex items-center justify-center shrink-0 active:scale-95 transition"
          >
            <ArrowLeft className="size-4" strokeWidth={2.3} />
          </Link>

          <button
            type="button"
            onClick={() => setModalDireccionAbierto(true)}
            className="pointer-events-auto flex-1 min-w-0 h-10 px-3.5 rounded-full bg-white text-black shadow-[0_2px_10px_rgba(0,0,0,0.14)] flex items-center gap-2 text-left active:scale-[0.99] transition cursor-pointer"
          >
            <MapPin className="size-4 text-primary shrink-0" />
            <span className="text-[13px] font-semibold truncate">
              {direccionCorta}
            </span>
          </button>

          <button
            type="button"
            onClick={onUsarGps}
            disabled={obteniendoGps}
            aria-label="Usar mi ubicación GPS"
            className="pointer-events-auto size-10 rounded-full bg-white text-black shadow-[0_2px_10px_rgba(0,0,0,0.16)] flex items-center justify-center shrink-0 active:scale-95 transition cursor-pointer disabled:opacity-60"
          >
            <Navigation
              className={`size-4 text-primary ${obteniendoGps ? "animate-spin" : ""}`}
              strokeWidth={2.2}
            />
          </button>
        </div>

        {/* Chip de ayuda sobre el mapa */}
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-[450]">
          <div className="px-3 py-1.5 rounded-full bg-black/80 text-white text-[11px] font-medium shadow-md whitespace-nowrap">
            Arrastra el pin o toca el mapa para ubicar tu puerta
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* BOTTOM SHEET ESTILO UBER EATS                                     */}
      {/* ================================================================= */}
      <section
        className={`relative z-[510] w-full bg-white rounded-t-[26px] shadow-[0_-8px_32px_rgba(0,0,0,0.14)] px-4 pt-2.5 pb-5 transition-all ${
          sheetExpandido ? "max-h-[68svh] overflow-y-auto" : ""
        }`}
      >
        {/* Grab handle */}
        <button
          type="button"
          onClick={() => setSheetExpandido((prev) => !prev)}
          aria-label="Expandir o contraer panel"
          className="w-full flex justify-center pb-2.5 pt-0.5 cursor-pointer"
        >
          <span className="w-10 h-1 rounded-full bg-neutral-300" />
        </button>

        {/* Encabezado compacto */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h1 className="text-[18px] leading-[22px] font-bold tracking-[-0.3px] text-black">
              ¿Dónde entregamos tu gas?
            </h1>
            <p className="text-[12px] text-neutral-500 mt-0.5">
              GPS: {latitud.toFixed(4)}, {longitud.toFixed(4)} · Delivery 25-35 min
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10.5px] font-bold shrink-0">
            <Scale className="size-3" />
            10 kg exacto
          </span>
        </div>

        {/* Buscador de dirección estilo pill */}
        <button
          type="button"
          onClick={() => setModalDireccionAbierto(true)}
          className="w-full h-11 px-3.5 rounded-xl bg-[#f3f3f3] flex items-center gap-2.5 text-left mb-3 cursor-pointer active:bg-[#e9e9e9] transition"
        >
          <Search className="size-4 text-black shrink-0" />
          <span className="text-[13px] font-medium text-black truncate flex-1">
            {direccionTexto || "Escribe tu calle, av. o distrito"}
          </span>
          <Pencil className="size-3.5 text-neutral-500 shrink-0" />
        </button>

        {/* Zonas rápidas deslizables */}
        <div className="flex gap-1.5 overflow-x-auto pb-2.5 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {ZONAS_RAPIDAS_PERU.map((zona) => {
            const activa =
              Math.abs(latitud - zona.lat) < 0.005 &&
              Math.abs(longitud - zona.lng) < 0.005;
            return (
              <button
                key={zona.nombre}
                type="button"
                onClick={() => onSeleccionarZona(zona)}
                className={`h-8 px-3 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                  activa
                    ? "bg-primary text-primary-foreground"
                    : "bg-[#f2f2f2] text-neutral-800 hover:bg-[#e5e5e5]"
                }`}
              >
                {zona.nombre}
              </button>
            );
          })}
        </div>

        {/* Campo opcional de referencia cuando expande o compacto */}
        {sheetExpandido && (
          <div className="mb-3 space-y-2.5 animate-in fade-in duration-150">
            <div>
              <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                Piso, dpto o referencia (opcional)
              </label>
              <input
                type="text"
                value={referenciaTexto}
                onChange={(e) => onCambiarReferencia(e.target.value)}
                placeholder="Ej. Dpto 302, timbre blanco, frente al parque"
                className="w-full h-10 px-3 rounded-xl bg-[#f6f6f6] border border-neutral-200 text-[13px] text-black outline-none focus:border-black transition"
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-neutral-600 bg-neutral-50 border border-neutral-200/80 rounded-xl px-3 py-2">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ShieldCheck className="size-3.5 text-emerald-600" />
                Osinergmin formal
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="size-3.5 text-primary" />
                Entrega 25-35 min
              </span>
            </div>
          </div>
        )}

        {/* CTA principal */}
        <button
          type="button"
          onClick={onConfirmar}
          disabled={cargandoDistribuidores || !direccionTexto.trim()}
          className="w-full h-[48px] px-4 rounded-[10px] bg-primary hover:opacity-90 disabled:opacity-50 text-primary-foreground text-[14px] font-semibold flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99] transition"
        >
          {cargandoDistribuidores ? (
            <>
              <RefreshCw className="size-4 animate-spin" />
              <span>Buscando distribuidores...</span>
            </>
          ) : (
            <>
              <span>Confirmar ubicación y ver gas</span>
              <ArrowRight className="size-4" />
            </>
          )}
        </button>
      </section>

      {/* ================================================================= */}
      {/* MODAL "DETALLES DE ENTREGA" ESTILO UBER EATS (FIGMA 254:1768)     */}
      {/* ================================================================= */}
      {modalDireccionAbierto && (
        <div className="fixed inset-0 z-[700] bg-white flex flex-col animate-in slide-in-from-bottom duration-200">
          {/* Header */}
          <div className="px-4 py-3.5 flex items-center gap-3 border-b border-neutral-100">
            <button
              type="button"
              onClick={() => setModalDireccionAbierto(false)}
              aria-label="Cerrar"
              className="size-9 rounded-full hover:bg-neutral-100 flex items-center justify-center text-black cursor-pointer"
            >
              <ArrowLeft className="size-5" />
            </button>
            <h2 className="text-[18px] font-semibold text-black tracking-[-0.2px]">
              Detalles de entrega
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
            {/* Entregar ahora */}
            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-3">
                <Clock className="size-5 text-black" />
                <span className="text-[14px] font-medium text-black">
                  Entregar ahora
                </span>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-[#eeeeee] text-[12px] font-semibold text-black">
                25-35 min
              </span>
            </div>

            {/* Input dirección */}
            <div className="space-y-2.5">
              <div className="relative flex items-center">
                <Search className="size-4 text-black absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  autoFocus
                  value={direccionTexto}
                  onChange={(e) => onCambiarDireccion(e.target.value)}
                  placeholder="Ingresa tu dirección o calle"
                  className="w-full h-11 pl-10 pr-9 rounded-lg bg-[#eeeeee] text-[14px] text-black placeholder:text-neutral-500 outline-none focus:ring-2 focus:ring-black"
                />
                {direccionTexto && (
                  <button
                    type="button"
                    onClick={() => onCambiarDireccion("")}
                    aria-label="Limpiar dirección"
                    className="absolute right-2.5 p-1 text-neutral-500 hover:text-black cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>

              <input
                type="text"
                value={referenciaTexto}
                onChange={(e) => onCambiarReferencia(e.target.value)}
                placeholder="Piso, dpto o referencia (opcional)"
                className="w-full h-10 px-3.5 rounded-lg bg-[#f6f6f6] border border-neutral-200 text-[13px] text-black placeholder:text-neutral-500 outline-none focus:border-black"
              />
            </div>

            {/* Cerca de ti (GPS) */}
            <div className="space-y-2">
              <h3 className="text-[13px] font-semibold text-neutral-500">
                Cerca de ti
              </h3>
              <div className="flex items-center justify-between py-2 border-b border-neutral-100">
                <div className="flex items-center gap-3">
                  <Navigation className="size-5 text-black" />
                  <div>
                    <p className="text-[14px] font-medium text-black">
                      Ubicación actual
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      Detectar automáticamente por GPS
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onUsarGps();
                    setModalDireccionAbierto(false);
                  }}
                  disabled={obteniendoGps}
                  className="px-4 py-1.5 rounded-full bg-[#eeeeee] hover:bg-[#e0e0e0] text-[12px] font-semibold text-black cursor-pointer"
                >
                  {obteniendoGps ? "Buscando..." : "Activar"}
                </button>
              </div>
            </div>

            {/* Zonas frecuentes */}
            <div className="space-y-1">
              <h3 className="text-[13px] font-semibold text-neutral-500 mb-2">
                Zonas frecuentes
              </h3>
              {ZONAS_RAPIDAS_PERU.map((zona) => (
                <button
                  key={zona.nombre}
                  type="button"
                  onClick={() => {
                    onSeleccionarZona(zona);
                    setModalDireccionAbierto(false);
                  }}
                  className="w-full py-3 px-2 rounded-xl flex items-center justify-between hover:bg-[#f5f5f5] active:bg-[#ebebeb] transition cursor-pointer text-left border-b border-neutral-100"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MapPin className="size-5 text-black shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-black truncate">
                        {zona.nombre}
                      </p>
                      <p className="text-[12px] text-neutral-500 truncate">
                        {zona.ciudad} · {zona.dir}
                      </p>
                    </div>
                  </div>
                  <span className="size-8 rounded-full bg-[#f2f2f2] flex items-center justify-center shrink-0 ml-2">
                    <Pencil className="size-3.5 text-black" />
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Botón guardar */}
          <div className="p-4 border-t border-neutral-100 bg-white">
            <button
              type="button"
              onClick={() => setModalDireccionAbierto(false)}
              className="w-full h-[48px] rounded-[10px] bg-black text-white text-[14px] font-semibold cursor-pointer active:scale-[0.99] transition"
            >
              Guardar ubicación
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
