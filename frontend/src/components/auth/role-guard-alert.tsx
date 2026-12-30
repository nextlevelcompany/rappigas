"use client";

import React, { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";
import { authApi } from "@/librerias/api/auth.api";
import { empresasApi, EmpresaDetalle } from "@/librerias/api/empresas.api";
import {
  AlertCircle,
  ShieldAlert,
  ArrowRight,
  Building2,
  Loader2,
  Search,
} from "lucide-react";

interface RoleGuardAlertProps {
  rolRequerido: "EMPRESA" | "REPARTIDOR" | "CLIENTE" | "ADMIN";
  mensaje?: string;
  onExito?: () => void;
}

const CREDENCIALES: Record<
  "EMPRESA" | "REPARTIDOR" | "CLIENTE" | "ADMIN",
  { email: string; pass: string; etiqueta: string; descripcion: string }
> = {
  EMPRESA: {
    email: "empresa@pidegas.pe",
    pass: "EmpresaPassword123!",
    etiqueta: "Distribuidora de Gas",
    descripcion: "Gestión de pedidos en tiempo real, confirmación, catálogo, inventario y flota.",
  },
  REPARTIDOR: {
    email: "repartidor@pidegas.pe",
    pass: "RepartidorPassword123!",
    etiqueta: "Repartidor Chofer",
    descripcion: "Rutas activas, telemetría GPS y confirmación con código de seguridad.",
  },
  CLIENTE: {
    email: "cliente@pidegas.pe",
    pass: "ClientePassword123!",
    etiqueta: "Cliente Hogar",
    descripcion: "Compra de balones de cocina, cupones de descuento y puntos acumulados.",
  },
  ADMIN: {
    email: "admin@pidegas.pe",
    pass: "AdminPassword123!",
    etiqueta: "Super Administrador de Plataforma",
    descripcion: "Supervisión global de empresas afiliadas y auditoría del sistema.",
  },
};

export function RoleGuardAlert({
  rolRequerido,
  mensaje = "No tienes permisos suficientes para realizar esta acción con tu rol actual.",
  onExito,
}: RoleGuardAlertProps) {
  const { usuario, establecerSesion, iniciarSupervisionEmpresa } = useAuthStore();
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Selector de distribuidora cuando un ADMIN abre directamente una vista de /empresa/*
  const [empresas, setEmpresas] = useState<EmpresaDetalle[]>([]);
  const [empresaIdSel, setEmpresaIdSel] = useState<string>("");
  const [busquedaEmp, setBusquedaEmp] = useState("");
  const esAdminEntrandoAEmpresa =
    rolRequerido === "EMPRESA" && usuario?.rol === "ADMIN";

  useEffect(() => {
    if (!esAdminEntrandoAEmpresa) return;
    empresasApi
      .listarEmpresasAdmin()
      .then((lista) => {
        setEmpresas(lista);
        if (lista.length > 0) setEmpresaIdSel(lista[0].publicId);
      })
      .catch(() => {});
  }, [esAdminEntrandoAEmpresa]);

  const credencial = CREDENCIALES[rolRequerido];

  const handleCambiarRol = async () => {
    try {
      setCargando(true);
      setError(null);

      if (esAdminEntrandoAEmpresa && empresaIdSel) {
        const emp = empresas.find((e) => e.publicId === empresaIdSel);
        const res = await empresasApi.accederComoEmpresaAdmin(empresaIdSel);
        iniciarSupervisionEmpresa(res, {
          publicId: empresaIdSel,
          nombreComercial: emp?.nombreComercial || "Distribuidora",
          ruc: emp?.ruc,
        });
        if (onExito) {
          onExito();
        } else {
          window.location.reload();
        }
        return;
      }

      const res = await authApi.login({
        email: credencial.email,
        password: credencial.pass,
      });
      establecerSesion(res);
      if (onExito) {
        onExito();
      } else {
        window.location.reload();
      }
    } catch {
      setError(
        "No se pudo cambiar de vista. Verifica credenciales o estado del servidor."
      );
    } finally {
      setCargando(false);
    }
  };

  const filtradas = empresas.filter((e) => {
    const q = busquedaEmp.trim().toLowerCase();
    if (!q) return true;
    return (
      e.nombreComercial.toLowerCase().includes(q) || (e.ruc || "").includes(q)
    );
  });

  return (
    <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-5 my-4 text-foreground backdrop-blur-sm shadow-sm space-y-4">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-md bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-amber-800 dark:text-amber-300">
              {esAdminEntrandoAEmpresa
                ? "Selecciona una distribuidora para ver y confirmar sus pedidos"
                : `Vista restringida a ${credencial.etiqueta}`}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">{mensaje}</p>
            {error && (
              <p className="text-xs text-red-600 font-medium mt-2 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {error}
              </p>
            )}
          </div>
        </div>

        {!esAdminEntrandoAEmpresa && (
          <button
            type="button"
            onClick={handleCambiarRol}
            disabled={cargando}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs font-bold bg-primary hover:opacity-90 text-primary-foreground transition-all shadow-sm shrink-0 disabled:opacity-50 cursor-pointer"
          >
            {cargando ? (
              "Cambiando..."
            ) : (
              <>
                <span>Cambiar a {rolRequerido}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        )}
      </div>

      {esAdminEntrandoAEmpresa && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-3 border-t border-amber-500/20">
          <div className="relative sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busquedaEmp}
              onChange={(e) => {
                setBusquedaEmp(e.target.value);
                const first = empresas.find(
                  (emp) =>
                    emp.nombreComercial
                      .toLowerCase()
                      .includes(e.target.value.toLowerCase()) ||
                    (emp.ruc || "").includes(e.target.value)
                );
                if (first) setEmpresaIdSel(first.publicId);
              }}
              placeholder="Filtrar distribuidora..."
              style={{ paddingLeft: "30px" }}
              className="w-full h-9 pr-3 rounded-md bg-white border border-slate-200 text-xs text-slate-900 outline-none focus:border-primary"
            />
          </div>

          <select
            value={empresaIdSel}
            onChange={(e) => setEmpresaIdSel(e.target.value)}
            className="flex-1 h-9 px-3 rounded-md bg-white border border-slate-200 text-xs font-bold text-slate-900 outline-none focus:border-primary cursor-pointer"
          >
            {filtradas.map((emp) => (
              <option key={emp.publicId} value={emp.publicId}>
                {emp.nombreComercial} (RUC {emp.ruc} · {emp.estado})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleCambiarRol}
            disabled={cargando || !empresaIdSel}
            className="h-9 px-4 rounded-md bg-primary hover:opacity-90 disabled:opacity-50 text-primary-foreground text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            {cargando ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Building2 className="w-3.5 h-3.5" />
            )}
            <span>Entrar y ver pedidos</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
