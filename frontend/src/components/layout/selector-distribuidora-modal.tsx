"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useAuthStore } from "@/store/auth-store";
import { empresasApi, EmpresaDetalle } from "@/librerias/api/empresas.api";
import {
  Building2,
  Loader2,
  Search,
  Truck,
  X,
  Check,
  ShieldCheck,
} from "lucide-react";

interface SelectorDistribuidoraModalProps {
  abierto: boolean;
  onCerrar: () => void;
}

export function SelectorDistribuidoraModal({
  abierto,
  onCerrar,
}: SelectorDistribuidoraModalProps) {
  const {
    usuario,
    sesionAdminRespaldo,
    empresaSupervisada,
    iniciarSupervisionEmpresa,
  } = useAuthStore();

  const [montado, setMontado] = useState(false);
  const [empresas, setEmpresas] = useState<EmpresaDetalle[]>([]);
  const [cargandoLista, setCargandoLista] = useState(false);
  const [accediendoId, setAccediendoId] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMontado(true);
  }, []);

  useEffect(() => {
    if (!abierto) return;
    setError(null);
    setBusqueda("");

    const cargar = async () => {
      try {
        setCargandoLista(true);
        let lista: EmpresaDetalle[] = [];
        if (usuario?.rol === "ADMIN") {
          lista = await empresasApi.listarEmpresasAdmin();
        } else if (sesionAdminRespaldo?.accessToken) {
          lista = await empresasApi.listarEmpresasAdminConToken(
            sesionAdminRespaldo.accessToken
          );
        } else {
          lista = await empresasApi.listarEmpresasPublicas();
        }
        setEmpresas(lista);
      } catch {
        setError("No se pudo cargar el listado de distribuidoras.");
      } finally {
        setCargandoLista(false);
      }
    };

    cargar();
  }, [abierto, usuario?.rol, sesionAdminRespaldo?.accessToken]);

  const handleSeleccionar = async (emp: EmpresaDetalle) => {
    try {
      setAccediendoId(emp.publicId);
      setError(null);
      const tokenAdmin = sesionAdminRespaldo?.accessToken;
      const sesion = await empresasApi.accederComoEmpresaAdmin(
        emp.publicId,
        tokenAdmin
      );
      iniciarSupervisionEmpresa(sesion, {
        publicId: emp.publicId,
        nombreComercial: emp.nombreComercial,
        ruc: emp.ruc,
      });
      onCerrar();
      window.location.href = "/empresa/pedidos";
    } catch (err: any) {
      setError(
        err?.message || "No se pudo ingresar al panel de esta distribuidora."
      );
    } finally {
      setAccediendoId(null);
    }
  };

  if (!montado || !abierto) return null;

  const filtradas = empresas.filter((e) => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return true;
    return (
      e.nombreComercial.toLowerCase().includes(q) ||
      (e.ruc || "").includes(q) ||
      (e.direccionFiscal || "").toLowerCase().includes(q)
    );
  });

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[1350] bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
      onClick={() => !accediendoId && onCerrar()}
    >
      <div
        className="bg-white text-slate-900 rounded-lg border border-slate-200 shadow-2xl w-full max-w-lg max-h-[82dvh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Building2 className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black text-slate-950 m-0 leading-tight">
                Entrar como Distribuidora
              </h3>
              <p className="text-[11px] text-slate-500 m-0 mt-0.5 truncate">
                Selecciona cualquiera para ver y confirmar sus pedidos en vivo
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            className="w-8 h-8 rounded-md bg-[#F5F6F8] hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition shrink-0"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Buscador */}
        <div className="px-5 py-3 border-b border-slate-100 bg-[#F8F9FB]">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre comercial, RUC o dirección..."
              style={{ paddingLeft: "36px" }}
              className="w-full h-9 pr-3 rounded-md bg-white border border-slate-200 focus:border-primary focus:ring-2 focus:ring-primary/15 text-xs text-slate-900 outline-none"
              autoFocus
            />
          </div>
          {error && (
            <p className="text-[11px] font-semibold text-rose-600 mt-2 m-0">
              {error}
            </p>
          )}
        </div>

        {/* Lista de distribuidoras */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {cargandoLista ? (
            <div className="p-10 text-center text-slate-500 flex flex-col items-center gap-2 text-xs">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
              <span>Cargando distribuidoras...</span>
            </div>
          ) : filtradas.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-xs">
              No se encontraron distribuidoras con ese criterio.
            </div>
          ) : (
            filtradas.map((emp) => {
              const esActual = empresaSupervisada?.publicId === emp.publicId;
              return (
                <button
                  key={emp.publicId}
                  type="button"
                  disabled={accediendoId !== null}
                  onClick={() => handleSeleccionar(emp)}
                  className={`w-full px-5 py-3 text-left hover:bg-[#F8F9FB] flex items-center justify-between gap-3 transition cursor-pointer ${
                    esActual ? "bg-primary/5" : ""
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-slate-950 truncate">
                        {emp.nombreComercial}
                      </span>
                      {emp.estado === "APROBADA" && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-sm bg-emerald-50 text-emerald-700 text-[9.5px] font-bold shrink-0">
                          <ShieldCheck className="w-2.5 h-2.5" />
                          Activa
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 font-mono truncate m-0">
                      RUC {emp.ruc}
                      {emp.direccionFiscal ? ` · ${emp.direccionFiscal}` : ""}
                    </p>
                  </div>

                  <div className="shrink-0">
                    {accediendoId === emp.publicId ? (
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                    ) : esActual ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-primary/10 text-primary text-[11px] font-bold">
                        <Check className="w-3.5 h-3.5" />
                        <span>Actual</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-primary text-primary-foreground text-[11px] font-bold">
                        <Truck className="w-3 h-3" />
                        <span>Ver Pedidos</span>
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Pie */}
        <div className="px-5 py-2.5 bg-[#F8F9FB] border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span>{filtradas.length} distribuidoras disponibles</span>
          <button
            type="button"
            onClick={onCerrar}
            className="font-bold text-slate-700 hover:text-slate-950 cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
