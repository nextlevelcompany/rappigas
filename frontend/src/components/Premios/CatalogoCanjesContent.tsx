"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  fidelizacionApi,
  BilleteraPuntos,
} from "@/librerias/api/fidelizacion.api";
import {
  PREMIOS_ZETA_PREMIA,
  CATEGORIAS_CONFIG_DEFAULT,
  CategoriaPremio,
  PremioCanje,
  obtenerCatalogoPremios,
  obtenerCategorias,
} from "@/app/(cliente)/cliente/canjes/premios-data";
import {
  agregarAlCarritoCanjes,
  obtenerCarritoCanjes,
} from "@/app/(cliente)/cliente/canjes/carrito-canjes";
import { CarritoCanjesDrawer } from "@/app/(cliente)/cliente/canjes/carrito-drawer";
import {
  Gift,
  Sparkles,
  ShoppingBag,
  Truck,
  Search,
  SlidersHorizontal,
  LayoutGrid,
  Grid3X3,
  List,
  Check,
  Award,
  RefreshCw,
  Ticket,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  X,
  Copy,
  LogIn,
  Flame,
  Plus,
  Heart,
  History,
  CheckCircle2,
  Eye,
  Star,
} from "lucide-react";
import { RoleGuardAlert } from "@/components/auth/role-guard-alert";
import { useAuthStore } from "@/store/auth-store";

type ModoVista = "grid3" | "grid4" | "lista";
type RangoPuntos = "TODOS" | "HASTA_100" | "101_250" | "251_500" | "MAS_500";
type OrdenOpcion =
  | "DESTACADOS"
  | "PUNTOS_ASC"
  | "PUNTOS_DESC"
  | "VALOR_DESC"
  | "NOMBRE_ASC";

interface CatalogoCanjesContentProps {
  modo?: "publico" | "cliente";
}

const RANGOS_PUNTOS: { id: RangoPuntos; label: string }[] = [
  { id: "TODOS", label: "Todos" },
  { id: "HASTA_100", label: "Hasta 100 pts" },
  { id: "101_250", label: "101 – 250 pts" },
  { id: "251_500", label: "251 – 500 pts" },
  { id: "MAS_500", label: "500+ pts" },
];

function ratingPorPremio(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 100;
  }
  return Number((4.6 + (hash % 5) * 0.1).toFixed(1));
}

export default function CatalogoCanjesContent({
  modo = "publico",
}: CatalogoCanjesContentProps) {
  const router = useRouter();
  const { estaAutenticado, usuario } = useAuthStore();

  const [billetera, setBilletera] = useState<BilleteraPuntos | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorPermisos, setErrorPermisos] = useState<string | null>(null);

  // Vista y controles de filtros
  const [modoVista, setModoVista] = useState<ModoVista>("grid4");
  const [mostrarSidebarDesktop, setMostrarSidebarDesktop] = useState<boolean>(true);
  const [filtrosMovilAbierto, setFiltrosMovilAbierto] = useState<boolean>(false);
  const [verTodasMarcas, setVerTodasMarcas] = useState<boolean>(false);

  // Secciones colapsables del sidebar web (estilo 75+ Ecommerce MultiPurpose)
  const [secCatAbierta, setSecCatAbierta] = useState(true);
  const [secPuntosAbierta, setSecPuntosAbierta] = useState(true);
  const [secMarcasAbierta, setSecMarcasAbierta] = useState(true);
  const [secEstadoAbierta, setSecEstadoAbierta] = useState(true);

  // Filtros
  const [busqueda, setBusqueda] = useState<string>("");
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string>("TODOS");
  const [rangoPuntos, setRangoPuntos] = useState<RangoPuntos>("TODOS");
  const [puntosMin, setPuntosMin] = useState<string>("");
  const [puntosMax, setPuntosMax] = useState<string>("");
  const [marcaSeleccionada, setMarcaSeleccionada] = useState<string>("TODAS");
  const [soloAlcanzables, setSoloAlcanzables] = useState<boolean>(false);
  const [soloDestacados, setSoloDestacados] = useState<boolean>(false);
  const [orden, setOrden] = useState<OrdenOpcion>("DESTACADOS");
  const [favoritos, setFavoritos] = useState<string[]>([]);

  // Paginación
  const [paginaActual, setPaginaActual] = useState<number>(1);
  const itemsPorPagina = 24;

  // Modales y carrito
  const [canjeExitoso, setCanjeExitoso] = useState<{
    premio: PremioCanje;
    codigoCupon: string;
  } | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [premioDetalle, setPremioDetalle] = useState<PremioCanje | null>(null);
  const [mostrarModalAuth, setMostrarModalAuth] = useState(false);
  const [premioPendienteAuth, setPremioPendienteAuth] = useState<PremioCanje | null>(
    null
  );
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [cantCarrito, setCantCarrito] = useState(0);
  const [totalPuntosCarrito, setTotalPuntosCarrito] = useState(0);

  const cargarDatos = useCallback(async () => {
    try {
      setCargando(true);
      setErrorPermisos(null);
      const b = await fidelizacionApi.obtenerBilletera().catch((err: any) => {
        if (modo === "cliente") {
          if (err?.status === 403 || err?.message?.includes("permisos")) {
            setErrorPermisos(
              "Acceso restringido: Esta vista requiere permisos de Cliente Hogar (CLIENTE)."
            );
          }
        }
        return null;
      });
      setBilletera(b);
    } catch {
      // Ignorar en modo público
    } finally {
      setCargando(false);
    }
  }, [modo]);

  const [catalogoPremios, setCatalogoPremios] =
    useState<PremioCanje[]>(PREMIOS_ZETA_PREMIA);
  const [categorias, setCategorias] = useState<CategoriaPremio[]>(
    CATEGORIAS_CONFIG_DEFAULT
  );

  useEffect(() => {
    cargarDatos();
    setCatalogoPremios(obtenerCatalogoPremios());
    setCategorias(obtenerCategorias());

    try {
      const favsRaw = localStorage.getItem("rappigas_premios_favoritos");
      if (favsRaw) setFavoritos(JSON.parse(favsRaw));
    } catch {
      // noop
    }

    const handleSync = () => setCatalogoPremios(obtenerCatalogoPremios());
    const handleCategoriasSync = () => setCategorias(obtenerCategorias());
    const handleCarritoSync = () => {
      const itms = obtenerCarritoCanjes();
      setCantCarrito(itms.reduce((acc, it) => acc + it.cantidad, 0));
      setTotalPuntosCarrito(
        itms.reduce((acc, it) => acc + it.premio.puntos * it.cantidad, 0)
      );
    };

    handleCarritoSync();

    const handleAbrirDrawer = () => setCarritoAbierto(true);

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("abrir") === "carrito") {
        setCarritoAbierto(true);
      }
    }

    const handleStorageSync = (e: StorageEvent) => {
      if (e.key === "rappigas_catalogo_premios") {
        setCatalogoPremios(obtenerCatalogoPremios());
      }
      if (e.key === "rappigas_catalogo_categorias") {
        setCategorias(obtenerCategorias());
      }
    };

    window.addEventListener("catalogo_premios_actualizado", handleSync);
    window.addEventListener("catalogo_categorias_actualizado", handleCategoriasSync);
    window.addEventListener("carrito_canjes_actualizado", handleCarritoSync);
    window.addEventListener("abrir_drawer_canjes", handleAbrirDrawer);
    window.addEventListener("storage", handleStorageSync);

    return () => {
      window.removeEventListener("catalogo_premios_actualizado", handleSync);
      window.removeEventListener("catalogo_categorias_actualizado", handleCategoriasSync);
      window.removeEventListener("carrito_canjes_actualizado", handleCarritoSync);
      window.removeEventListener("abrir_drawer_canjes", handleAbrirDrawer);
      window.removeEventListener("storage", handleStorageSync);
    };
  }, [cargarDatos]);

  const toggleFavorito = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavoritos((prev) => {
      const next = prev.includes(id)
        ? prev.filter((f) => f !== id)
        : [...prev, id];
      try {
        localStorage.setItem("rappigas_premios_favoritos", JSON.stringify(next));
      } catch {
        // noop
      }
      return next;
    });
  };

  const saldo = billetera?.saldoPuntos ?? 0;
  const esClienteAutenticado = estaAutenticado && usuario?.rol === "CLIENTE";

  const marcasConConteo = useMemo(() => {
    const conteo = new Map<string, number>();
    catalogoPremios.forEach((p) => {
      if (p.marca) conteo.set(p.marca, (conteo.get(p.marca) || 0) + 1);
    });
    return Array.from(conteo.entries()).sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
    );
  }, [catalogoPremios]);

  const previewImagenCategoria = useMemo(() => {
    const mapa: Record<string, string> = {};
    catalogoPremios.forEach((p) => {
      if (!mapa[p.categoria] && p.imagen) {
        mapa[p.categoria] = p.imagen;
      }
    });
    return mapa;
  }, [catalogoPremios]);

  const topProductos = useMemo(() => {
    return catalogoPremios.filter((p) => p.destacado).slice(0, 8);
  }, [catalogoPremios]);

  const premiosFiltrados = useMemo(() => {
    const minNum = puntosMin.trim() !== "" ? Number(puntosMin) : null;
    const maxNum = puntosMax.trim() !== "" ? Number(puntosMax) : null;

    let res = catalogoPremios.filter((p) => {
      if (
        categoriaSeleccionada !== "TODOS" &&
        p.categoria !== categoriaSeleccionada
      ) {
        return false;
      }

      if (
        marcaSeleccionada !== "TODAS" &&
        p.marca.toLowerCase() !== marcaSeleccionada.toLowerCase()
      ) {
        return false;
      }

      if (busqueda.trim()) {
        const q = busqueda.toLowerCase().trim();
        const coincide =
          p.nombre.toLowerCase().includes(q) ||
          p.descripcion.toLowerCase().includes(q) ||
          p.marca.toLowerCase().includes(q) ||
          p.categoria.toLowerCase().includes(q) ||
          p.codigoCupon.toLowerCase().includes(q);
        if (!coincide) return false;
      }

      if (rangoPuntos === "HASTA_100" && p.puntos > 100) return false;
      if (rangoPuntos === "101_250" && (p.puntos <= 100 || p.puntos > 250))
        return false;
      if (rangoPuntos === "251_500" && (p.puntos <= 250 || p.puntos > 500))
        return false;
      if (rangoPuntos === "MAS_500" && p.puntos <= 500) return false;

      if (minNum !== null && !Number.isNaN(minNum) && p.puntos < minNum)
        return false;
      if (maxNum !== null && !Number.isNaN(maxNum) && p.puntos > maxNum)
        return false;

      if (soloAlcanzables && esClienteAutenticado && saldo < p.puntos) return false;
      if (soloDestacados && !p.destacado) return false;

      return true;
    });

    res = [...res].sort((a, b) => {
      if (orden === "DESTACADOS") {
        if (a.destacado && !b.destacado) return -1;
        if (!a.destacado && b.destacado) return 1;
        return a.puntos - b.puntos;
      }
      if (orden === "PUNTOS_ASC") return a.puntos - b.puntos;
      if (orden === "PUNTOS_DESC") return b.puntos - a.puntos;
      if (orden === "NOMBRE_ASC") return a.nombre.localeCompare(b.nombre);
      if (orden === "VALOR_DESC") return b.valorSoles - a.valorSoles;
      return 0;
    });

    return res;
  }, [
    busqueda,
    categoriaSeleccionada,
    marcaSeleccionada,
    rangoPuntos,
    puntosMin,
    puntosMax,
    soloAlcanzables,
    soloDestacados,
    orden,
    saldo,
    catalogoPremios,
    esClienteAutenticado,
  ]);

  const totalPaginas = Math.ceil(premiosFiltrados.length / itemsPorPagina) || 1;
  const premiosPaginados = useMemo(() => {
    const inicio = (paginaActual - 1) * itemsPorPagina;
    return premiosFiltrados.slice(inicio, inicio + itemsPorPagina);
  }, [premiosFiltrados, paginaActual, itemsPorPagina]);

  const totalAlcanzables = useMemo(() => {
    return catalogoPremios.filter((p) => saldo >= p.puntos).length;
  }, [catalogoPremios, saldo]);

  const filtrosActivosCount = useMemo(() => {
    let c = 0;
    if (categoriaSeleccionada !== "TODOS") c++;
    if (marcaSeleccionada !== "TODAS") c++;
    if (rangoPuntos !== "TODOS") c++;
    if (puntosMin.trim() || puntosMax.trim()) c++;
    if (soloAlcanzables) c++;
    if (soloDestacados) c++;
    if (busqueda.trim()) c++;
    return c;
  }, [
    categoriaSeleccionada,
    marcaSeleccionada,
    rangoPuntos,
    puntosMin,
    puntosMax,
    soloAlcanzables,
    soloDestacados,
    busqueda,
  ]);

  const categoriaActualNombre = useMemo(() => {
    return (
      categorias.find((c) => c.id === categoriaSeleccionada)?.nombre ||
      "Todos los Premios"
    );
  }, [categorias, categoriaSeleccionada]);

  useEffect(() => {
    setPaginaActual(1);
  }, [
    busqueda,
    categoriaSeleccionada,
    marcaSeleccionada,
    rangoPuntos,
    puntosMin,
    puntosMax,
    soloAlcanzables,
    soloDestacados,
    orden,
  ]);

  const limpiarFiltros = () => {
    setBusqueda("");
    setCategoriaSeleccionada("TODOS");
    setRangoPuntos("TODOS");
    setPuntosMin("");
    setPuntosMax("");
    setMarcaSeleccionada("TODAS");
    setSoloAlcanzables(false);
    setSoloDestacados(false);
    setOrden("DESTACADOS");
  };

  const handleCanjear = (premio: PremioCanje) => {
    if (modo === "publico" && !esClienteAutenticado) {
      setPremioPendienteAuth(premio);
      setMostrarModalAuth(true);
      return;
    }
    agregarAlCarritoCanjes(premio, 1);
    setCarritoAbierto(true);
  };

  const handleVerDetalle = (premio: PremioCanje) => {
    if (modo === "cliente") {
      router.push(`/cliente/canjes/${premio.id}`);
    } else {
      setPremioDetalle(premio);
    }
  };

  const handleCopiarCodigo = () => {
    if (!canjeExitoso) return;
    navigator.clipboard.writeText(canjeExitoso.codigoCupon);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const inicioMostrado =
    premiosFiltrados.length === 0 ? 0 : (paginaActual - 1) * itemsPorPagina + 1;
  const finMostrado = Math.min(
    paginaActual * itemsPorPagina,
    premiosFiltrados.length
  );

  return (
    <div className="catalogo-canjes-root w-full space-y-4 text-xs text-slate-800">
      {/* ALERTA DE PERMISOS SOLO EN MODO CLIENTE */}
      {modo === "cliente" && errorPermisos && (
        <RoleGuardAlert
          rolRequerido="CLIENTE"
          mensaje={errorPermisos}
          onExito={cargarDatos}
        />
      )}

      {/* BANNER DE CANJE EXITOSO */}
      {canjeExitoso && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-md bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Ticket className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase text-emerald-800">
                  ¡Canje Exitoso!
                </span>
                <h3 className="text-sm font-black text-emerald-950 m-0">
                  {canjeExitoso.premio.nombre}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCanjeExitoso(null)}
              className="w-7 h-7 rounded-md hover:bg-emerald-100 text-emerald-700 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="bg-white rounded-md p-3 border border-emerald-200 flex flex-wrap items-center justify-between gap-2">
            <span className="px-3 py-1 bg-primary/10 rounded-md text-sm font-mono font-black text-primary">
              {canjeExitoso.codigoCupon}
            </span>
            <button
              type="button"
              onClick={handleCopiarCodigo}
              className="px-3.5 py-1.5 bg-slate-900 text-white font-bold rounded-md text-xs flex items-center gap-1.5 cursor-pointer"
            >
              {copiado ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiado ? "Copiado" : "Copiar"}</span>
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
          CABECERA WEB FULL-WIDTH (75+ ECOMMERCE SHOP) + MÓVIL COMPACTO (SHOPPE)
      ===================================================================== */}
      <div className="w-full bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] px-4 py-3.5 sm:px-5 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Izquierda: Breadcrumb web + Título + Saldo */}
          <div className="flex items-center justify-between lg:justify-start gap-3 shrink-0">
            <div className="space-y-0.5">
              <nav className="hidden lg:flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                <Link href={modo === "cliente" ? "/cliente/tienda" : "/"} className="hover:text-slate-700">
                  Inicio
                </Link>
                <ChevronRight className="w-3 h-3" />
                <span>Premios y Canjes</span>
                {categoriaSeleccionada !== "TODOS" && (
                  <>
                    <ChevronRight className="w-3 h-3" />
                    <span className="text-slate-700 font-semibold">
                      {categoriaActualNombre}
                    </span>
                  </>
                )}
              </nav>

              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-950 m-0 leading-none">
                  {categoriaSeleccionada === "TODOS"
                    ? "Catálogo de Premios"
                    : categoriaActualNombre}
                </h1>
                {esClienteAutenticado ? (
                  <button
                    type="button"
                    onClick={cargarDatos}
                    disabled={cargando}
                    className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md bg-primary/10 text-primary font-extrabold text-[11px] hover:bg-primary/15 transition cursor-pointer"
                    title="Actualizar saldo de puntos"
                  >
                    <Sparkles className="w-3 h-3 shrink-0" />
                    <span className="font-mono">
                      {Number(saldo).toLocaleString()} PTS
                    </span>
                    <RefreshCw
                      className={`w-2.5 h-2.5 opacity-70 ${
                        cargando ? "animate-spin" : ""
                      }`}
                    />
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-primary/10 text-primary font-bold text-[11px]">
                    <Flame className="w-3 h-3" />
                    <span>1 Balón = 50 PTS</span>
                  </span>
                )}
              </div>
            </div>

            {/* Botones compactos en móvil arriba a la derecha */}
            <div className="flex lg:hidden items-center gap-1.5 shrink-0">
              {esClienteAutenticado && (
                <Link
                  href="/cliente/canjes/historial"
                  className="w-9 h-9 rounded-md bg-[#F5F6F8] text-slate-700 flex items-center justify-center"
                  title="Mis Canjes"
                >
                  <Truck className="w-4 h-4" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => setCarritoAbierto(true)}
                className="h-9 px-3 rounded-md bg-primary text-primary-foreground font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>{cantCarrito}</span>
              </button>
            </div>
          </div>

          {/* Centro: Buscador */}
          <div className="relative flex-1 lg:max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar balón gratis, licuadora, sartén, marca..."
              style={{ paddingLeft: "40px" }}
              className="w-full h-10 pr-20 lg:pr-9 rounded-md bg-[#F5F6F8] hover:bg-[#EFF1F5] focus:bg-white border border-transparent focus:border-primary/40 focus:ring-2 focus:ring-primary/15 text-xs sm:text-[13px] text-slate-900 placeholder:text-slate-400 outline-none transition"
            />
            <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {busqueda && (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  className="w-7 h-7 rounded-md text-slate-400 hover:text-slate-700 flex items-center justify-center cursor-pointer"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setFiltrosMovilAbierto(true)}
                className={`lg:hidden h-7 px-2.5 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                  filtrosActivosCount > 0
                    ? "bg-primary text-primary-foreground"
                    : "bg-white text-slate-700 border border-slate-200"
                }`}
              >
                <SlidersHorizontal className="w-3 h-3" />
                {filtrosActivosCount > 0 && (
                  <span className="font-mono">{filtrosActivosCount}</span>
                )}
              </button>
            </div>
          </div>

          {/* Derecha Desktop: Acciones rápidas + Carrito */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {esClienteAutenticado ? (
              <>
                <Link
                  href="/cliente/canjes/historial"
                  className="h-9 px-3.5 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-700 font-bold text-xs inline-flex items-center gap-1.5 transition"
                >
                  <Truck className="w-3.5 h-3.5 text-primary" />
                  <span>Mis Canjes</span>
                </Link>
                <Link
                  href="/cliente/puntos"
                  className="h-9 px-3.5 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-700 font-bold text-xs inline-flex items-center gap-1.5 transition"
                >
                  <History className="w-3.5 h-3.5 text-primary" />
                  <span>Puntos</span>
                </Link>
              </>
            ) : (
              <Link
                href="/login?redirect=/premios/catalogo"
                className="h-9 px-4 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-800 font-bold text-xs inline-flex items-center gap-1.5 transition"
              >
                <LogIn className="w-3.5 h-3.5 text-primary" />
                <span>Iniciar Sesión</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setCarritoAbierto(true)}
              className="h-9 px-4 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Carrito ({cantCarrito})</span>
              {totalPuntosCarrito > 0 && (
                <span className="font-mono text-[10px] bg-white/20 px-1.5 py-0.5 rounded-md">
                  {totalPuntosCarrito} pts
                </span>
              )}
            </button>
          </div>
        </div>

        {/* SOLO MÓVIL: Categorías circulares estilo Shoppe */}
        <div className="flex lg:hidden items-center gap-2.5 overflow-x-auto pb-1 pt-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categorias.map((cat) => {
            const activo = categoriaSeleccionada === cat.id;
            const cantidad =
              cat.id === "TODOS"
                ? catalogoPremios.length
                : catalogoPremios.filter((p) => p.categoria === cat.id).length;
            const imgThumb =
              cat.id === "TODOS"
                ? "/products/balon-10kg-premium.png"
                : previewImagenCategoria[cat.id];

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoriaSeleccionada(cat.id)}
                className="group flex flex-col items-center gap-1.5 shrink-0 w-[72px] cursor-pointer"
              >
                <div
                  className={`relative w-14 h-14 rounded-md p-1 transition-all ${
                    activo
                      ? "ring-2 ring-primary ring-offset-2 bg-primary/10"
                      : "bg-[#F5F6F8] border border-slate-200/80"
                  }`}
                >
                  <div className="w-full h-full rounded-md bg-white flex items-center justify-center overflow-hidden p-1.5">
                    {imgThumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={imgThumb}
                        alt={cat.nombre}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            "/products/balon-10kg-premium.png";
                        }}
                      />
                    ) : (
                      <span className="text-lg">{cat.icono}</span>
                    )}
                  </div>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-md text-[9px] font-extrabold flex items-center justify-center ${
                      activo
                        ? "bg-primary text-primary-foreground"
                        : "bg-slate-900 text-white"
                    }`}
                  >
                    {cantidad}
                  </span>
                </div>
                <span
                  className={`text-[10.5px] leading-tight text-center line-clamp-1 w-full ${
                    activo ? "font-extrabold text-primary" : "font-semibold text-slate-600"
                  }`}
                >
                  {cat.id === "TODOS" ? "Todos" : cat.nombre.split("&")[0].trim()}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SOLO MÓVIL: Tira rápida "Más Canjeados" estilo Shoppe */}
      {filtrosActivosCount === 0 && paginaActual === 1 && topProductos.length > 0 && (
        <section className="lg:hidden space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-[15px] font-extrabold text-slate-950 m-0">
              Más Canjeados
            </h2>
            <button
              type="button"
              onClick={() => setSoloDestacados(true)}
              className="text-xs font-bold text-primary inline-flex items-center gap-0.5 cursor-pointer"
            >
              <span>Ver todos</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-1 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {topProductos.map((premio) => {
              const alcanza = esClienteAutenticado && saldo >= premio.puntos;
              return (
                <div
                  key={premio.id}
                  onClick={() => handleVerDetalle(premio)}
                  className="w-[144px] shrink-0 bg-white rounded-lg p-2.5 shadow-[0_3px_12px_rgba(15,23,42,0.05)] border border-slate-100 flex flex-col justify-between cursor-pointer"
                >
                  <div>
                    <div className="relative w-full aspect-square rounded-md bg-[#F5F6F8] p-2 flex items-center justify-center overflow-hidden mb-1.5">
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-primary text-primary-foreground text-[8.5px] font-bold">
                        TOP
                      </span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={premio.imagen}
                        alt={premio.nombre}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            "/products/balon-10kg-premium.png";
                        }}
                      />
                    </div>
                    <p className="text-[11px] font-semibold text-slate-800 line-clamp-2 leading-snug m-0">
                      {premio.nombre}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[12.5px] font-black text-slate-950 font-mono">
                      {premio.puntos}{" "}
                      <span className="text-[9.5px] font-bold text-primary">PTS</span>
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!esClienteAutenticado || alcanza) handleCanjear(premio);
                        else handleVerDetalle(premio);
                      }}
                      className={`w-6.5 h-6.5 rounded-md flex items-center justify-center ${
                        !esClienteAutenticado || alcanza
                          ? "bg-primary text-primary-foreground"
                          : "bg-[#F5F6F8] text-slate-600"
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* =====================================================================
          LAYOUT PRINCIPAL FULL-WIDTH (75+ ECOMMERCE: SIDEBAR IZQ + GRID DER)
      ===================================================================== */}
      <div className="w-full flex flex-col lg:flex-row items-start gap-5">
        {/* SIDEBAR IZQUIERDO SOLO WEB (ESTILO 75+ ECOMMERCE MULTIPURPOSE) */}
        {mostrarSidebarDesktop && (
          <aside className="hidden lg:flex w-[264px] min-w-[264px] max-w-[264px] shrink-0 bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 flex-col gap-4 sticky top-[82px] self-start max-h-[calc(100vh-6rem)] overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-thumb]:rounded-full">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="font-black text-sm text-slate-950 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-primary" />
                <span>Filtros</span>
                {filtrosActivosCount > 0 && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-primary text-primary-foreground">
                    {filtrosActivosCount}
                  </span>
                )}
              </span>
              {filtrosActivosCount > 0 && (
                <button
                  type="button"
                  onClick={limpiarFiltros}
                  className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
                >
                  Limpiar
                </button>
              )}
            </div>

            {/* 1. Categorías */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setSecCatAbierta((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-extrabold text-slate-900 cursor-pointer"
              >
                <span>Categorías</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    secCatAbierta ? "rotate-180" : ""
                  }`}
                />
              </button>

              {secCatAbierta && (
                <div className="space-y-0.5 pt-0.5">
                  {categorias.map((cat) => {
                    const activo = categoriaSeleccionada === cat.id;
                    const cantidad =
                      cat.id === "TODOS"
                        ? catalogoPremios.length
                        : catalogoPremios.filter((p) => p.categoria === cat.id).length;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategoriaSeleccionada(cat.id)}
                        className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left transition cursor-pointer text-xs ${
                          activo
                            ? "bg-primary/10 text-primary font-bold"
                            : "text-slate-600 hover:bg-[#F5F6F8] hover:text-slate-950 font-medium"
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span
                            className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                              activo
                                ? "border-primary bg-primary"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {activo && (
                              <span className="w-1.5 h-1.5 rounded-sm bg-white" />
                            )}
                          </span>
                          <span className="truncate">{cat.nombre}</span>
                        </span>
                        <span className="text-[10.5px] font-mono text-slate-400 shrink-0 ml-1">
                          ({cantidad})
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. Rango de Puntos */}
            <div className="space-y-2.5 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSecPuntosAbierta((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-extrabold text-slate-900 cursor-pointer"
              >
                <span>Rango de Puntos</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    secPuntosAbierta ? "rotate-180" : ""
                  }`}
                />
              </button>

              {secPuntosAbierta && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={0}
                      placeholder="Mín pts"
                      value={puntosMin}
                      onChange={(e) => {
                        setRangoPuntos("TODOS");
                        setPuntosMin(e.target.value);
                      }}
                      className="w-full h-8 px-2.5 rounded-lg bg-[#F5F6F8] border border-slate-200/80 text-xs font-mono font-semibold text-slate-800 focus:bg-white focus:border-primary outline-none"
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="Máx pts"
                      value={puntosMax}
                      onChange={(e) => {
                        setRangoPuntos("TODOS");
                        setPuntosMax(e.target.value);
                      }}
                      className="w-full h-8 px-2.5 rounded-lg bg-[#F5F6F8] border border-slate-200/80 text-xs font-mono font-semibold text-slate-800 focus:bg-white focus:border-primary outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {RANGOS_PUNTOS.map((r) => {
                      const activo =
                        rangoPuntos === r.id && !puntosMin && !puntosMax;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            setPuntosMin("");
                            setPuntosMax("");
                            setRangoPuntos(r.id);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                            activo
                              ? "bg-primary text-primary-foreground"
                              : "bg-[#F5F6F8] text-slate-600 hover:bg-slate-200/70"
                          }`}
                        >
                          {r.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Marcas */}
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSecMarcasAbierta((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-extrabold text-slate-900 cursor-pointer"
              >
                <span>Marcas</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    secMarcasAbierta ? "rotate-180" : ""
                  }`}
                />
              </button>

              {secMarcasAbierta && (
                <div className="space-y-1">
                  {(verTodasMarcas
                    ? marcasConConteo
                    : marcasConConteo.slice(0, 7)
                  ).map(([marca, count]) => {
                    const activo =
                      marcaSeleccionada.toLowerCase() === marca.toLowerCase();
                    return (
                      <button
                        key={marca}
                        type="button"
                        onClick={() =>
                          setMarcaSeleccionada(activo ? "TODAS" : marca)
                        }
                        className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left transition cursor-pointer text-xs ${
                          activo
                            ? "text-primary font-bold bg-primary/8"
                            : "text-slate-600 hover:bg-[#F5F6F8]"
                        }`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                              activo
                                ? "bg-primary border-primary text-primary-foreground"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {activo && <Check className="w-3 h-3" />}
                          </span>
                          <span className="truncate">{marca}</span>
                        </span>
                        <span className="text-[10.5px] font-mono text-slate-400">
                          {count}
                        </span>
                      </button>
                    );
                  })}

                  {marcasConConteo.length > 7 && (
                    <button
                      type="button"
                      onClick={() => setVerTodasMarcas((v) => !v)}
                      className="text-[11px] font-bold text-primary hover:underline pt-1 px-2 cursor-pointer"
                    >
                      {verTodasMarcas
                        ? "Ver menos marcas"
                        : `Ver todas (${marcasConConteo.length})`}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* 4. Disponibilidad / Destacados */}
            <div className="space-y-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSecEstadoAbierta((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-extrabold text-slate-900 cursor-pointer"
              >
                <span>Disponibilidad</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    secEstadoAbierta ? "rotate-180" : ""
                  }`}
                />
              </button>

              {secEstadoAbierta && (
                <div className="space-y-1.5">
                  <label className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-[#F5F6F8] cursor-pointer">
                    <span className="flex items-center gap-2 text-xs font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={soloDestacados}
                        onChange={(e) => setSoloDestacados(e.target.checked)}
                        className="w-3.5 h-3.5 accent-primary rounded"
                      />
                      <span>Solo Destacados</span>
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                  </label>

                  {esClienteAutenticado && (
                    <label className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-[#F5F6F8] cursor-pointer">
                      <span className="flex items-center gap-2 text-xs font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={soloAlcanzables}
                          onChange={(e) => setSoloAlcanzables(e.target.checked)}
                          className="w-3.5 h-3.5 accent-primary rounded"
                        />
                        <span>Me alcanzan ({totalAlcanzables})</span>
                      </span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    </label>
                  )}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* COLUMNA DERECHA FULL-WIDTH: TOOLBAR + PRODUCT GRID + PAGINACIÓN */}
        <div className="flex-1 w-full min-w-0 space-y-4">
          {/* Toolbar de Resultados + Orden + Selector de Vista (Estilo 75+ Ecommerce) */}
          <div className="bg-white rounded-lg border border-slate-200/80 px-3.5 py-2.5 sm:px-4 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {/* Toggle sidebar en web */}
              <button
                type="button"
                onClick={() => setMostrarSidebarDesktop((v) => !v)}
                className="hidden lg:inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-700 font-bold text-xs transition cursor-pointer shrink-0"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-primary" />
                <span>{mostrarSidebarDesktop ? "Ocultar filtros" : "Filtros"}</span>
              </button>

              <span className="text-xs text-slate-500 font-medium truncate">
                Mostrando{" "}
                <strong className="text-slate-900">
                  {inicioMostrado}–{finMostrado}
                </strong>{" "}
                de <strong className="text-slate-900">{premiosFiltrados.length}</strong>{" "}
                premios
              </span>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              {/* Chips rápidos solo móvil */}
              <button
                type="button"
                onClick={() => setSoloDestacados((v) => !v)}
                className={`lg:hidden h-8 px-2.5 rounded-md text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                  soloDestacados
                    ? "bg-primary text-primary-foreground"
                    : "bg-[#F5F6F8] text-slate-700"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>Top</span>
              </button>

              {/* Ordenar por */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400 hidden sm:inline">
                  Ordenar por:
                </span>
                <select
                  value={orden}
                  onChange={(e) => setOrden(e.target.value as OrdenOpcion)}
                  className="h-8 text-xs font-bold text-slate-800 bg-[#F5F6F8] border border-transparent rounded-lg px-2.5 cursor-pointer focus:outline-hidden focus:border-primary"
                >
                  <option value="DESTACADOS">Más Populares</option>
                  <option value="PUNTOS_ASC">Puntos: Menor a mayor</option>
                  <option value="PUNTOS_DESC">Puntos: Mayor a menor</option>
                  <option value="VALOR_DESC">Mayor valor en soles</option>
                  <option value="NOMBRE_ASC">Nombre (A – Z)</option>
                </select>
              </div>

              {/* Switcher de densidad de columnas en web */}
              <div className="hidden md:flex items-center gap-0.5 bg-[#F5F6F8] p-0.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setModoVista("grid3")}
                  className={`p-1.5 rounded-md transition cursor-pointer ${
                    modoVista === "grid3"
                      ? "bg-white text-primary shadow-2xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                  title="3 columnas"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setModoVista("grid4")}
                  className={`p-1.5 rounded-md transition cursor-pointer ${
                    modoVista === "grid4"
                      ? "bg-white text-primary shadow-2xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                  title="4 columnas"
                >
                  <Grid3X3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setModoVista("lista")}
                  className={`p-1.5 rounded-md transition cursor-pointer ${
                    modoVista === "lista"
                      ? "bg-white text-primary shadow-2xs"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                  title="Vista lista"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Chips de filtros activos */}
          {filtrosActivosCount > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {busqueda.trim() && (
                <button
                  type="button"
                  onClick={() => setBusqueda("")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
                >
                  <span>“{busqueda}”</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {categoriaSeleccionada !== "TODOS" && (
                <button
                  type="button"
                  onClick={() => setCategoriaSeleccionada("TODOS")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-primary/10 text-primary text-[11px] font-bold cursor-pointer"
                >
                  <span>{categoriaActualNombre}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {marcaSeleccionada !== "TODAS" && (
                <button
                  type="button"
                  onClick={() => setMarcaSeleccionada("TODAS")}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
                >
                  <span>Marca: {marcaSeleccionada}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {(rangoPuntos !== "TODOS" || puntosMin || puntosMax) && (
                <button
                  type="button"
                  onClick={() => {
                    setRangoPuntos("TODOS");
                    setPuntosMin("");
                    setPuntosMax("");
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer"
                >
                  <span>
                    {puntosMin || puntosMax
                      ? `${puntosMin || 0} – ${puntosMax || "∞"} pts`
                      : RANGOS_PUNTOS.find((r) => r.id === rangoPuntos)?.label}
                  </span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {soloDestacados && (
                <button
                  type="button"
                  onClick={() => setSoloDestacados(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-primary/10 text-primary text-[11px] font-bold cursor-pointer"
                >
                  <span>Destacados</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {soloAlcanzables && (
                <button
                  type="button"
                  onClick={() => setSoloAlcanzables(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold cursor-pointer"
                >
                  <span>Me alcanzan</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              <button
                type="button"
                onClick={limpiarFiltros}
                className="text-[11px] font-bold text-slate-500 hover:text-slate-900 underline px-1.5 cursor-pointer"
              >
                Limpiar todo
              </button>
            </div>
          )}

          {/* CONTENIDO: VACÍO / LISTA / GRID FULL-WIDTH */}
          {premiosFiltrados.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-lg border border-slate-200/80 space-y-3">
              <div className="w-14 h-14 rounded-md bg-[#F5F6F8] text-primary flex items-center justify-center mx-auto">
                <Award className="w-7 h-7" />
              </div>
              <h4 className="font-black text-base text-slate-900 m-0">
                No encontramos premios con esos filtros
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto m-0">
                Prueba ampliando el rango de puntos o limpiando los filtros para
                explorar los {catalogoPremios.length} premios disponibles.
              </p>
              <button
                type="button"
                onClick={limpiarFiltros}
                className="h-9 px-5 rounded-md bg-primary text-primary-foreground font-bold text-xs cursor-pointer"
              >
                Restablecer filtros
              </button>
            </div>
          ) : modoVista === "lista" ? (
            /* VISTA LISTA WEB */
            <div className="space-y-3">
              {premiosPaginados.map((premio) => {
                const alcanza = esClienteAutenticado && saldo >= premio.puntos;
                const rating = ratingPorPremio(premio.id);
                const esFav = favoritos.includes(premio.id);

                return (
                  <article
                    key={premio.id}
                    onClick={() => handleVerDetalle(premio)}
                    className="bg-white rounded-lg border border-slate-200/80 hover:border-primary/40 hover:shadow-md p-3.5 sm:p-4 transition flex flex-col sm:flex-row items-center gap-4 cursor-pointer group"
                  >
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-md bg-[#F5F6F8] p-3 flex items-center justify-center shrink-0">
                      {premio.destacado && (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-primary text-primary-foreground text-[9px] font-bold">
                          TOP
                        </span>
                      )}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={premio.imagen}
                        alt={premio.nombre}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src =
                            "/products/balon-10kg-premium.png";
                        }}
                      />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1 w-full">
                      <div className="flex items-center gap-2 text-[10.5px]">
                        <span className="font-bold uppercase tracking-wider text-slate-400">
                          {premio.marca}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="inline-flex items-center gap-0.5 text-slate-600 font-semibold">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {rating}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-[15px] font-bold text-slate-950 group-hover:text-primary transition m-0">
                        {premio.nombre}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 m-0">
                        {premio.descripcion}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 w-full sm:w-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <div className="sm:text-right">
                        <div className="flex items-baseline gap-1 sm:justify-end">
                          <span className="text-lg font-black text-slate-950 font-mono">
                            {premio.puntos.toLocaleString()}
                          </span>
                          <span className="text-[10.5px] font-extrabold text-primary">
                            PTS
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 line-through">
                          S/ {premio.valorSoles.toFixed(2)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => toggleFavorito(premio.id, e)}
                          className={`w-8 h-8 rounded-md border flex items-center justify-center cursor-pointer ${
                            esFav
                              ? "border-rose-200 bg-rose-50 text-rose-500"
                              : "border-slate-200 text-slate-400 hover:text-rose-500"
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 ${esFav ? "fill-rose-500" : ""}`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!esClienteAutenticado || alcanza)
                              handleCanjear(premio);
                            else handleVerDetalle(premio);
                          }}
                          className={`h-8 px-4 rounded-md text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                            !esClienteAutenticado || alcanza
                              ? "bg-primary hover:opacity-90 text-primary-foreground"
                              : "bg-[#F5F6F8] hover:bg-slate-200 text-slate-700"
                          }`}
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>
                            {!esClienteAutenticado || alcanza
                              ? "Canjear"
                              : "Ver detalle"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            /* GRILLA PRINCIPAL FULL-WIDTH (2 COLS MÓVIL · 3-5 COLS WEB) */
            <div
              className={`grid gap-3 sm:gap-4 ${
                modoVista === "grid3"
                  ? mostrarSidebarDesktop
                    ? "grid-cols-2 sm:grid-cols-3"
                    : "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"
                  : mostrarSidebarDesktop
                  ? "grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
                  : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
              }`}
            >
              {premiosPaginados.map((premio) => {
                const alcanza = esClienteAutenticado && saldo >= premio.puntos;
                const porcentaje = esClienteAutenticado
                  ? Math.min(100, Math.round((saldo / premio.puntos) * 100))
                  : 0;
                const esFav = favoritos.includes(premio.id);
                const rating = ratingPorPremio(premio.id);

                return (
                  <article
                    key={premio.id}
                    onClick={() => handleVerDetalle(premio)}
                    className="catalogo-product-card group bg-white rounded-lg border border-slate-200/80 hover:border-primary/40 hover:shadow-[0_10px_28px_rgba(15,23,42,0.08)] transition-all duration-200 flex flex-col justify-between overflow-hidden cursor-pointer"
                  >
                    <div>
                      {/* Media Container estilo 75+ Ecommerce */}
                      <div className="relative w-full aspect-square bg-[#F5F6F8] p-3.5 sm:p-4 flex items-center justify-center overflow-hidden">
                        {/* Badges top-left */}
                        {premio.destacado ? (
                          <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-md bg-primary text-primary-foreground text-[9.5px] font-bold tracking-wide shadow-2xs">
                            TOP
                          </span>
                        ) : alcanza ? (
                          <span className="absolute top-2.5 left-2.5 z-10 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[9.5px] font-bold">
                            Disponible
                          </span>
                        ) : null}

                        {/* Acciones flotantes top-right (Favorito + Vista rápida) */}
                        <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => toggleFavorito(premio.id, e)}
                            aria-label="Favorito"
                            className={`w-7.5 h-7.5 rounded-md flex items-center justify-center transition cursor-pointer shadow-2xs ${
                              esFav
                                ? "bg-rose-50 text-rose-500"
                                : "bg-white/90 text-slate-400 hover:text-rose-500 hover:bg-white"
                            }`}
                          >
                            <Heart
                              className={`w-3.5 h-3.5 ${esFav ? "fill-rose-500" : ""}`}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPremioDetalle(premio);
                            }}
                            aria-label="Vista rápida"
                            className="hidden lg:flex w-7.5 h-7.5 rounded-md bg-white/90 hover:bg-primary text-slate-500 hover:text-primary-foreground items-center justify-center transition opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 shadow-2xs cursor-pointer"
                            title="Vista rápida"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Imagen */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={premio.imagen}
                          alt={premio.nombre}
                          loading="lazy"
                          className="max-h-full max-w-full object-contain group-hover:scale-106 transition-transform duration-300 ease-out"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              "/products/balon-10kg-premium.png";
                          }}
                        />

                        {/* Barra rápida hover en desktop (estilo MultiPurpose Shop) */}
                        {(!esClienteAutenticado || alcanza) && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCanjear(premio);
                            }}
                            className="hidden lg:flex items-center justify-center gap-1.5 absolute inset-x-3 bottom-2.5 h-8 rounded-lg bg-primary text-primary-foreground text-[11px] font-bold shadow-md opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Agregar al carrito</span>
                          </button>
                        )}
                      </div>

                      {/* Contenido de la tarjeta */}
                      <div className="p-3 sm:p-3.5 pb-2 space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                            {premio.marca}
                          </span>
                          <span className="hidden sm:inline-flex items-center gap-0.5 text-[10px] font-semibold text-slate-500 shrink-0">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {rating}
                          </span>
                        </div>

                        <h3
                          className="card-title text-[12px] sm:text-[13px] font-bold text-slate-900 group-hover:text-primary leading-snug line-clamp-2 min-h-[34px] transition-colors m-0"
                          title={premio.nombre}
                        >
                          {premio.nombre}
                        </h3>
                      </div>
                    </div>

                    {/* Pie: Precio + Progreso + Acción */}
                    <div className="px-3 sm:px-3.5 pb-3 sm:pb-3.5 pt-1 space-y-2">
                      {esClienteAutenticado && (
                        <div className="w-full bg-slate-100 h-1 rounded-sm overflow-hidden">
                          <div
                            style={{ width: `${porcentaje}%` }}
                            className={`h-full rounded-md ${
                              alcanza ? "bg-emerald-500" : "bg-primary"
                            }`}
                          />
                        </div>
                      )}

                      <div className="flex items-end justify-between gap-1.5">
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-1">
                            <span className="text-[15px] sm:text-[16px] font-black text-slate-950 font-mono leading-none">
                              {premio.puntos.toLocaleString()}
                            </span>
                            <span className="text-[10px] font-extrabold text-primary">
                              PTS
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 line-through block mt-0.5">
                            S/ {premio.valorSoles.toFixed(0)}
                          </span>
                        </div>

                        {!esClienteAutenticado || alcanza ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCanjear(premio);
                            }}
                            className="h-8 px-3 rounded-md bg-primary hover:opacity-90 text-primary-foreground text-[11px] font-bold inline-flex items-center gap-1 shrink-0 transition active:scale-95 cursor-pointer"
                          >
                            <Gift className="w-3 h-3" />
                            <span>Canjear</span>
                          </button>
                        ) : (
                          <span className="h-7 px-2 rounded-md bg-[#F5F6F8] text-slate-500 text-[10px] font-bold inline-flex items-center shrink-0">
                            -{premio.puntos - saldo} pts
                          </span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* PAGINACIÓN FULL-WIDTH */}
          {totalPaginas > 1 && (
            <div className="bg-white rounded-lg border border-slate-200/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-500 font-medium">
                Página <strong className="text-slate-900">{paginaActual}</strong>{" "}
                de {totalPaginas}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setPaginaActual((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  disabled={paginaActual === 1}
                  className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-[#F5F6F8] disabled:opacity-40 text-xs font-bold text-slate-700 inline-flex items-center gap-1 transition cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Anterior</span>
                </button>

                {Array.from({ length: totalPaginas }, (_, i) => i + 1).map(
                  (num) => {
                    if (
                      num === 1 ||
                      num === totalPaginas ||
                      Math.abs(num - paginaActual) <= 1
                    ) {
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => {
                            setPaginaActual(num);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className={`w-8 h-8 rounded-lg text-xs font-bold transition cursor-pointer flex items-center justify-center ${
                            num === paginaActual
                              ? "bg-primary text-primary-foreground shadow-2xs"
                              : "bg-white border border-slate-200 text-slate-600 hover:bg-[#F5F6F8]"
                          }`}
                        >
                          {num}
                        </button>
                      );
                    }
                    if (
                      (num === 2 && paginaActual > 3) ||
                      (num === totalPaginas - 1 &&
                        paginaActual < totalPaginas - 2)
                    ) {
                      return (
                        <span key={num} className="px-1 text-slate-400">
                          ...
                        </span>
                      );
                    }
                    return null;
                  }
                )}

                <button
                  type="button"
                  onClick={() => {
                    setPaginaActual((p) => Math.min(totalPaginas, p + 1));
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  disabled={paginaActual === totalPaginas}
                  className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-[#F5F6F8] disabled:opacity-40 text-xs font-bold text-slate-700 inline-flex items-center gap-1 transition cursor-pointer"
                >
                  <span className="hidden sm:inline">Siguiente</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* =====================================================================
          BOTTOM SHEET DE FILTROS SOLO MÓVIL
      ===================================================================== */}
      {filtrosMovilAbierto && (
        <div className="fixed inset-0 z-[1300] lg:hidden flex flex-col justify-end bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="flex-1"
            onClick={() => setFiltrosMovilAbierto(false)}
          />
          <div className="w-full bg-white rounded-t-lg max-h-[85dvh] flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-slate-950 m-0">
                  Filtros
                </h3>
                {filtrosActivosCount > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-primary text-primary-foreground">
                    {filtrosActivosCount}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setFiltrosMovilAbierto(false)}
                className="w-8 h-8 rounded-md bg-[#F5F6F8] text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              <div className="space-y-2">
                <span className="text-xs font-extrabold text-slate-900 block">
                  Categoría
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {categorias.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategoriaSeleccionada(cat.id)}
                      className={`px-3 py-1.5 rounded-md text-[11px] font-semibold cursor-pointer ${
                        categoriaSeleccionada === cat.id
                          ? "bg-primary text-primary-foreground"
                          : "bg-[#F5F6F8] text-slate-700"
                      }`}
                    >
                      {cat.icono} {cat.nombre}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <span className="text-xs font-extrabold text-slate-900 block">
                  Puntaje
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {RANGOS_PUNTOS.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setPuntosMin("");
                        setPuntosMax("");
                        setRangoPuntos(r.id);
                      }}
                      className={`px-3 py-1.5 rounded-md text-[11px] font-semibold cursor-pointer ${
                        rangoPuntos === r.id
                          ? "bg-slate-900 text-white"
                          : "bg-[#F5F6F8] text-slate-700"
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-3 border-t border-slate-100">
                <span className="text-xs font-extrabold text-slate-900 block">
                  Marcas
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMarcaSeleccionada("TODAS")}
                    className={`px-3 py-1.5 rounded-md text-[11px] font-semibold cursor-pointer ${
                      marcaSeleccionada === "TODAS"
                        ? "bg-slate-900 text-white"
                        : "bg-[#F5F6F8] text-slate-700"
                    }`}
                  >
                    Todas
                  </button>
                  {marcasConConteo.slice(0, 12).map(([marca]) => {
                    const activo =
                      marcaSeleccionada.toLowerCase() === marca.toLowerCase();
                    return (
                      <button
                        key={marca}
                        type="button"
                        onClick={() =>
                          setMarcaSeleccionada(activo ? "TODAS" : marca)
                        }
                        className={`px-3 py-1.5 rounded-md text-[11px] font-semibold cursor-pointer ${
                          activo
                            ? "bg-primary text-primary-foreground"
                            : "bg-[#F5F6F8] text-slate-700"
                        }`}
                      >
                        {marca}
                      </button>
                    );
                  })}
                </div>
              </div>

              {esClienteAutenticado && (
                <button
                  type="button"
                  onClick={() => setSoloAlcanzables((v) => !v)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-md border text-xs font-semibold cursor-pointer ${
                    soloAlcanzables
                      ? "bg-emerald-50 border-emerald-500 text-emerald-800"
                      : "bg-white border-slate-200 text-slate-700"
                  }`}
                >
                  <span>Solo los que me alcanzan ({totalAlcanzables})</span>
                  {soloAlcanzables && <Check className="w-4 h-4" />}
                </button>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 flex items-center gap-2">
              <button
                type="button"
                onClick={limpiarFiltros}
                className="h-10 px-4 rounded-md border border-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={() => setFiltrosMovilAbierto(false)}
                className="flex-1 h-10 rounded-md bg-primary text-primary-foreground font-bold text-xs cursor-pointer"
              >
                Ver {premiosFiltrados.length} premios
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DRAWER DEL CARRITO DE CANJES */}
      <CarritoCanjesDrawer
        abierto={carritoAbierto}
        onCerrar={() => setCarritoAbierto(false)}
        saldoPuntos={saldo}
        onPuntosActualizados={(nuevo) => {
          if (billetera) setBilletera({ ...billetera, saldoPuntos: nuevo });
        }}
      />

      {/* MODAL DE VISTA RÁPIDA (WEB Y PÚBLICO) */}
      {premioDetalle && (
        <div
          className="fixed inset-0 z-[1300] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setPremioDetalle(null)}
        >
          <div
            className="bg-white rounded-lg max-w-md w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-[#F5F6F8] p-6 flex items-center justify-center h-56">
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white text-slate-700 text-[10px] font-bold shadow-2xs">
                {premioDetalle.marca}
              </span>
              <button
                type="button"
                onClick={() => setPremioDetalle(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-md bg-white text-slate-600 flex items-center justify-center shadow-2xs cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={premioDetalle.imagen}
                alt={premioDetalle.nombre}
                className="max-h-full max-w-full object-contain"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    "/products/balon-10kg-premium.png";
                }}
              />
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-950 m-0">
                  {premioDetalle.nombre}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed m-0">
                  {premioDetalle.descripcion}
                </p>
              </div>

              <div className="flex items-center justify-between bg-[#F5F6F8] rounded-lg px-4 py-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">
                    Canje con puntos
                  </span>
                  <span className="text-xl font-black text-primary font-mono">
                    {premioDetalle.puntos.toLocaleString()} PTS
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">
                    Valor tienda
                  </span>
                  <span className="text-base font-bold text-slate-800 font-mono">
                    S/ {premioDetalle.valorSoles.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {modo === "cliente" ? (
                  <button
                    type="button"
                    onClick={() => {
                      const id = premioDetalle.id;
                      setPremioDetalle(null);
                      router.push(`/cliente/canjes/${id}`);
                    }}
                    className="h-10 px-4 rounded-md border border-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                  >
                    Ver ficha
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPremioDetalle(null)}
                    className="h-10 px-4 rounded-md border border-slate-200 text-slate-700 font-bold text-xs cursor-pointer"
                  >
                    Cerrar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const p = premioDetalle;
                    setPremioDetalle(null);
                    handleCanjear(p);
                  }}
                  disabled={esClienteAutenticado && saldo < premioDetalle.puntos}
                  className="flex-1 h-10 rounded-md bg-primary hover:opacity-90 disabled:opacity-45 text-primary-foreground font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Gift className="w-4 h-4" />
                  <span>
                    {esClienteAutenticado && saldo < premioDetalle.puntos
                      ? `Te faltan ${premioDetalle.puntos - saldo} pts`
                      : "Canjear Premio"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE AUTENTICACIÓN (PÚBLICO) */}
      {mostrarModalAuth && (
        <div
          className="fixed inset-0 z-[1300] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          onClick={() => setMostrarModalAuth(false)}
        >
          <div
            className="bg-white rounded-lg max-w-sm w-full p-6 text-center space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-md bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <Gift className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-black text-slate-950 m-0">
                Inicia sesión para canjear
              </h3>
              <p className="text-xs text-slate-500 m-0">
                Canjea <strong>{premioPendienteAuth?.nombre}</strong> (
                {premioPendienteAuth?.puntos} PTS) usando tus RappiPuntos.
              </p>
            </div>
            <div className="space-y-2">
              <Link
                href="/login?redirect=/premios/catalogo"
                className="w-full h-10 rounded-md bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <LogIn className="w-4 h-4" />
                <span>Iniciar Sesión</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (premioPendienteAuth) {
                    agregarAlCarritoCanjes(premioPendienteAuth, 1);
                  }
                  setMostrarModalAuth(false);
                  setCarritoAbierto(true);
                }}
                className="w-full h-9 rounded-md bg-[#F5F6F8] text-slate-700 font-bold text-xs cursor-pointer"
              >
                Agregar al carrito de todas formas
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
