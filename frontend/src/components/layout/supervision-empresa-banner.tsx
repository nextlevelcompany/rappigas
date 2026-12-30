"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { empresasApi, EmpresaDetalle } from "@/librerias/api/empresas.api";
import {
  Building2,
  ChevronDown,
  Loader2,
  LogOut,
  Search,
  Shield,
  Truck,
  LayoutDashboard,
  Check,
} from "lucide-react";

export function SupervisionEmpresaBanner() {
  const pathname = usePathname();
  const {
    sesionAdminRespaldo,
    empresaSupervisada,
    iniciarSupervisionEmpresa,
    salirSupervisionEmpresa,
  } = useAuthStore();

  const [montado, setMontado] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const [empresas, setEmpresas] = useState<EmpresaDetalle[]>([]);
  const [cargandoLista, setCargandoLista] = useState(false);
  const [cambiandoId, setCambiandoId] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMontado(true);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setAbierto(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const abrirSelector = async () => {
    const proximo = !abierto;
    setAbierto(proximo);
    if (proximo && empresas.length === 0 && sesionAdminRespaldo?.accessToken) {
      try {
        setCargandoLista(true);
        const lista = await empresasApi.listarEmpresasAdminConToken(
          sesionAdminRespaldo.accessToken
        );
        setEmpresas(lista);
      } catch {
        const publicas = await empresasApi.listarEmpresasPublicas().catch(() => []);
        setEmpresas(publicas);
      } finally {
        setCargandoLista(false);
      }
    }
  };

  const cambiarADistribuidora = async (emp: EmpresaDetalle) => {
    if (!sesionAdminRespaldo?.accessToken) return;
    try {
      setCambiandoId(emp.publicId);
      const sesion = await empresasApi.accederComoEmpresaAdmin(
        emp.publicId,
        sesionAdminRespaldo.accessToken
      );
      iniciarSupervisionEmpresa(sesion, {
        publicId: emp.publicId,
        nombreComercial: emp.nombreComercial,
        ruc: emp.ruc,
      });
      setAbierto(false);
      window.location.href = "/empresa/pedidos";
    } catch (err) {
      console.error("No se pudo cambiar de distribuidora:", err);
    } finally {
      setCambiandoId(null);
    }
  };

  const volverAAdmin = () => {
    salirSupervisionEmpresa();
    window.location.href = "/admin/empresas";
  };

  if (!montado || !sesionAdminRespaldo || !empresaSupervisada) {
    return null;
  }

  const filtradas = empresas.filter((e) => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return true;
    return (
      e.nombreComercial.toLowerCase().includes(q) ||
      (e.ruc || "").includes(q) ||
      (e.direccionFiscal || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="w-full bg-slate-950 text-white border-b border-white/10 px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2 text-xs z-40">
      <div className="flex items-center gap-2 min-w-0">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary text-primary-foreground text-[10.5px] font-bold shrink-0">
          <Shield className="w-3 h-3" />
          <span>Supervisión</span>
        </span>
        <span className="text-slate-300 hidden sm:inline">Viendo como:</span>
        <span className="font-bold text-white truncate max-w-[180px] sm:max-w-[280px]">
          {empresaSupervisada.nombreComercial}
        </span>
        {empresaSupervisada.ruc && (
          <span className="hidden md:inline font-mono text-[10.5px] text-slate-400">
            RUC {empresaSupervisada.ruc}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
        {/* Accesos directos de empresa */}
        <Link
          href="/empresa/pedidos"
          className={`h-7 px-2.5 rounded-md text-[11px] font-bold inline-flex items-center gap-1 transition ${
            pathname === "/empresa/pedidos"
              ? "bg-white text-slate-950"
              : "bg-white/10 hover:bg-white/20 text-white"
          }`}
        >
          <Truck className="w-3 h-3" />
          <span>Pedidos</span>
        </Link>

        <Link
          href="/empresa/dashboard"
          className={`hidden sm:inline-flex h-7 px-2.5 rounded-md text-[11px] font-bold items-center gap-1 transition ${
            pathname === "/empresa/dashboard"
              ? "bg-white text-slate-950"
              : "bg-white/10 hover:bg-white/20 text-white"
          }`}
        >
          <LayoutDashboard className="w-3 h-3" />
          <span>Dashboard</span>
        </Link>

        {/* Selector rápido de otra distribuidora */}
        <div ref={containerRef} className="relative">
          <button
            type="button"
            onClick={abrirSelector}
            className="h-7 px-2.5 rounded-md bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition"
          >
            <Building2 className="w-3 h-3" />
            <span>Cambiar distribuidora</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {abierto && (
            <div className="absolute right-0 mt-1.5 w-72 sm:w-80 bg-white text-slate-900 rounded-lg border border-slate-200 shadow-2xl z-[1300] overflow-hidden">
              <div className="p-2 border-b border-slate-100">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Buscar distribuidora o RUC..."
                    style={{ paddingLeft: "30px" }}
                    className="w-full h-8 pr-2.5 text-xs rounded-md bg-[#F5F6F8] border border-slate-200 focus:bg-white focus:border-primary outline-none"
                    autoFocus
                  />
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                {cargandoLista ? (
                  <div className="p-4 text-center text-slate-400 flex items-center justify-center gap-2 text-xs">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                    <span>Cargando distribuidoras...</span>
                  </div>
                ) : filtradas.length === 0 ? (
                  <div className="p-4 text-center text-slate-400 text-xs">
                    Sin resultados
                  </div>
                ) : (
                  filtradas.map((emp) => {
                    const esActual = emp.publicId === empresaSupervisada.publicId;
                    return (
                      <button
                        key={emp.publicId}
                        type="button"
                        disabled={cambiandoId !== null}
                        onClick={() => cambiarADistribuidora(emp)}
                        className={`w-full px-3 py-2 text-left hover:bg-[#F5F6F8] flex items-center justify-between gap-2 transition cursor-pointer ${
                          esActual ? "bg-primary/8" : ""
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate m-0">
                            {emp.nombreComercial}
                          </p>
                          <p className="text-[10px] text-slate-500 font-mono truncate m-0">
                            RUC {emp.ruc} · {emp.estado}
                          </p>
                        </div>
                        {cambiandoId === emp.publicId ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-primary shrink-0" />
                        ) : esActual ? (
                          <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                        ) : null}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Volver a Super Admin */}
        <button
          type="button"
          onClick={volverAAdmin}
          className="h-7 px-2.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition"
        >
          <LogOut className="w-3 h-3" />
          <span>Volver a Admin</span>
        </button>
      </div>
    </div>
  );
}
