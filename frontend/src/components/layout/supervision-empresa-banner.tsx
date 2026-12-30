"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import {
  Building2,
  LogOut,
  Shield,
  Truck,
  LayoutDashboard,
} from "lucide-react";
import { SelectorDistribuidoraModal } from "./selector-distribuidora-modal";

export function SupervisionEmpresaBanner() {
  const pathname = usePathname();
  const {
    sesionAdminRespaldo,
    empresaSupervisada,
    salirSupervisionEmpresa,
  } = useAuthStore();

  const [montado, setMontado] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);

  useEffect(() => {
    setMontado(true);
  }, []);

  const volverAAdmin = () => {
    salirSupervisionEmpresa();
    window.location.href = "/admin/empresas";
  };

  if (!montado || !sesionAdminRespaldo || !empresaSupervisada) {
    return null;
  }

  return (
    <>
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

          <button
            type="button"
            onClick={() => setModalAbierto(true)}
            className="h-7 px-2.5 rounded-md bg-white/15 hover:bg-white/25 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition"
          >
            <Building2 className="w-3 h-3" />
            <span>Cambiar distribuidora</span>
          </button>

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

      <SelectorDistribuidoraModal
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
      />
    </>
  );
}
