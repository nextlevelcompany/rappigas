"use client";

import { useState, useEffect, useRef } from "react";
import { useAuthStore } from "@/store/auth-store";
import { authApi } from "@/librerias/api/auth.api";
import { empresasApi, EmpresaDetalle } from "@/librerias/api/empresas.api";
import {
  User,
  Truck,
  Navigation,
  Shield,
  Loader2,
  ChevronDown,
  Search,
  Building2,
} from "lucide-react";

export function RoleSwitcher() {
  const {
    usuario,
    sesionAdminRespaldo,
    establecerSesion,
    iniciarSupervisionEmpresa,
    salirSupervisionEmpresa,
  } = useAuthStore();
  const [cargando, setCargando] = useState<string | null>(null);
  const [montado, setMontado] = useState(false);

  // Selector de distribuidora para entrar a ver y confirmar pedidos de cualquiera
  const [menuEmpresasAbierto, setMenuEmpresasAbierto] = useState(false);
  const [empresas, setEmpresas] = useState<EmpresaDetalle[]>([]);
  const [cargandoEmpresas, setCargandoEmpresas] = useState(false);
  const [busquedaEmp, setBusquedaEmp] = useState("");
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMontado(true);
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuEmpresasAbierto(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const cambiarRol = async (
    email: string,
    pass: string,
    rolNombre: string,
    rutaDestino?: string
  ) => {
    setCargando(rolNombre);
    try {
      const resp = await authApi.login({ email, password: pass });
      establecerSesion(resp);
      if (rutaDestino) {
        window.location.href = rutaDestino;
      } else {
        window.location.reload();
      }
    } catch (err) {
      console.error("Error al cambiar rol:", err);
    } finally {
      setCargando(null);
    }
  };

  const abrirSelectorDistribuidoras = async () => {
    const abrir = !menuEmpresasAbierto;
    setMenuEmpresasAbierto(abrir);
    if (abrir && empresas.length === 0) {
      try {
        setCargandoEmpresas(true);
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
        const publicas = await empresasApi.listarEmpresasPublicas().catch(() => []);
        setEmpresas(publicas);
      } finally {
        setCargandoEmpresas(false);
      }
    }
  };

  const entrarComoDistribuidora = async (emp: EmpresaDetalle) => {
    setCargando(`emp-${emp.publicId}`);
    try {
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
      setMenuEmpresasAbierto(false);
      window.location.href = "/empresa/pedidos";
    } catch (err) {
      console.error("Error al entrar como distribuidora:", err);
      // Fallback si no había sesión admin activa
      await cambiarRol(
        "empresa@pidegas.pe",
        "EmpresaPassword123!",
        "Distribuidora",
        "/empresa/pedidos"
      );
    } finally {
      setCargando(null);
    }
  };

  if (!montado) {
    return (
      <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 bg-muted/60 rounded-md border border-border/60 text-xs">
        <span className="font-semibold text-muted-foreground mr-1 flex items-center gap-1">
          Rol Activo:
          <span className="inline-flex items-center gap-1 font-bold text-foreground bg-background px-2 py-0.5 rounded-md border shadow-2xs">
            Cargando...
          </span>
        </span>
      </div>
    );
  }

  const empresasFiltradas = empresas.filter((e) => {
    const q = busquedaEmp.trim().toLowerCase();
    if (!q) return true;
    return (
      e.nombreComercial.toLowerCase().includes(q) ||
      (e.ruc || "").includes(q)
    );
  });

  return (
    <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 bg-muted/60 rounded-md border border-border/60 text-xs">
      <span className="font-semibold text-muted-foreground mr-1 flex items-center gap-1">
        Rol:
        <span className="inline-flex items-center gap-1 font-bold text-foreground bg-background px-2 py-0.5 rounded-md border shadow-2xs">
          {usuario?.rol === "CLIENTE" && <User className="w-3 h-3 text-emerald-500" />}
          {usuario?.rol === "EMPRESA" && <Truck className="w-3 h-3 text-primary" />}
          {usuario?.rol === "REPARTIDOR" && <Navigation className="w-3 h-3 text-blue-500" />}
          {usuario?.rol === "ADMIN" && <Shield className="w-3 h-3 text-purple-500" />}
          {usuario ? usuario.rol : "Invitado"}
        </span>
      </span>

      <span className="text-muted-foreground text-[10px]">|</span>

      <button
        type="button"
        onClick={() =>
          cambiarRol(
            "cliente@pidegas.pe",
            "ClientePassword123!",
            "Cliente",
            "/cliente/tienda"
          )
        }
        disabled={cargando !== null}
        className={`px-2 py-0.5 rounded-md font-medium transition cursor-pointer ${
          usuario?.rol === "CLIENTE"
            ? "bg-emerald-600 text-white font-bold"
            : "hover:bg-background text-muted-foreground hover:text-foreground"
        }`}
      >
        {cargando === "Cliente" ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : (
          "Cliente"
        )}
      </button>

      {/* Selector de cualquier distribuidora */}
      <div ref={dropdownRef} className="relative">
        <button
          type="button"
          onClick={abrirSelectorDistribuidoras}
          disabled={cargando !== null}
          className={`px-2 py-0.5 rounded-md font-medium transition inline-flex items-center gap-1 cursor-pointer ${
            usuario?.rol === "EMPRESA"
              ? "bg-primary text-primary-foreground font-bold"
              : "hover:bg-background text-muted-foreground hover:text-foreground"
          }`}
        >
          <Building2 className="w-3 h-3" />
          <span>Distribuidoras</span>
          <ChevronDown className="w-3 h-3" />
        </button>

        {menuEmpresasAbierto && (
          <div className="absolute left-0 mt-2 w-80 bg-white text-slate-900 rounded-lg border border-slate-200 shadow-2xl z-[1300] overflow-hidden">
            <div className="p-2.5 border-b border-slate-100 space-y-1.5">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block">
                Entrar a ver y confirmar pedidos como:
              </span>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={busquedaEmp}
                  onChange={(e) => setBusquedaEmp(e.target.value)}
                  placeholder="Buscar distribuidora o RUC..."
                  style={{ paddingLeft: "30px" }}
                  className="w-full h-8 pr-2.5 text-xs rounded-md bg-[#F5F6F8] border border-slate-200 focus:bg-white focus:border-primary outline-none"
                  autoFocus
                />
              </div>
            </div>

            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
              {cargandoEmpresas ? (
                <div className="p-4 text-center text-slate-400 flex items-center justify-center gap-2 text-xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
                  <span>Cargando distribuidoras...</span>
                </div>
              ) : empresasFiltradas.length === 0 ? (
                <div className="p-4 text-center text-slate-400 text-xs">
                  No se encontraron distribuidoras
                </div>
              ) : (
                empresasFiltradas.map((emp) => (
                  <button
                    key={emp.publicId}
                    type="button"
                    disabled={cargando !== null}
                    onClick={() => entrarComoDistribuidora(emp)}
                    className="w-full px-3 py-2 text-left hover:bg-[#F5F6F8] flex items-center justify-between gap-2 transition cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate m-0">
                        {emp.nombreComercial}
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono truncate m-0">
                        RUC {emp.ruc} · {emp.estado}
                      </p>
                    </div>
                    {cargando === `emp-${emp.publicId}` ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-primary shrink-0" />
                    ) : (
                      <span className="text-[10px] font-bold text-primary shrink-0">
                        Entrar →
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() =>
          cambiarRol(
            "repartidor@pidegas.pe",
            "RepartidorPassword123!",
            "Repartidor",
            "/repartidor/pedidos"
          )
        }
        disabled={cargando !== null}
        className={`px-2 py-0.5 rounded-md font-medium transition cursor-pointer ${
          usuario?.rol === "REPARTIDOR"
            ? "bg-blue-600 text-white font-bold"
            : "hover:bg-background text-muted-foreground hover:text-foreground"
        }`}
      >
        {cargando === "Repartidor" ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : (
          "Repartidor"
        )}
      </button>

      <button
        type="button"
        onClick={() => {
          if (sesionAdminRespaldo) {
            salirSupervisionEmpresa();
            window.location.href = "/admin/empresas";
          } else {
            cambiarRol(
              "admin@pidegas.pe",
              "AdminPassword123!",
              "Admin",
              "/admin/empresas"
            );
          }
        }}
        disabled={cargando !== null}
        className={`px-2 py-0.5 rounded-md font-medium transition cursor-pointer ${
          usuario?.rol === "ADMIN"
            ? "bg-purple-600 text-white font-bold"
            : "hover:bg-background text-muted-foreground hover:text-foreground"
        }`}
      >
        {cargando === "Admin" ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : (
          "Admin"
        )}
      </button>
    </div>
  );
}
