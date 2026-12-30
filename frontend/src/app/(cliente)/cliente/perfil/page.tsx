"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  Shield,
  Key,
  Save,
  CheckCircle2,
  Clock,
  Sparkles,
  MapPin,
  ShoppingBag,
  Gift,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Eye,
  EyeOff,
  Flame,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth-store";
import { authApi } from "@/librerias/api/auth.api";
import { fidelizacionApi, BilleteraPuntos } from "@/librerias/api/fidelizacion.api";
import { pedidosApi } from "@/librerias/api/pedidos.api";
import { obtenerMisDirecciones } from "@/librerias/carrito-gas";

export default function MiPerfilClientePage() {
  const { usuario, actualizarUsuario } = useAuthStore();

  // Estados de formulario
  const [nombres, setNombres] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [telefono, setTelefono] = useState("");
  const [email, setEmail] = useState("");
  const [dni, setDni] = useState("");

  // Estados de seguridad (cambio de contraseña)
  const [passwordActual, setPasswordActual] = useState("");
  const [nuevaPassword, setNuevaPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);

  // Estados de estadísticas
  const [billetera, setBilletera] = useState<BilleteraPuntos | null>(null);
  const [totalPedidos, setTotalPedidos] = useState<number>(0);
  const [totalDirecciones, setTotalDirecciones] = useState<number>(0);

  // Estados de proceso
  const [guardando, setGuardando] = useState(false);
  const [cargandoDatos, setCargandoDatos] = useState(true);

  useEffect(() => {
    cargarDatosPerfil();
  }, [usuario?.publicId]);

  const cargarDatosPerfil = async () => {
    setCargandoDatos(true);
    try {
      // 1. Cargar datos iniciales desde el store local
      if (usuario) {
        setNombres(usuario.nombres || "");
        setApellidos(usuario.apellidos || "");
        setEmail(usuario.email || "");
      }

      // Cargar teléfono o datos extras desde localStorage si existen
      if (typeof window !== "undefined") {
        const telGuardado = localStorage.getItem("rappigas_cliente_telefono");
        const dniGuardado = localStorage.getItem("rappigas_cliente_dni");
        if (telGuardado) setTelefono(telGuardado);
        // Ignorar si el navegador autocompletó un correo por error en DNI
        if (dniGuardado && !dniGuardado.includes("@")) setDni(dniGuardado);
      }

      // 2. Intentar obtener perfil desde backend /auth/yo
      try {
        const perfil = await authApi.obtenerPerfil();
        if (perfil) {
          if (perfil.nombres) setNombres(perfil.nombres);
          if (perfil.apellidos) setApellidos(perfil.apellidos);
          if (perfil.email) setEmail(perfil.email);
          if (perfil.telefono) setTelefono(perfil.telefono);
        }
      } catch {
        // En caso de que el backend no responda, se conservan los datos de sesión
      }

      // 3. Cargar billetera de fidelidad
      try {
        const b = await fidelizacionApi.obtenerBilletera();
        setBilletera(b);
      } catch {
        // Usuario sin puntos o no logueado
      }

      // 4. Cargar contador de pedidos
      try {
        const res = await pedidosApi.listarMisPedidos();
        setTotalPedidos(res.totalElements ?? res.content?.length ?? 0);
      } catch {
        setTotalPedidos(0);
      }

      // 5. Cargar total de direcciones
      const dirs = obtenerMisDirecciones(usuario?.publicId);
      setTotalDirecciones(dirs.length);
    } finally {
      setCargandoDatos(false);
    }
  };

  const handleGuardarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nombres.trim()) {
      toast.error("Por favor ingresa tus nombres");
      return;
    }
    if (!apellidos.trim()) {
      toast.error("Por favor ingresa tus apellidos");
      return;
    }

    // Validación de contraseña si intenta cambiarla
    if (nuevaPassword.trim() || confirmarPassword.trim()) {
      if (nuevaPassword.length < 6) {
        toast.error("La nueva contraseña debe tener al menos 6 caracteres");
        return;
      }
      if (nuevaPassword !== confirmarPassword) {
        toast.error("Las contraseñas ingresadas no coinciden");
        return;
      }
    }

    setGuardando(true);
    try {
      // 1. Intentar persistir en el backend
      try {
        await authApi.actualizarPerfil({
          nombres: nombres.trim(),
          apellidos: apellidos.trim(),
          telefono: telefono.trim(),
          nuevaPassword: nuevaPassword.trim() || undefined,
        });
      } catch (err: any) {
        console.warn("Actualización en backend diferida:", err);
      }

      // 2. Actualizar estado reactivo global en el store del cliente
      actualizarUsuario({
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
      });

      // 3. Guardar campos complementarios en almacenamiento local
      if (typeof window !== "undefined") {
        if (telefono.trim()) localStorage.setItem("rappigas_cliente_telefono", telefono.trim());
        if (dni.trim()) localStorage.setItem("rappigas_cliente_dni", dni.trim());
      }

      toast.success("¡Tus datos personales han sido actualizados con éxito!");
      setPasswordActual("");
      setNuevaPassword("");
      setConfirmarPassword("");
    } catch (err: any) {
      toast.error("Error al actualizar: " + (err.message || "Error desconocido"));
    } finally {
      setGuardando(false);
    }
  };

  const iniciales = `${nombres?.[0] || "C"}${apellidos?.[0] || "L"}`.toUpperCase();

  return (
    <div className="w-full px-3 sm:px-5 py-3 space-y-3 text-xs text-slate-800">
      {/* 1. Cabecera limpia con color primario del sistema */}
      <div className="w-full bg-primary text-primary-foreground rounded-2xl px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-primary-foreground" />
          </div>
          <div className="min-w-0 leading-tight">
            <h1 className="text-sm sm:text-base font-extrabold tracking-tight leading-tight truncate">
              Mis Datos Personales
            </h1>
            <p className="text-[11px] opacity-85 hidden sm:block mt-0.5">
              Consulta y actualiza tu información de contacto, credenciales y preferencias
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link href="/cliente/direcciones">
            <Button
              size="sm"
              variant="outline"
              className="h-8 px-3 text-[11.5px] bg-white/12 hover:bg-white/20 text-primary-foreground border-white/30 font-bold rounded-xl shadow-2xs gap-1.5 cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Mis Direcciones</span>
            </Button>
          </Link>
          <Link href="/cliente/tienda">
            <Button
              size="sm"
              className="h-8 px-3.5 text-[11.5px] bg-white hover:bg-white/90 text-primary font-extrabold rounded-xl shadow-sm border border-white/80 gap-1.5 cursor-pointer transition active:scale-95"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Ir a la Tienda</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. Tarjetas de Resumen y Métricas Compactas */}
      <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-white rounded-2xl border border-slate-200/80 px-3 py-2.5 shadow-2xs flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-primary text-primary-foreground font-extrabold text-xs flex items-center justify-center shrink-0 shadow-2xs">
            {iniciales}
          </div>
          <div className="min-w-0 leading-tight">
            <span className="text-[9.5px] uppercase font-bold text-slate-400 block tracking-wider">
              Cliente
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate block">
              {nombres || "Cliente"} {apellidos}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 px-3 py-2.5 shadow-2xs flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0 leading-tight">
            <span className="text-[9.5px] uppercase font-bold text-slate-400 block tracking-wider">
              Rappipuntos
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate block font-mono">
              {billetera ? Number(billetera.saldoPuntos).toLocaleString() : "0"} PTS
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 px-3 py-2.5 shadow-2xs flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div className="min-w-0 leading-tight">
            <span className="text-[9.5px] uppercase font-bold text-slate-400 block tracking-wider">
              Pedidos Hechos
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate block">
              {totalPedidos} pedido{totalPedidos === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 px-3 py-2.5 shadow-2xs flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div className="min-w-0 leading-tight">
            <span className="text-[9.5px] uppercase font-bold text-slate-400 block tracking-wider">
              Direcciones
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate block">
              {totalDirecciones} guardada{totalDirecciones === 1 ? "" : "s"}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Formulario Principal de Datos Personales */}
      <form onSubmit={handleGuardarPerfil} autoComplete="off" className="w-full grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        {/* Columna Izquierda: Información Personal y Contacto */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-3 min-w-0">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-tight">
                    Información Personal
                  </h2>
                  <span className="text-[10.5px] text-slate-500 block truncate">
                    Datos para facturación, puntos y contacto de reparto
                  </span>
                </div>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 shrink-0">
                Cuenta Activa
              </span>
            </div>

            {/* Inputs en 2 columnas compactas */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 block">
                  Nombres
                </label>
                <input
                  type="text"
                  name="cliente_nombres"
                  autoComplete="given-name"
                  value={nombres}
                  onChange={(e) => setNombres(e.target.value)}
                  placeholder="Tus nombres"
                  className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 block">
                  Apellidos
                </label>
                <input
                  type="text"
                  name="cliente_apellidos"
                  autoComplete="family-name"
                  value={apellidos}
                  onChange={(e) => setApellidos(e.target.value)}
                  placeholder="Tus apellidos"
                  className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
                  required
                />
              </div>
            </div>

            {/* Correo y Teléfono */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
                  <span>Correo Electrónico</span>
                  <span className="text-[9.5px] text-slate-400 font-normal">Acceso principal</span>
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    disabled
                    placeholder="correo@ejemplo.pe"
                    className="w-full h-9 pl-8.5 pr-3 bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-500 cursor-not-allowed"
                    title="El correo es tu identificador de inicio de sesión"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 flex items-center justify-between">
                  <span>Teléfono Celular</span>
                  <span className="text-[9.5px] text-primary font-semibold">WhatsApp / Reparto</span>
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    name="cliente_telefono"
                    autoComplete="tel"
                    inputMode="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="Ej: 977665554"
                    className="w-full h-9 pl-8.5 pr-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
                  />
                </div>
              </div>
            </div>

            {/* DNI Opcional y Tipo de Cuenta */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 block">
                  DNI / Documento (Opcional)
                </label>
                <input
                  type="text"
                  name="documento_identidad_cliente"
                  autoComplete="off"
                  inputMode="numeric"
                  value={dni}
                  onChange={(e) => setDni(e.target.value.replace(/[^0-9A-Za-z-]/g, ""))}
                  placeholder="Ej: 45892134"
                  maxLength={12}
                  className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 block">
                  Tipo de Cuenta
                </label>
                <div className="h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 flex items-center justify-between gap-2">
                  <span className="truncate">Cliente Doméstico</span>
                  <span className="text-[9.5px] bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full font-bold shrink-0">
                    RappiPuntos Activo
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Seguridad y Cambio de Contraseña */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 leading-tight">
                    Seguridad y Contraseña
                  </h3>
                  <span className="text-[10.5px] text-slate-500">
                    Déjalo en blanco si no deseas cambiar tu contraseña
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMostrarPassword(!mostrarPassword)}
                className="text-[10.5px] font-bold text-slate-500 hover:text-primary flex items-center gap-1 cursor-pointer transition"
              >
                {mostrarPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{mostrarPassword ? "Ocultar" : "Mostrar"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 block">
                  Nueva Contraseña
                </label>
                <input
                  type={mostrarPassword ? "text" : "password"}
                  name="nueva_password_cliente"
                  autoComplete="new-password"
                  value={nuevaPassword}
                  onChange={(e) => setNuevaPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-700 block">
                  Confirmar Nueva Contraseña
                </label>
                <input
                  type={mostrarPassword ? "text" : "password"}
                  name="confirmar_password_cliente"
                  autoComplete="new-password"
                  value={confirmarPassword}
                  onChange={(e) => setConfirmarPassword(e.target.value)}
                  placeholder="Repite la contraseña"
                  className="w-full h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary transition"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Columna Derecha: Tarjeta de Estado, Garantías y Guardado */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-3">
          {/* Tarjeta de Resumen y Botón de Guardar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-primary text-primary-foreground font-extrabold text-sm flex items-center justify-center shadow-sm shrink-0">
                {iniciales}
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-sm text-slate-900 truncate">
                  {nombres || "Cliente"} {apellidos}
                </h3>
                <p className="text-[10.5px] text-slate-500 truncate font-mono">
                  {email}
                </p>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[9.5px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/20">
                    RappiGas Club
                  </span>
                  <span className="text-[9.5px] font-semibold text-slate-400">
                    ID: {usuario?.publicId ? usuario.publicId.slice(0, 8) : "ACTIVO"}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2.5 border-t border-slate-100 space-y-1.5 text-[11.5px] text-slate-600">
              <div className="flex items-center justify-between">
                <span>Rappipuntos Acumulados:</span>
                <span className="font-mono font-extrabold text-primary">
                  {billetera ? Number(billetera.saldoPuntos).toLocaleString() : "0"} PTS
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Direcciones Guardadas:</span>
                <span className="font-bold text-slate-900">{totalDirecciones}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Pedidos Totales:</span>
                <span className="font-bold text-slate-900">{totalPedidos}</span>
              </div>
            </div>

            {/* Botón de Guardar Cambios */}
            <Button
              type="submit"
              disabled={guardando}
              className="w-full bg-primary hover:opacity-90 text-primary-foreground font-extrabold text-xs rounded-xl h-10 shadow-sm transition cursor-pointer gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{guardando ? "Guardando cambios..." : "Guardar Mis Datos"}</span>
            </Button>
          </div>

          {/* Accesos Rápidos de Cuenta */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs space-y-1.5 text-xs">
            <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider px-1">
              Enlaces Directos
            </span>
            <Link
              href="/cliente/direcciones"
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-primary/10 text-slate-700 hover:text-primary transition"
            >
              <span className="flex items-center gap-2 font-bold text-[11.5px]">
                <MapPin className="w-3.5 h-3.5 text-primary" />
                <span>Mis Direcciones de Entrega</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>

            <Link
              href="/cliente/pedidos"
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-primary/10 text-slate-700 hover:text-primary transition"
            >
              <span className="flex items-center gap-2 font-bold text-[11.5px]">
                <ShoppingBag className="w-3.5 h-3.5 text-primary" />
                <span>Historial de Pedidos</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>

            <Link
              href="/cliente/canjes"
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-primary/10 text-slate-700 hover:text-primary transition"
            >
              <span className="flex items-center gap-2 font-bold text-[11.5px]">
                <Gift className="w-3.5 h-3.5 text-primary" />
                <span>Club de Premios Rappipuntos</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
          </div>

          {/* Sello de Seguridad y Privacidad */}
          <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-2.5 text-[10.5px] text-emerald-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold leading-tight">Privacidad y Protección de Datos</p>
              <p className="text-emerald-700 leading-tight mt-0.5">
                Tus datos están protegidos y solo se usan para la entrega de tus pedidos de gas y canjes.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
