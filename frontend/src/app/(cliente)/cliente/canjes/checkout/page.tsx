"use client";

import React, { useState, useEffect, useMemo, useTransition } from "react";
import Link from "next/link";
import {
  Gift,
  MapPin,
  Truck,
  Phone,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Clock,
  Sparkles,
  AlertCircle,
  Copy,
  Check,
  Building2,
  User,
  FileText,
  Loader2,
  Trash2,
  Plus,
  Minus,
  Home,
  Briefcase,
  Building,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ItemCarritoCanje,
  obtenerCarritoCanjes,
  actualizarCantidadCarritoCanjes,
  eliminarDelCarritoCanjes,
  vaciarCarritoCanjes,
  registrarNuevosCanjes,
  CanjePedidoCliente,
  obtenerSaldoPuntosOverride,
  guardarSaldoPuntosOverride,
} from "../carrito-canjes";
import {
  obtenerDireccionGas,
  guardarDireccionGas,
  obtenerEmpresaSeleccionada,
  obtenerMisDirecciones,
  DireccionClienteGuardada,
} from "@/librerias/carrito-gas";
import { fidelizacionApi } from "@/librerias/api/fidelizacion.api";
import { ubigeoApi } from "@/librerias/api/ubigeo.api";
import { authApi } from "@/librerias/api/auth.api";
import { useAuthStore } from "@/store/auth-store";

const normalizarUbigeo = (v?: string) =>
  (v || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase();

const DEPARTAMENTOS_FALLBACK = [
  "LIMA",
  "CALLAO",
  "AREQUIPA",
  "LA LIBERTAD",
  "CUSCO",
  "PIURA",
  "LAMBAYEQUE",
  "JUNIN",
  "ANCASH",
  "ICA",
];

export default function CanjesCheckoutPage() {
  const { usuario } = useAuthStore();
  const [isPending, startTransition] = useTransition();

  const [items, setItems] = useState<ItemCarritoCanje[]>([]);
  const [saldoLocal, setSaldoLocal] = useState<number>(0);
  const [direccionesGuardadas, setDireccionesGuardadas] = useState<
    DireccionClienteGuardada[]
  >([]);
  const [direccionActivaId, setDireccionActivaId] = useState<string | null>(null);

  // Ubigeo en cascada
  const [departamentos, setDepartamentos] = useState<string[]>(DEPARTAMENTOS_FALLBACK);
  const [provincias, setProvincias] = useState<string[]>(["LIMA"]);
  const [distritos, setDistritos] = useState<string[]>(["LOS OLIVOS"]);
  const provinciaDeseadaRef = React.useRef<string | null>("LIMA");
  const distritoDeseadoRef = React.useRef<string | null>("LOS OLIVOS");

  // Formulario de despacho
  const [nombreTitular, setNombreTitular] = useState("");
  const [documentoDni, setDocumentoDni] = useState("");
  const [telefono, setTelefono] = useState("");
  const [direccionExacta, setDireccionExacta] = useState("");
  const [departamento, setDepartamento] = useState("LIMA");
  const [ciudad, setCiudad] = useState("LIMA");
  const [distrito, setDistrito] = useState("LOS OLIVOS");
  const [referencia, setReferencia] = useState("");
  const [notas, setNotas] = useState("");
  const [latitud, setLatitud] = useState(-11.9912);
  const [longitud, setLongitud] = useState(-77.0711);
  const [distribuidorAsignado, setDistribuidorAsignado] = useState(
    "Almacén Central RappiGas"
  );

  // Estado de éxito y validación
  const [canjeExitoso, setCanjeExitoso] = useState<{
    idMaster: string;
    canjes: CanjePedidoCliente[];
    totalPuntos: number;
    nuevoSaldo: number;
  } | null>(null);
  const [copiadoIdx, setCopiadoIdx] = useState<number | null>(null);
  const [errorCanje, setErrorCanje] = useState<string | null>(null);
  const [campoError, setCampoError] = useState<
    "nombre" | "dni" | "direccion" | "telefono" | null
  >(null);

  const nombreInputRef = React.useRef<HTMLInputElement | null>(null);
  const dniInputRef = React.useRef<HTMLInputElement | null>(null);
  const direccionInputRef = React.useRef<HTMLInputElement | null>(null);
  const telefonoInputRef = React.useRef<HTMLInputElement | null>(null);

  const aplicarDireccionGuardada = (dir: DireccionClienteGuardada) => {
    const depNorm = normalizarUbigeo(dir.departamento || "LIMA");
    const provNorm = normalizarUbigeo(dir.provincia || dir.ciudad || depNorm);
    const distNorm = normalizarUbigeo(dir.distrito || "LOS OLIVOS");
    provinciaDeseadaRef.current = provNorm;
    distritoDeseadoRef.current = distNorm;
    setDireccionActivaId(dir.id);
    setDireccionExacta(dir.direccionExacta || "");
    setDepartamento(depNorm);
    setCiudad(provNorm);
    setDistrito(distNorm);
    setReferencia(dir.referencia || "");
    if (dir.telefono) setTelefono(dir.telefono);
    if (typeof dir.latitud === "number") setLatitud(dir.latitud);
    if (typeof dir.longitud === "number") setLongitud(dir.longitud);
  };

  // Cargar datos iniciales
  useEffect(() => {
    setItems(obtenerCarritoCanjes());

    const listaDirs = obtenerMisDirecciones(usuario?.publicId);
    setDireccionesGuardadas(listaDirs);
    const dirGuardada = obtenerDireccionGas();
    const pred = listaDirs.find((d) => d.esPredeterminada) || listaDirs[0];
    const fuente = dirGuardada && dirGuardada.direccionExacta ? dirGuardada : pred;

    if (fuente) {
      const matchGuardada = listaDirs.find(
        (d) =>
          normalizarUbigeo(d.direccionExacta) ===
          normalizarUbigeo(fuente.direccionExacta)
      );
      if (matchGuardada) setDireccionActivaId(matchGuardada.id);

      const depNorm = normalizarUbigeo(fuente.departamento || "LIMA");
      const provNorm = normalizarUbigeo(
        ("provincia" in fuente && fuente.provincia) || fuente.ciudad || depNorm
      );
      const distNorm = normalizarUbigeo(fuente.distrito || "LOS OLIVOS");
      provinciaDeseadaRef.current = provNorm;
      distritoDeseadoRef.current = distNorm;
      setDireccionExacta(fuente.direccionExacta || "");
      setDepartamento(depNorm);
      setCiudad(provNorm);
      setDistrito(distNorm);
      setReferencia(fuente.referencia || "");
      const telGuardado =
        typeof window !== "undefined"
          ? localStorage.getItem("rappigas_cliente_telefono")
          : "";
      setTelefono(fuente.telefono || telGuardado || "");
      if (typeof fuente.latitud === "number") setLatitud(fuente.latitud);
      if (typeof fuente.longitud === "number") setLongitud(fuente.longitud);
    }

    const empGuardada = obtenerEmpresaSeleccionada();
    if (empGuardada) {
      setDistribuidorAsignado(
        empGuardada.nombreComercial ||
          empGuardada.razonSocial ||
          "Distribuidora Oficial RappiGas"
      );
    }

    if (usuario?.nombres) {
      setNombreTitular(`${usuario.nombres} ${usuario.apellidos || ""}`.trim());
    }

    // DNI / Teléfono del perfil si existen
    if (typeof window !== "undefined") {
      const dniGuardado = localStorage.getItem("rappigas_cliente_dni") || "";
      if (dniGuardado && !dniGuardado.includes("@")) {
        setDocumentoDni(dniGuardado);
      }
    }

    if (usuario) {
      authApi
        .obtenerPerfil()
        .then((perfil) => {
          if (perfil?.telefono) {
            setTelefono((prev) => prev || perfil.telefono || "");
          }
          if (perfil?.nombres) {
            setNombreTitular(
              (prev) =>
                prev || `${perfil.nombres} ${perfil.apellidos || ""}`.trim()
            );
          }
        })
        .catch(() => {});
    }

    // Saldo real de billetera
    fidelizacionApi
      .obtenerBilletera()
      .then((b) => {
        const override = obtenerSaldoPuntosOverride();
        setSaldoLocal(
          typeof b?.saldoPuntos === "number"
            ? override !== null
              ? Math.min(override, b.saldoPuntos)
              : b.saldoPuntos
            : override ?? 0
        );
      })
      .catch(() => {
        const override = obtenerSaldoPuntosOverride();
        setSaldoLocal(override ?? 0);
      });

    const handleSync = () => setItems(obtenerCarritoCanjes());
    window.addEventListener("carrito_canjes_actualizado", handleSync);
    return () =>
      window.removeEventListener("carrito_canjes_actualizado", handleSync);
  }, [usuario]);

  // Cargar departamentos del backend
  useEffect(() => {
    ubigeoApi
      .listarDepartamentos()
      .then((lista) => {
        if (Array.isArray(lista) && lista.length > 0) setDepartamentos(lista);
      })
      .catch(() => {});
  }, []);

  // Cargar provincias según departamento
  useEffect(() => {
    if (!departamento) return;
    ubigeoApi
      .listarProvincias(departamento)
      .then((lista) => {
        if (Array.isArray(lista) && lista.length > 0) {
          setProvincias(lista);
          const deseada = provinciaDeseadaRef.current;
          const matchDeseada = deseada
            ? lista.find((p) => normalizarUbigeo(p) === normalizarUbigeo(deseada))
            : undefined;
          const matchActual = lista.find(
            (p) => normalizarUbigeo(p) === normalizarUbigeo(ciudad)
          );
          const matchCapital = lista.find(
            (p) => normalizarUbigeo(p) === normalizarUbigeo(departamento)
          );
          setCiudad(matchDeseada || matchActual || matchCapital || lista[0]);
        } else {
          setProvincias([departamento]);
          setCiudad(departamento);
        }
      })
      .catch(() => {
        setProvincias([ciudad || departamento]);
      });
  }, [departamento]);

  // Cargar distritos según provincia
  useEffect(() => {
    if (!departamento || !ciudad) return;
    ubigeoApi
      .listarDistritos(departamento, ciudad)
      .then((dists) => {
        if (Array.isArray(dists) && dists.length > 0) {
          const nombres = dists.map((i) => i.distrito);
          const deseado = distritoDeseadoRef.current;
          const matchDeseado = deseado
            ? nombres.find((n) => normalizarUbigeo(n) === normalizarUbigeo(deseado))
            : undefined;
          const matchActual = nombres.find(
            (n) => normalizarUbigeo(n) === normalizarUbigeo(distrito)
          );
          if (deseado && !matchDeseado) {
            setDistritos([deseado, ...nombres]);
            setDistrito(deseado);
          } else {
            setDistritos(nombres);
            setDistrito(matchDeseado || matchActual || nombres[0]);
          }
        } else {
          setDistritos([distrito || ciudad]);
        }
      })
      .catch(() => {
        setDistritos([distrito || ciudad]);
      });
  }, [departamento, ciudad]);

  // Totales
  const totalPuntos = useMemo(
    () => items.reduce((acc, item) => acc + item.premio.puntos * item.cantidad, 0),
    [items]
  );

  const totalArticulos = useMemo(
    () => items.reduce((acc, item) => acc + item.cantidad, 0),
    [items]
  );

  const totalValorSoles = useMemo(
    () =>
      items.reduce(
        (acc, item) => acc + item.premio.valorSoles * item.cantidad,
        0
      ),
    [items]
  );

  const alcanzanPuntos = saldoLocal >= totalPuntos;
  const saldoRestante = saldoLocal - totalPuntos;
  const puntosFaltantes = Math.max(0, totalPuntos - saldoLocal);

  const handleModificarCantidad = (premioId: string, nuevaCant: number) => {
    setItems(actualizarCantidadCarritoCanjes(premioId, nuevaCant));
  };

  const handleEliminarItem = (premioId: string) => {
    setItems(eliminarDelCarritoCanjes(premioId));
  };

  const handleCopiarCupon = (codigo: string, idx: number) => {
    navigator.clipboard.writeText(codigo);
    setCopiadoIdx(idx);
    setTimeout(() => setCopiadoIdx(null), 2200);
  };

  const handleConfirmarCanje = () => {
    if (items.length === 0) {
      setCampoError(null);
      setErrorCanje("No tienes premios seleccionados en tu carrito.");
      return;
    }
    if (!alcanzanPuntos) {
      setCampoError(null);
      setErrorCanje(
        `Puntos insuficientes. Te faltan ${puntosFaltantes.toLocaleString()} puntos para completar este canje.`
      );
      return;
    }
    if (!nombreTitular.trim()) {
      setCampoError("nombre");
      setErrorCanje("Por favor ingresa el nombre completo de quien recibe el premio.");
      return;
    }
    if (!direccionExacta.trim()) {
      setCampoError("direccion");
      setErrorCanje("Por favor ingresa la dirección exacta de entrega.");
      return;
    }
    if (!telefono.trim()) {
      setCampoError("telefono");
      setErrorCanje("Por favor ingresa un teléfono de contacto para coordinar la entrega.");
      return;
    }

    startTransition(() => {
      setCampoError(null);
      setErrorCanje(null);
      const timestamp = new Date().toISOString().replace("T", " ").substring(0, 16);
      const idMaster = `CNJ-${Date.now().toString().slice(-6)}`;

      const nuevosCanjes: CanjePedidoCliente[] = items.map((it, idx) => {
        const codigoCupon = `${
          it.premio.codigoCupon || "PREMIO"
        }-${Math.floor(1000 + Math.random() * 9000)}`;
        return {
          id: `${idMaster}-${idx + 1}`,
          codigoCupon,
          fecha: timestamp,
          cliente: {
            nombre: nombreTitular.trim(),
            documento: documentoDni.trim() || "—",
            telefono: telefono.trim(),
            distrito: distrito.trim(),
            direccion: `${direccionExacta.trim()}, ${distrito.trim()}, ${ciudad.trim()}`,
            email: usuario?.email || "cliente@pidegas.pe",
          },
          premio: {
            id: it.premio.id,
            nombre: it.premio.nombre,
            categoria: it.premio.categoria,
            marca: it.premio.marca,
            imagen: it.premio.imagen,
            puntos: it.premio.puntos * it.cantidad,
            valorSoles: it.premio.valorSoles * it.cantidad,
          },
          estado: "EN_CURSO",
          distribuidorAsignado,
          repartidor: "Repartidor Express #03 (Asignado)",
          fechaEntregaEstimada: "Entre 24 y 48 horas hábiles",
          observaciones: `${notas.trim() || "Entrega de canje"} (${it.cantidad} und)`,
        };
      });

      registrarNuevosCanjes(nuevosCanjes);

      const nuevoSaldo = Math.max(0, saldoLocal - totalPuntos);
      guardarSaldoPuntosOverride(nuevoSaldo);
      setSaldoLocal(nuevoSaldo);

      guardarDireccionGas({
        direccionExacta: direccionExacta.trim(),
        distrito: distrito.trim(),
        ciudad: ciudad.trim(),
        departamento: departamento.trim(),
        referencia: referencia.trim(),
        telefono: telefono.trim(),
        notas: notas.trim(),
        latitud,
        longitud,
      });

      vaciarCarritoCanjes();
      setItems([]);

      setCanjeExitoso({
        idMaster,
        canjes: nuevosCanjes,
        totalPuntos,
        nuevoSaldo,
      });
    });
  };

  const renderIconoDir = (tipo: string) => {
    switch (tipo) {
      case "casa":
        return <Home className="w-3 h-3" />;
      case "trabajo":
        return <Briefcase className="w-3 h-3" />;
      case "departamento":
        return <Building className="w-3 h-3" />;
      default:
        return <Star className="w-3 h-3" />;
    }
  };

  // =========================================================================
  // PANTALLA DE ÉXITO
  // =========================================================================
  if (canjeExitoso) {
    return (
      <div className="w-full max-w-2xl mx-auto py-8 sm:py-10 px-4 text-slate-800">
        <div className="bg-white rounded-lg border border-slate-200/90 shadow-lg overflow-hidden">
          <div className="bg-primary px-6 py-7 text-center text-primary-foreground">
            <div className="w-14 h-14 rounded-md bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md animate-in zoom-in-75">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <p className="mt-3 text-[11px] font-bold uppercase tracking-wider opacity-85">
              Canje confirmado · #{canjeExitoso.idMaster}
            </p>
            <h1 className="text-2xl font-black tracking-tight mt-1">
              ¡Tus premios están en camino!
            </h1>
            <p className="text-xs sm:text-sm opacity-85 mt-1.5 max-w-md mx-auto">
              Se descontaron{" "}
              <strong>{canjeExitoso.totalPuntos.toLocaleString()} PTS</strong>. Tu
              saldo disponible ahora es{" "}
              <strong>{canjeExitoso.nuevoSaldo.toLocaleString()} PTS</strong>.
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="bg-[#F8F9FB] rounded-md border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-200/80 pb-2 text-xs">
                <span className="font-extrabold text-slate-800 uppercase">
                  Premios y cupones ({canjeExitoso.canjes.length})
                </span>
                <span className="font-mono text-slate-500">
                  {distribuidorAsignado}
                </span>
              </div>

              <div className="divide-y divide-slate-200/60">
                {canjeExitoso.canjes.map((canje, idx) => (
                  <div
                    key={canje.id}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 first:pt-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-md bg-white border border-slate-200 p-1 flex items-center justify-center shrink-0">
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
                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 truncate m-0">
                          {canje.premio.nombre}
                        </h4>
                        <p className="text-[11px] text-slate-500 font-mono m-0">
                          {canje.premio.puntos.toLocaleString()} PTS · En Reparto
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopiarCupon(canje.codigoCupon, idx)}
                      className="h-8 px-3 rounded-md bg-white hover:bg-slate-100 border border-slate-200 font-mono font-bold text-xs text-slate-900 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      <span>{canje.codigoCupon}</span>
                      {copiadoIdx === idx ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Link href="/cliente/canjes/historial" className="w-full">
                <Button className="w-full bg-primary hover:opacity-90 text-primary-foreground font-bold text-sm rounded-md h-11 gap-2 cursor-pointer">
                  <FileText className="w-4 h-4" />
                  <span>Ver en Mis Canjes</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/cliente/canjes" className="w-full">
                <Button
                  variant="outline"
                  className="w-full font-bold text-sm rounded-md h-11 border-slate-300 cursor-pointer"
                >
                  Seguir viendo premios
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // CARRITO VACÍO
  // =========================================================================
  if (items.length === 0) {
    return (
      <div className="w-full max-w-md mx-auto py-16 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto">
          <Gift className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-black text-slate-950 m-0">
            Tu carrito de canjes está vacío
          </h2>
          <p className="text-sm text-slate-500 m-0">
            Explora el catálogo y agrega premios para canjear tus RappiPuntos.
          </p>
        </div>
        <Link href="/cliente/canjes" className="inline-block pt-1">
          <Button className="bg-primary hover:opacity-90 text-primary-foreground font-bold text-sm rounded-md px-6 h-10 cursor-pointer gap-2">
            <Sparkles className="w-4 h-4" />
            <span>Explorar Premios</span>
          </Button>
        </Link>
      </div>
    );
  }

  // =========================================================================
  // CHECKOUT DE CANJES (FULL-WIDTH WEB + DIDI FOOD MÓVIL, IGUAL A /cliente/checkout)
  // =========================================================================
  return (
    <div className="w-full min-h-[calc(100svh-64px)] bg-[#f5f6f8] lg:bg-transparent">
      {/* Cabecera compacta móvil */}
      <div className="lg:hidden sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-3.5 h-13 flex items-center justify-between gap-3">
        <Link
          href="/cliente/canjes"
          aria-label="Volver a premios"
          className="size-9 rounded-md bg-slate-100 active:scale-95 text-slate-800 flex items-center justify-center shrink-0 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1 min-w-0 text-center">
          <h1 className="text-[15px] font-extrabold text-slate-900 leading-tight truncate m-0">
            Finalizar canje
          </h1>
          <p className="text-[10.5px] text-slate-500 truncate m-0">
            Saldo: {saldoLocal.toLocaleString()} PTS · Envío gratis
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-md bg-primary/10 text-primary text-[10.5px] font-extrabold shrink-0">
          {totalArticulos} {totalArticulos === 1 ? "und" : "unds"}
        </span>
      </div>

      {/* Contenedor FULL-WIDTH */}
      <div className="w-full px-3 sm:px-5 lg:px-6 pt-3.5 lg:pt-4 pb-32 lg:pb-8 space-y-4 text-slate-800">
        {/* Cabecera Desktop Full-Width */}
        <div className="hidden lg:flex items-center justify-between gap-4 bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] px-5 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/cliente/canjes"
              aria-label="Volver al catálogo"
              className="w-9 h-9 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-800 flex items-center justify-center shrink-0 transition"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-950 leading-tight m-0">
                Finalizar canje de premios
              </h1>
              <p className="text-xs text-slate-500 m-0 mt-0.5">
                Verifica los datos de entrega y confirma el descuento de tus RappiPuntos.
              </p>
            </div>
          </div>

          {/* Stepper limpio */}
          <div className="flex items-center gap-2.5 text-xs font-bold shrink-0">
            <Link
              href="/cliente/canjes"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
            >
              <Check className="w-3.5 h-3.5" strokeWidth={3} />
              <span>1. Premios</span>
            </Link>
            <span className="w-4 h-px bg-slate-300" />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary text-primary-foreground">
              <span>2. Entrega y Confirmación</span>
            </span>
            <span className="w-4 h-px bg-slate-200" />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F5F6F8] text-slate-400">
              <span>3. Confirmado</span>
            </span>
          </div>
        </div>

        {/* Layout 2 columnas (8 + 4 en web) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
          {/* COLUMNA IZQUIERDA (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            {/* 1. BILLETERA DE PUNTOS COMPACTA */}
            <section className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 sm:px-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                      Billetera Club RappiPuntos
                    </span>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-lg sm:text-xl font-black text-slate-950 font-mono leading-none">
                        {saldoLocal.toLocaleString()} PTS
                      </span>
                      <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-md bg-primary/10 text-primary">
                        Disponibles
                      </span>
                    </div>
                  </div>
                </div>

                {/* Resumen rápido A Canjear -> Saldo Final */}
                <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-4 bg-[#F8F9FB] border border-slate-200/70 rounded-md px-3.5 py-2 text-xs">
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 block">
                      A canjear
                    </span>
                    <span className="font-mono font-black text-primary text-sm">
                      -{totalPuntos.toLocaleString()} PTS
                    </span>
                  </div>
                  <span className="hidden sm:inline text-slate-300">→</span>
                  <div>
                    <span className="text-[10px] font-semibold text-slate-400 block">
                      Saldo final
                    </span>
                    <span
                      className={`font-mono font-black text-sm ${
                        alcanzanPuntos ? "text-emerald-700" : "text-rose-600"
                      }`}
                    >
                      {saldoRestante.toLocaleString()} PTS
                    </span>
                  </div>
                </div>
              </div>

              {!alcanzanPuntos && (
                <div className="p-2.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-[11.5px] font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>
                    Te faltan{" "}
                    <strong>{puntosFaltantes.toLocaleString()} puntos</strong>{" "}
                    para completar este canje. Ajusta cantidades en el resumen o
                    acumula más puntos pidiendo gas.
                  </span>
                </div>
              )}
            </section>

            {/* 2. DATOS DEL DESTINATARIO Y DIRECCIÓN CON UBIGEO */}
            <section className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="size-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <MapPin className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-black text-slate-950 leading-tight m-0">
                      Datos de entrega y destinatario
                    </h2>
                    <p className="text-[11px] text-slate-500 truncate m-0 mt-0.5">
                      Premarcada con tu dirección principal · selecciona o edita el Ubigeo
                    </p>
                  </div>
                </div>

                <Link
                  href="/cliente/direcciones"
                  className="hidden sm:inline-flex items-center h-8 px-3 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-700 text-[11px] font-bold transition"
                >
                  Gestionar direcciones
                </Link>
              </div>

              {/* Selector rápido de direcciones guardadas */}
              {direccionesGuardadas.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <span className="text-[10.5px] font-bold text-slate-400 uppercase tracking-wider mr-1 shrink-0">
                    Guardadas:
                  </span>
                  {direccionesGuardadas.map((dir) => {
                    const activa = direccionActivaId === dir.id;
                    return (
                      <button
                        key={dir.id}
                        type="button"
                        onClick={() => aplicarDireccionGuardada(dir)}
                        className={`h-8 px-3 rounded-md text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer border ${
                          activa
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-[#F8F9FB] text-slate-700 border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        {renderIconoDir(dir.tipoIcono)}
                        <span>{dir.etiqueta}</span>
                        <span
                          className={`text-[10px] ${
                            activa ? "opacity-80" : "text-slate-400"
                          }`}
                        >
                          · {dir.distrito}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Grid compacto 6 columnas en web, 2 columnas en móvil */}
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                {/* Titular + DNI + Celular */}
                <div className="col-span-2 md:col-span-2 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Nombre receptor *
                  </label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={nombreInputRef}
                      type="text"
                      value={nombreTitular}
                      onChange={(e) => setNombreTitular(e.target.value)}
                      placeholder="Nombre completo"
                      className="w-full h-9.5 pl-8.5 pr-3 text-xs rounded-md border border-slate-200 bg-[#F8F9FB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-semibold transition"
                    />
                  </div>
                </div>

                <div className="col-span-1 md:col-span-2 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    DNI (opcional)
                  </label>
                  <input
                    ref={dniInputRef}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={documentoDni}
                    onChange={(e) =>
                      setDocumentoDni(e.target.value.replace(/\D/g, "").slice(0, 12))
                    }
                    placeholder="Ej: 45892147"
                    className="w-full h-9.5 px-3 text-xs rounded-md border border-slate-200 bg-[#F8F9FB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono font-bold transition"
                  />
                </div>

                <div className="col-span-1 md:col-span-2 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Celular / WhatsApp *
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={telefonoInputRef}
                      type="tel"
                      inputMode="tel"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="987654321"
                      className="w-full h-9.5 pl-8 pr-2.5 text-xs rounded-md border border-slate-200 bg-[#F8F9FB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono font-bold transition"
                    />
                  </div>
                </div>

                {/* Dirección exacta */}
                <div className="col-span-2 md:col-span-6 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Dirección exacta de entrega *
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={direccionInputRef}
                      type="text"
                      value={direccionExacta}
                      onChange={(e) => {
                        setDireccionActivaId(null);
                        setDireccionExacta(e.target.value);
                      }}
                      placeholder="Ej: Av. Antúnez de Mayolo 1234"
                      className="w-full h-9.5 pl-8.5 pr-3 text-xs rounded-md border border-slate-200 bg-[#F8F9FB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-semibold transition"
                    />
                  </div>
                </div>

                {/* Ubigeo en 3 columnas */}
                <div className="col-span-1 md:col-span-2 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Departamento *
                  </label>
                  <select
                    value={departamento}
                    onChange={(e) => {
                      provinciaDeseadaRef.current = null;
                      distritoDeseadoRef.current = null;
                      setDepartamento(e.target.value);
                    }}
                    className="w-full h-9.5 px-2.5 text-xs rounded-md border border-slate-200 bg-[#F8F9FB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-semibold cursor-pointer transition"
                  >
                    {departamentos.map((dep) => (
                      <option key={dep} value={dep}>
                        {dep}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-1 md:col-span-2 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Provincia *
                  </label>
                  <select
                    value={ciudad}
                    onChange={(e) => {
                      provinciaDeseadaRef.current = e.target.value;
                      distritoDeseadoRef.current = null;
                      setCiudad(e.target.value);
                    }}
                    className="w-full h-9.5 px-2.5 text-xs rounded-md border border-slate-200 bg-[#F8F9FB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-semibold cursor-pointer transition"
                  >
                    {provincias.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2 md:col-span-2 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Distrito *
                  </label>
                  <select
                    value={distrito}
                    onChange={(e) => {
                      distritoDeseadoRef.current = e.target.value;
                      setDistrito(e.target.value);
                    }}
                    className="w-full h-9.5 px-2.5 text-xs rounded-md border border-slate-200 bg-[#F8F9FB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-semibold cursor-pointer transition"
                  >
                    {distritos.map((dist) => (
                      <option key={dist} value={dist}>
                        {dist}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Referencia + Nota */}
                <div className="col-span-1 md:col-span-3 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Referencia
                  </label>
                  <input
                    type="text"
                    value={referencia}
                    onChange={(e) => setReferencia(e.target.value)}
                    placeholder="Ej: Reja blanca, piso 2"
                    className="w-full h-9.5 px-3 text-xs rounded-md border border-slate-200 bg-[#F8F9FB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-medium transition"
                  />
                </div>

                <div className="col-span-1 md:col-span-3 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Instrucciones de entrega
                  </label>
                  <input
                    type="text"
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Ej: Llamar antes de entregar"
                    className="w-full h-9.5 px-3 text-xs rounded-md border border-slate-200 bg-[#F8F9FB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-medium transition"
                  />
                </div>
              </div>
            </section>

            {/* 3. LOGÍSTICA DE DESPACHO COMPACTA */}
            <section className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] px-4 py-3.5 sm:px-5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="size-10 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-extrabold text-slate-950 truncate m-0">
                      {distribuidorAsignado}
                    </h3>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-0.5 flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-primary" />
                        <strong className="text-slate-700">24–48 h hábiles</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        Garantía sellada
                      </span>
                    </div>
                  </div>
                </div>

                <span className="px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
                  <Truck className="w-3.5 h-3.5" />
                  <span>Envío Gratis</span>
                </span>
              </div>
            </section>
          </div>

          {/* COLUMNA DERECHA (4 cols): Resumen sticky */}
          <aside className="lg:col-span-4 space-y-3 lg:sticky lg:top-20">
            <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black text-slate-950 m-0">
                    Resumen del canje
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-[#F5F6F8] text-slate-600 text-[10.5px] font-bold">
                    {totalArticulos} {totalArticulos === 1 ? "premio" : "premios"}
                  </span>
                </div>
                <Link
                  href="/cliente/canjes"
                  className="text-xs font-bold text-primary hover:underline"
                >
                  Agregar
                </Link>
              </div>

              {/* Lista de premios con controles de cantidad */}
              <div className="space-y-2.5 divide-y divide-slate-100 max-h-[260px] overflow-y-auto pr-0.5">
                {items.map((item) => {
                  const subtotalItem = item.premio.puntos * item.cantidad;
                  return (
                    <div
                      key={item.premio.id}
                      className="pt-2.5 first:pt-0 flex items-center justify-between gap-2.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="size-12 rounded-md bg-[#F5F6F8] border border-slate-200/70 p-1.5 flex items-center justify-center shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.premio.imagen}
                            alt={item.premio.nombre}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src =
                                "/products/balon-10kg-premium.png";
                            }}
                          />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug m-0">
                            {item.premio.nombre}
                          </h4>
                          <div className="flex items-center gap-1.5 mt-1">
                            <button
                              type="button"
                              onClick={() =>
                                handleModificarCantidad(
                                  item.premio.id,
                                  item.cantidad - 1
                                )
                              }
                              className="w-5 h-5 rounded-sm bg-[#F5F6F8] hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-2.5 h-2.5" />
                            </button>
                            <span className="font-mono font-bold text-xs w-4 text-center">
                              {item.cantidad}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleModificarCantidad(
                                  item.premio.id,
                                  item.cantidad + 1
                                )
                              }
                              className="w-5 h-5 rounded-sm bg-primary/10 hover:bg-primary/20 text-primary flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-xs font-black text-slate-900 font-mono">
                          {subtotalItem.toLocaleString()} pts
                        </span>
                        <button
                          type="button"
                          onClick={() => handleEliminarItem(item.premio.id)}
                          className="text-slate-400 hover:text-rose-600 transition cursor-pointer"
                          title="Quitar premio"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desglose */}
              <div className="border-t border-slate-100 pt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Valor referencial</span>
                  <span className="font-mono font-bold text-slate-800">
                    S/ {totalValorSoles.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>Costo de despacho</span>
                  <span className="font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md text-[10px]">
                    GRATIS
                  </span>
                </div>

                <div className="border-t border-dashed border-slate-200 pt-3 flex items-center justify-between">
                  <div>
                    <span className="text-sm font-extrabold text-slate-950 block leading-tight">
                      Puntos a descontar
                    </span>
                    <span className="text-[10.5px] text-slate-400">
                      100% canjeado con puntos
                    </span>
                  </div>
                  <span className="text-xl font-black text-primary font-mono">
                    {totalPuntos.toLocaleString()} pts
                  </span>
                </div>
              </div>

              {/* CTA escritorio (sin desbordamiento de texto) */}
              <div className="hidden lg:block space-y-2 pt-1">
                <Button
                  type="button"
                  onClick={handleConfirmarCanje}
                  disabled={isPending || items.length === 0 || !alcanzanPuntos}
                  size="lg"
                  className="w-full bg-primary hover:opacity-90 disabled:opacity-50 text-primary-foreground font-black text-xs sm:text-sm rounded-md h-11 shadow-sm gap-2 cursor-pointer transition"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Procesando canje...</span>
                    </>
                  ) : (
                    <>
                      <Gift className="w-4 h-4 shrink-0" />
                      <span className="truncate">Confirmar canje</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </>
                  )}
                </Button>

                <Link href="/cliente/canjes" className="block w-full">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full h-9 rounded-md text-xs font-bold text-slate-500 hover:text-slate-900 gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Seguir viendo premios</span>
                  </Button>
                </Link>
              </div>

              {/* Sellos de confianza */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Garantía sellada
                </span>
                <span className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-primary" />
                  Envío certificado
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* BARRA INFERIOR STICKY SOLO MÓVIL */}
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-[120] bg-white/98 backdrop-blur-md border-t border-slate-200/90 px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(0,0,0,0.09)]">
          <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
            <div className="shrink-0">
              <span className="text-[10.5px] font-semibold text-slate-500 block leading-none">
                Total ({totalArticulos})
              </span>
              <span className="text-[18px] font-black text-slate-900 font-mono leading-tight block mt-0.5">
                {totalPuntos.toLocaleString()} PTS
              </span>
            </div>

            <Button
              type="button"
              onClick={handleConfirmarCanje}
              disabled={isPending || items.length === 0 || !alcanzanPuntos}
              className="flex-1 h-11 rounded-md bg-primary hover:opacity-90 disabled:opacity-50 text-primary-foreground font-extrabold text-[13.5px] shadow-md gap-2 cursor-pointer active:scale-[0.98] transition"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Procesando...</span>
                </>
              ) : (
                <>
                  <span>Confirmar canje</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>

        {/* POPUP DE VALIDACIÓN */}
        {errorCanje && (
          <div
            role="alertdialog"
            aria-modal="true"
            className="fixed inset-0 z-[1300] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
            onClick={() => setErrorCanje(null)}
          >
            <div
              className="bg-white rounded-lg max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4 text-center animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="size-12 rounded-md bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-slate-900 m-0">
                  Verifica tus datos
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed m-0">
                  {errorCanje}
                </p>
              </div>

              <Button
                type="button"
                onClick={() => {
                  const target = campoError;
                  setErrorCanje(null);
                  setCampoError(null);
                  const refMap = {
                    nombre: nombreInputRef,
                    dni: dniInputRef,
                    direccion: direccionInputRef,
                    telefono: telefonoInputRef,
                  };
                  const ref = target ? refMap[target]?.current : null;
                  if (ref) {
                    ref.scrollIntoView({ behavior: "smooth", block: "center" });
                    setTimeout(() => ref.focus(), 250);
                  }
                }}
                className="w-full h-10 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-extrabold text-sm shadow-sm cursor-pointer"
              >
                {campoError ? "Ir al campo" : "Entendido"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
