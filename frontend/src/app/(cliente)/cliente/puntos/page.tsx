"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  fidelizacionApi,
  BilleteraPuntos,
  MovimientoPuntos,
} from "@/librerias/api/fidelizacion.api";
import {
  Award,
  Gift,
  History,
  ArrowDownLeft,
  ArrowUpRight,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Plus,
  Scale,
  Coins,
  Check,
  ChevronRight,
} from "lucide-react";
import { RoleGuardAlert } from "@/components/auth/role-guard-alert";

type FiltroMovimiento = "TODOS" | "ACUMULACION" | "CANJE";

export default function PuntosClientePage() {
  const [billetera, setBilletera] = useState<BilleteraPuntos | null>(null);
  const [movimientos, setMovimientos] = useState<MovimientoPuntos[]>([]);
  const [filtroMov, setFiltroMov] = useState<FiltroMovimiento>("TODOS");
  const [cargando, setCargando] = useState(true);
  const [errorPermisos, setErrorPermisos] = useState<string | null>(null);

  const cargarDatos = useCallback(async () => {
    try {
      setCargando(true);
      setErrorPermisos(null);
      const [bill, movs] = await Promise.all([
        fidelizacionApi.obtenerBilletera().catch((err: any) => {
          if (err?.status === 403 || err?.message?.includes("permisos")) {
            setErrorPermisos(
              "Acceso restringido: Esta vista requiere permisos de Cliente Hogar (CLIENTE)."
            );
          }
          return null;
        }),
        fidelizacionApi.obtenerMovimientos().catch(() => []),
      ]);
      setBilletera(bill);
      setMovimientos(movs);
    } catch {
      // Ignorar errores no controlados
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  const saldo = billetera?.saldoPuntos ?? 0;
  const nivel = saldo >= 300 ? "Oro" : saldo >= 100 ? "Plata" : "Bronce";
  const ahorroEquivalente = (saldo / 10).toFixed(2);
  const siguienteMeta = saldo >= 300 ? 300 : saldo >= 100 ? 300 : 100;
  const siguienteNivel = saldo >= 300 ? "Oro" : saldo >= 100 ? "Oro" : "Plata";
  const faltanParaMeta = Math.max(0, siguienteMeta - saldo);
  const progresoNivel = Math.min(100, Math.round((saldo / 300) * 100));

  const stats = useMemo(() => {
    const totalAcumulados = movimientos
      .filter((m) => m.tipoMovimiento === "ACUMULACION")
      .reduce((acc, m) => acc + (m.puntos || 0), 0);

    const totalCanjeados = movimientos
      .filter((m) => m.tipoMovimiento === "CANJE")
      .reduce((acc, m) => acc + (m.puntos || 0), 0);

    const ahorroCanjeado = (totalCanjeados / 10).toFixed(2);

    return {
      totalAcumulados,
      totalCanjeados,
      ahorroCanjeado,
    };
  }, [movimientos]);

  const movimientosFiltrados = useMemo(() => {
    if (filtroMov === "TODOS") return movimientos;
    return movimientos.filter((m) => m.tipoMovimiento === filtroMov);
  }, [movimientos, filtroMov]);

  const nivelesClub = [
    {
      nombre: "Bronce",
      meta: 0,
      beneficio: "Vales de S/ 10 y S/ 15",
      alcanzado: true,
    },
    {
      nombre: "Plata",
      meta: 100,
      beneficio: "Menaje y accesorios de cocina",
      alcanzado: saldo >= 100,
    },
    {
      nombre: "Oro",
      meta: 300,
      beneficio: "Balones gratis y electrohogar",
      alcanzado: saldo >= 300,
    },
  ];

  return (
    <div className="w-full px-3 sm:px-5 lg:px-6 py-4 space-y-4 text-xs text-slate-800">
      {errorPermisos && (
        <RoleGuardAlert
          rolRequerido="CLIENTE"
          mensaje={errorPermisos}
          onExito={cargarDatos}
        />
      )}

      {/* =====================================================================
          1. CABECERA LIMPIA (ADAPTADA AL COLOR PRIMARIO Y --RADIUS)
      ===================================================================== */}
      <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] px-4 py-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-950 m-0 leading-tight">
                Mis Puntos
              </h1>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-bold">
                <Award className="w-3 h-3" />
                <span>Nivel {nivel}</span>
              </span>
            </div>
            <p className="text-[11.5px] text-slate-500 m-0 mt-0.5 truncate">
              Acumula puntos por cada balón formal y canjéalos por descuentos o premios
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={cargarDatos}
            disabled={cargando}
            className="w-9 h-9 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-700 flex items-center justify-center transition cursor-pointer"
            title="Actualizar saldo"
            aria-label="Actualizar saldo"
          >
            <RefreshCw className={`w-4 h-4 ${cargando ? "animate-spin" : ""}`} />
          </button>

          <Link
            href="/cliente/canjes"
            className="h-9 px-3.5 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-800 font-bold text-xs inline-flex items-center gap-1.5 transition"
          >
            <Gift className="w-3.5 h-3.5 text-primary" />
            <span>Ver Premios</span>
          </Link>

          <Link
            href="/cliente/tienda"
            className="h-9 px-4 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-xs inline-flex items-center gap-1.5 transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Pedir Balón</span>
          </Link>
        </div>
      </div>

      {/* =====================================================================
          2. 4 TARJETAS KPI COHESIVAS
      ===================================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* KPI 1: Saldo Disponible */}
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 flex items-center justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block">
              Puntos disponibles
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-slate-950 font-mono leading-tight">
                {Number(saldo).toLocaleString()}
              </span>
              <span className="text-[11px] font-extrabold text-primary">PTS</span>
            </div>
            <span className="text-[11px] text-emerald-700 font-semibold block truncate">
              Equivale a S/ {ahorroEquivalente}
            </span>
          </div>
          <div className="w-10 h-10 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 2: Categoría de Socio */}
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 flex items-center justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block">
              Categoría de socio
            </span>
            <span className="text-xl sm:text-2xl font-black text-primary block leading-tight">
              Nivel {nivel}
            </span>
            <span className="text-[11px] text-slate-500 font-medium block truncate">
              {saldo >= 300
                ? "Nivel máximo alcanzado"
                : `Faltan ${faltanParaMeta} pts para ${siguienteNivel}`}
            </span>
          </div>
          <div className="w-10 h-10 rounded-md bg-[#F5F6F8] text-slate-700 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 3: Puntos Ganados */}
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 flex items-center justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block">
              Puntos ganados
            </span>
            <span className="text-2xl font-black text-emerald-700 font-mono block leading-tight">
              +{Number(stats.totalAcumulados).toLocaleString()}
            </span>
            <span className="text-[11px] text-slate-500 block truncate">
              1 punto por cada S/ 5
            </span>
          </div>
          <div className="w-10 h-10 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 4: Ahorro Canjeado */}
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 flex items-center justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider block">
              Ahorro canjeado
            </span>
            <span className="text-2xl font-black text-slate-950 font-mono block leading-tight">
              S/ {stats.ahorroCanjeado}
            </span>
            <span className="text-[11px] text-slate-500 block truncate">
              {stats.totalCanjeados} puntos canjeados
            </span>
          </div>
          <div className="w-10 h-10 rounded-md bg-[#F5F6F8] text-primary flex items-center justify-center shrink-0">
            <Gift className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* =====================================================================
          3. PROGRESO DE NIVEL + CÓMO FUNCIONA (2 COLUMNAS BALANCEADAS)
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Progreso del Club */}
        <div className="lg:col-span-7 bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-black text-slate-950 m-0">
                Tu progreso en Club RappiPuntos
              </h2>
              <p className="text-[11px] text-slate-500 m-0 mt-0.5">
                {saldo >= 300
                  ? "Tienes desbloqueados todos los beneficios y premios del club."
                  : `Acumula ${faltanParaMeta} puntos más para subir a Nivel ${siguienteNivel}.`}
              </p>
            </div>
            <span className="text-xs font-mono font-black text-primary shrink-0">
              {saldo} / 300 PTS
            </span>
          </div>

          {/* Barra de progreso */}
          <div className="space-y-2">
            <div className="w-full bg-[#F5F6F8] h-2 rounded-sm overflow-hidden">
              <div
                style={{ width: `${Math.max(4, progresoNivel)}%` }}
                className="h-full bg-primary rounded-sm transition-all duration-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-1">
              {nivelesClub.map((item) => {
                const esActual = nivel === item.nombre;
                return (
                  <div
                    key={item.nombre}
                    className={`p-2.5 rounded-md border transition ${
                      esActual
                        ? "bg-primary/5 border-primary/40"
                        : item.alcanzado
                        ? "bg-emerald-50/50 border-emerald-200/70"
                        : "bg-[#F8F9FB] border-slate-200/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-xs font-extrabold ${
                          esActual ? "text-primary" : "text-slate-900"
                        }`}
                      >
                        {item.nombre}
                      </span>
                      {item.alcanzado ? (
                        <span className="w-4 h-4 rounded-md bg-primary text-primary-foreground flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-slate-400">
                          {item.meta} pts
                        </span>
                      )}
                    </div>
                    <p className="text-[10.5px] text-slate-500 m-0 mt-1 leading-snug">
                      {item.beneficio}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500">
              Cada <strong>10 puntos</strong> equivalen a <strong>S/ 1.00</strong> de descuento directo.
            </span>
            <Link
              href="/cliente/canjes"
              className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-0.5 shrink-0"
            >
              <span>Ir a premios</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Garantías y Beneficios */}
        <div className="lg:col-span-5 bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
            <h2 className="text-sm font-black text-slate-950 m-0">
              Cómo funcionan tus puntos
            </h2>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-start gap-3 p-2.5 rounded-md bg-[#F8F9FB] border border-slate-100">
              <div className="w-8 h-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Coins className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-900 block">
                  1. Acumulación automática
                </span>
                <p className="text-[11px] text-slate-500 m-0 mt-0.5 leading-snug">
                  Suma 1 punto por cada S/ 5 en cilindros de 10kg, 15kg o 45kg en cualquier distribuidora.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-2.5 rounded-md bg-[#F8F9FB] border border-slate-100">
              <div className="w-8 h-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Scale className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-900 block">
                  2. Validación con balanza digital
                </span>
                <p className="text-[11px] text-slate-500 m-0 mt-0.5 leading-snug">
                  Tus puntos se acreditan al instante al confirmar tu PIN de entrega en puerta.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-2.5 rounded-md bg-[#F8F9FB] border border-slate-100">
              <div className="w-8 h-8 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-900 block">
                  3. Canje directo en premios o soles
                </span>
                <p className="text-[11px] text-slate-500 m-0 mt-0.5 leading-snug">
                  Úsalos para canjear vales, balones gratis o artículos del catálogo con delivery S/ 0.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          4. HISTORIAL DE MOVIMIENTOS DE PUNTOS
      ===================================================================== */}
      <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-primary" />
            <h3 className="font-black text-sm text-slate-950 m-0">
              Historial de movimientos
            </h3>
            <span className="text-[11px] font-mono font-bold text-slate-500 bg-[#F5F6F8] px-2 py-0.5 rounded-md">
              {movimientosFiltrados.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: "TODOS", label: "Todos" },
                { id: "ACUMULACION", label: "Ganados" },
                { id: "CANJE", label: "Canjeados" },
              ] as { id: FiltroMovimiento; label: string }[]
            ).map((tab) => {
              const activo = filtroMov === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFiltroMov(tab.id)}
                  className={`h-8 px-3 rounded-md text-xs font-bold transition cursor-pointer ${
                    activo
                      ? "bg-primary text-primary-foreground"
                      : "bg-[#F5F6F8] text-slate-600 hover:bg-slate-200/70"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {cargando ? (
          <div className="p-10 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
            <RefreshCw className="w-5 h-5 text-primary animate-spin" />
            <span className="text-xs font-semibold">
              Cargando movimientos de puntos...
            </span>
          </div>
        ) : movimientosFiltrados.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-md bg-[#F5F6F8] text-primary mx-auto flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="font-black text-slate-900 text-sm m-0">
                {filtroMov === "TODOS"
                  ? "Aún no tienes movimientos de puntos"
                  : "No hay movimientos en esta categoría"}
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto m-0">
                Pide tu balón de gas con entrega a domicilio y empieza a sumar puntos automáticamente.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
              <Link
                href="/cliente/tienda"
                className="h-9 px-4 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-xs inline-flex items-center gap-1.5 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Ir a la Tienda</span>
              </Link>
              <Link
                href="/cliente/canjes"
                className="h-9 px-4 rounded-md bg-[#F5F6F8] hover:bg-slate-200 text-slate-800 font-bold text-xs inline-flex items-center gap-1.5 transition"
              >
                <Gift className="w-3.5 h-3.5 text-primary" />
                <span>Explorar Premios</span>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Tabla Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8F9FB] text-slate-500 text-[10.5px] uppercase font-bold tracking-wider border-b border-slate-200/80">
                  <tr>
                    <th className="px-4 py-2.5">Fecha y Hora</th>
                    <th className="px-4 py-2.5">Movimiento</th>
                    <th className="px-4 py-2.5">Detalle / Pedido</th>
                    <th className="px-4 py-2.5 text-right">Puntos</th>
                    <th className="px-4 py-2.5 text-right">Saldo resultante</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {movimientosFiltrados.map((m) => {
                    const esAcumulacion = m.tipoMovimiento === "ACUMULACION";
                    const esCanje = m.tipoMovimiento === "CANJE";

                    return (
                      <tr key={m.id} className="hover:bg-[#F8F9FB] transition">
                        <td className="px-4 py-3 text-[11px] text-slate-500 whitespace-nowrap">
                          <span className="font-semibold text-slate-800">
                            {new Date(m.createdAt).toLocaleDateString([], {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}
                          </span>{" "}
                          <span className="text-slate-400">
                            {new Date(m.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10.5px] font-bold border ${
                              esAcumulacion
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : esCanje
                                ? "bg-primary/10 text-primary border-primary/25"
                                : "bg-slate-100 text-slate-700 border-slate-200"
                            }`}
                          >
                            {esAcumulacion && <ArrowDownLeft className="w-3 h-3" />}
                            {esCanje && <ArrowUpRight className="w-3 h-3" />}
                            <span>
                              {esAcumulacion
                                ? "Acumulación"
                                : esCanje
                                ? "Canje"
                                : m.tipoMovimiento}
                            </span>
                          </span>
                        </td>

                        <td className="px-4 py-3 text-xs text-slate-600">
                          {m.pedidoPublicId ? (
                            <span className="inline-flex items-center font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md text-[11px]">
                              #PG-{m.pedidoPublicId.substring(0, 8).toUpperCase()}
                            </span>
                          ) : (
                            <span>{m.motivo || "Movimiento Club RappiPuntos"}</span>
                          )}
                        </td>

                        <td className="px-4 py-3 text-right font-mono font-black text-xs whitespace-nowrap">
                          <span
                            className={
                              esAcumulacion ? "text-emerald-600" : "text-primary"
                            }
                          >
                            {esAcumulacion ? `+${m.puntos} PTS` : `-${m.puntos} PTS`}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-right font-mono font-bold text-slate-800 text-xs whitespace-nowrap">
                          {m.saldoResultante} pts
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Tarjetas Móvil */}
            <div className="md:hidden divide-y divide-slate-100">
              {movimientosFiltrados.map((m) => {
                const esAcumulacion = m.tipoMovimiento === "ACUMULACION";
                return (
                  <div
                    key={m.id}
                    className="p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
                          esAcumulacion
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-primary/10 text-primary"
                        }`}
                      >
                        {esAcumulacion ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate m-0">
                          {m.pedidoPublicId
                            ? `Pedido #PG-${m.pedidoPublicId
                                .substring(0, 8)
                                .toUpperCase()}`
                            : m.motivo || m.tipoMovimiento}
                        </p>
                        <span className="text-[10.5px] text-slate-400">
                          {new Date(m.createdAt).toLocaleDateString([], {
                            day: "2-digit",
                            month: "2-digit",
                          })}{" "}
                          ·{" "}
                          {new Date(m.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className={`font-mono font-black text-xs block ${
                          esAcumulacion ? "text-emerald-600" : "text-primary"
                        }`}
                      >
                        {esAcumulacion ? `+${m.puntos} PTS` : `-${m.puntos} PTS`}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        Saldo: {m.saldoResultante}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
