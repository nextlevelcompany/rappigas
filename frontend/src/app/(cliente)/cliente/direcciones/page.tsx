"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  MapPin,
  Home,
  Briefcase,
  Building,
  Star,
  Bookmark,
  Plus,
  Edit3,
  Trash2,
  Check,
  Navigation,
  ShieldCheck,
  Phone,
  Flame,
  ShoppingBag,
  X,
  Compass,
  Search,
  Clock,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth-store";
import { ubigeoApi, UbigeoItem } from "@/librerias/api/ubigeo.api";
import {
  obtenerMisDirecciones,
  agregarDireccionCliente,
  actualizarDireccionCliente,
  eliminarDireccionCliente,
  establecerDireccionPredeterminada,
  guardarDireccionGas,
  DireccionClienteGuardada,
} from "@/librerias/carrito-gas";

const SelectorUbicacionMapa = dynamic(
  () =>
    import("@/components/mapa/selector-ubicacion-mapa").then(
      (mod) => mod.SelectorUbicacionMapa
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[210px] rounded-md bg-[#F5F6F8] flex flex-col items-center justify-center text-slate-400 animate-pulse">
        <MapPin className="w-6 h-6 text-primary animate-bounce mb-1" />
        <span className="text-xs font-semibold text-slate-600">
          Cargando mapa interactivo...
        </span>
      </div>
    ),
  }
);

function normalizar(texto?: string | null): string {
  return (texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase();
}

function capitalizar(texto?: string | null): string {
  const limpio = (texto || "").trim();
  if (!limpio) return "";
  return limpio
    .toLowerCase()
    .split(/\s+/)
    .map((p) => (p.length > 0 ? p[0].toUpperCase() + p.slice(1) : ""))
    .join(" ");
}

export default function MisDireccionesClientePage() {
  const { usuario } = useAuthStore();
  const [direcciones, setDirecciones] = useState<DireccionClienteGuardada[]>([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [mostrarMapaModal, setMostrarMapaModal] = useState(false);
  const [direccionEnEdicion, setDireccionEnEdicion] =
    useState<DireccionClienteGuardada | null>(null);
  const [direccionAEliminar, setDireccionAEliminar] =
    useState<DireccionClienteGuardada | null>(null);

  // Filtros y búsqueda
  const [busqueda, setBusqueda] = useState("");
  const [filtroTipo, setFiltroTipo] = useState<string>("TODAS");

  // Dirección enfocada en el panel de mapa lateral
  const [direccionEnfocadaId, setDireccionEnfocadaId] = useState<string | null>(
    null
  );

  // Campos del formulario modal
  const [etiqueta, setEtiqueta] = useState("Casa");
  const [tipoIcono, setTipoIcono] = useState<
    "casa" | "trabajo" | "departamento" | "familiar" | "otro"
  >("casa");
  const [direccionExacta, setDireccionExacta] = useState("");
  const [departamento, setDepartamento] = useState("LIMA");
  const [provincia, setProvincia] = useState("LIMA");
  const [distrito, setDistrito] = useState("LOS OLIVOS");
  const [codigoUbigeo, setCodigoUbigeo] = useState("");
  const [referencia, setReferencia] = useState("");
  const [telefono, setTelefono] = useState("");
  const [esPredeterminada, setEsPredeterminada] = useState(false);
  const [latitud, setLatitud] = useState<number>(-11.9912);
  const [longitud, setLongitud] = useState<number>(-77.0711);

  // Catálogo Ubigeo en cascada
  const [departamentosLista, setDepartamentosLista] = useState<string[]>([]);
  const [provinciasLista, setProvinciasLista] = useState<string[]>([]);
  const [distritosLista, setDistritosLista] = useState<UbigeoItem[]>([]);
  const [cargandoUbigeo, setCargandoUbigeo] = useState(false);
  const [buscandoCodigoInei, setBuscandoCodigoInei] = useState(false);

  // Refs para preservar provincia/distrito deseados al abrir Editar o buscar por código INEI
  const provinciaDeseadaRef = useRef<string | null>(null);
  const distritoDeseadoRef = useRef<string | null>(null);

  useEffect(() => {
    cargarDirecciones();
    const handleSync = () => cargarDirecciones();
    window.addEventListener("mis_direcciones_actualizadas", handleSync);
    return () =>
      window.removeEventListener("mis_direcciones_actualizadas", handleSync);
  }, [usuario?.publicId]);

  // Cargar departamentos una vez
  useEffect(() => {
    let activo = true;
    ubigeoApi
      .listarDepartamentos()
      .then((deps) => {
        if (activo && Array.isArray(deps)) {
          setDepartamentosLista(deps);
        }
      })
      .catch(() => {
        if (activo) setDepartamentosLista(["LIMA", "CALLAO"]);
      });
    return () => {
      activo = false;
    };
  }, []);

  // Cargar provincias cuando cambia el departamento (con modal abierto)
  useEffect(() => {
    if (!modalAbierto || !departamento) return;
    let activo = true;
    setCargandoUbigeo(true);

    ubigeoApi
      .listarProvincias(departamento)
      .then((provs) => {
        if (!activo) return;
        const lista = Array.isArray(provs) ? provs : [];
        setProvinciasLista(lista);

        if (lista.length === 0) return;

        const deseada = provinciaDeseadaRef.current;
        provinciaDeseadaRef.current = null;

        const matchDeseada = deseada
          ? lista.find((p) => normalizar(p) === normalizar(deseada))
          : null;
        const matchActual = lista.find(
          (p) => normalizar(p) === normalizar(provincia)
        );
        const matchCapital = lista.find(
          (p) => normalizar(p) === normalizar(departamento)
        );

        const elegida = matchDeseada || matchActual || matchCapital || lista[0];
        if (elegida !== provincia) {
          setProvincia(elegida);
        }
      })
      .catch(() => {
        if (activo) setProvinciasLista([]);
      })
      .finally(() => {
        if (activo) setCargandoUbigeo(false);
      });

    return () => {
      activo = false;
    };
  }, [modalAbierto, departamento]);

  // Cargar distritos cuando cambia departamento o provincia (con modal abierto)
  useEffect(() => {
    if (!modalAbierto || !departamento || !provincia) return;
    let activo = true;
    setCargandoUbigeo(true);

    ubigeoApi
      .listarDistritos(departamento, provincia)
      .then((dists) => {
        if (!activo) return;
        const lista = Array.isArray(dists) ? dists : [];
        setDistritosLista(lista);

        if (lista.length === 0) return;

        const deseado = distritoDeseadoRef.current;
        distritoDeseadoRef.current = null;

        const matchDeseado = deseado
          ? lista.find((d) => normalizar(d.distrito) === normalizar(deseado))
          : null;
        const matchActual = lista.find(
          (d) => normalizar(d.distrito) === normalizar(distrito)
        );

        const elegido = matchDeseado || matchActual || lista[0];
        if (elegido) {
          setDistrito(elegido.distrito);
          setCodigoUbigeo(elegido.codigoInei || "");
        }
      })
      .catch(() => {
        if (activo) setDistritosLista([]);
      })
      .finally(() => {
        if (activo) setCargandoUbigeo(false);
      });

    return () => {
      activo = false;
    };
  }, [modalAbierto, departamento, provincia]);

  const cargarDirecciones = () => {
    const data = obtenerMisDirecciones(usuario?.publicId);
    setDirecciones(data);
    if (data.length > 0) {
      setDireccionEnfocadaId((prev) => {
        if (prev && data.some((d) => d.id === prev)) return prev;
        const pred = data.find((d) => d.esPredeterminada) || data[0];
        return pred.id;
      });
    } else {
      setDireccionEnfocadaId(null);
    }
  };

  const resolverDeptoEnLista = (dep?: string) => {
    const norm = normalizar(dep || "LIMA");
    const match = departamentosLista.find((d) => normalizar(d) === norm);
    return match || norm || "LIMA";
  };

  const handleAbrirCrear = () => {
    setDireccionEnEdicion(null);
    setEtiqueta("Mi Casa");
    setTipoIcono("casa");
    setDireccionExacta("");
    const depInicial = resolverDeptoEnLista("LIMA");
    provinciaDeseadaRef.current = "LIMA";
    distritoDeseadoRef.current = "LOS OLIVOS";
    setDepartamento(depInicial);
    setProvincia("LIMA");
    setDistrito("LOS OLIVOS");
    setCodigoUbigeo("");
    setReferencia("");
    const telGuardado =
      typeof window !== "undefined"
        ? localStorage.getItem("rappigas_cliente_telefono") || ""
        : "";
    setTelefono(usuario?.telefono || telGuardado);
    setEsPredeterminada(direcciones.length === 0);
    setLatitud(-11.9912);
    setLongitud(-77.0711);
    setMostrarMapaModal(false);
    setModalAbierto(true);
  };

  const handleAbrirEditar = (dir: DireccionClienteGuardada) => {
    setDireccionEnEdicion(dir);
    setEtiqueta(dir.etiqueta);
    setTipoIcono(dir.tipoIcono);
    setDireccionExacta(dir.direccionExacta);
    const depInicial = resolverDeptoEnLista(dir.departamento || "LIMA");
    const provInicial = normalizar(dir.provincia || dir.ciudad || depInicial);
    const distInicial = normalizar(dir.distrito || "");
    provinciaDeseadaRef.current = provInicial;
    distritoDeseadoRef.current = distInicial;
    setDepartamento(depInicial);
    setProvincia(provInicial);
    setDistrito(distInicial);
    setCodigoUbigeo(dir.codigoUbigeo || "");
    setReferencia(dir.referencia || "");
    setTelefono(dir.telefono || "");
    setEsPredeterminada(dir.esPredeterminada);
    setLatitud(dir.latitud);
    setLongitud(dir.longitud);
    setMostrarMapaModal(false);
    setModalAbierto(true);
  };

  const handleBuscarUbigeoInei = async () => {
    const code = codigoUbigeo.replace(/\D/g, "").trim();
    if (code.length !== 6) {
      toast.error("Ingresa un código Ubigeo de 6 dígitos (ej. 150117)");
      return;
    }
    try {
      setBuscandoCodigoInei(true);
      const item = await ubigeoApi.buscarPorCodigoInei(code);
      if (item && item.departamento) {
        provinciaDeseadaRef.current = item.provincia;
        distritoDeseadoRef.current = item.distrito;
        setDepartamento(resolverDeptoEnLista(item.departamento));
        setProvincia(item.provincia);
        setDistrito(item.distrito);
        setCodigoUbigeo(item.codigoInei || code);
        toast.success(
          `Ubigeo encontrado: ${capitalizar(item.distrito)}, ${capitalizar(
            item.provincia
          )} (${capitalizar(item.departamento)})`
        );
      } else {
        toast.error("No se encontró ese código Ubigeo");
      }
    } catch {
      toast.error("Código Ubigeo no encontrado");
    } finally {
      setBuscandoCodigoInei(false);
    }
  };

  const handleGuardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!etiqueta.trim()) {
      toast.error("Por favor ingresa un nombre para identificar la dirección");
      return;
    }
    if (!direccionExacta.trim()) {
      toast.error("Por favor ingresa la calle, avenida y número exacto");
      return;
    }
    if (!departamento.trim() || !provincia.trim() || !distrito.trim()) {
      toast.error("Selecciona Departamento, Provincia y Distrito");
      return;
    }

    const deptoFormateado = capitalizar(departamento);
    const provFormateada = capitalizar(provincia);
    const distFormateado = capitalizar(distrito);

    const payload = {
      etiqueta: etiqueta.trim(),
      tipoIcono,
      direccionExacta: direccionExacta.trim(),
      distrito: distFormateado,
      provincia: provFormateada,
      ciudad: provFormateada,
      departamento: deptoFormateado,
      codigoUbigeo: codigoUbigeo.trim() || undefined,
      referencia: referencia.trim(),
      telefono: telefono.trim(),
      esPredeterminada,
      latitud,
      longitud,
    };

    if (direccionEnEdicion) {
      actualizarDireccionCliente(
        direccionEnEdicion.id,
        payload,
        usuario?.publicId
      );
      toast.success(`Dirección "${etiqueta}" actualizada`);
    } else {
      const nueva = agregarDireccionCliente(payload, usuario?.publicId);
      setDireccionEnfocadaId(nueva.id);
      toast.success(`¡Dirección "${etiqueta}" guardada exitosamente!`);
    }

    cargarDirecciones();
    setModalAbierto(false);
  };

  const confirmarEliminacion = () => {
    if (!direccionAEliminar) return;
    eliminarDireccionCliente(direccionAEliminar.id, usuario?.publicId);
    toast.success(`Dirección "${direccionAEliminar.etiqueta}" eliminada`);
    setDireccionAEliminar(null);
    cargarDirecciones();
  };

  const handleHacerPredeterminada = (id: string, nombre: string) => {
    establecerDireccionPredeterminada(id, usuario?.publicId);
    cargarDirecciones();
    toast.success(`"${nombre}" es ahora tu dirección predeterminada`);
  };

  const handlePedirEnEstaDireccion = (dir: DireccionClienteGuardada) => {
    guardarDireccionGas({
      direccionExacta: dir.direccionExacta,
      distrito: dir.distrito,
      ciudad: dir.provincia || dir.ciudad,
      departamento: dir.departamento,
      referencia: dir.referencia,
      latitud: dir.latitud,
      longitud: dir.longitud,
      telefono:
        dir.telefono ||
        usuario?.telefono ||
        (typeof window !== "undefined"
          ? localStorage.getItem("rappigas_cliente_telefono") || ""
          : "") ||
        "977665554",
      notas: `Entrega a ${dir.etiqueta}`,
    });
    toast.success(
      `Ubicación seleccionada: ${dir.etiqueta}. Redirigiendo a tienda...`
    );
  };

  const handleDetectarGps = () => {
    if (!navigator.geolocation) {
      toast.error("Tu navegador no soporta GPS");
      return;
    }
    toast.info("Detectando GPS...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setLatitud(lat);
        setLongitud(lng);
        toast.success(`¡GPS detectado! (${lat}, ${lng})`);
      },
      (err) => {
        toast.error("Error GPS: " + err.message);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const renderIcono = (tipo: string, className = "w-4 h-4") => {
    switch (tipo) {
      case "casa":
        return <Home className={className} />;
      case "trabajo":
        return <Briefcase className={className} />;
      case "departamento":
        return <Building className={className} />;
      case "familiar":
        return <Star className={className} />;
      default:
        return <Bookmark className={className} />;
    }
  };

  const formatearUbigeoLinea = (dir: DireccionClienteGuardada) => {
    const prov = dir.provincia || dir.ciudad || "";
    const dep = dir.departamento || "";
    const partes = [dir.distrito, prov, dep].filter(Boolean);
    // Evitar repetir exactamente igual cuando provincia y dpto son idénticos si ya se entiende, pero siempre mostrar Provincia explícitamente
    if (dir.distrito && prov && dep) {
      return `${dir.distrito}, ${prov} · ${dep}`;
    }
    return partes.join(", ");
  };

  // Filtrado de direcciones
  const direccionesFiltradas = useMemo(() => {
    return direcciones.filter((d) => {
      const q = busqueda.toLowerCase().trim();
      const matchBusqueda =
        !q ||
        d.etiqueta.toLowerCase().includes(q) ||
        d.direccionExacta.toLowerCase().includes(q) ||
        d.distrito.toLowerCase().includes(q) ||
        (d.provincia || d.ciudad || "").toLowerCase().includes(q) ||
        (d.departamento || "").toLowerCase().includes(q) ||
        (d.referencia || "").toLowerCase().includes(q);

      const matchTipo =
        filtroTipo === "TODAS" ||
        d.tipoIcono.toUpperCase() === filtroTipo.toUpperCase();

      return matchBusqueda && matchTipo;
    });
  }, [direcciones, busqueda, filtroTipo]);

  const direccionPredeterminada =
    direcciones.find((d) => d.esPredeterminada) || direcciones[0];
  const direccionEnfocada =
    direcciones.find((d) => d.id === direccionEnfocadaId) ||
    direccionPredeterminada;

  return (
    <div className="w-full px-3 sm:px-5 lg:px-6 py-4 space-y-4 text-xs text-slate-800">
      {/* =====================================================================
          1. CABECERA LIMPIA (ESTILO UNIFICADO CON MIS PEDIDOS Y PREMIOS)
      ===================================================================== */}
      <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-950 m-0 leading-tight">
              Mis Direcciones
            </h1>
            <p className="text-[11.5px] text-slate-500 m-0 mt-0.5 truncate">
              Guarda tus domicilios con Ubigeo y punto GPS para pedir gas en 1 toque
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/cliente/tienda"
            className="h-9 sm:h-10 px-4 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-800 font-bold text-xs inline-flex items-center gap-1.5 transition"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-primary" />
            <span>Tienda</span>
          </Link>

          <button
            type="button"
            onClick={handleAbrirCrear}
            className="h-9 sm:h-10 px-4 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-xs inline-flex items-center gap-1.5 transition shadow-xs cursor-pointer active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Nueva Dirección</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          2. MÉTRICAS COMPACTAS (2x2 MÓVIL · 4 COLS WEB)
      ===================================================================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-3.5 flex items-center justify-between gap-2 min-w-0">
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Registradas
            </span>
            <span className="text-sm sm:text-base font-black text-slate-950 truncate block">
              {direcciones.length}{" "}
              {direcciones.length === 1 ? "dirección" : "direcciones"}
            </span>
          </div>
          <div className="w-9 h-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Bookmark className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-3.5 flex items-center justify-between gap-2 min-w-0">
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Principal
            </span>
            <span className="text-sm sm:text-base font-black text-slate-950 truncate block">
              {direccionPredeterminada
                ? `${direccionPredeterminada.etiqueta} (${direccionPredeterminada.distrito})`
                : "Sin definir"}
            </span>
          </div>
          <div className="w-9 h-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Star className="w-4 h-4 fill-current" />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-3.5 flex items-center justify-between gap-2 min-w-0">
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Cobertura
            </span>
            <span className="text-sm sm:text-base font-black text-slate-950 truncate block">
              Express Nacional
            </span>
          </div>
          <div className="w-9 h-9 rounded-md bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-3.5 flex items-center justify-between gap-2 min-w-0">
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Despacho Express
            </span>
            <span className="text-sm sm:text-base font-black text-slate-950 truncate block">
              25 – 35 min
            </span>
          </div>
          <div className="w-9 h-9 rounded-md bg-[#F5F6F8] text-slate-700 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* =====================================================================
          3. CONTENIDO PRINCIPAL: LISTADO DE DIRECCIONES + MAPA LATERAL
      ===================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Columna Izquierda */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-3.5 min-w-0">
          {/* Buscador + Filtros en píldora */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {[
                { id: "TODAS", label: "Todas" },
                { id: "CASA", label: "Casa" },
                { id: "TRABAJO", label: "Trabajo" },
                { id: "DEPARTAMENTO", label: "Depto" },
                { id: "FAMILIAR", label: "Familiar" },
              ].map((tab) => {
                const activo = filtroTipo === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFiltroTipo(tab.id)}
                    className={`h-8.5 px-3.5 rounded-md text-xs font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
                      activo
                        ? "bg-primary text-primary-foreground shadow-2xs"
                        : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative flex-1 sm:max-w-[270px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar calle, distrito, provincia..."
                style={{ paddingLeft: "36px" }}
                className="w-full h-8.5 pr-8 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-primary/15 focus:border-primary transition"
              />
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Grid de Tarjetas */}
          {direccionesFiltradas.length === 0 ? (
            <div className="bg-white rounded-lg border border-slate-200/80 p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-md bg-[#F5F6F8] text-primary flex items-center justify-center mx-auto">
                <MapPin className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-black text-slate-900 m-0">
                  {busqueda ? "Sin coincidencias" : "Aún no tienes direcciones"}
                </h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto m-0">
                  {busqueda
                    ? "Prueba buscando con otro nombre o distrito."
                    : "Agrega tu domicilio con Ubigeo para pedir gas más rápido."}
                </p>
              </div>
              {busqueda ? (
                <button
                  type="button"
                  onClick={() => {
                    setBusqueda("");
                    setFiltroTipo("TODAS");
                  }}
                  className="h-9 px-5 rounded-md bg-[#F5F6F8] text-slate-800 font-bold text-xs cursor-pointer"
                >
                  Limpiar búsqueda
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAbrirCrear}
                  className="h-9 px-5 rounded-md bg-primary text-primary-foreground font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar dirección</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {direccionesFiltradas.map((dir) => {
                const esEnfocada = direccionEnfocada?.id === dir.id;
                return (
                  <article
                    key={dir.id}
                    onClick={() => setDireccionEnfocadaId(dir.id)}
                    className={`bg-white rounded-lg border p-4 transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                      dir.esPredeterminada
                        ? "border-primary ring-2 ring-primary/15 shadow-sm"
                        : esEnfocada
                        ? "border-primary/60 shadow-sm"
                        : "border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] hover:border-slate-300 hover:shadow-sm"
                    }`}
                  >
                    <div className="space-y-2 min-w-0">
                      {/* Header de tarjeta */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${
                              dir.esPredeterminada
                                ? "bg-primary text-primary-foreground shadow-2xs"
                                : "bg-[#F5F6F8] text-primary"
                            }`}
                          >
                            {renderIcono(dir.tipoIcono, "w-4 h-4")}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h3 className="font-extrabold text-[13.5px] text-slate-950 truncate m-0">
                                {dir.etiqueta}
                              </h3>
                              {dir.esPredeterminada && (
                                <span className="inline-flex items-center gap-0.5 text-[9.5px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                                  ★ Principal
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] font-semibold text-primary block truncate mt-0.5">
                              {formatearUbigeoLinea(dir)}
                            </span>
                          </div>
                        </div>

                        <div
                          className="flex items-center gap-0.5 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => handleAbrirEditar(dir)}
                            className="w-7 h-7 rounded-md text-slate-400 hover:text-primary hover:bg-primary/10 flex items-center justify-center transition cursor-pointer"
                            title="Editar dirección"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDireccionAEliminar(dir)}
                            className="w-7 h-7 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition cursor-pointer"
                            title="Eliminar dirección"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Calle y referencia */}
                      <div className="space-y-1.5">
                        <p className="font-bold text-slate-900 text-xs m-0 leading-snug">
                          {dir.direccionExacta}
                        </p>
                        {dir.referencia && (
                          <p className="text-[11px] text-slate-500 bg-[#F5F6F8] px-2.5 py-1.5 rounded-md truncate m-0">
                            Ref: {dir.referencia}
                          </p>
                        )}
                      </div>

                      {/* Meta: Teléfono + Ubigeo / GPS */}
                      <div className="flex items-center justify-between gap-2 text-[10.5px] text-slate-400 pt-0.5">
                        <span className="inline-flex items-center gap-1 text-slate-600 font-semibold truncate">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{dir.telefono || "Sin teléfono"}</span>
                        </span>
                        <span className="font-mono text-[10px] shrink-0">
                          {dir.codigoUbigeo
                            ? `UBIGEO ${dir.codigoUbigeo}`
                            : `${dir.latitud.toFixed(3)}, ${dir.longitud.toFixed(3)}`}
                        </span>
                      </div>
                    </div>

                    {/* Pie de tarjeta */}
                    <div
                      className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {!dir.esPredeterminada ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleHacerPredeterminada(dir.id, dir.etiqueta)
                          }
                          className="text-[11px] font-bold text-slate-500 hover:text-primary inline-flex items-center gap-1 cursor-pointer transition"
                        >
                          <Star className="w-3.5 h-3.5" />
                          <span>Hacer principal</span>
                        </button>
                      ) : (
                        <span className="text-[11px] font-bold text-primary inline-flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>Activa para pedidos</span>
                        </span>
                      )}

                      <Link href="/cliente/tienda">
                        <button
                          type="button"
                          onClick={() => handlePedirEnEstaDireccion(dir)}
                          className="h-8 px-3.5 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-[11px] inline-flex items-center gap-1.5 shadow-2xs transition cursor-pointer active:scale-95"
                        >
                          <Flame className="w-3.5 h-3.5" />
                          <span>Pedir Gas</span>
                        </button>
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Columna Derecha: Mapa lateral compacto */}
        <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20">
          <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.04)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-950 text-xs leading-none m-0">
                    Ubicación en el Mapa
                  </h3>
                  <span className="text-[10.5px] text-slate-500">
                    {direccionEnfocada?.etiqueta || "Sin dirección"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDetectarGps}
                className="h-8 px-3 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-800 font-bold text-[11px] inline-flex items-center gap-1 transition cursor-pointer"
                title="Detectar ubicación GPS"
              >
                <Navigation className="w-3 h-3 text-primary" />
                <span>GPS</span>
              </button>
            </div>

            <div className="rounded-md overflow-hidden border border-slate-200 h-[230px]">
              <SelectorUbicacionMapa
                key={direccionEnfocada?.id || "mapa-default"}
                compacto={true}
                latitudInicial={direccionEnfocada?.latitud || latitud}
                longitudInicial={direccionEnfocada?.longitud || longitud}
                distritoNombre={direccionEnfocada?.distrito || distrito}
                departamentoNombre={
                  direccionEnfocada?.departamento || departamento
                }
                direccionActual={
                  direccionEnfocada?.direccionExacta || direccionExacta
                }
                onUbicacionSeleccionada={(coords) => {
                  if (direccionEnfocada) {
                    actualizarDireccionCliente(
                      direccionEnfocada.id,
                      { latitud: coords.lat, longitud: coords.lng },
                      usuario?.publicId
                    );
                    cargarDirecciones();
                  }
                  toast.success(
                    `Coordenadas actualizadas: (${coords.lat.toFixed(
                      4
                    )}, ${coords.lng.toFixed(4)})`
                  );
                }}
              />
            </div>

            {direccionEnfocada && (
              <div className="p-3 bg-[#F8F9FB] border border-slate-200/70 rounded-md space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-slate-950 text-xs flex items-center gap-1.5 truncate">
                    {renderIcono(
                      direccionEnfocada.tipoIcono,
                      "w-3.5 h-3.5 text-primary"
                    )}
                    <span className="truncate">{direccionEnfocada.etiqueta}</span>
                  </span>
                  {direccionEnfocada.esPredeterminada && (
                    <span className="text-[9.5px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md shrink-0">
                      ★ Principal
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold text-slate-800 truncate m-0">
                  {direccionEnfocada.direccionExacta}
                </p>
                <p className="text-[11px] text-slate-500 truncate m-0">
                  {formatearUbigeoLinea(direccionEnfocada)}
                </p>

                <div className="pt-2 mt-1 border-t border-slate-200/70 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleAbrirEditar(direccionEnfocada)}
                    className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
                  >
                    Editar dirección
                  </button>
                  <Link href="/cliente/tienda">
                    <button
                      type="button"
                      onClick={() =>
                        handlePedirEnEstaDireccion(direccionEnfocada)
                      }
                      className="h-7.5 px-3 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer transition"
                    >
                      <Flame className="w-3 h-3" />
                      <span>Pedir aquí</span>
                    </button>
                  </Link>
                </div>
              </div>
            )}

            <div className="p-2.5 rounded-md bg-emerald-50/70 border border-emerald-200/60 flex items-center gap-2 text-[10.5px] text-emerald-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <p className="leading-tight m-0">
                Entrega con <strong>balanza digital contrastada</strong> y
                precinto Osinergmin intacto.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          4. MODAL CREAR / EDITAR DIRECCIÓN CON UBIGEO COMPLETO (DPTO + PROV + DIST)
      ===================================================================== */}
      {modalAbierto && (
        <div
          className="fixed inset-0 z-[1300] bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setModalAbierto(false)}
        >
          <div
            className="bg-white rounded-lg max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92dvh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-950 leading-tight m-0">
                    {direccionEnEdicion
                      ? "Editar Dirección"
                      : "Nueva Dirección"}
                  </h3>
                  <p className="text-[11px] text-slate-500 m-0">
                    Selecciona Ubigeo (Departamento, Provincia y Distrito)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="w-8 h-8 rounded-md bg-[#F5F6F8] hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleGuardar}
              className="p-5 overflow-y-auto space-y-3.5 flex-1 text-xs"
            >
              {/* Tipo de Lugar */}
              <div className="space-y-1.5">
                <label className="font-bold text-[11px] text-slate-700 block">
                  Tipo de lugar
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {(
                    [
                      { tipo: "casa", label: "Casa", icon: Home },
                      { tipo: "trabajo", label: "Trabajo", icon: Briefcase },
                      { tipo: "departamento", label: "Depto", icon: Building },
                      { tipo: "familiar", label: "Familiar", icon: Star },
                      { tipo: "otro", label: "Otro", icon: Bookmark },
                    ] as const
                  ).map((item) => {
                    const IconComp = item.icon;
                    const activo = tipoIcono === item.tipo;
                    return (
                      <button
                        key={item.tipo}
                        type="button"
                        onClick={() => {
                          setTipoIcono(item.tipo);
                          if (
                            !direccionEnEdicion &&
                            (!etiqueta ||
                              etiqueta === "Mi Casa" ||
                              etiqueta === "Casa" ||
                              etiqueta === "Trabajo")
                          ) {
                            setEtiqueta(item.label);
                          }
                        }}
                        className={`flex flex-col items-center justify-center py-2 px-1 rounded-md border text-[10.5px] font-bold transition cursor-pointer ${
                          activo
                            ? "bg-primary/10 border-primary text-primary"
                            : "bg-[#F8F9FB] border-slate-200 hover:bg-slate-100 text-slate-600"
                        }`}
                      >
                        <IconComp className="w-3.5 h-3.5 mb-0.5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Etiqueta + Teléfono en 2 columnas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-[11px] text-slate-700 block">
                    Nombre / Etiqueta *
                  </label>
                  <input
                    type="text"
                    value={etiqueta}
                    onChange={(e) => setEtiqueta(e.target.value)}
                    placeholder="Ej: Casa, Oficina..."
                    className="w-full h-9 px-3 bg-white border border-slate-200 rounded-md text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-[11px] text-slate-700 block">
                    Teléfono de contacto
                  </label>
                  <input
                    type="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="Ej: 977665554"
                    className="w-full h-9 px-3 bg-white border border-slate-200 rounded-md text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>
              </div>

              {/* Calle y número */}
              <div className="space-y-1">
                <label className="font-bold text-[11px] text-slate-700 block">
                  Calle, Avenida o Jr. y N° *
                </label>
                <input
                  type="text"
                  value={direccionExacta}
                  onChange={(e) => setDireccionExacta(e.target.value)}
                  placeholder="Ej: Av. Antúnez de Mayolo 1234"
                  className="w-full h-9 px-3 bg-white border border-slate-200 rounded-md text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  required
                />
              </div>

              {/* BLOQUE UBIGEO: Departamento + Provincia + Distrito + Código INEI */}
              <div className="p-3.5 rounded-lg bg-[#F8F9FB] border border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                    <span>Ubigeo Perú</span>
                    {cargandoUbigeo && (
                      <Loader2 className="w-3 h-3 animate-spin text-primary" />
                    )}
                  </span>

                  {/* Búsqueda opcional rápida por código Ubigeo INEI (6 dígitos) */}
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={codigoUbigeo}
                      onChange={(e) =>
                        setCodigoUbigeo(e.target.value.replace(/\D/g, ""))
                      }
                      placeholder="Código INEI"
                      className="w-24 h-7 px-2 rounded-lg bg-white border border-slate-200 text-[10.5px] font-mono font-bold text-slate-700 focus:outline-hidden focus:border-primary"
                    />
                    <button
                      type="button"
                      onClick={handleBuscarUbigeoInei}
                      disabled={buscandoCodigoInei || codigoUbigeo.length !== 6}
                      className="h-7 px-2.5 rounded-lg bg-primary/10 hover:bg-primary/20 disabled:opacity-45 text-primary text-[10.5px] font-bold cursor-pointer transition"
                      title="Buscar Ubigeo por código INEI de 6 dígitos"
                    >
                      {buscandoCodigoInei ? "..." : "Ubicar"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {/* Departamento */}
                  <div className="space-y-1">
                    <label className="font-bold text-[10px] uppercase tracking-wider text-slate-500 block">
                      Departamento *
                    </label>
                    <select
                      value={departamento}
                      onChange={(e) => {
                        provinciaDeseadaRef.current = null;
                        distritoDeseadoRef.current = null;
                        setDepartamento(e.target.value);
                      }}
                      className="w-full h-9 px-2.5 bg-white border border-slate-200 rounded-md text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer"
                      required
                    >
                      {departamentosLista.length === 0 && (
                        <option value={departamento}>{departamento}</option>
                      )}
                      {departamentosLista.map((dep) => (
                        <option key={dep} value={dep}>
                          {capitalizar(dep)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Provincia */}
                  <div className="space-y-1">
                    <label className="font-bold text-[10px] uppercase tracking-wider text-slate-500 block">
                      Provincia *
                    </label>
                    <select
                      value={provincia}
                      onChange={(e) => {
                        distritoDeseadoRef.current = null;
                        setProvincia(e.target.value);
                      }}
                      disabled={provinciasLista.length === 0}
                      className="w-full h-9 px-2.5 bg-white border border-slate-200 rounded-md text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:bg-slate-100 cursor-pointer"
                      required
                    >
                      {provinciasLista.length === 0 && (
                        <option value={provincia}>
                          {capitalizar(provincia) || "Cargando..."}
                        </option>
                      )}
                      {provinciasLista.map((prov) => (
                        <option key={prov} value={prov}>
                          {capitalizar(prov)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Distrito */}
                  <div className="space-y-1">
                    <label className="font-bold text-[10px] uppercase tracking-wider text-slate-500 block">
                      Distrito *
                    </label>
                    <select
                      value={distrito}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDistrito(val);
                        const match = distritosLista.find(
                          (d) => d.distrito === val
                        );
                        if (match?.codigoInei) {
                          setCodigoUbigeo(match.codigoInei);
                        }
                      }}
                      disabled={distritosLista.length === 0}
                      className="w-full h-9 px-2.5 bg-white border border-slate-200 rounded-md text-xs font-semibold text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:bg-slate-100 cursor-pointer"
                      required
                    >
                      {distritosLista.length === 0 && (
                        <option value={distrito}>
                          {capitalizar(distrito) || "Cargando..."}
                        </option>
                      )}
                      {distritosLista.map((d) => (
                        <option key={d.codigoInei || d.distrito} value={d.distrito}>
                          {capitalizar(d.distrito)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Referencia */}
              <div className="space-y-1">
                <label className="font-bold text-[11px] text-slate-700 block">
                  Referencia de entrega
                </label>
                <input
                  type="text"
                  value={referencia}
                  onChange={(e) => setReferencia(e.target.value)}
                  placeholder="Ej: A 2 cuadras de la municipalidad, reja blanca..."
                  className="w-full h-9 px-3 bg-white border border-slate-200 rounded-md text-xs text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              {/* GPS y Mapa opcional */}
              <div className="bg-[#F8F9FB] rounded-md p-2.5 border border-slate-200/80 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[9.5px] uppercase font-bold text-slate-400 block">
                    Coordenadas GPS
                  </span>
                  <span className="font-mono text-[11px] text-slate-700 font-bold">
                    {latitud.toFixed(4)}, {longitud.toFixed(4)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleDetectarGps}
                    className="h-7.5 px-2.5 rounded-md bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 font-bold text-[10.5px] inline-flex items-center gap-1 cursor-pointer transition"
                  >
                    <Navigation className="w-3 h-3 text-primary" />
                    <span>GPS</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMostrarMapaModal(!mostrarMapaModal)}
                    className="h-7.5 px-2.5 rounded-md bg-primary/10 text-primary hover:bg-primary/15 font-bold text-[10.5px] inline-flex items-center gap-1 cursor-pointer transition"
                  >
                    <Compass className="w-3 h-3" />
                    <span>{mostrarMapaModal ? "Ocultar mapa" : "Ajustar en mapa"}</span>
                  </button>
                </div>
              </div>

              {mostrarMapaModal && (
                <div className="rounded-md overflow-hidden border border-slate-200 h-48">
                  <SelectorUbicacionMapa
                    compacto={true}
                    latitudInicial={latitud}
                    longitudInicial={longitud}
                    distritoNombre={distrito}
                    departamentoNombre={departamento}
                    direccionActual={direccionExacta}
                    onUbicacionSeleccionada={(coords) => {
                      setLatitud(coords.lat);
                      setLongitud(coords.lng);
                      if (coords.direccionSugerida && !direccionExacta) {
                        setDireccionExacta(coords.direccionSugerida);
                      }
                      toast.success("Ubicación fijada en el mapa");
                    }}
                  />
                </div>
              )}

              {/* Predeterminada */}
              <label className="flex items-center gap-2.5 p-3 rounded-md bg-primary/[0.05] border border-primary/20 cursor-pointer">
                <input
                  type="checkbox"
                  checked={esPredeterminada}
                  onChange={(e) => setEsPredeterminada(e.target.checked)}
                  className="w-4 h-4 accent-primary rounded border-slate-300"
                />
                <span className="font-bold text-[11.5px] text-slate-800">
                  Establecer como mi dirección principal
                </span>
              </label>

              {/* Botones */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  className="h-9 px-4 rounded-md bg-[#F5F6F8] hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-9 px-5 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-xs shadow-xs transition cursor-pointer"
                >
                  {direccionEnEdicion ? "Guardar cambios" : "Guardar dirección"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================================================
          5. MODAL CONFIRMACIÓN ELIMINAR DIRECCIÓN
      ===================================================================== */}
      {direccionAEliminar && (
        <div
          className="fixed inset-0 z-[1300] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setDireccionAEliminar(null)}
        >
          <div
            className="bg-white rounded-lg max-w-sm w-full p-6 space-y-4 shadow-2xl border border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-md bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-950 m-0">
                  ¿Eliminar dirección?
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed m-0">
                  Se eliminará{" "}
                  <strong className="text-slate-800">
                    {direccionAEliminar.etiqueta}
                  </strong>{" "}
                  ({direccionAEliminar.direccionExacta}).
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDireccionAEliminar(null)}
                className="flex-1 h-10 rounded-md bg-[#F5F6F8] hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer transition"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarEliminacion}
                className="flex-1 h-10 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs cursor-pointer transition"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
