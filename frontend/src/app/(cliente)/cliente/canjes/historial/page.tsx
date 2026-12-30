"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Gift,
  Search,
  CheckCircle2,
  Clock,
  Truck,
  X,
  MapPin,
  Sparkles,
  Ticket,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  ShieldCheck,
  RefreshCw,
  ShoppingBag,
  MessageCircle,
  Plus,
  Store,
  History,
} from "lucide-react";
import {
  CanjePedidoCliente,
  obtenerHistorialCanjes,
  STORAGE_KEY_CANJES_PEDIDOS,
  obtenerSaldoPuntosOverride,
} from "../carrito-canjes";
import { fidelizacionApi } from "@/librerias/api/fidelizacion.api";

const CANJES_FALLBACK: CanjePedidoCliente[] = [
  {
    id: "CNJ-2026-084",
    codigoCupon: "VALE10GAS-4821",
    fecha: "2026-10-20 08:30",
    cliente: {
      nombre: "Juan Carlos Pérez Gómez",
      documento: "45892147",
      telefono: "987654321",
      distrito: "Los Olivos",
      direccion: "Av. Antúnez de Mayolo 1234, Los Olivos",
      email: "cliente@pidegas.pe",
    },
    premio: {
      id: "zp-01",
      nombre: "Vale de Descuento S/ 10.00 en Balón de Gas",
      categoria: "GAS_VALES",
      marca: "RappiGas",
      imagen: "/products/balon-10kg-premium.png",
      puntos: 80,
      valorSoles: 10.0,
    },
    estado: "EN_CURSO",
    distribuidorAsignado: "Solgas Los Olivos",
    repartidor: "Carlos Mendoza (Moto Torito #04)",
    fechaEntregaEstimada: "Hoy en transcurso del día",
    observaciones: "Vale digital aplicable en compras de balones en tienda.",
  },
  {
    id: "CNJ-2026-082",
    codigoCupon: "RECORDANTIAD-3310",
    fecha: "2026-10-18 11:15",
    cliente: {
      nombre: "Juan Carlos Pérez Gómez",
      documento: "45892147",
      telefono: "987654321",
      distrito: "Los Olivos",
      direccion: "Av. Antúnez de Mayolo 1234, Los Olivos",
      email: "cliente@pidegas.pe",
    },
    premio: {
      id: "zp-16",
      nombre: "Sartén Record Antiadherente Granito 24cm Tapa Vidrio",
      categoria: "COCINA_MENAJE",
      marca: "Record",
      imagen: "/products/03.png",
      puntos: 220,
      valorSoles: 69.9,
    },
    estado: "ENTREGADO",
    distribuidorAsignado: "Almacén Central RappiGas Lima",
    repartidor: "Luis Ramos (Furgón #02)",
    fechaEntregaEstimada: "19 Oct 2026",
    fechaEntregaReal: "19 Oct 2026 15:30",
    observaciones: "Entregado a conformidad con precinto y empaque original.",
  },
];

type FiltroEstadoCanje = "TODOS" | "EN_CURSO" | "ENTREGADO" | "PENDIENTE";

export default function HistorialCanjesClientePage() {
  const [canjes, setCanjes] = useState<CanjePedidoCliente[]>([]);
  const [cargando, setCargando] = useState(true);
  const [puntosDisponibles, setPuntosDisponibles] = useState<number>(0);

  // Filtros
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<FiltroEstadoCanje>("TODOS");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Copiado de Cupones
  const [copiadoId, setCopiadoId] = useState<string | null>(null);

  const cargarHistorial = useCallback(async () => {
    setCargando(true);
    try {
      // Sincronizar saldo real de billetera (fallback a override local si existe)
      const billetera = await fidelizacionApi.obtenerBilletera().catch(() => null);
      if (billetera && typeof billetera.saldoPuntos === "number") {
        setPuntosDisponibles(billetera.saldoPuntos);
      } else {
        const override = obtenerSaldoPuntosOverride();
        setPuntosDisponibles(override ?? 0);
      }

      const lista = obtenerHistorialCanjes();
      if (lista && lista.length > 0) {
        setCanjes(lista);
      } else {
        if (typeof window !== "undefined") {
          localStorage.setItem(
            STORAGE_KEY_CANJES_PEDIDOS,
            JSON.stringify(CANJES_FALLBACK)
          );
        }
        setCanjes(CANJES_FALLBACK);
      }
    } catch {
      setCanjes(CANJES_FALLBACK);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarHistorial();

    const handleSync = () => cargarHistorial();
    window.addEventListener("nuevo_canje_registrado", handleSync);
    window.addEventListener("puntos_actualizados", handleSync);
    window.addEventListener("storage", handleSync);

    return () => {
      window.removeEventListener("nuevo_canje_registrado", handleSync);
      window.removeEventListener("puntos_actualizados", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, [cargarHistorial]);

  const estadisticas = useMemo(() => {
    const total = canjes.length;
    const enCurso = canjes.filter((c) => c.estado === "EN_CURSO").length;
    const entregados = canjes.filter((c) => c.estado === "ENTREGADO").length;
    const pendientes = canjes.filter((c) => c.estado === "PENDIENTE").length;
    const totalPuntos = canjes.reduce(
      (acc, c) => acc + (c.premio.puntos || 0),
      0
    );

    return { total, enCurso, entregados, pendientes, totalPuntos };
  }, [canjes]);

  const canjesFiltrados = useMemo(() => {
    return canjes.filter((c) => {
      if (filtro === "EN_CURSO" && c.estado !== "EN_CURSO") return false;
      if (filtro === "ENTREGADO" && c.estado !== "ENTREGADO") return false;
      if (filtro === "PENDIENTE" && c.estado !== "PENDIENTE") return false;

      if (busqueda.trim()) {
        const q = busqueda.toLowerCase().trim();
        const coincideId = c.id.toLowerCase().includes(q);
        const coincidePremio = c.premio.nombre.toLowerCase().includes(q);
        const coincideMarca = c.premio.marca.toLowerCase().includes(q);
        const coincideCupon = c.codigoCupon.toLowerCase().includes(q);
        const coincideDist = c.distribuidorAsignado.toLowerCase().includes(q);
        if (
          !coincideId &&
          !coincidePremio &&
          !coincideMarca &&
          !coincideCupon &&
          !coincideDist
        ) {
          return false;
        }
      }

      return true;
    });
  }, [canjes, filtro, busqueda]);

  const handleCopiarCupon = (
    codigo: string,
    id: string,
    e?: React.MouseEvent
  ) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(codigo);
    setCopiadoId(id);
    setTimeout(() => setCopiadoId(null), 2000);
  };

  const getPasoProgreso = (estado: string) => {
    switch (estado) {
      case "PENDIENTE":
        return 1;
      case "EN_CURSO":
        return 3;
      case "ENTREGADO":
        return 4;
      default:
        return 2;
    }
  };

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case "EN_CURSO":
        return {
          label: "En Reparto",
          sublabel: "Premio rumbo a tu puerta",
          cls: "bg-primary/10 text-primary border-primary/30",
          dot: "bg-primary animate-pulse",
          bar: "bg-primary",
        };
      case "ENTREGADO":
        return {
          label: "Entregado",
          sublabel: "Entregado a conformidad",
          cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
          dot: "bg-emerald-500",
          bar: "bg-emerald-500",
        };
      case "PENDIENTE":
      default:
        return {
          label: "Pendiente",
          sublabel: "En preparación de almacén",
          cls: "bg-amber-50 text-amber-800 border-amber-200",
          dot: "bg-amber-500",
          bar: "bg-amber-500",
        };
    }
  };

  const getWhatsAppLink = (canje: CanjePedidoCliente) => {
    const msg = encodeURIComponent(
      `¡Hola! Quisiera consultar sobre el estado de mi canje de fidelidad #${canje.id} (${canje.premio.nombre}) en RappiGas.`
    );
    return `https://wa.me/51987654321?text=${msg}`;
  };

  const tabsFiltro: {
    id: FiltroEstadoCanje;
    label: string;
    count: number;
    show?: boolean;
  }[] = [
    { id: "TODOS", label: "Todos", count: estadisticas.total, show: true },
    {
      id: "EN_CURSO",
      label: "En reparto",
      count: estadisticas.enCurso,
      show: true,
    },
    {
      id: "ENTREGADO",
      label: "Entregados",
      count: estadisticas.entregados,
      show: true,
    },
    {
      id: "PENDIENTE",
      label: "Pendientes",
      count: estadisticas.pendientes,
      show: estadisticas.pendientes > 0,
    },
  ];

  return (
    <div className="w-full px-3 sm:px-5 lg:px-6 py-4 space-y-4 text-xs text-slate-800">
      {/* =====================================================================
          1. CABECERA LIMPIA (ADAPTADA AL COLOR PRIMARIO Y --RADIUS)
      ===================================================================== */}
      <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] px-4 py-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Gift className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-950 m-0 leading-tight">
                Historial de Canjes
              </h1>
              {estadisticas.enCurso > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  <span>{estadisticas.enCurso} en reparto</span>
                </span>
              )}
            </div>
            <p className="text-[11.5px] text-slate-500 m-0 mt-0.5 truncate">
              Seguimiento de premios canjeados, entrega a domicilio y cupones digitales
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={cargarHistorial}
            disabled={cargando}
            className="w-9 h-9 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-700 flex items-center justify-center transition cursor-pointer"
            title="Actualizar historial"
            aria-label="Actualizar historial"
          >
            <RefreshCw className={`w-4 h-4 ${cargando ? "animate-spin" : ""}`} />
          </button>

          <Link
            href="/cliente/puntos"
            className="h-9 px-3.5 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-800 font-bold text-xs inline-flex items-center gap-1.5 transition"
          >
            <History className="w-3.5 h-3.5 text-primary" />
            <span>Mis Puntos ({puntosDisponibles.toLocaleString()})</span>
          </Link>

          <Link
            href="/cliente/canjes"
            className="h-9 px-4 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-xs inline-flex items-center gap-1.5 transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Canjear Premio</span>
          </Link>
        </div>
      </div>

      {/* =====================================================================
          2. 4 TARJETAS KPI COHESIVAS
      ===================================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Canjes */}
        <button
          type="button"
          onClick={() => setFiltro("TODOS")}
          className={`bg-white rounded-lg border p-3.5 sm:p-4 text-left transition flex items-center justify-between gap-2 cursor-pointer ${
            filtro === "TODOS"
              ? "border-primary ring-2 ring-primary/15 shadow-sm"
              : "border-slate-200/80 hover:border-slate-300 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
          }`}
        >
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block">
              Total canjes
            </span>
            <span className="text-xl sm:text-2xl font-black text-slate-950 font-mono block leading-tight">
              {estadisticas.total}
            </span>
            <span className="text-[11px] text-slate-500 block truncate">
              {estadisticas.entregados} entregados · {estadisticas.enCurso} en reparto
            </span>
          </div>
          <div className="w-10 h-10 rounded-md bg-[#F5F6F8] text-slate-700 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-4.5 h-4.5" />
          </div>
        </button>

        {/* En Reparto */}
        <button
          type="button"
          onClick={() => setFiltro("EN_CURSO")}
          className={`bg-white rounded-lg border p-3.5 sm:p-4 text-left transition flex items-center justify-between gap-2 cursor-pointer ${
            filtro === "EN_CURSO"
              ? "border-primary ring-2 ring-primary/15 shadow-sm"
              : "border-slate-200/80 hover:border-slate-300 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
          }`}
        >
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <span>En reparto</span>
              {estadisticas.enCurso > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              )}
            </span>
            <span className="text-xl sm:text-2xl font-black text-primary font-mono block leading-tight">
              {estadisticas.enCurso}
            </span>
            <span className="text-[11px] text-slate-500 block truncate">
              {estadisticas.enCurso > 0
                ? "Seguimiento en vivo"
                : "Sin canjes en camino"}
            </span>
          </div>
          <div className="w-10 h-10 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Truck className="w-4.5 h-4.5" />
          </div>
        </button>

        {/* Entregados */}
        <button
          type="button"
          onClick={() => setFiltro("ENTREGADO")}
          className={`bg-white rounded-lg border p-3.5 sm:p-4 text-left transition flex items-center justify-between gap-2 cursor-pointer ${
            filtro === "ENTREGADO"
              ? "border-primary ring-2 ring-primary/15 shadow-sm"
              : "border-slate-200/80 hover:border-slate-300 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
          }`}
        >
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block">
              Entregados
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-700 font-mono block leading-tight">
              {estadisticas.entregados}
            </span>
            <span className="text-[11px] text-slate-500 block truncate">
              Completados a conformidad
            </span>
          </div>
          <div className="w-10 h-10 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4.5 h-4.5" />
          </div>
        </button>

        {/* Puntos Canjeados */}
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-3.5 sm:p-4 flex items-center justify-between gap-2">
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block">
              Puntos canjeados
            </span>
            <span className="text-xl sm:text-2xl font-black text-slate-950 font-mono block leading-tight">
              {estadisticas.totalPuntos.toLocaleString()}
            </span>
            <span className="text-[11px] text-primary font-semibold block truncate">
              Saldo actual: {puntosDisponibles.toLocaleString()} PTS
            </span>
          </div>
          <div className="w-10 h-10 rounded-md bg-[#F5F6F8] text-primary flex items-center justify-center shrink-0">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
        </div>
      </div>

      {/* =====================================================================
          3. FILTROS EN UNA SOLA LÍNEA + BUSCADOR
      ===================================================================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabsFiltro
            .filter((t) => t.show)
            .map((tab) => {
              const activo = filtro === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFiltro(tab.id)}
                  className={`h-9 px-3.5 rounded-md text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition cursor-pointer ${
                    activo
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-950"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`min-w-[20px] h-5 px-1.5 rounded-md text-[10.5px] font-mono font-bold inline-flex items-center justify-center ${
                      activo
                        ? "bg-white/20 text-primary-foreground"
                        : "bg-[#F5F6F8] text-slate-500"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar código, premio, marca o cupón..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ paddingLeft: "36px" }}
            className="w-full h-9 pr-8 text-xs rounded-md bg-white border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition text-slate-900 placeholder:text-slate-400"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => setBusqueda("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Limpiar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          4. LISTADO DE CANJES EN TARJETAS LIMPIAS (WEB + MÓVIL)
      ===================================================================== */}
      {cargando ? (
        <div className="bg-white rounded-lg border border-slate-200/80 p-12 flex items-center justify-center gap-3 text-slate-500">
          <RefreshCw className="w-5 h-5 text-primary animate-spin" />
          <span className="text-xs font-semibold">
            Cargando tu historial de canjes...
          </span>
        </div>
      ) : canjesFiltrados.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200/80 p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-md bg-[#F5F6F8] text-primary flex items-center justify-center mx-auto">
            <Gift className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-black text-sm text-slate-950 m-0">
              No se encontraron canjes
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto m-0">
              {busqueda
                ? "No hay canjes que coincidan con tu búsqueda."
                : "Aún no tienes premios canjeados en esta categoría."}
            </p>
          </div>
          <div className="pt-1">
            {busqueda || filtro !== "TODOS" ? (
              <button
                type="button"
                onClick={() => {
                  setBusqueda("");
                  setFiltro("TODOS");
                }}
                className="h-9 px-4 rounded-md bg-[#F5F6F8] hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
              >
                Ver todos los canjes
              </button>
            ) : (
              <Link
                href="/cliente/canjes"
                className="h-9 px-5 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-xs inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Explorar Premios</span>
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {canjesFiltrados.map((canje) => {
            const isExpanded = expandedId === canje.id;
            const paso = getPasoProgreso(canje.estado);
            const badge = getEstadoBadge(canje.estado);

            return (
              <article
                key={canje.id}
                className={`bg-white rounded-lg border transition-all overflow-hidden ${
                  canje.estado === "EN_CURSO"
                    ? "border-primary/60 ring-2 ring-primary/10 shadow-sm"
                    : isExpanded
                    ? "border-primary/50 shadow-sm"
                    : "border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:border-slate-300"
                }`}
              >
                {/* RESUMEN CLICABLE */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : canje.id)}
                  className="p-4 sm:px-5 cursor-pointer hover:bg-slate-50/50 transition select-none"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center gap-3.5 lg:gap-5">
                    {/* IZQUIERDA: Imagen + Datos del premio */}
                    <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                      <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-md bg-[#F5F6F8] border border-slate-200/60 p-1.5 flex items-center justify-center shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={canje.premio.imagen}
                          alt={canje.premio.nombre}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              "/products/balon-10kg-premium.png";
                          }}
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between lg:justify-start gap-2 flex-wrap">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono font-black text-xs text-slate-950">
                              #{canje.id}
                            </span>
                            <span className="text-[11px] text-slate-400 flex items-center gap-1 whitespace-nowrap">
                              <Clock className="w-3 h-3 shrink-0" />
                              {canje.fecha}
                            </span>
                            <span className="hidden sm:inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#F5F6F8] text-slate-600">
                              {canje.premio.marca}
                            </span>
                          </div>

                          <span
                            className={`lg:hidden inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10.5px] font-bold border shrink-0 ${badge.cls}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}
                            />
                            {badge.label}
                          </span>
                        </div>

                        <h3
                          className="text-[13px] sm:text-sm font-bold text-slate-900 truncate m-0"
                          title={canje.premio.nombre}
                        >
                          {canje.premio.nombre}
                        </h3>

                        <div className="flex items-center flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                            <Store className="w-3 h-3 text-primary shrink-0" />
                            <span className="truncate max-w-[180px] sm:max-w-none">
                              {canje.distribuidorAsignado}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1 min-w-0">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate max-w-[200px] sm:max-w-[260px]">
                              {canje.cliente.direccion}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* CENTRO DESKTOP: Estado + barra 4 pasos */}
                    <div className="hidden lg:flex flex-col gap-1.5 w-[200px] shrink-0">
                      <div>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${badge.cls}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}
                          />
                          <span>{badge.label}</span>
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 truncate">
                        {badge.sublabel}
                      </span>
                      <div className="grid grid-cols-4 gap-1 pt-0.5">
                        {[1, 2, 3, 4].map((step) => (
                          <span
                            key={step}
                            className={`h-1 rounded-sm ${
                              paso >= step ? badge.bar : "bg-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* DERECHA: Puntos + Cupón copiable + Chevron */}
                    <div className="flex items-center justify-between lg:justify-end gap-3 sm:gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
                      <div className="text-left lg:text-right">
                        <div className="flex items-baseline gap-1 lg:justify-end">
                          <span className="text-sm sm:text-[15px] font-black text-slate-950 font-mono leading-none">
                            {canje.premio.puntos.toLocaleString()}
                          </span>
                          <span className="text-[10px] font-extrabold text-primary">
                            PTS
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
                          Ref. S/ {canje.premio.valorSoles.toFixed(2)}
                        </span>
                      </div>

                      {/* Cupón digital 1-clic */}
                      <button
                        type="button"
                        onClick={(e) =>
                          handleCopiarCupon(canje.codigoCupon, canje.id, e)
                        }
                        className="h-8 px-2.5 rounded-md bg-amber-50 hover:bg-amber-100 border border-amber-200/90 text-amber-900 inline-flex items-center gap-1.5 transition cursor-pointer max-w-[165px]"
                        title="Copiar cupón digital"
                      >
                        <Ticket className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span className="font-mono font-black text-[11px] truncate">
                          {canje.codigoCupon}
                        </span>
                        {copiadoId === canje.id ? (
                          <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                        ) : (
                          <Copy className="w-3 h-3 text-amber-600/70 shrink-0" />
                        )}
                      </button>

                      <button
                        type="button"
                        aria-label={
                          isExpanded ? "Ocultar detalles" : "Ver detalles"
                        }
                        className={`w-8 h-8 rounded-md flex items-center justify-center transition cursor-pointer shrink-0 ${
                          isExpanded
                            ? "bg-primary text-primary-foreground"
                            : "bg-[#F5F6F8] text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* DETALLE EXPANDIBLE */}
                {isExpanded && (
                  <div className="px-4 sm:px-5 py-4 bg-[#F8F9FB] border-t border-slate-200/70 space-y-4 animate-in fade-in duration-150">
                    {/* Seguimiento 4 pasos */}
                    <div className="bg-white rounded-lg border border-slate-200/80 p-4 space-y-3">
                      <div className="grid grid-cols-4 gap-2">
                        {[
                          { num: 1, label: "Recibido" },
                          { num: 2, label: "Empacado" },
                          { num: 3, label: "En reparto" },
                          { num: 4, label: "Entregado" },
                        ].map((st) => {
                          const completado = paso >= st.num;
                          const actual = paso === st.num;
                          return (
                            <div
                              key={st.num}
                              className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-2 text-center sm:text-left"
                            >
                              <span
                                className={`w-6 h-6 rounded-md flex items-center justify-center text-[10.5px] font-black shrink-0 ${
                                  completado
                                    ? st.num === 4
                                      ? "bg-emerald-600 text-white"
                                      : "bg-primary text-primary-foreground"
                                    : "bg-slate-100 text-slate-400"
                                } ${actual && st.num < 4 ? "ring-4 ring-primary/15" : ""}`}
                              >
                                {completado && st.num < paso ? (
                                  <Check className="w-3.5 h-3.5" />
                                ) : (
                                  st.num
                                )}
                              </span>
                              <span
                                className={`text-[11px] font-bold leading-tight ${
                                  completado ? "text-slate-900" : "text-slate-400"
                                }`}
                              >
                                {st.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="w-full bg-slate-100 h-1.5 rounded-sm overflow-hidden">
                        <div
                          style={{ width: `${(paso / 4) * 100}%` }}
                          className={`h-full rounded-sm transition-all duration-300 ${
                            paso === 4 ? "bg-emerald-500" : "bg-primary"
                          }`}
                        />
                      </div>
                    </div>

                    {/* 3 Bloques Balanceados */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      {/* Bloque 1: Entrega y Destinatario */}
                      <div className="bg-white rounded-lg border border-slate-200/80 p-4 flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-primary" />
                            Entrega y destinatario
                          </span>
                          <p className="text-xs font-bold text-slate-900 leading-snug m-0">
                            {canje.cliente.direccion}
                          </p>
                          <div className="text-[11px] text-slate-500 space-y-0.5">
                            <p className="m-0">
                              Titular:{" "}
                              <strong className="text-slate-800">
                                {canje.cliente.nombre}
                              </strong>
                            </p>
                            <p className="m-0">
                              DNI: {canje.cliente.documento} · Tel:{" "}
                              {canje.cliente.telefono}
                            </p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[10.5px] text-slate-500">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>Entrega verificada Club RappiPuntos</span>
                        </div>
                      </div>

                      {/* Bloque 2: Distribuidor y Soporte */}
                      <div className="bg-white rounded-lg border border-slate-200/80 p-4 flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                            <Truck className="w-3.5 h-3.5 text-primary" />
                            Despacho y repartidor
                          </span>
                          <p className="text-xs font-bold text-slate-900 m-0">
                            {canje.distribuidorAsignado}
                          </p>
                          <div className="text-[11px] text-slate-500 space-y-0.5">
                            <p className="m-0">
                              Repartidor:{" "}
                              <strong className="text-slate-800">
                                {canje.repartidor}
                              </strong>
                            </p>
                            <p className="m-0">
                              {canje.fechaEntregaReal
                                ? `Entregado: ${canje.fechaEntregaReal}`
                                : `Estimado: ${canje.fechaEntregaEstimada}`}
                            </p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100">
                          <a
                            href={getWhatsAppLink(canje)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-8 px-3 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold inline-flex items-center gap-1.5 transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Consultar por WhatsApp</span>
                          </a>
                        </div>
                      </div>

                      {/* Bloque 3: Cupón Digital y Observaciones */}
                      <div className="bg-white rounded-lg border border-slate-200/80 p-4 flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                            <Ticket className="w-3.5 h-3.5 text-primary" />
                            Cupón digital
                          </span>
                          <div className="rounded-md bg-amber-50/80 border border-amber-200 p-2.5 flex items-center justify-between gap-2">
                            <span className="font-mono font-black text-amber-950 text-xs truncate">
                              {canje.codigoCupon}
                            </span>
                            <button
                              type="button"
                              onClick={(e) =>
                                handleCopiarCupon(canje.codigoCupon, canje.id, e)
                              }
                              className="h-7 px-2.5 rounded-md bg-white hover:bg-amber-100 border border-amber-200 text-amber-900 text-[11px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer transition"
                            >
                              {copiadoId === canje.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  <span>Copiado</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copiar</span>
                                </>
                              )}
                            </button>
                          </div>
                          <p className="text-[10.5px] text-slate-500 m-0">
                            Presenta este código al repartidor o aplícalo en la tienda.
                          </p>
                        </div>

                        {canje.observaciones && (
                          <div className="text-[10.5px] text-slate-600 bg-[#F8F9FB] p-2 rounded-md border border-slate-100">
                            <strong className="text-slate-800">Nota:</strong>{" "}
                            {canje.observaciones}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
