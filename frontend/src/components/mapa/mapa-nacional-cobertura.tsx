"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Compass } from "lucide-react";
import { useUIThemeStore } from "@/store/ui-theme.store";

export interface DistribuidorNacional {
  publicId: string;
  nombreComercial: string;
  razonSocial?: string;
  ruc: string;
  direccionFiscal: string;
  distrito: string;
  departamento: string;
  telefono: string;
  emailContacto?: string;
  latitud: number;
  longitud: number;
  marca?: string;
  tiempoMin?: number;
  tiempoMax?: number;
  zonaNombre?: string;
  calificacion?: number;
  precioDesde?: number;
  deliveryGratis?: boolean;
}

interface MapaNacionalCoberturaProps {
  distribuidores: DistribuidorNacional[];
  distribuidorSeleccionadoId?: string | null;
  onSeleccionarDistribuidor: (dist: DistribuidorNacional) => void;
  onPedirGas?: (dist: DistribuidorNacional) => void;
  centroInicial?: [number, number];
  zoomInicial?: number;
  ubicacionBuscada?: { lat: number; lng: number; etiqueta?: string; zoom?: number } | null;
  estiloMapa?: "estandar" | "plomo";
  desplazarControlesTop?: boolean;
}

// SVG limpio de llama (sin emojis que varíen por sistema operativo)
const FLAME_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`;

const PIN_DOT_SVG = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/></svg>`;

// Paleta sobria por marca de distribuidora
const obtenerColorMarca = (
  nombre: string = "",
  marca: string = "",
  primaryColor: string = "#14A3A8"
) => {
  const txt = `${nombre} ${marca}`.toLowerCase();
  if (txt.includes("solgas")) return { bg: "#0284c7", tag: "Solgas" };
  if (txt.includes("zeta")) return { bg: "#16a34a", tag: "Zeta Gas" };
  if (txt.includes("primax")) return { bg: "#ea580c", tag: "Primax Gas" };
  if (txt.includes("llama")) return { bg: "#dc2626", tag: "Llamagas" };
  return { bg: primaryColor, tag: "RappiGas" };
};

// Pin minimalista circular (sin texto invasivo; muestra etiqueta limpia solo si está seleccionado)
const crearIconoDistribuidor = (
  dist: DistribuidorNacional,
  esSeleccionado: boolean,
  primaryColor: string,
  mostrarEtiqueta: boolean
) => {
  const brand = obtenerColorMarca(dist.nombreComercial, dist.marca, primaryColor);

  if (esSeleccionado) {
    const nombreCorto =
      dist.nombreComercial.length > 22
        ? dist.nombreComercial.substring(0, 20) + "…"
        : dist.nombreComercial;

    return L.divIcon({
      className: "rg-map-pin-selected",
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;width:156px;margin-left:-78px;margin-top:-44px;">
          <div style="
            width:34px;
            height:34px;
            background:${primaryColor};
            border:2.5px solid #ffffff;
            border-radius:50% 50% 50% 0;
            transform:rotate(-45deg);
            box-shadow:0 0 0 5px color-mix(in srgb, ${primaryColor} 30%, transparent), 0 6px 16px rgba(11, 48, 77, 0.35);
            display:flex;
            align-items:center;
            justify-content:center;
          ">
            <div style="transform:rotate(45deg);color:#ffffff;display:flex;align-items:center;justify-content:center;">
              ${FLAME_SVG}
            </div>
          </div>
          <div style="
            margin-top:5px;
            background:#0B304D;
            color:#ffffff;
            font-size:10px;
            font-weight:700;
            padding:2px 8px;
            border-radius:9999px;
            white-space:nowrap;
            border:1.5px solid #ffffff;
            box-shadow:0 3px 10px rgba(11, 48, 77, 0.28);
            max-width:152px;
            overflow:hidden;
            text-overflow:ellipsis;
          ">
            ${nombreCorto}
          </div>
        </div>
      `,
      iconSize: [0, 0],
      iconAnchor: [0, 0],
    });
  }

  // Pin compacto normal: círculo limpio con borde blanco y llama SVG
  const labelHtml = mostrarEtiqueta
    ? `<div style="
        margin-top:3px;
        background:rgba(255,255,255,0.96);
        color:#0B304D;
        font-size:9.5px;
        font-weight:700;
        padding:1px 6px;
        border-radius:9999px;
        white-space:nowrap;
        border:1px solid #cbd5e1;
        box-shadow:0 2px 6px rgba(15,23,42,0.14);
        max-width:118px;
        overflow:hidden;
        text-overflow:ellipsis;
      ">${dist.distrito}</div>`
    : "";

  return L.divIcon({
    className: "rg-map-pin-dot",
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;cursor:pointer;width:120px;margin-left:-60px;margin-top:-14px;">
        <div style="
          width:26px;
          height:26px;
          border-radius:9999px;
          background:${brand.bg};
          border:2.5px solid #ffffff;
          color:#ffffff;
          box-shadow:0 3px 10px rgba(15, 23, 42, 0.28);
          display:flex;
          align-items:center;
          justify-content:center;
          transition:transform 0.15s ease;
        ">
          ${FLAME_SVG}
        </div>
        ${labelHtml}
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
};

// Pin de agrupación (cluster) cuando varios distribuidores están cerca al alejar el mapa
const crearIconoCluster = (cantidad: number, primaryColor: string) => {
  const size = cantidad >= 10 ? 40 : cantidad >= 5 ? 36 : 32;
  const offset = size / 2;

  return L.divIcon({
    className: "rg-map-cluster",
    html: `
      <div style="
        width:${size}px;
        height:${size}px;
        margin-left:-${offset}px;
        margin-top:-${offset}px;
        border-radius:9999px;
        background:#000365;
        border:2.5px solid #ffffff;
        color:#ffffff;
        font-size:${cantidad >= 10 ? 12.5 : 11.5}px;
        font-weight:800;
        display:flex;
        align-items:center;
        justify-content:center;
        cursor:pointer;
        box-shadow:0 0 0 5px color-mix(in srgb, ${primaryColor} 28%, transparent), 0 4px 14px rgba(0, 3, 101, 0.34);
        letter-spacing:-0.02em;
      ">
        ${cantidad}
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
};

// Pin limpio para búsqueda / GPS del usuario
const crearIconoBusqueda = (etiqueta: string = "Tu ubicación", primaryColor: string = "#14A3A8") => {
  return L.divIcon({
    className: "rg-map-pin-user",
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;width:128px;margin-left:-64px;margin-top:-16px;">
        <div style="
          width:28px;
          height:28px;
          border-radius:9999px;
          background:#000365;
          border:2.5px solid #ffffff;
          color:#ffffff;
          box-shadow:0 0 0 6px color-mix(in srgb, ${primaryColor} 28%, transparent), 0 4px 12px rgba(0, 3, 101, 0.35);
          display:flex;
          align-items:center;
          justify-content:center;
        ">
          ${PIN_DOT_SVG}
        </div>
        <div style="
          margin-top:4px;
          background:#000365;
          color:#ffffff;
          font-size:9.5px;
          font-weight:700;
          padding:2px 8px;
          border-radius:9999px;
          white-space:nowrap;
          border:1.5px solid #ffffff;
          box-shadow:0 2px 8px rgba(0, 3, 101, 0.28);
          max-width:124px;
          overflow:hidden;
          text-overflow:ellipsis;
        ">
          ${etiqueta}
        </div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
};

export function MapaNacionalCobertura({
  distribuidores,
  distribuidorSeleccionadoId,
  onSeleccionarDistribuidor,
  onPedirGas,
  centroInicial = [-9.19, -75.015],
  zoomInicial = 5.7,
  ubicacionBuscada,
  estiloMapa = "estandar",
  desplazarControlesTop = false,
}: MapaNacionalCoberturaProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const busquedaMarkerRef = useRef<L.Marker | null>(null);
  const [zoomActual, setZoomActual] = useState<number>(zoomInicial);
  const primaryColor = useUIThemeStore((state) => state.primaryColor) || "#14A3A8";

  const onSeleccionarRef = useRef(onSeleccionarDistribuidor);
  onSeleccionarRef.current = onSeleccionarDistribuidor;

  const onPedirGasRef = useRef(onPedirGas);
  onPedirGasRef.current = onPedirGas;

  // 1. Inicialización del Mapa
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const mapa = L.map(mapContainerRef.current, {
      center: centroInicial,
      zoom: zoomInicial,
      zoomControl: !desplazarControlesTop,
      minZoom: 5,
      maxZoom: 18,
    });

    if (desplazarControlesTop) {
      const zoomCtrl = L.control.zoom({ position: "topleft" }).addTo(mapa);
      const zoomEl = zoomCtrl.getContainer();
      if (zoomEl) {
        zoomEl.style.marginTop = "62px";
      }
    }

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | RappiGas Perú',
      maxZoom: 19,
    }).addTo(mapa);

    if (estiloMapa === "plomo") {
      const tilePane = mapa.getPane("tilePane");
      if (tilePane) {
        tilePane.style.filter =
          "grayscale(100%) brightness(1.05) contrast(0.88) opacity(0.9)";
      }
    }

    const markersLayer = L.layerGroup().addTo(mapa);
    markersLayerRef.current = markersLayer;
    mapInstanceRef.current = mapa;

    const onZoomEnd = () => {
      setZoomActual(mapa.getZoom());
    };
    mapa.on("zoomend", onZoomEnd);

    const resizeObserver = new ResizeObserver(() => {
      mapa.invalidateSize();
    });
    if (mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current);
    }

    const timer = setTimeout(() => {
      mapa.invalidateSize();
    }, 200);

    return () => {
      clearTimeout(timer);
      mapa.off("zoomend", onZoomEnd);
      resizeObserver.disconnect();
      mapa.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
      busquedaMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. Renderizado reactivo con clustering inteligente según nivel de zoom
  useEffect(() => {
    const mapa = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    if (!mapa || !markersLayer) return;

    markersLayer.clearLayers();

    const validos = distribuidores.filter((d) => d.latitud && d.longitud);
    const zoom = mapa.getZoom();
    const usarCluster = zoom < 11;
    const radioClusterPx = zoom <= 6 ? 42 : zoom <= 8 ? 36 : 30;
    const mostrarEtiquetaCorta = zoom >= 12;

    if (!usarCluster) {
      // Modo detallado: todos los pines individuales limpios
      validos.forEach((dist) => {
        const esSeleccionado = dist.publicId === distribuidorSeleccionadoId;
        const marker = L.marker([dist.latitud, dist.longitud], {
          icon: crearIconoDistribuidor(dist, esSeleccionado, primaryColor, mostrarEtiquetaCorta),
          zIndexOffset: esSeleccionado ? 1000 : 100,
        });

        if (!esSeleccionado) {
          marker.bindTooltip(
            `<div style="font-family:inherit;line-height:1.25;">
              <div style="font-weight:700;color:#0B304D;font-size:11.5px;">${dist.nombreComercial}</div>
              <div style="color:#64748b;font-size:10px;">${dist.distrito} · Desde S/ ${(dist.precioDesde || 45).toFixed(2)}</div>
            </div>`,
            { direction: "top", offset: [0, -14], opacity: 0.98 }
          );
        }

        marker.on("click", () => {
          onSeleccionarRef.current(dist);
        });

        marker.addTo(markersLayer);
      });
      return;
    }

    // Agrupación en espacio de píxeles para evitar superposición (especialmente en Lima)
    const clusters: { items: DistribuidorNacional[]; px: L.Point }[] = [];

    validos.forEach((dist) => {
      const pt = mapa.latLngToContainerPoint([dist.latitud, dist.longitud]);

      // Si es el distribuidor seleccionado, mantenerlo visible de forma individual
      if (dist.publicId === distribuidorSeleccionadoId) {
        clusters.push({ items: [dist], px: pt });
        return;
      }

      const grupo = clusters.find(
        (c) =>
          !(c.items.length === 1 && c.items[0].publicId === distribuidorSeleccionadoId) &&
          c.px.distanceTo(pt) < radioClusterPx
      );

      if (grupo) {
        grupo.items.push(dist);
      } else {
        clusters.push({ items: [dist], px: pt });
      }
    });

    clusters.forEach((grupo) => {
      if (grupo.items.length === 1) {
        const dist = grupo.items[0];
        const esSeleccionado = dist.publicId === distribuidorSeleccionadoId;
        const marker = L.marker([dist.latitud, dist.longitud], {
          icon: crearIconoDistribuidor(dist, esSeleccionado, primaryColor, false),
          zIndexOffset: esSeleccionado ? 1000 : 100,
        });

        if (!esSeleccionado) {
          marker.bindTooltip(
            `<div style="font-family:inherit;line-height:1.25;">
              <div style="font-weight:700;color:#0B304D;font-size:11.5px;">${dist.nombreComercial}</div>
              <div style="color:#64748b;font-size:10px;">${dist.distrito}, ${dist.departamento} · S/ ${(dist.precioDesde || 45).toFixed(2)}</div>
            </div>`,
            { direction: "top", offset: [0, -14], opacity: 0.98 }
          );
        }

        marker.on("click", () => {
          onSeleccionarRef.current(dist);
        });

        marker.addTo(markersLayer);
      } else {
        // Centro promedio del cluster
        const avgLat =
          grupo.items.reduce((acc, d) => acc + d.latitud, 0) / grupo.items.length;
        const avgLng =
          grupo.items.reduce((acc, d) => acc + d.longitud, 0) / grupo.items.length;

        const deptoPrincipal = grupo.items[0].departamento;
        const clusterMarker = L.marker([avgLat, avgLng], {
          icon: crearIconoCluster(grupo.items.length, primaryColor),
          zIndexOffset: 300,
        });

        clusterMarker.bindTooltip(
          `<div style="font-family:inherit;line-height:1.25;">
            <div style="font-weight:700;color:#0B304D;font-size:11.5px;">${grupo.items.length} distribuidores en ${deptoPrincipal}</div>
            <div style="color:#64748b;font-size:10px;">Haz clic para acercar</div>
          </div>`,
          { direction: "top", offset: [0, -20], opacity: 0.98 }
        );

        clusterMarker.on("click", () => {
          const bounds = L.latLngBounds(
            grupo.items.map((d) => [d.latitud, d.longitud] as [number, number])
          );
          mapa.flyToBounds(bounds, {
            padding: [60, 60],
            maxZoom: 12,
            duration: 0.85,
          });
        });

        clusterMarker.addTo(markersLayer);
      }
    });
  }, [distribuidores, distribuidorSeleccionadoId, primaryColor, zoomActual]);

  // 3. Manejo de ubicación buscada (GPS, ubigeo o distribuidor seleccionado)
  useEffect(() => {
    const mapa = mapInstanceRef.current;
    if (!mapa) return;

    if (busquedaMarkerRef.current) {
      busquedaMarkerRef.current.remove();
      busquedaMarkerRef.current = null;
    }

    if (ubicacionBuscada) {
      // No duplicar pin de usuario si coincide con el distribuidor activo
      const esMismoQueDistribuidor =
        distribuidorSeleccionadoId &&
        distribuidores.some(
          (d) =>
            d.publicId === distribuidorSeleccionadoId &&
            Math.abs(d.latitud - ubicacionBuscada.lat) < 0.0005 &&
            Math.abs(d.longitud - ubicacionBuscada.lng) < 0.0005
        );

      if (!esMismoQueDistribuidor) {
        const marker = L.marker([ubicacionBuscada.lat, ubicacionBuscada.lng], {
          icon: crearIconoBusqueda(ubicacionBuscada.etiqueta || "Ubicación fijada", primaryColor),
          zIndexOffset: 1200,
        }).addTo(mapa);
        busquedaMarkerRef.current = marker;
      }

      const zoomDestino = typeof ubicacionBuscada.zoom === "number" ? ubicacionBuscada.zoom : 13;
      mapa.flyTo([ubicacionBuscada.lat, ubicacionBuscada.lng], zoomDestino, { duration: 1.0 });
    }
  }, [ubicacionBuscada, primaryColor, distribuidorSeleccionadoId, distribuidores]);

  // Re-encuadrar todo el mapa a nivel nacional
  const handleVerTodoPeru = () => {
    const mapa = mapInstanceRef.current;
    if (!mapa) return;
    mapa.flyTo([-9.19, -75.015], 5.7, { duration: 1.0 });
  };

  return (
    <div className="relative isolate z-0 w-full h-full min-h-[420px]">
      <div ref={mapContainerRef} className="w-full h-full overflow-hidden z-0" />

      {/* Botón Flotante para Re-encuadrar todo el Perú */}
      <div
        className={`absolute right-3 z-[400] flex flex-col gap-2 ${
          desplazarControlesTop ? "top-[62px]" : "top-3"
        }`}
      >
        <button
          type="button"
          onClick={handleVerTodoPeru}
          className="h-8 px-3 bg-white hover:bg-slate-50 text-[#0B304D] border border-slate-200 text-[11px] font-semibold rounded-lg shadow-sm transition flex items-center gap-1.5 cursor-pointer hover:border-primary"
          title="Ver todo el territorio nacional de Perú"
        >
          <Compass className="w-3.5 h-3.5 text-primary shrink-0" />
          <span>Ver todo el Perú</span>
        </button>
      </div>
    </div>
  );
}
