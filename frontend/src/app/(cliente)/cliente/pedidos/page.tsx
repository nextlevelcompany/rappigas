"use client";

import React, { useEffect, useState, useTransition, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  pedidosApi,
  PedidoDetalle,
} from "@/librerias/api/pedidos.api";
import { pedidosSocket, EventoPedidoSocket } from "@/librerias/websocket/pedidos-socket";
import {
  Plus,
  ShieldCheck,
  MapPin,
  RefreshCw,
  Phone,
  Search,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  CreditCard,
  Truck,
  Clock,
  TrendingUp,
  Store,
  CheckCircle2,
  MessageCircle,
  Scale,
  Copy,
  Check,
  X,
  AlertTriangle,
  Package,
} from "lucide-react";
import { RoleGuardAlert } from "@/components/auth/role-guard-alert";

type FiltroEstado = "TODOS" | "ACTIVOS" | "ENTREGADOS" | "CANCELADOS";

export default function MisPedidosClientePage() {
  const [pedidos, setPedidos] = useState<PedidoDetalle[]>([]);
  const [filtro, setFiltro] = useState<FiltroEstado>("TODOS");
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [pinCopiadoId, setPinCopiadoId] = useState<string | null>(null);
  const [pedidoACancelar, setPedidoACancelar] = useState<PedidoDetalle | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [errorPermisos, setErrorPermisos] = useState<string | null>(null);

  const cargarMisPedidos = useCallback(async () => {
    try {
      setCargando(true);
      setErrorPermisos(null);
      const res = await pedidosApi.listarMisPedidos(0, 50);
      setPedidos(res.content || []);
    } catch (err: any) {
      if (err?.status === 403 || err?.message?.includes("permisos")) {
        setErrorPermisos(
          "Acceso restringido: Esta vista requiere permisos de Cliente Hogar (CLIENTE)."
        );
      }
      setPedidos([]);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarMisPedidos();
  }, [cargarMisPedidos]);

  // Suscripción WebSocket para actualizaciones en vivo
  useEffect(() => {
    pedidosSocket.iniciar();

    const pedidosActivos = pedidos.filter(
      (p) =>
        p.estado === "PENDIENTE" ||
        p.estado === "CONFIRMADO" ||
        p.estado === "ASIGNADO" ||
        p.estado === "EN_CAMINO"
    );

    const cleanupFns = pedidosActivos.map((p) =>
      pedidosSocket.suscribirPedido(p.publicId, (evento: EventoPedidoSocket) => {
        setPedidos((prev) =>
          prev.map((item) =>
            item.publicId === evento.pedido.publicId ? evento.pedido : item
          )
        );
      })
    );

    return () => {
      cleanupFns.forEach((fn) => fn());
    };
  }, [pedidos]);

  const confirmarCancelacion = () => {
    if (!pedidoACancelar) return;
    const publicId = pedidoACancelar.publicId;
    setErrorAccion(null);
    startTransition(async () => {
      try {
        const actualizado = await pedidosApi.cancelarMiPedido(publicId);
        setPedidos((prev) =>
          prev.map((p) => (p.publicId === actualizado.publicId ? actualizado : p))
        );
        setPedidoACancelar(null);
      } catch (err: unknown) {
        setErrorAccion(
          err instanceof Error ? err.message : "Error al cancelar el pedido"
        );
      }
    });
  };

  const copiarPin = (publicId: string, pin: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(pin);
    setPinCopiadoId(publicId);
    setTimeout(() => setPinCopiadoId(null), 1800);
  };

  // Estadísticas dinámicas
  const estadisticas = useMemo(() => {
    const total = pedidos.length;
    const activos = pedidos.filter((p) =>
      ["PENDIENTE", "CONFIRMADO", "ASIGNADO", "EN_CAMINO"].includes(p.estado)
    ).length;
    const entregados = pedidos.filter((p) => p.estado === "ENTREGADO").length;
    const cancelados = pedidos.filter((p) => p.estado === "CANCELADO").length;

    const gasto = pedidos
      .filter((p) => p.estado !== "CANCELADO")
      .reduce((acc, p) => acc + Number(p.total || 0), 0);

    const balones = pedidos
      .filter((p) => p.estado !== "CANCELADO")
      .reduce(
        (acc, p) =>
          acc + (p.items?.reduce((sum, it) => sum + (it.cantidad || 0), 0) || 0),
        0
      );

    const conteoEmpresas: Record<string, { nombre: string; count: number }> = {};
    pedidos.forEach((p) => {
      if (p.nombreEmpresa && p.estado !== "CANCELADO") {
        if (!conteoEmpresas[p.nombreEmpresa]) {
          conteoEmpresas[p.nombreEmpresa] = { nombre: p.nombreEmpresa, count: 0 };
        }
        conteoEmpresas[p.nombreEmpresa].count += 1;
      }
    });

    const empresasOrdenadas = Object.values(conteoEmpresas).sort(
      (a, b) => b.count - a.count
    );
    const favorita = empresasOrdenadas.length > 0 ? empresasOrdenadas[0] : null;

    return {
      total,
      activos,
      entregados,
      cancelados,
      gasto,
      balones,
      favorita: favorita ? favorita.nombre : "Sin registrar",
      favoritaConteo: favorita ? favorita.count : 0,
    };
  }, [pedidos]);

  // Resolver imagen del balón / accesorio (prioriza .png existentes)
  const obtenerImagenItem = (item: {
    imagenUrl?: string;
    tipoGas?: string;
    tipoValvula?: string;
    nombreProducto?: string;
  }): string => {
    if (item.imagenUrl && item.imagenUrl.trim() !== "") {
      const url = item.imagenUrl.trim();
      if (url.startsWith("/api/v1/archivos/ver/")) {
        return `http://localhost:8080${url}`;
      }
      return url;
    }
    const nombre = (item.nombreProducto || "").toLowerCase();
    const tipoGas = (item.tipoGas || "").toUpperCase();
    const tipoValvula = (item.tipoValvula || "").toUpperCase();

    if (tipoGas === "GLP_45KG" || nombre.includes("45kg") || nombre.includes("45 kg")) {
      return "/products/balon-45kg-industrial.png";
    }
    if (tipoGas === "GLP_15KG" || nombre.includes("15kg") || nombre.includes("15 kg")) {
      return "/products/balon-15kg-premium.png";
    }
    if (tipoValvula === "ROSCA" || nombre.includes("rosca")) {
      return "/products/balon-10kg-rosca.png";
    }
    if (
      tipoGas === "VALVULA_ACCESORIO" ||
      nombre.includes("regulador") ||
      nombre.includes("valvula") ||
      nombre.includes("válvula")
    ) {
      return "/products/regulador-manometro.svg";
    }
    return "/products/balon-10kg-premium.png";
  };

  const pedidosFiltrados = useMemo(() => {
    return pedidos.filter((p) => {
      if (filtro === "ACTIVOS") {
        if (!["PENDIENTE", "CONFIRMADO", "ASIGNADO", "EN_CAMINO"].includes(p.estado)) {
          return false;
        }
      } else if (filtro === "ENTREGADOS") {
        if (p.estado !== "ENTREGADO") return false;
      } else if (filtro === "CANCELADOS") {
        if (p.estado !== "CANCELADO") return false;
      }

      if (busqueda.trim()) {
        const q = busqueda.toLowerCase().trim();
        const coincideCod = p.publicId.toLowerCase().includes(q);
        const coincideEmp = p.nombreEmpresa?.toLowerCase().includes(q);
        const coincideProd = p.items?.some((it) =>
          it.nombreProducto?.toLowerCase().includes(q)
        );
        const coincidePin = p.codigoConfirmacion?.includes(q);
        const coincideDir = p.direccionEntrega?.toLowerCase().includes(q);
        if (
          !coincideCod &&
          !coincideEmp &&
          !coincideProd &&
          !coincidePin &&
          !coincideDir
        ) {
          return false;
        }
      }

      return true;
    });
  }, [pedidos, filtro, busqueda]);

  const getPasoProgreso = (estado: string) => {
    switch (estado) {
      case "PENDIENTE":
        return 1;
      case "CONFIRMADO":
      case "ASIGNADO":
        return 2;
      case "EN_CAMINO":
        return 3;
      case "ENTREGADO":
        return 4;
      default:
        return 0;
    }
  };

  const getEstadoBadge = (estado: string) => {
    switch (estado) {
      case "PENDIENTE":
        return {
          label: "Pendiente",
          sublabel: "Esperando confirmación",
          cls: "bg-amber-50 text-amber-800 border-amber-200",
          dot: "bg-amber-500",
          bar: "bg-amber-500",
        };
      case "CONFIRMADO":
        return {
          label: "Confirmado",
          sublabel: "Preparando tu balón",
          cls: "bg-sky-50 text-sky-800 border-sky-200",
          dot: "bg-sky-500",
          bar: "bg-sky-500",
        };
      case "ASIGNADO":
        return {
          label: "Asignado",
          sublabel: "Repartidor en camino al local",
          cls: "bg-indigo-50 text-indigo-800 border-indigo-200",
          dot: "bg-indigo-500",
          bar: "bg-indigo-500",
        };
      case "EN_CAMINO":
        return {
          label: "En Camino",
          sublabel: "Repartidor rumbo a tu puerta",
          cls: "bg-primary/10 text-primary border-primary/30",
          dot: "bg-primary animate-pulse",
          bar: "bg-primary",
        };
      case "ENTREGADO":
        return {
          label: "Entregado",
          sublabel: "Entregado con éxito",
          cls: "bg-emerald-50 text-emerald-800 border-emerald-200",
          dot: "bg-emerald-500",
          bar: "bg-emerald-500",
        };
      case "CANCELADO":
      default:
        return {
          label: "Cancelado",
          sublabel: "Pedido anulado",
          cls: "bg-slate-100 text-slate-600 border-slate-200",
          dot: "bg-slate-400",
          bar: "bg-slate-300",
        };
    }
  };

  const getEnlaceWhatsApp = (telefono: string, codigoPedido: string) => {
    const tel = telefono.replace(/\D/g, "");
    const numeroFinal = tel.length === 9 ? `51${tel}` : tel;
    const msg = encodeURIComponent(
      `¡Hola! Quisiera consultar sobre el estado de mi pedido de gas #${codigoPedido
        .substring(0, 8)
        .toUpperCase()} en RappiGas.`
    );
    return `https://wa.me/${numeroFinal}?text=${msg}`;
  };

  const tabsFiltro: { id: FiltroEstado; label: string; count: number; show?: boolean }[] = [
    { id: "TODOS", label: "Todos", count: estadisticas.total, show: true },
    { id: "ACTIVOS", label: "En curso", count: estadisticas.activos, show: true },
    { id: "ENTREGADOS", label: "Entregados", count: estadisticas.entregados, show: true },
    {
      id: "CANCELADOS",
      label: "Cancelados",
      count: estadisticas.cancelados,
      show: estadisticas.cancelados > 0,
    },
  ];

  return (
    <div className="w-full px-3 sm:px-5 lg:px-6 py-4 space-y-4 text-xs text-slate-800">
      {errorPermisos && (
        <RoleGuardAlert
          rolRequerido="CLIENTE"
          mensaje={errorPermisos}
          onExito={cargarMisPedidos}
        />
      )}

      {/* =====================================================================
          1. CABECERA LIMPIA Y MODERNA (SIN GRADIENTES NARANJA/ÁMBAR)
      ===================================================================== */}
      <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-950 m-0 leading-tight">
                Mis Pedidos
              </h1>
              {estadisticas.activos > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-sm bg-primary animate-pulse" />
                  {estadisticas.activos}{" "}
                  {estadisticas.activos === 1 ? "en curso" : "en curso"}
                </span>
              )}
            </div>
            <p className="text-[11.5px] text-slate-500 m-0 mt-0.5 truncate">
              Seguimiento en vivo, código PIN de entrega e historial de balones
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={cargarMisPedidos}
            disabled={cargando}
            className="w-9 h-9 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-700 flex items-center justify-center transition cursor-pointer"
            title="Actualizar pedidos"
            aria-label="Actualizar pedidos"
          >
            <RefreshCw className={`w-4 h-4 ${cargando ? "animate-spin" : ""}`} />
          </button>

          <Link
            href="/cliente/tienda"
            className="h-9 sm:h-10 px-4 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-xs inline-flex items-center gap-1.5 transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Pedir Balón</span>
          </Link>
        </div>
      </div>

      {/* =====================================================================
          2. RESUMEN KPI COHESIVO (2x2 MÓVIL · 4 COLS WEB)
      ===================================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total */}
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
              Total pedidos
            </span>
            <span className="text-xl sm:text-2xl font-black text-slate-950 font-mono block leading-tight">
              {estadisticas.total}
            </span>
            <span className="text-[11px] text-slate-500 block truncate">
              {estadisticas.entregados} entregados · {estadisticas.cancelados} anulados
            </span>
          </div>
          <div className="w-10 h-10 rounded-md bg-[#F5F6F8] text-slate-700 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-4.5 h-4.5" />
          </div>
        </button>

        {/* En curso */}
        <button
          type="button"
          onClick={() => setFiltro("ACTIVOS")}
          className={`bg-white rounded-lg border p-3.5 sm:p-4 text-left transition flex items-center justify-between gap-2 cursor-pointer ${
            filtro === "ACTIVOS"
              ? "border-primary ring-2 ring-primary/15 shadow-sm"
              : "border-slate-200/80 hover:border-slate-300 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
          }`}
        >
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <span>En curso</span>
              {estadisticas.activos > 0 && (
                <span className="w-1.5 h-1.5 rounded-sm bg-primary animate-pulse" />
              )}
            </span>
            <span className="text-xl sm:text-2xl font-black text-primary font-mono block leading-tight">
              {estadisticas.activos}
            </span>
            <span className="text-[11px] text-slate-500 block truncate">
              {estadisticas.activos > 0 ? "Seguimiento en vivo" : "Sin pedidos activos"}
            </span>
          </div>
          <div className="w-10 h-10 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Truck className="w-4.5 h-4.5" />
          </div>
        </button>

        {/* Total invertido */}
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-3.5 sm:p-4 flex items-center justify-between gap-2">
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block">
              Total en gas
            </span>
            <span className="text-xl sm:text-2xl font-black text-slate-950 font-mono block leading-tight">
              S/ {estadisticas.gasto.toFixed(2)}
            </span>
            <span className="text-[11px] text-slate-500 block truncate">
              {estadisticas.balones}{" "}
              {estadisticas.balones === 1 ? "balón solicitado" : "balones solicitados"}
            </span>
          </div>
          <div className="w-10 h-10 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4.5 h-4.5" />
          </div>
        </div>

        {/* Distribuidora habitual */}
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-3.5 sm:p-4 flex items-center justify-between gap-2">
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block">
              Distribuidora frecuente
            </span>
            <span
              className="text-xs sm:text-[13px] font-extrabold text-slate-950 block truncate pt-0.5"
              title={estadisticas.favorita}
            >
              {estadisticas.favorita}
            </span>
            <span className="text-[11px] text-primary font-semibold block truncate">
              {estadisticas.favoritaConteo > 0
                ? `${estadisticas.favoritaConteo} ${
                    estadisticas.favoritaConteo === 1
                      ? "pedido realizado"
                      : "pedidos realizados"
                  }`
                : "Aún sin pedidos"}
            </span>
          </div>
          <div className="w-10 h-10 rounded-md bg-[#F5F6F8] text-slate-700 flex items-center justify-center shrink-0">
            <Store className="w-4.5 h-4.5" />
          </div>
        </div>
      </div>

      {/* =====================================================================
          3. FILTROS EN UNA SOLA LÍNEA + BUSCADOR PÍLDORA
      ===================================================================== */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Tabs píldora sin saltos de línea */}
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

        {/* Buscador */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Buscar código, distribuidora, balón o PIN..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            style={{ paddingLeft: "38px" }}
            className="w-full h-9 pr-8 text-xs rounded-md bg-white border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/15 outline-none transition text-slate-900 placeholder:text-slate-400"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => setBusqueda("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-md text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
              aria-label="Limpiar búsqueda"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* =====================================================================
          4. LISTADO DE PEDIDOS (TARJETAS MODERNAS LIMPIAS WEB + MÓVIL)
      ===================================================================== */}
      {cargando ? (
        <div className="bg-white rounded-lg border border-slate-200/80 p-12 flex items-center justify-center gap-3 text-slate-500">
          <RefreshCw className="w-5 h-5 text-primary animate-spin" />
          <span className="text-xs font-semibold">Cargando tus pedidos...</span>
        </div>
      ) : pedidosFiltrados.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200/80 p-10 sm:p-12 text-center space-y-3">
          <div className="w-14 h-14 rounded-md bg-[#F5F6F8] text-primary flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="font-black text-base text-slate-950 m-0">
              No hay pedidos en esta vista
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto m-0">
              {busqueda
                ? "No encontramos coincidencias para tu búsqueda. Prueba con otro código o distribuidora."
                : "Cuando realices un pedido de gas podrás seguirlo en vivo y ver tu código PIN aquí."}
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
                className="h-9 px-5 rounded-md bg-[#F5F6F8] hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer transition"
              >
                Ver todos los pedidos
              </button>
            ) : (
              <Link
                href="/cliente/tienda"
                className="h-10 px-6 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-xs inline-flex items-center gap-1.5 shadow-xs transition"
              >
                <Plus className="w-4 h-4" />
                <span>Pedir mi primer balón</span>
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {pedidosFiltrados.map((pedido) => {
            const isExpanded = expandedId === pedido.publicId;
            const paso = getPasoProgreso(pedido.estado);
            const esCancelado = pedido.estado === "CANCELADO";
            const badge = getEstadoBadge(pedido.estado);
            const primerItem = pedido.items?.[0];
            const productosResumen = pedido.items
              ? pedido.items
                  .map((i) => `${i.cantidad}x ${i.nombreProducto}`)
                  .join(", ")
              : "Pedido de gas";

            return (
              <article
                key={pedido.publicId}
                className={`bg-white rounded-lg border transition-all overflow-hidden ${
                  pedido.estado === "EN_CAMINO"
                    ? "border-primary/60 ring-2 ring-primary/10 shadow-md"
                    : isExpanded
                    ? "border-primary/50 shadow-md"
                    : "border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:border-slate-300 hover:shadow-sm"
                }`}
              >
                {/* CUERPO RESUMEN CLICABLE */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : pedido.publicId)}
                  className="p-4 sm:px-5 sm:py-4 cursor-pointer hover:bg-slate-50/50 transition select-none"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center gap-3.5 lg:gap-5">
                    {/* IZQUIERDA: Thumbnail + Info principal */}
                    <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                      <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-lg bg-[#F5F6F8] border border-slate-200/60 p-1.5 flex items-center justify-center shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={
                            primerItem
                              ? obtenerImagenItem(primerItem)
                              : "/products/balon-10kg-premium.png"
                          }
                          alt={primerItem?.nombreProducto || "Balón de gas"}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              "/products/balon-10kg-premium.png";
                          }}
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        {/* Meta superior: Código + Fecha + Badge móvil */}
                        <div className="flex items-center justify-between lg:justify-start gap-2 flex-wrap">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-mono font-black text-xs text-slate-950">
                              #PG-{pedido.publicId.substring(0, 8).toUpperCase()}
                            </span>
                            <span className="text-[11px] text-slate-400 flex items-center gap-1 whitespace-nowrap">
                              <Clock className="w-3 h-3 shrink-0" />
                              {new Date(pedido.createdAt).toLocaleDateString([], {
                                day: "2-digit",
                                month: "2-digit",
                              })}{" "}
                              ·{" "}
                              {new Date(pedido.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>

                          {/* Estado en móvil */}
                          <span
                            className={`lg:hidden inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10.5px] font-bold border shrink-0 ${badge.cls}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-sm ${badge.dot}`} />
                            {badge.label}
                          </span>
                        </div>

                        {/* Producto */}
                        <h3
                          className="text-[13px] sm:text-sm font-bold text-slate-900 truncate m-0"
                          title={productosResumen}
                        >
                          {productosResumen}
                        </h3>

                        {/* Distribuidora y dirección */}
                        <div className="flex items-center flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                            <Store className="w-3 h-3 text-primary shrink-0" />
                            <span className="truncate max-w-[180px] sm:max-w-none">
                              {pedido.nombreEmpresa}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1 min-w-0">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate max-w-[200px] sm:max-w-[260px]">
                              {pedido.direccionEntrega}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* CENTRO DESKTOP: Estado + mini progreso */}
                    <div className="hidden lg:flex flex-col gap-1.5 w-[210px] shrink-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-bold border ${badge.cls}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-sm ${badge.dot}`} />
                          <span>{badge.label}</span>
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 truncate">
                        {badge.sublabel}
                      </span>
                      {!esCancelado && (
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
                      )}
                    </div>

                    {/* DERECHA: Total + PIN + Acciones */}
                    <div className="flex items-center justify-between lg:justify-end gap-3 sm:gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
                      {/* Total + Método de pago */}
                      <div className="text-left lg:text-right">
                        <span className="text-sm sm:text-[15px] font-black text-slate-950 font-mono block leading-none">
                          S/ {Number(pedido.total).toFixed(2)}
                        </span>
                        <span className="text-[10px] font-bold text-primary uppercase block mt-1">
                          {pedido.metodoPago}
                        </span>
                      </div>

                      {/* PIN clicable para copiar */}
                      {!esCancelado && pedido.codigoConfirmacion && (
                        <button
                          type="button"
                          onClick={(e) =>
                            copiarPin(pedido.publicId, pedido.codigoConfirmacion!, e)
                          }
                          className="h-8 px-2.5 rounded-md bg-amber-50 hover:bg-amber-100 border border-amber-200/90 text-amber-900 inline-flex items-center gap-1.5 transition cursor-pointer"
                          title="Copiar código PIN de entrega"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="font-mono font-black text-[11.5px] tracking-wide">
                            {pedido.codigoConfirmacion}
                          </span>
                          {pinCopiadoId === pedido.publicId ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3 text-amber-600/70" />
                          )}
                        </button>
                      )}

                      {/* Acciones */}
                      <div className="flex items-center gap-1.5">
                        {pedido.estado === "PENDIENTE" && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setErrorAccion(null);
                              setPedidoACancelar(pedido);
                            }}
                            disabled={isPending}
                            className="h-8 px-3 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 text-[11px] font-bold transition cursor-pointer"
                          >
                            Cancelar
                          </button>
                        )}

                        <button
                          type="button"
                          aria-label={isExpanded ? "Ocultar detalles" : "Ver detalles"}
                          className={`w-8 h-8 rounded-md flex items-center justify-center transition cursor-pointer ${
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
                </div>

                {/* =================================================================
                    DETALLE EXPANDIBLE (SEGUIMIENTO + 3 TARJETAS LIMPIAS)
                ================================================================= */}
                {isExpanded && (
                  <div className="px-4 sm:px-5 py-4 bg-[#F8F9FB] border-t border-slate-200/70 space-y-4 animate-in fade-in duration-150">
                    {/* Línea de progreso de 4 pasos */}
                    {!esCancelado && (
                      <div className="bg-white rounded-lg border border-slate-200/80 p-4 space-y-3">
                        <div className="grid grid-cols-4 gap-2">
                          {[
                            { num: 1, label: "Recibido" },
                            {
                              num: 2,
                              label:
                                pedido.estado === "ASIGNADO"
                                  ? "Asignado"
                                  : "Confirmado",
                            },
                            { num: 3, label: "En camino" },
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
                                  className={`w-6 h-6 rounded-md flex items-center justify-center text-[10.5px] font-black shrink-0 transition ${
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
                            className={`h-full rounded-md transition-all duration-300 ${
                              paso === 4 ? "bg-emerald-500" : "bg-primary"
                            }`}
                          />
                        </div>
                      </div>
                    )}

                    {/* 3 Tarjetas de Detalle Balanceadas */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                      {/* Bloque 1: Entrega & Repartidor */}
                      <div className="bg-white rounded-lg border border-slate-200/80 p-4 space-y-3 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div>
                            <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1">
                              <MapPin className="w-3.5 h-3.5 text-primary" />
                              Dirección de entrega
                            </span>
                            <p className="text-xs font-bold text-slate-900 leading-snug m-0">
                              {pedido.direccionEntrega}
                            </p>
                            {pedido.referenciaDireccion && (
                              <p className="text-[11px] text-slate-500 mt-0.5 m-0">
                                Ref: {pedido.referenciaDireccion}
                              </p>
                            )}
                          </div>

                          <div className="pt-2.5 border-t border-slate-100">
                            <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1">
                              <Truck className="w-3.5 h-3.5 text-primary" />
                              Repartidor
                            </span>
                            {pedido.nombreRepartidor || pedido.estado === "EN_CAMINO" ? (
                              <div className="space-y-1.5">
                                <p className="text-xs font-bold text-slate-900 m-0">
                                  {pedido.nombreRepartidor || "Repartidor en ruta express"}
                                </p>
                                {pedido.vehiculoPlaca && (
                                  <span className="inline-block text-[10.5px] font-mono font-bold px-2 py-0.5 rounded bg-[#F5F6F8] text-slate-700">
                                    Placa: {pedido.vehiculoPlaca}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <p className="text-[11.5px] text-slate-400 italic m-0">
                                Por asignar por {pedido.nombreEmpresa}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Botones de contacto */}
                        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 flex-wrap">
                          {pedido.telefonoRepartidor && (
                            <a
                              href={`tel:${pedido.telefonoRepartidor}`}
                              className="h-8 px-3 rounded-md bg-[#F5F6F8] hover:bg-slate-200 text-slate-800 text-[11px] font-bold inline-flex items-center gap-1.5 transition"
                            >
                              <Phone className="w-3 h-3 text-primary" />
                              <span>Llamar</span>
                            </a>
                          )}
                          <a
                            href={getEnlaceWhatsApp(
                              pedido.telefonoRepartidor ||
                                pedido.telefonoEmpresa ||
                                "922767224",
                              pedido.publicId
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="h-8 px-3 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold inline-flex items-center gap-1.5 transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>

                      {/* Bloque 2: Productos */}
                      <div className="bg-white rounded-lg border border-slate-200/80 p-4 space-y-2.5 flex flex-col justify-between">
                        <div className="space-y-2.5">
                          <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                            <ShoppingBag className="w-3.5 h-3.5 text-primary" />
                            Productos ({pedido.items.length})
                          </span>

                          <div className="space-y-2 max-h-40 overflow-y-auto pr-0.5">
                            {pedido.items.map((it, idx) => (
                              <div
                                key={idx}
                                className="flex items-center gap-2.5 p-2 rounded-md bg-[#F8F9FB] border border-slate-100"
                              >
                                <div className="w-10 h-10 rounded-lg bg-white border border-slate-200/70 p-1 flex items-center justify-center shrink-0">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={obtenerImagenItem(it)}
                                    alt={it.nombreProducto}
                                    className="w-full h-full object-contain"
                                    onError={(e) => {
                                      (e.currentTarget as HTMLImageElement).src =
                                        "/products/balon-10kg-premium.png";
                                    }}
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-[11.5px] font-bold text-slate-900 truncate m-0">
                                    {it.nombreProducto}
                                  </p>
                                  <p className="text-[10.5px] text-slate-500 m-0">
                                    {it.cantidad}x · S/{" "}
                                    {Number(it.precioUnitario).toFixed(2)} c/u
                                  </p>
                                </div>
                                <span className="font-mono font-black text-xs text-slate-950 shrink-0">
                                  S/ {Number(it.subtotal).toFixed(2)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center gap-1.5 text-[10.5px] text-slate-500">
                          <Scale className="w-3.5 h-3.5 text-primary shrink-0" />
                          <span>Pesaje verificado con balanza digital en puerta</span>
                        </div>
                      </div>

                      {/* Bloque 3: Pago y PIN de Seguridad */}
                      <div className="bg-white rounded-lg border border-slate-200/80 p-4 flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                            <CreditCard className="w-3.5 h-3.5 text-primary" />
                            Resumen de pago
                          </span>

                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500">Método</span>
                            <span className="font-bold text-slate-900">
                              {pedido.metodoPago}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-slate-500">Estado de pago</span>
                            <span
                              className={`text-[10.5px] font-bold px-2 py-0.5 rounded-md ${
                                pedido.estadoPago === "PAGADO"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-amber-50 text-amber-800"
                              }`}
                            >
                              {pedido.estadoPago}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-sm pt-1.5 border-t border-slate-100">
                            <span className="font-bold text-slate-700">Total</span>
                            <span className="font-mono font-black text-slate-950">
                              S/ {Number(pedido.total).toFixed(2)}
                            </span>
                          </div>
                        </div>

                        {!esCancelado && pedido.codigoConfirmacion && (
                          <div className="rounded-md bg-amber-50/80 border border-amber-200 p-3 flex items-center justify-between gap-2">
                            <div>
                              <span className="text-[9.5px] font-extrabold uppercase tracking-wider text-amber-800 block">
                                PIN para recibir balón
                              </span>
                              <span className="text-lg font-mono font-black text-amber-950 tracking-widest">
                                {pedido.codigoConfirmacion}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={(e) =>
                                copiarPin(
                                  pedido.publicId,
                                  pedido.codigoConfirmacion!,
                                  e
                                )
                              }
                              className="h-8 px-3 rounded-md bg-white hover:bg-amber-100 border border-amber-200 text-amber-900 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition"
                            >
                              {pinCopiadoId === pedido.publicId ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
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

      {/* =====================================================================
          5. MODAL DE CONFIRMACIÓN PARA CANCELAR PEDIDO (EN LUGAR DE CONFIRM NATIVO)
      ===================================================================== */}
      {pedidoACancelar && (
        <div
          className="fixed inset-0 z-[1300] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => !isPending && setPedidoACancelar(null)}
        >
          <div
            className="bg-white rounded-lg max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-md bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-950 m-0">
                  ¿Cancelar este pedido?
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed m-0">
                  Se anulará el pedido{" "}
                  <strong className="font-mono text-slate-800">
                    #PG-{pedidoACancelar.publicId.substring(0, 8).toUpperCase()}
                  </strong>{" "}
                  por <strong>S/ {Number(pedidoACancelar.total).toFixed(2)}</strong>.
                </p>
              </div>
            </div>

            {errorAccion && (
              <div className="p-2.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold">
                {errorAccion}
              </div>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setPedidoACancelar(null)}
                className="flex-1 h-10 rounded-md bg-[#F5F6F8] hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer transition"
              >
                Mantener pedido
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={confirmarCancelacion}
                className="flex-1 h-10 rounded-md bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-bold text-xs cursor-pointer transition"
              >
                {isPending ? "Cancelando..." : "Sí, cancelar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
