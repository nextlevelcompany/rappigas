"use client";

import React, { useState, useEffect, useMemo, useTransition } from "react";
import Link from "next/link";
import {
  Flame,
  MapPin,
  Truck,
  Phone,
  CreditCard,
  Banknote,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Clock,
  ShoppingBag,
  Navigation,
  AlertCircle,
  Loader2,
  Building2,
  Copy,
  Check,
  Scale,
  Tag,
  Sparkles,
  Home,
  Briefcase,
  Building,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ItemCarritoGas,
  obtenerCarritoGas,
  vaciarCarritoGas,
  obtenerImagenProductoGas,
  obtenerEmpresaSeleccionada,
  guardarEmpresaSeleccionada,
  obtenerCuponGas,
  obtenerDireccionGas,
  guardarDireccionGas,
  obtenerMisDirecciones,
  obtenerMetodosPagoDistribuidor,
  DireccionClienteGuardada,
} from "@/librerias/carrito-gas";
import {
  pedidosApi,
  CrearPedidoDto,
  PedidoDetalle,
  MetodoPago,
} from "@/librerias/api/pedidos.api";
import { empresasApi, EmpresaDetalle } from "@/librerias/api/empresas.api";
import { finanzasApi } from "@/librerias/api/finanzas.api";
import { ubigeoApi } from "@/librerias/api/ubigeo.api";
import { UBIGEO_COORDENADAS_PERU } from "@/librerias/geo-utils";
import { useAuthStore } from "@/store/auth-store";
import { authApi } from "@/librerias/api/auth.api";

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

export default function CheckoutClientePage() {
  const { usuario, establecerSesion } = useAuthStore();
  const [isPending, startTransition] = useTransition();

  const [itemsGas, setItemsGas] = useState<ItemCarritoGas[]>([]);
  const [empresa, setEmpresa] = useState<EmpresaDetalle | null>(null);
  const [cupon, setCupon] = useState<any>(null);
  const [direccionesGuardadas, setDireccionesGuardadas] = useState<
    DireccionClienteGuardada[]
  >([]);
  const [direccionActivaId, setDireccionActivaId] = useState<string | null>(null);

  // Datos de entrega + Ubigeo
  const [departamentos, setDepartamentos] = useState<string[]>(DEPARTAMENTOS_FALLBACK);
  const [provincias, setProvincias] = useState<string[]>(["LIMA"]);
  const [distritos, setDistritos] = useState<string[]>(["LOS OLIVOS"]);
  const provinciaDeseadaRef = React.useRef<string | null>("LIMA");
  const distritoDeseadoRef = React.useRef<string | null>("LOS OLIVOS");

  const [direccionExacta, setDireccionExacta] = useState("Av. Antúnez de Mayolo 1234");
  const [distrito, setDistrito] = useState("LOS OLIVOS");
  const [ciudad, setCiudad] = useState("LIMA");
  const [departamento, setDepartamento] = useState("LIMA");
  const [referencia, setReferencia] = useState("");
  const [telefono, setTelefono] = useState("");
  const [notas, setNotas] = useState("");
  const [latitud, setLatitud] = useState(-11.9912);
  const [longitud, setLongitud] = useState(-77.0711);
  const [detectandoGps, setDetectandoGps] = useState(false);
  const [mensajeGps, setMensajeGps] = useState<string | null>(null);

  // Método de pago
  const [metodoPago, setMetodoPago] = useState<MetodoPago>("YAPE");
  const [montoEfectivoPaga, setMontoEfectivoPaga] = useState("Exacto");
  const [copiadoNumero, setCopiadoNumero] = useState(false);
  const [copiadoCodigo, setCopiadoCodigo] = useState(false);

  // Estados de proceso
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [campoError, setCampoError] = useState<"direccion" | "telefono" | null>(null);
  const [pedidoConfirmado, setPedidoConfirmado] = useState<PedidoDetalle | null>(null);
  const direccionInputRef = React.useRef<HTMLInputElement | null>(null);
  const telefonoInputRef = React.useRef<HTMLInputElement | null>(null);

  // Métodos de pago configurados por la distribuidora seleccionada
  const metodosPagoDistribuidor = useMemo(() => {
    return obtenerMetodosPagoDistribuidor(empresa);
  }, [empresa]);

  useEffect(() => {
    if (
      metodosPagoDistribuidor.length > 0 &&
      !metodosPagoDistribuidor.includes(metodoPago)
    ) {
      setMetodoPago(metodosPagoDistribuidor[0]);
    }
  }, [metodosPagoDistribuidor, metodoPago]);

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

  // Cargar datos del carrito y preferencias guardadas
  useEffect(() => {
    const gas = obtenerCarritoGas();
    const emp = obtenerEmpresaSeleccionada();
    const cup = obtenerCuponGas();
    const dir = obtenerDireccionGas();

    setItemsGas(gas);
    setCupon(cup);

    if (gas.length > 0 && gas[0].empresaPublicId) {
      empresasApi.listarEmpresasPublicas().then((emps) => {
        const encontrada = emps.find((e) => e.publicId === gas[0].empresaPublicId);
        if (encontrada) {
          setEmpresa(encontrada);
          guardarEmpresaSeleccionada(encontrada);
        } else if (emp) {
          setEmpresa(emp);
        } else if (emps.length > 0) {
          setEmpresa(emps[0]);
        }
      });
    } else if (emp) {
      setEmpresa(emp);
    } else {
      empresasApi.listarEmpresasPublicas().then((emps) => {
        if (emps.length > 0) {
          setEmpresa(emps[0]);
        }
      });
    }

    const listaDirs = obtenerMisDirecciones(usuario?.publicId);
    setDireccionesGuardadas(listaDirs);
    const pred = listaDirs.find((d) => d.esPredeterminada) || listaDirs[0];
    const fuente = dir && dir.direccionExacta ? dir : pred;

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
      const telInicial = fuente.telefono || telGuardado || "";
      setTelefono(telInicial);
      if ("notas" in fuente && fuente.notas) setNotas(fuente.notas);
      if (typeof fuente.latitud === "number") setLatitud(fuente.latitud);
      if (typeof fuente.longitud === "number") setLongitud(fuente.longitud);

      if (!telInicial && usuario) {
        authApi
          .obtenerPerfil()
          .then((perfil) => {
            if (perfil?.telefono) {
              setTelefono(perfil.telefono);
            }
          })
          .catch(() => {});
      }
    }
  }, [usuario?.publicId]);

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
      .then((items) => {
        if (Array.isArray(items) && items.length > 0) {
          const nombres = items.map((i) => i.distrito);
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

  // Cálculos de totales
  const totalBalones = useMemo(
    () => itemsGas.reduce((acc, item) => acc + item.cantidad, 0),
    [itemsGas]
  );

  const subtotalGas = useMemo(
    () =>
      itemsGas.reduce((acc, item) => acc + item.producto.precio * item.cantidad, 0),
    [itemsGas]
  );

  const costoEnvio = 0.0;
  const descuento = cupon?.valido ? cupon.descuento : 0.0;
  const totalPagar = Math.max(0, subtotalGas + costoEnvio - descuento);
  const puntosEstimados = Math.floor(totalPagar / 5);

  const handleDetectarUbicacion = () => {
    if (!navigator.geolocation) {
      setMensajeGps("Tu navegador no soporta geolocalización.");
      return;
    }
    setDetectandoGps(true);
    setMensajeGps(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitud(pos.coords.latitude);
        setLongitud(pos.coords.longitude);
        setMensajeGps("Ubicación GPS detectada con alta precisión.");
        setDetectandoGps(false);
      },
      (err) => {
        setDetectandoGps(false);
        setMensajeGps("No se pudo obtener el GPS: " + err.message);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleCambiarDistrito = (nuevoDistrito: string) => {
    setDistrito(nuevoDistrito);
    const norm = nuevoDistrito.trim().toLowerCase();
    const entry = Object.values(UBIGEO_COORDENADAS_PERU).find(
      (u) =>
        u.nombre.toLowerCase().includes(norm) ||
        norm.includes(u.nombre.toLowerCase())
    );
    if (entry) {
      setLatitud(entry.lat);
      setLongitud(entry.lng);
      setMensajeGps(`Coordenadas vinculadas al distrito de ${entry.nombre}.`);
      setTimeout(() => setMensajeGps(null), 3500);
    }
  };

  const handleCopiarYape = () => {
    navigator.clipboard.writeText("977665554");
    setCopiadoNumero(true);
    setTimeout(() => setCopiadoNumero(false), 2000);
  };

  const handleCopiarCodigo = (codigo: string) => {
    navigator.clipboard.writeText(codigo);
    setCopiadoCodigo(true);
    setTimeout(() => setCopiadoCodigo(false), 2000);
  };

  const handleConfirmarPedido = () => {
    if (!empresa) {
      setCampoError(null);
      setErrorEnvio("No se ha identificado la distribuidora para el despacho.");
      return;
    }
    if (itemsGas.length === 0) {
      setCampoError(null);
      setErrorEnvio("Tu carrito no tiene balones de gas.");
      return;
    }
    if (!direccionExacta.trim()) {
      setCampoError("direccion");
      setErrorEnvio("Por favor ingresa tu dirección exacta de entrega.");
      return;
    }
    if (!telefono.trim()) {
      setCampoError("telefono");
      setErrorEnvio("Por favor ingresa un teléfono de contacto para el repartidor.");
      return;
    }

    startTransition(async () => {
      setCampoError(null);
      setErrorEnvio(null);
      try {
        if (!usuario || usuario.rol !== "CLIENTE") {
          const authRes = await authApi.login({
            email: "cliente@pidegas.pe",
            password: "ClientePassword123!",
          });
          establecerSesion(authRes);
        }

        const itemsPayload = itemsGas.map((item) => ({
          productoPublicId: item.producto.publicId,
          cantidad: item.cantidad,
        }));

        const direccionFinal = `${direccionExacta.trim()}, ${distrito.trim()}, ${ciudad.trim()}, ${departamento.trim()}`;

        const payload: CrearPedidoDto = {
          empresaPublicId: empresa.publicId,
          direccionEntrega: direccionFinal,
          referenciaDireccion: `${referencia.trim()} (Telf: ${telefono.trim()})`,
          latitud: latitud,
          longitud: longitud,
          metodoPago: metodoPago,
          notasCliente: notas,
          items: itemsPayload,
        };

        const nuevoPed = await pedidosApi.crearPedido(payload);

        if (
          metodoPago === "YAPE" ||
          metodoPago === "PLIN" ||
          metodoPago === "TARJETA"
        ) {
          try {
            await finanzasApi.procesarPagoCliente({
              pedidoPublicId: nuevoPed.publicId,
              metodoPago: metodoPago,
              telefonoYapePlin: telefono.trim() || "977665554",
              nombreTitular: usuario
                ? `${usuario.nombres} ${usuario.apellidos}`
                : "Cliente RappiGas",
            });
            nuevoPed.estadoPago = "PAGADO";
          } catch (pagoErr) {
            console.warn("Pago diferido o en proceso:", pagoErr);
          }
        }

        guardarDireccionGas({
          direccionExacta,
          distrito,
          ciudad,
          departamento,
          referencia,
          telefono,
          notas,
          latitud,
          longitud,
        });

        vaciarCarritoGas();
        setItemsGas([]);
        setPedidoConfirmado(nuevoPed);
      } catch (err: any) {
        setErrorEnvio(
          err.message || "Error al procesar el pedido. Intenta nuevamente."
        );
      }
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
  // PANTALLA DE ÉXITO TRAS COMPLETAR CHECKOUT
  // =========================================================================
  if (pedidoConfirmado) {
    const codigoCorto = `#${pedidoConfirmado.publicId.slice(0, 8).toUpperCase()}`;
    return (
      <div className="w-full max-w-xl mx-auto py-8 sm:py-12 px-4 text-slate-800">
        <div className="bg-white rounded-lg border border-slate-200/90 shadow-lg overflow-hidden">
          <div className="bg-primary px-6 py-8 text-center text-primary-foreground relative overflow-hidden">
            <div className="relative z-10 w-14 h-14 rounded-md bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-md animate-in zoom-in-75">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <p className="relative z-10 mt-3 text-[11px] font-bold uppercase tracking-wider opacity-85">
              Pedido confirmado
            </p>
            <h1 className="relative z-10 text-2xl font-black tracking-tight mt-1">
              ¡Tu gas ya está en marcha!
            </h1>
            <p className="relative z-10 text-xs sm:text-sm opacity-85 mt-1.5 max-w-sm mx-auto">
              <strong>{pedidoConfirmado.nombreEmpresa}</strong> recibió tu solicitud y está preparando el despacho express.
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between bg-[#F8F9FB] border border-slate-200 rounded-md px-4 py-3">
              <div>
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block">
                  Código de seguimiento
                </span>
                <span className="font-mono font-black text-lg text-slate-950">
                  {codigoCorto}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopiarCodigo(codigoCorto)}
                className="h-9 px-3 rounded-md bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                {copiadoCodigo ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Estado</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-md text-xs">
                  <Clock className="w-3.5 h-3.5" />
                  {pedidoConfirmado.estado}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4 py-2 border-b border-slate-100">
                <span className="text-slate-500 shrink-0">Entrega</span>
                <span className="font-semibold text-slate-900 text-right">
                  {pedidoConfirmado.direccionEntrega}
                </span>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Método de pago</span>
                <span className="font-semibold text-slate-900">
                  {pedidoConfirmado.metodoPago}{" "}
                  <span className="text-xs font-bold text-emerald-600">
                    ({pedidoConfirmado.estadoPago})
                  </span>
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-sm font-extrabold text-slate-950">Total</span>
                <span className="font-mono font-black text-xl text-primary">
                  S/ {pedidoConfirmado.total.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <Link href="/cliente/pedidos" className="w-full">
                <Button className="w-full bg-primary hover:opacity-90 text-primary-foreground font-bold text-sm rounded-md h-11 shadow-sm gap-2 cursor-pointer">
                  <Truck className="w-4 h-4" />
                  <span>Seguir pedido</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>

              <Link href="/cliente/tienda" className="w-full">
                <Button
                  variant="outline"
                  className="w-full font-bold text-sm rounded-md h-11 border-slate-300 text-slate-800 hover:bg-slate-50 cursor-pointer"
                >
                  Hacer otro pedido
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // ESTADO VACÍO
  // =========================================================================
  if (itemsGas.length === 0) {
    return (
      <div className="w-full max-w-md mx-auto py-16 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-lg bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mx-auto">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-black text-slate-950">
            Tu carrito está vacío
          </h2>
          <p className="text-sm text-slate-500">
            Agrega al menos un balón de gas en la tienda para continuar con el checkout.
          </p>
        </div>
        <Link href="/cliente/tienda" className="inline-block pt-1">
          <Button className="bg-primary hover:opacity-90 text-primary-foreground font-bold text-sm rounded-md shadow-sm px-6 h-10 cursor-pointer gap-2">
            <span>Ir a la Tienda de Gas</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    );
  }

  // =========================================================================
  // CHECKOUT PRINCIPAL (FULL-WIDTH WEB + DIDI FOOD MÓVIL)
  // =========================================================================
  return (
    <div className="w-full min-h-[calc(100svh-64px)] bg-[#f5f6f8] lg:bg-transparent">
      {/* Cabecera compacta móvil estilo DiDi Food */}
      <div className="lg:hidden sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-3.5 h-13 flex items-center justify-between gap-3">
        <Link
          href="/cliente/tienda"
          aria-label="Volver a la tienda"
          className="size-9 rounded-md bg-slate-100 active:scale-95 text-slate-800 flex items-center justify-center shrink-0 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1 min-w-0 text-center">
          <h1 className="text-[15px] font-extrabold text-slate-900 leading-tight truncate">
            Finalizar pedido
          </h1>
          <p className="text-[10.5px] text-slate-500 truncate">
            {empresa?.nombreComercial ||
              itemsGas[0]?.empresaNombre ||
              "Distribuidor autorizado"}{" "}
            · 25-40 min
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-md bg-primary/10 text-primary text-[10.5px] font-extrabold shrink-0">
          {totalBalones} {totalBalones === 1 ? "und" : "unds"}
        </span>
      </div>

      {/* Contenedor FULL-WIDTH en web */}
      <div className="w-full px-3 sm:px-5 lg:px-6 pt-3.5 lg:pt-4 pb-32 lg:pb-8 space-y-4 text-slate-800">
        {/* Cabecera Desktop Full-Width (alineada con Mis Pedidos / Mis Direcciones) */}
        <div className="hidden lg:flex items-center justify-between gap-4 bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] px-5 py-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/cliente/carrito"
              aria-label="Volver al carrito"
              className="w-9 h-9 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-800 flex items-center justify-center shrink-0 transition"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-950 leading-tight m-0">
                Finalizar pedido
              </h1>
              <p className="text-xs text-slate-500 m-0 mt-0.5">
                Verifica tu dirección de entrega, distribuidora y método de pago seguro.
              </p>
            </div>
          </div>

          {/* Stepper limpio */}
          <div className="flex items-center gap-2.5 text-xs font-bold shrink-0">
            <Link
              href="/cliente/carrito"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
            >
              <Check className="w-3.5 h-3.5" strokeWidth={3} />
              <span>1. Carrito</span>
            </Link>
            <span className="w-4 h-px bg-slate-300" />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary text-primary-foreground">
              <span>2. Entrega y Pago</span>
            </span>
            <span className="w-4 h-px bg-slate-200" />
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F5F6F8] text-slate-400">
              <span>3. Confirmado</span>
            </span>
          </div>
        </div>

        {/* Layout 2 columnas full-width (8 + 4 en desktop) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
          {/* ================================================================= */}
          {/* COLUMNA IZQUIERDA (8 cols web): Dirección + Distribuidora + Pago  */}
          {/* ================================================================= */}
          <div className="lg:col-span-8 space-y-4">
            {/* 1. DIRECCIÓN DE ENTREGA CON SELECTOR DE DIRECCIONES GUARDADAS + UBIGEO */}
            <section className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="size-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <MapPin className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-black text-slate-950 leading-tight m-0">
                      Dirección de entrega
                    </h2>
                    <p className="text-[11px] text-slate-500 truncate m-0 mt-0.5">
                      Premarcada con tu dirección principal · selecciona o edita el Ubigeo
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href="/cliente/direcciones"
                    className="hidden sm:inline-flex items-center h-8 px-3 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-700 text-[11px] font-bold transition"
                  >
                    Gestionar direcciones
                  </Link>
                  <button
                    type="button"
                    onClick={handleDetectarUbicacion}
                    disabled={detectandoGps}
                    className="h-8 px-3 rounded-md bg-primary/10 hover:bg-primary/15 text-primary border border-primary/20 text-[11px] font-bold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer disabled:opacity-60"
                  >
                    {detectandoGps ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Navigation className="w-3.5 h-3.5" />
                    )}
                    <span>{detectandoGps ? "Ubicando..." : "Usar GPS"}</span>
                  </button>
                </div>
              </div>

              {/* Selector rápido de direcciones guardadas (1 clic) */}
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

              {mensajeGps && (
                <div className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-md flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{mensajeGps}</span>
                </div>
              )}

              {/* Formulario optimizado: 3 cols Ubigeo en desktop, 2 cols en móvil */}
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                {/* Fila 1: Dirección exacta (4 cols) + Celular (2 cols) */}
                <div className="col-span-2 md:col-span-4 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Dirección exacta *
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

                <div className="col-span-2 md:col-span-2 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Celular / WhatsApp *
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={telefonoInputRef}
                      type="tel"
                      inputMode="tel"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="987654321"
                      className="w-full h-9.5 pl-8.5 pr-3 text-xs rounded-md border border-slate-200 bg-[#F8F9FB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-mono font-bold transition"
                    />
                  </div>
                </div>

                {/* Fila 2: Ubigeo completo en 3 columnas iguales en web */}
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
                      handleCambiarDistrito(e.target.value);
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

                {/* Fila 3: Referencia + Nota repartidor (3 + 3) */}
                <div className="col-span-1 md:col-span-3 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Referencia
                  </label>
                  <input
                    type="text"
                    value={referencia}
                    onChange={(e) => setReferencia(e.target.value)}
                    placeholder="Ej: Reja blanca, frente al parque"
                    className="w-full h-9.5 px-3 text-xs rounded-md border border-slate-200 bg-[#F8F9FB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-medium transition"
                  />
                </div>

                <div className="col-span-1 md:col-span-3 space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 block">
                    Nota para el repartidor
                  </label>
                  <input
                    type="text"
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Ej: Tocar timbre piso 2"
                    className="w-full h-9.5 px-3 text-xs rounded-md border border-slate-200 bg-[#F8F9FB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-medium transition"
                  />
                </div>
              </div>
            </section>

            {/* 2. DISTRIBUIDORA + MÉTODO DE PAGO */}
            <div className="grid grid-cols-1 gap-4">
              {/* Distribuidora asignada */}
              <section className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] px-4 py-3.5 sm:px-5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="size-10 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-extrabold text-slate-950 truncate m-0">
                          {empresa?.nombreComercial ||
                            itemsGas[0]?.empresaNombre ||
                            "Distribuidora Autorizada"}
                        </h3>
                        <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                          <ShieldCheck className="w-3 h-3" />
                          Osinergmin
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-emerald-600" />
                          <strong className="text-slate-700">25–40 min</strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Scale className="w-3 h-3 text-primary" />
                          Balanza digital en puerta
                        </span>
                      </div>
                    </div>
                  </div>

                  <Link href="/cliente/tienda" className="shrink-0">
                    <button
                      type="button"
                      className="h-8 px-3.5 rounded-md bg-[#F5F6F8] hover:bg-slate-200/70 text-slate-800 text-xs font-bold transition cursor-pointer"
                    >
                      Cambiar
                    </button>
                  </Link>
                </div>
              </section>

              {/* Método de pago compacto */}
              <section className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                  <div className="size-9 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <CreditCard className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-slate-950 leading-tight m-0">
                      Método de pago
                    </h2>
                    <p className="text-[11px] text-slate-500 m-0 mt-0.5">
                      Elige cómo pagarás tu pedido al recibirlo
                    </p>
                  </div>
                </div>

                <div
                  className={`grid gap-2.5 ${
                    metodosPagoDistribuidor.length >= 3
                      ? "grid-cols-2 md:grid-cols-4"
                      : "grid-cols-2"
                  }`}
                >
                  {metodosPagoDistribuidor.includes("YAPE") && (
                    <button
                      type="button"
                      onClick={() => setMetodoPago("YAPE")}
                      className={`relative px-3.5 py-3 rounded-md border-2 text-left transition cursor-pointer flex items-center gap-2.5 ${
                        metodoPago === "YAPE"
                          ? "border-purple-600 bg-purple-50/70 shadow-2xs"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div className="size-8 rounded-md bg-purple-600 text-white flex items-center justify-center font-black text-xs shrink-0">
                        Y
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-extrabold text-slate-900 block leading-tight">
                          Yape
                        </span>
                        <span className="text-[10.5px] text-purple-700 font-semibold block truncate">
                          QR / Celular
                        </span>
                      </div>
                      {metodoPago === "YAPE" && (
                        <span className="size-4.5 rounded-md bg-purple-600 text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  )}

                  {metodosPagoDistribuidor.includes("PLIN") && (
                    <button
                      type="button"
                      onClick={() => setMetodoPago("PLIN")}
                      className={`relative px-3.5 py-3 rounded-md border-2 text-left transition cursor-pointer flex items-center gap-2.5 ${
                        metodoPago === "PLIN"
                          ? "border-sky-500 bg-sky-50/70 shadow-2xs"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div className="size-8 rounded-md bg-sky-500 text-white flex items-center justify-center font-black text-xs shrink-0">
                        P
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-extrabold text-slate-900 block leading-tight">
                          Plin
                        </span>
                        <span className="text-[10.5px] text-sky-700 font-semibold block truncate">
                          Sin comisión
                        </span>
                      </div>
                      {metodoPago === "PLIN" && (
                        <span className="size-4.5 rounded-md bg-sky-500 text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  )}

                  {metodosPagoDistribuidor.includes("EFECTIVO") && (
                    <button
                      type="button"
                      onClick={() => setMetodoPago("EFECTIVO")}
                      className={`relative px-3.5 py-3 rounded-md border-2 text-left transition cursor-pointer flex items-center gap-2.5 ${
                        metodoPago === "EFECTIVO"
                          ? "border-emerald-600 bg-emerald-50/70 shadow-2xs"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div className="size-8 rounded-md bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <Banknote className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-extrabold text-slate-900 block leading-tight">
                          Efectivo
                        </span>
                        <span className="text-[10.5px] text-emerald-700 font-semibold block truncate">
                          Contra entrega
                        </span>
                      </div>
                      {metodoPago === "EFECTIVO" && (
                        <span className="size-4.5 rounded-md bg-emerald-600 text-white flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  )}

                  {metodosPagoDistribuidor.includes("TARJETA") && (
                    <button
                      type="button"
                      onClick={() => setMetodoPago("TARJETA")}
                      className={`relative px-3.5 py-3 rounded-md border-2 text-left transition cursor-pointer flex items-center gap-2.5 ${
                        metodoPago === "TARJETA"
                          ? "border-primary bg-primary/10 shadow-2xs"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      }`}
                    >
                      <div className="size-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-extrabold text-slate-900 block leading-tight">
                          POS Tarjeta
                        </span>
                        <span className="text-[10.5px] text-primary font-semibold block truncate">
                          Visa / Master
                        </span>
                      </div>
                      {metodoPago === "TARJETA" && (
                        <span className="size-4.5 rounded-md bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  )}
                </div>

                {/* Detalle compacto del método elegido */}
                {metodoPago === "YAPE" && (
                  <div className="bg-purple-50/70 rounded-md border border-purple-200/80 px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-purple-700 uppercase block leading-tight">
                        Yape oficial · RappiGas Perú
                      </span>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className="text-sm font-black text-purple-950 font-mono">
                          977 665 554
                        </span>
                        <span className="text-xs font-bold text-purple-800 font-mono">
                          · S/ {totalPagar.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-[11px] text-purple-700/90 mt-0.5 m-0">
                        Paga al recibir tu balón o muestra tu comprobante al repartidor.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopiarYape}
                      className="h-8 px-3 rounded-md text-xs font-bold text-purple-700 bg-white hover:bg-purple-100 border border-purple-200 cursor-pointer transition inline-flex items-center gap-1.5 shrink-0"
                    >
                      {copiadoNumero ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiadoNumero ? "Copiado" : "Copiar"}</span>
                    </button>
                  </div>
                )}

                {metodoPago === "PLIN" && (
                  <div className="bg-sky-50/70 rounded-md border border-sky-200/80 px-4 py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold text-sky-700 uppercase block leading-tight">
                        Plin oficial · RappiGas Perú
                      </span>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className="text-sm font-black text-sky-950 font-mono">
                          977 665 554
                        </span>
                        <span className="text-xs font-bold text-sky-800 font-mono">
                          · S/ {totalPagar.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-[11px] text-sky-700/90 mt-0.5 m-0">
                        Paga al recibir tu balón o muestra tu comprobante al repartidor.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopiarYape}
                      className="h-8 px-3 rounded-md bg-white hover:bg-sky-100 border border-sky-200 text-xs font-bold text-sky-800 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                    >
                      {copiadoNumero ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiadoNumero ? "Copiado" : "Copiar"}</span>
                    </button>
                  </div>
                )}

                {metodoPago === "EFECTIVO" && (
                  <div className="bg-emerald-50/70 rounded-md border border-emerald-200/80 px-4 py-3 space-y-2">
                    <p className="text-xs font-semibold text-emerald-900 m-0">
                      ¿Con cuánto pagarás contra entrega? (para llevar vuelto)
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {["Exacto", "50", "100", "200"].map((opc) => (
                        <button
                          key={opc}
                          type="button"
                          onClick={() => setMontoEfectivoPaga(opc)}
                          className={`h-8 px-3.5 rounded-md text-xs font-bold transition cursor-pointer border ${
                            montoEfectivoPaga === opc
                              ? "bg-emerald-600 text-white border-emerald-600"
                              : "bg-white text-emerald-950 border-emerald-300 hover:bg-emerald-100"
                          }`}
                        >
                          {opc === "Exacto" ? "Exacto" : `S/ ${opc}`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {metodoPago === "TARJETA" && (
                  <div className="bg-primary/10 rounded-md border border-primary/25 px-4 py-3 flex items-center gap-2.5">
                    <div className="size-8 rounded-md bg-white border border-primary/25 text-primary flex items-center justify-center shrink-0">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <p className="text-xs font-semibold text-slate-800 leading-snug m-0">
                      El repartidor llevará el <strong>POS inalámbrico</strong>{" "}
                      (Visa, Mastercard, Amex y sin contacto).
                    </p>
                  </div>
                )}
              </section>
            </div>
          </div>

          {/* ================================================================= */}
          {/* COLUMNA DERECHA (4 cols web): Resumen sticky                      */}
          {/* ================================================================= */}
          <aside className="lg:col-span-4 space-y-3 lg:sticky lg:top-20">
            <div className="bg-white rounded-lg border border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.03)] p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-black text-slate-950 m-0">
                    Resumen de tu pedido
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-[#F5F6F8] text-slate-600 text-[10.5px] font-bold">
                    {totalBalones} {totalBalones === 1 ? "und" : "unds"}
                  </span>
                </div>
                <Link
                  href="/cliente/carrito"
                  className="text-xs font-bold text-primary hover:underline"
                >
                  Editar
                </Link>
              </div>

              {/* Lista de productos */}
              <div className="space-y-2.5 divide-y divide-slate-100 max-h-[260px] overflow-y-auto pr-0.5">
                {itemsGas.map((item) => {
                  const img = obtenerImagenProductoGas(item.producto);
                  return (
                    <div
                      key={item.producto.publicId}
                      className="flex items-center justify-between gap-3 pt-2.5 first:pt-0"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="size-12 rounded-md bg-[#F5F6F8] border border-slate-200/70 p-1.5 flex items-center justify-center shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={img}
                            alt={item.producto.nombre}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded-sm bg-primary/10 text-primary text-[10px] font-extrabold shrink-0">
                              {item.cantidad}x
                            </span>
                            <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug m-0">
                              {item.producto.nombre}
                            </h4>
                          </div>
                          <span className="text-[11px] text-slate-500 block mt-0.5">
                            S/ {item.producto.precio.toFixed(2)} c/u
                          </span>
                        </div>
                      </div>

                      <span className="text-xs sm:text-sm font-extrabold text-slate-900 font-mono shrink-0">
                        S/ {(item.producto.precio * item.cantidad).toFixed(2)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* RappiPuntos que ganará */}
              {puntosEstimados > 0 && (
                <div className="rounded-md bg-primary/8 border border-primary/20 px-3 py-2 flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                    <Sparkles className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>Ganarás con este pedido</span>
                  </span>
                  <span className="font-mono font-black text-primary">
                    +{puntosEstimados} PTS
                  </span>
                </div>
              )}

              {/* Desglose */}
              <div className="border-t border-slate-100 pt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>
                    Subtotal ({totalBalones}{" "}
                    {totalBalones === 1 ? "balón" : "balones"})
                  </span>
                  <span className="font-mono font-bold text-slate-900">
                    S/ {subtotalGas.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>Envío express</span>
                  <span className="font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md text-[10px]">
                    GRATIS
                  </span>
                </div>

                {descuento > 0 && (
                  <div className="flex items-center justify-between text-emerald-700 font-bold">
                    <span className="inline-flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" />
                      Cupón ({cupon?.codigo})
                    </span>
                    <span className="font-mono">- S/ {descuento.toFixed(2)}</span>
                  </div>
                )}

                <div className="border-t border-dashed border-slate-200 pt-3 flex items-center justify-between">
                  <div>
                    <span className="text-sm font-extrabold text-slate-950 block leading-tight">
                      Total a pagar
                    </span>
                    <span className="text-[10.5px] text-slate-400">
                      IGV y delivery incluidos
                    </span>
                  </div>
                  <span className="text-xl sm:text-2xl font-black text-primary font-mono">
                    S/ {totalPagar.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* CTA escritorio */}
              <div className="hidden lg:block space-y-2 pt-1">
                <Button
                  type="button"
                  onClick={handleConfirmarPedido}
                  disabled={isPending || itemsGas.length === 0}
                  size="lg"
                  className="w-full bg-primary hover:opacity-90 text-primary-foreground font-black text-sm rounded-md h-11 shadow-sm gap-2 cursor-pointer transition"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Procesando pedido...</span>
                    </>
                  ) : (
                    <>
                      <Flame className="w-4 h-4" />
                      <span>Confirmar y realizar pedido</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>

                <Link href="/cliente/carrito" className="block w-full">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full h-9 rounded-md text-xs font-bold text-slate-500 hover:text-slate-900 gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Volver al carrito</span>
                  </Button>
                </Link>
              </div>

              {/* Sellos de confianza */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Compra protegida
                </span>
                <span className="text-slate-300">·</span>
                <span className="inline-flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5 text-primary" />
                  Peso exacto
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* ================================================================= */}
        {/* BARRA INFERIOR STICKY SOLO MÓVIL (< lg)                           */}
        {/* ================================================================= */}
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-[120] bg-white/98 backdrop-blur-md border-t border-slate-200/90 px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(0,0,0,0.09)]">
          <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
            <div className="shrink-0">
              <span className="text-[10.5px] font-semibold text-slate-500 block leading-none">
                Total ({totalBalones})
              </span>
              <span className="text-[19px] font-black text-slate-900 font-mono leading-tight block mt-0.5">
                S/ {totalPagar.toFixed(2)}
              </span>
            </div>

            <Button
              type="button"
              onClick={handleConfirmarPedido}
              disabled={isPending || itemsGas.length === 0}
              className="flex-1 h-11 rounded-md bg-primary hover:opacity-90 text-primary-foreground font-extrabold text-[13.5px] shadow-md gap-2 cursor-pointer active:scale-[0.98] transition"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Procesando...</span>
                </>
              ) : (
                <>
                  <span>Confirmar y pagar</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>

        {/* ================================================================= */}
        {/* POPUP DE ALERTA / VALIDACIÓN                                      */}
        {/* ================================================================= */}
        {errorEnvio && (
          <div
            role="alertdialog"
            aria-modal="true"
            className="fixed inset-0 z-[1300] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4 animate-in fade-in duration-150"
            onClick={() => setErrorEnvio(null)}
          >
            <div
              className="bg-white rounded-lg max-w-sm w-full p-5 shadow-2xl border border-slate-200 space-y-4 text-center animate-in zoom-in-95 duration-150"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="size-12 rounded-md bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-extrabold text-slate-900">
                  Falta completar un dato
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {errorEnvio}
                </p>
              </div>

              <Button
                type="button"
                onClick={() => {
                  const target = campoError;
                  setErrorEnvio(null);
                  setCampoError(null);
                  if (target === "telefono" && telefonoInputRef.current) {
                    telefonoInputRef.current.scrollIntoView({
                      behavior: "smooth",
                      block: "center",
                    });
                    setTimeout(() => telefonoInputRef.current?.focus(), 250);
                  } else if (target === "direccion" && direccionInputRef.current) {
                    direccionInputRef.current.scrollIntoView({
                      behavior: "smooth",
                      block: "center",
                    });
                    setTimeout(() => direccionInputRef.current?.focus(), 250);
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
