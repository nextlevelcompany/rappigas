"use client";

import React, { useState, useEffect, useMemo, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  MessageSquare,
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
  obtenerMetodosPagoDistribuidor,
} from "@/librerias/carrito-gas";
import {
  pedidosApi,
  CrearPedidoDto,
  PedidoDetalle,
  MetodoPago,
} from "@/librerias/api/pedidos.api";
import { empresasApi, EmpresaDetalle } from "@/librerias/api/empresas.api";
import { finanzasApi } from "@/librerias/api/finanzas.api";
import { UBIGEO_COORDENADAS_PERU } from "@/librerias/geo-utils";
import { useAuthStore } from "@/store/auth-store";
import { authApi } from "@/librerias/api/auth.api";

export default function CheckoutClientePage() {
  const router = useRouter();
  const { usuario, establecerSesion } = useAuthStore();
  const [isPending, startTransition] = useTransition();

  const [itemsGas, setItemsGas] = useState<ItemCarritoGas[]>([]);
  const [empresa, setEmpresa] = useState<EmpresaDetalle | null>(null);
  const [cupon, setCupon] = useState<any>(null);

  // Datos de entrega
  const [direccionExacta, setDireccionExacta] = useState("Av. Antúnez de Mayolo 1234");
  const [distrito, setDistrito] = useState("Los Olivos");
  const [ciudad, setCiudad] = useState("Lima");
  const [departamento, setDepartamento] = useState("Lima");
  const [referencia, setReferencia] = useState("A 2 cuadras de la municipalidad");
  const [telefono, setTelefono] = useState("987654321");
  const [notas, setNotas] = useState("Balón para cocina, verificar precinto intacto.");
  const [latitud, setLatitud] = useState(-11.9912);
  const [longitud, setLongitud] = useState(-77.0711);
  const [detectandoGps, setDetectandoGps] = useState(false);
  const [mensajeGps, setMensajeGps] = useState<string | null>(null);

  // Método de pago
  const [metodoPago, setMetodoPago] = useState<MetodoPago>("YAPE");
  const [telefonoYape, setTelefonoYape] = useState("977665554");
  const [montoEfectivoPaga, setMontoEfectivoPaga] = useState("100");
  const [codigoOperacionYape, setCodigoOperacionYape] = useState("");
  const [copiadoNumero, setCopiadoNumero] = useState(false);
  const [copiadoCodigo, setCopiadoCodigo] = useState(false);

  // Estados de proceso
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [pedidoConfirmado, setPedidoConfirmado] = useState<PedidoDetalle | null>(null);

  // Métodos de pago configurados por la distribuidora seleccionada
  const metodosPagoDistribuidor = useMemo(() => {
    return obtenerMetodosPagoDistribuidor(empresa);
  }, [empresa]);

  useEffect(() => {
    if (metodosPagoDistribuidor.length > 0 && !metodosPagoDistribuidor.includes(metodoPago)) {
      setMetodoPago(metodosPagoDistribuidor[0]);
    }
  }, [metodosPagoDistribuidor, metodoPago]);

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

    if (dir) {
      setDireccionExacta(dir.direccionExacta);
      setDistrito(dir.distrito);
      setCiudad(dir.ciudad);
      setDepartamento(dir.departamento);
      setReferencia(dir.referencia);
      setTelefono(dir.telefono);
      setNotas(dir.notas);
      setLatitud(dir.latitud);
      setLongitud(dir.longitud);
    }
  }, []);

  // Cálculos de totales
  const totalBalones = useMemo(
    () => itemsGas.reduce((acc, item) => acc + item.cantidad, 0),
    [itemsGas]
  );

  const subtotalGas = useMemo(
    () => itemsGas.reduce((acc, item) => acc + item.producto.precio * item.cantidad, 0),
    [itemsGas]
  );

  const costoEnvio = 0.0;
  const descuento = cupon?.valido ? cupon.descuento : 0.0;
  const totalPagar = Math.max(0, subtotalGas + costoEnvio - descuento);

  // Geolocalización GPS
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
      (u) => u.nombre.toLowerCase().includes(norm) || norm.includes(u.nombre.toLowerCase())
    );
    if (entry) {
      setLatitud(entry.lat);
      setLongitud(entry.lng);
      setMensajeGps(`Coordenadas vinculadas al distrito de ${entry.nombre}.`);
      setTimeout(() => setMensajeGps(null), 3500);
    }
  };

  // Copiar teléfono Yape
  const handleCopiarYape = () => {
    navigator.clipboard.writeText("977665554");
    setCopiadoNumero(true);
    setTimeout(() => setCopiadoNumero(false), 2000);
  };

  // Copiar código de seguimiento
  const handleCopiarCodigo = (codigo: string) => {
    navigator.clipboard.writeText(codigo);
    setCopiadoCodigo(true);
    setTimeout(() => setCopiadoCodigo(false), 2000);
  };

  // Confirmar y realizar pedido
  const handleConfirmarPedido = () => {
    if (!empresa) {
      setErrorEnvio("No se ha identificado la distribuidora para el despacho.");
      return;
    }
    if (itemsGas.length === 0) {
      setErrorEnvio("Tu carrito no tiene balones de gas.");
      return;
    }
    if (!direccionExacta.trim()) {
      setErrorEnvio("Por favor ingresa tu dirección exacta de entrega.");
      return;
    }
    if (!telefono.trim()) {
      setErrorEnvio("Por favor ingresa un teléfono de contacto para el repartidor.");
      return;
    }

    startTransition(async () => {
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

        if (metodoPago === "YAPE" || metodoPago === "PLIN" || metodoPago === "TARJETA") {
          try {
            await finanzasApi.procesarPagoCliente({
              pedidoPublicId: nuevoPed.publicId,
              metodoPago: metodoPago,
              telefonoYapePlin: telefonoYape,
              nombreTitular: "Cliente RappiGas",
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
        setErrorEnvio(err.message || "Error al procesar el pedido. Intenta nuevamente.");
      }
    });
  };

  // =========================================================================
  // PANTALLA DE ÉXITO TRAS COMPLETAR CHECKOUT
  // =========================================================================
  if (pedidoConfirmado) {
    const codigoCorto = `#${pedidoConfirmado.publicId.slice(0, 8).toUpperCase()}`;
    return (
      <div className="w-full max-w-xl mx-auto py-8 sm:py-12 px-4 text-slate-800">
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-[0_20px_50px_rgba(0,4,128,0.08)] overflow-hidden">
          <div className="bg-gradient-to-br from-[#000247] via-[#000365] to-[#000480] px-6 py-8 text-center text-white relative overflow-hidden">
            <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-emerald-400/20 blur-2xl" />
            <div className="relative z-10 w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto shadow-lg ring-4 ring-emerald-400/30 animate-in zoom-in-75">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <p className="relative z-10 mt-4 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              Pedido confirmado
            </p>
            <h1 className="relative z-10 text-2xl font-black tracking-tight mt-1">
              ¡Tu gas ya está en marcha!
            </h1>
            <p className="relative z-10 text-xs sm:text-sm text-white/75 mt-1.5 max-w-sm mx-auto">
              <strong className="text-white">{pedidoConfirmado.nombreEmpresa}</strong> recibió tu solicitud y está preparando el despacho express.
            </p>
          </div>

          <div className="p-5 sm:p-7 space-y-5">
            {/* Código destacado */}
            <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3">
              <div>
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block">
                  Código de seguimiento
                </span>
                <span className="font-mono font-black text-lg text-[#000365]">
                  {codigoCorto}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopiarCodigo(codigoCorto)}
                className="h-9 px-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 transition cursor-pointer"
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

            {/* Recibo */}
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Estado</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full text-xs">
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
                <span className="text-sm font-extrabold text-[#000365]">Total</span>
                <span className="font-mono font-black text-xl text-[#FF5722]">
                  S/ {pedidoConfirmado.total.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
              <Link href="/cliente/pedidos" className="w-full">
                <Button className="w-full bg-[#FF5722] hover:bg-[#E64A19] text-white font-bold text-sm rounded-xl h-12 shadow-md gap-2 cursor-pointer">
                  <Truck className="w-4 h-4" />
                  <span>Seguir pedido</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>

              <Link href="/cliente/tienda" className="w-full">
                <Button
                  variant="outline"
                  className="w-full font-bold text-sm rounded-xl h-12 border-slate-300 text-[#000365] hover:bg-slate-50 cursor-pointer"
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
        <div className="w-16 h-16 rounded-2xl bg-orange-50 border border-orange-100 text-[#FF5722] flex items-center justify-center mx-auto shadow-xs">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-black text-[#000365]">
            Tu carrito está vacío
          </h2>
          <p className="text-sm text-slate-500">
            Agrega al menos un balón de gas en la tienda para continuar con el checkout.
          </p>
        </div>
        <Link href="/cliente/tienda" className="inline-block pt-1">
          <Button className="bg-[#000365] hover:bg-[#000480] text-white font-bold text-sm rounded-xl shadow-sm px-6 h-11 cursor-pointer gap-2">
            <span>Ir a la Tienda de Gas</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    );
  }

  // =========================================================================
  // CHECKOUT PRINCIPAL (RESPONSIVE WEB + MÓVIL ESTILO UBER EATS / RAPPI)
  // =========================================================================
  return (
    <div className="w-full max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 pb-28 lg:py-8 space-y-5 text-slate-800">
      {/* Encabezado limpio con navegación + stepper */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
        <div className="flex items-center gap-3">
          <Link
            href="/cliente/carrito"
            aria-label="Volver al carrito"
            className="size-10 rounded-full bg-white border border-slate-200 hover:bg-slate-50 text-[#000365] flex items-center justify-center shadow-2xs shrink-0 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#000365] leading-tight">
              Finalizar pedido
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Confirma tu dirección y método de pago seguro.
            </p>
          </div>
        </div>

        {/* Stepper minimalista */}
        <div className="flex items-center gap-2 text-xs font-bold self-start sm:self-auto pl-13 sm:pl-0">
          <Link
            href="/cliente/carrito"
            className="inline-flex items-center gap-1.5 text-emerald-700 hover:underline"
          >
            <span className="size-5 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px]">
              <Check className="w-3 h-3" strokeWidth={3} />
            </span>
            <span>Carrito</span>
          </Link>
          <span className="w-5 h-px bg-slate-300" />
          <span className="inline-flex items-center gap-1.5 text-[#000365]">
            <span className="size-5 rounded-full bg-[#000365] text-white flex items-center justify-center text-[10px] font-black">
              2
            </span>
            <span>Pago</span>
          </span>
          <span className="w-5 h-px bg-slate-200" />
          <span className="inline-flex items-center gap-1.5 text-slate-400">
            <span className="size-5 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-[10px]">
              3
            </span>
            <span>Listo</span>
          </span>
        </div>
      </div>

      {/* Layout 2 columnas en desktop, 1 columna fluida en móvil */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start">
        {/* ================================================================= */}
        {/* COLUMNA IZQUIERDA: Entrega + Distribuidora + Pago                 */}
        {/* ================================================================= */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4 sm:space-y-5">
          {/* 1. DIRECCIÓN DE ENTREGA */}
          <section className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_12px_rgba(0,4,128,0.03)] p-4 sm:p-6 space-y-4">
            <div className="flex items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-orange-50 border border-orange-100 text-[#FF5722] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-[#000365]">
                    Dirección de entrega
                  </h2>
                  <p className="text-[11.5px] text-slate-500">
                    Indícanos dónde llevaremos tu balón de gas.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDetectarUbicacion}
                disabled={detectandoGps}
                className="h-9 px-3 sm:px-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#000365] text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer disabled:opacity-60"
              >
                {detectandoGps ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FF5722]" />
                ) : (
                  <Navigation className="w-3.5 h-3.5 text-[#FF5722]" />
                )}
                <span>{detectandoGps ? "Ubicando..." : "Usar GPS"}</span>
              </button>
            </div>

            {mensajeGps && (
              <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{mensajeGps}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Dirección exacta *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={direccionExacta}
                    onChange={(e) => setDireccionExacta(e.target.value)}
                    placeholder="Ej: Av. Antúnez de Mayolo 1234, Dpto 302"
                    className="w-full h-11 pl-10 pr-3.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#000365]/15 focus:border-[#000365] font-medium transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Distrito *
                </label>
                <input
                  type="text"
                  value={distrito}
                  onChange={(e) => handleCambiarDistrito(e.target.value)}
                  placeholder="Ej: Los Olivos"
                  className="w-full h-11 px-3.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#000365]/15 focus:border-[#000365] font-medium transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Ciudad / Provincia
                </label>
                <input
                  type="text"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder="Ej: Lima"
                  className="w-full h-11 px-3.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#000365]/15 focus:border-[#000365] font-medium transition"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Referencia de llegada
                </label>
                <input
                  type="text"
                  value={referencia}
                  onChange={(e) => setReferencia(e.target.value)}
                  placeholder="Ej: Frente al parque, puerta verde con rejas"
                  className="w-full h-11 px-3.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#000365]/15 focus:border-[#000365] font-medium transition"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Celular / WhatsApp *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    inputMode="tel"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="987654321"
                    className="w-full h-11 pl-10 pr-3.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#000365]/15 focus:border-[#000365] font-mono font-bold transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block">
                  Nota para el repartidor
                </label>
                <div className="relative">
                  <MessageSquare className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={notas}
                    onChange={(e) => setNotas(e.target.value)}
                    placeholder="Ej: Tocar timbre 2 veces"
                    className="w-full h-11 pl-10 pr-3.5 text-sm rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#000365]/15 focus:border-[#000365] font-medium transition"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 2. DISTRIBUIDORA ASIGNADA */}
          <section className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_12px_rgba(0,4,128,0.03)] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="size-12 rounded-2xl bg-gradient-to-br from-[#000365] to-[#1456B8] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF5722]">
                      Distribuidora autorizada
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-[#000365] truncate">
                    {empresa?.nombreComercial || itemsGas[0]?.empresaNombre || "Solgas Express"}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] text-slate-500 mt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-emerald-600" />
                      <strong className="text-slate-700">25 - 40 min</strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-[#FF5722]" />
                      Balanza en puerta
                    </span>
                  </div>
                </div>
              </div>

              <Link href="/cliente/tienda" className="shrink-0">
                <button
                  type="button"
                  className="h-9 px-3.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#000365] text-xs font-bold transition cursor-pointer"
                >
                  Cambiar
                </button>
              </Link>
            </div>
          </section>

          {/* 3. MÉTODO DE PAGO */}
          <section className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_12px_rgba(0,4,128,0.03)] p-4 sm:p-6 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="size-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#000365]">
                  Método de pago
                </h2>
                <p className="text-[11.5px] text-slate-500">
                  Elige cómo prefieres pagar tu pedido.
                </p>
              </div>
            </div>

            <div
              className={`grid gap-2.5 ${
                metodosPagoDistribuidor.length === 1
                  ? "grid-cols-1"
                  : metodosPagoDistribuidor.length === 2
                  ? "grid-cols-2"
                  : metodosPagoDistribuidor.length === 3
                  ? "grid-cols-3"
                  : "grid-cols-2 sm:grid-cols-4"
              }`}
            >
              {metodosPagoDistribuidor.includes("YAPE") && (
                <button
                  type="button"
                  onClick={() => setMetodoPago("YAPE")}
                  className={`relative p-3.5 rounded-2xl border-2 text-center transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                    metodoPago === "YAPE"
                      ? "border-purple-600 bg-purple-50/60 shadow-sm"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  {metodoPago === "YAPE" && (
                    <span className="absolute top-2 right-2 size-4 rounded-full bg-purple-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" strokeWidth={3} />
                    </span>
                  )}
                  <div className="size-9 rounded-xl bg-purple-600 text-white flex items-center justify-center font-black text-sm shadow-xs">
                    Y
                  </div>
                  <span className="text-xs font-black text-slate-900">Yape</span>
                  <span className="text-[10.5px] text-purple-700 font-semibold">QR / Celular</span>
                </button>
              )}

              {metodosPagoDistribuidor.includes("PLIN") && (
                <button
                  type="button"
                  onClick={() => setMetodoPago("PLIN")}
                  className={`relative p-3.5 rounded-2xl border-2 text-center transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                    metodoPago === "PLIN"
                      ? "border-sky-500 bg-sky-50/60 shadow-sm"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  {metodoPago === "PLIN" && (
                    <span className="absolute top-2 right-2 size-4 rounded-full bg-sky-500 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" strokeWidth={3} />
                    </span>
                  )}
                  <div className="size-9 rounded-xl bg-sky-500 text-white flex items-center justify-center font-black text-sm shadow-xs">
                    P
                  </div>
                  <span className="text-xs font-black text-slate-900">Plin</span>
                  <span className="text-[10.5px] text-sky-700 font-semibold">Sin comisión</span>
                </button>
              )}

              {metodosPagoDistribuidor.includes("EFECTIVO") && (
                <button
                  type="button"
                  onClick={() => setMetodoPago("EFECTIVO")}
                  className={`relative p-3.5 rounded-2xl border-2 text-center transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                    metodoPago === "EFECTIVO"
                      ? "border-emerald-600 bg-emerald-50/60 shadow-sm"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  {metodoPago === "EFECTIVO" && (
                    <span className="absolute top-2 right-2 size-4 rounded-full bg-emerald-600 text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" strokeWidth={3} />
                    </span>
                  )}
                  <div className="size-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
                    <Banknote className="w-4.5 h-4.5" />
                  </div>
                  <span className="text-xs font-black text-slate-900">Efectivo</span>
                  <span className="text-[10.5px] text-emerald-700 font-semibold">Contra entrega</span>
                </button>
              )}

              {metodosPagoDistribuidor.includes("TARJETA") && (
                <button
                  type="button"
                  onClick={() => setMetodoPago("TARJETA")}
                  className={`relative p-3.5 rounded-2xl border-2 text-center transition cursor-pointer flex flex-col items-center justify-center gap-1.5 ${
                    metodoPago === "TARJETA"
                      ? "border-[#FF5722] bg-orange-50/60 shadow-sm"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  {metodoPago === "TARJETA" && (
                    <span className="absolute top-2 right-2 size-4 rounded-full bg-[#FF5722] text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" strokeWidth={3} />
                    </span>
                  )}
                  <div className="size-9 rounded-xl bg-[#FF5722] text-white flex items-center justify-center shadow-xs">
                    <CreditCard className="w-4.5 h-4.5" />
                  </div>
                  <span className="text-xs font-black text-slate-900">POS Tarjeta</span>
                  <span className="text-[10.5px] text-orange-700 font-semibold">Visa / Master</span>
                </button>
              )}
            </div>

            {/* Sub-paneles interactivos por método */}
            {metodoPago === "YAPE" && (
              <div className="bg-purple-50/60 rounded-2xl border border-purple-200/90 p-4 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-extrabold text-purple-700 uppercase tracking-wider">
                      Número oficial RappiGas Yape
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-black text-purple-950 font-mono">
                        977 665 554
                      </span>
                      <button
                        type="button"
                        onClick={handleCopiarYape}
                        className="h-7 px-2.5 rounded-lg text-[11px] font-bold text-purple-700 bg-white hover:bg-purple-100 border border-purple-200 cursor-pointer transition inline-flex items-center gap-1"
                      >
                        {copiadoNumero ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        <span>{copiadoNumero ? "Copiado" : "Copiar"}</span>
                      </button>
                    </div>
                    <p className="text-[11.5px] text-purple-800">
                      Titular: <strong>RappiGas Perú S.A.C.</strong>
                    </p>
                  </div>

                  <div className="sm:text-right bg-white/80 rounded-xl px-3.5 py-2 border border-purple-200/70">
                    <span className="text-[10px] text-slate-500 font-bold uppercase block">
                      Monto a Yapear
                    </span>
                    <span className="text-lg font-black text-purple-900 font-mono">
                      S/ {totalPagar.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-purple-200/60">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-purple-950 block">
                      Tu celular Yape
                    </label>
                    <input
                      type="tel"
                      inputMode="tel"
                      value={telefonoYape}
                      onChange={(e) => setTelefonoYape(e.target.value)}
                      placeholder="9XXXXXXXX"
                      className="w-full h-10 px-3 text-sm rounded-xl border border-purple-300 bg-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-purple-400/40"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-purple-950 block">
                      Código de operación (opcional)
                    </label>
                    <input
                      type="text"
                      value={codigoOperacionYape}
                      onChange={(e) => setCodigoOperacionYape(e.target.value)}
                      placeholder="Ej: 123456"
                      className="w-full h-10 px-3 text-sm rounded-xl border border-purple-300 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-purple-400/40"
                    />
                  </div>
                </div>
              </div>
            )}

            {metodoPago === "PLIN" && (
              <div className="bg-sky-50/70 rounded-2xl border border-sky-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold text-sky-700 uppercase tracking-wider">
                    Paga con Plin (BBVA, Interbank, Scotiabank, BanBif)
                  </span>
                  <p className="text-sm text-sky-950">
                    Transfiere <strong className="font-mono">S/ {totalPagar.toFixed(2)}</strong> al número{" "}
                    <strong className="font-mono">977 665 554</strong> a nombre de <strong>RappiGas Perú</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopiarYape}
                  className="h-9 px-3.5 rounded-xl bg-white hover:bg-sky-100 border border-sky-200 text-xs font-bold text-sky-800 inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {copiadoNumero ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiadoNumero ? "Copiado" : "Copiar número"}</span>
                </button>
              </div>
            )}

            {metodoPago === "EFECTIVO" && (
              <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-4 space-y-3">
                <p className="text-xs sm:text-sm font-semibold text-emerald-950">
                  Pagas en efectivo al recibir tu balón de gas en tu puerta.
                </p>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-emerald-900 block">
                    ¿Con cuánto vas a pagar? (Para llevar vuelto exacto)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    {["Exacto", "50", "100", "200"].map((opc) => (
                      <button
                        key={opc}
                        type="button"
                        onClick={() => setMontoEfectivoPaga(opc)}
                        className={`h-9 px-4 rounded-full text-xs font-bold transition cursor-pointer border ${
                          montoEfectivoPaga === opc
                            ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                            : "bg-white text-emerald-950 border-emerald-300 hover:bg-emerald-100"
                        }`}
                      >
                        {opc === "Exacto" ? "Pago exacto" : `S/ ${opc}`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {metodoPago === "TARJETA" && (
              <div className="bg-orange-50/70 rounded-2xl border border-orange-200 p-4 flex items-start gap-3">
                <div className="size-9 rounded-xl bg-white border border-orange-200 text-[#FF5722] flex items-center justify-center shrink-0">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div className="space-y-0.5">
                  <p className="text-xs sm:text-sm font-bold text-slate-900">
                    El repartidor llevará el POS inalámbrico a tu puerta.
                  </p>
                  <p className="text-xs text-slate-600">
                    Aceptamos Visa, Mastercard, American Express, Diners Club y pagos sin contacto.
                  </p>
                </div>
              </div>
            )}
          </section>

          {/* Error móvil visible arriba del botón sticky */}
          {errorEnvio && (
            <div className="lg:hidden bg-red-50 border border-red-200 rounded-2xl p-3.5 text-xs font-bold text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{errorEnvio}</span>
            </div>
          )}
        </div>

        {/* ================================================================= */}
        {/* COLUMNA DERECHA: Resumen Sticky (Web) / Card (Móvil)              */}
        {/* ================================================================= */}
        <aside className="lg:col-span-5 xl:col-span-4 space-y-4 lg:sticky lg:top-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_8px_30px_rgba(0,4,128,0.06)] p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-[#000365]">
                Resumen de tu pedido
              </h3>
              <Link
                href="/cliente/carrito"
                className="text-xs font-bold text-[#FF5722] hover:underline"
              >
                Editar
              </Link>
            </div>

            {/* Items */}
            <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1 divide-y divide-slate-100">
              {itemsGas.map((item) => {
                const img = obtenerImagenProductoGas(item.producto);
                return (
                  <div
                    key={item.producto.publicId}
                    className="flex items-center justify-between gap-3 pt-3 first:pt-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative size-13 rounded-xl bg-slate-50 border border-slate-200 p-1.5 flex items-center justify-center shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img}
                          alt={item.producto.nombre}
                          className="w-full h-full object-contain"
                        />
                        <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#000365] text-white text-[10px] font-black flex items-center justify-center shadow-xs">
                          {item.cantidad}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 line-clamp-2 leading-snug">
                          {item.producto.nombre}
                        </h4>
                        <span className="text-[11px] text-slate-500">
                          S/ {item.producto.precio.toFixed(2)} c/u
                        </span>
                      </div>
                    </div>

                    <span className="text-xs sm:text-sm font-black text-[#000365] font-mono shrink-0">
                      S/ {(item.producto.precio * item.cantidad).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Desglose */}
            <div className="border-t border-slate-200/80 pt-3.5 space-y-2.5 text-xs sm:text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span>Subtotal ({totalBalones} {totalBalones === 1 ? "balón" : "balones"})</span>
                <span className="font-mono font-bold text-slate-900">
                  S/ {subtotalGas.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between text-slate-600">
                <span>Envío express</span>
                <span className="font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full text-[11px]">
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

              <div className="border-t border-slate-200 pt-3.5 flex items-center justify-between">
                <div>
                  <span className="text-sm sm:text-base font-black text-[#000365] block leading-tight">
                    Total a pagar
                  </span>
                  <span className="text-[11px] text-slate-400">IGV y delivery incluidos</span>
                </div>
                <span className="text-2xl font-black text-[#FF5722] font-mono">
                  S/ {totalPagar.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Error escritorio */}
            {errorEnvio && (
              <div className="hidden lg:flex bg-red-50 border border-red-200 rounded-xl p-3 text-xs font-bold text-red-700 items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <span>{errorEnvio}</span>
              </div>
            )}

            {/* CTA escritorio */}
            <div className="hidden lg:block space-y-2.5 pt-1">
              <Button
                type="button"
                onClick={handleConfirmarPedido}
                disabled={isPending || itemsGas.length === 0}
                size="lg"
                className="w-full bg-[#FF5722] hover:bg-[#E64A19] text-white font-black text-sm rounded-xl h-12 shadow-lg shadow-orange-500/20 gap-2 cursor-pointer transition"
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
                  className="w-full text-xs font-bold text-slate-500 hover:text-[#000365] gap-1.5 cursor-pointer"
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
                <Scale className="w-3.5 h-3.5 text-[#FF5722]" />
                Peso exacto
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* ================================================================= */}
      {/* BARRA INFERIOR STICKY SOLO MÓVIL (< lg)                           */}
      {/* ================================================================= */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-[60] bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 shadow-[0_-6px_24px_rgba(0,0,0,0.08)]">
        <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
          <div className="shrink-0">
            <span className="text-[10.5px] font-bold text-slate-500 uppercase block leading-none">
              Total
            </span>
            <span className="text-lg font-black text-[#000365] font-mono leading-tight">
              S/ {totalPagar.toFixed(2)}
            </span>
          </div>

          <Button
            type="button"
            onClick={handleConfirmarPedido}
            disabled={isPending || itemsGas.length === 0}
            className="flex-1 h-12 rounded-xl bg-[#FF5722] hover:bg-[#E64A19] text-white font-black text-sm shadow-md gap-2 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Procesando...</span>
              </>
            ) : (
              <>
                <span>Confirmar pedido</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
