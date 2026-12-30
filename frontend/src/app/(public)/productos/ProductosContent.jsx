'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import {
  Flame,
  MapPin,
  Truck,
  Plus,
  Minus,
  ShoppingBag,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Search,
  Map as MapIcon,
  Sparkles,
  Check,
  Scale,
  Award,
  Info,
  SlidersHorizontal,
  RefreshCw,
  Store,
  User,
  LogIn,
  UserPlus,
  Gift,
  Navigation,
  Phone,
  RotateCcw,
  X,
  ArrowLeft,
  Clock,
  ChevronRight,
  Tag,
  Trash2,
} from 'lucide-react';
import { ubigeoApi } from '@/librerias/api/ubigeo.api';
import { empresasApi, EmpresaDetalle } from '@/librerias/api/empresas.api';
import { catalogoApi } from '@/librerias/api/catalogo.api';
import {
  UBIGEO_COORDENADAS_PERU,
  obtenerCoordenadasPorUbigeo,
  geocodificarUbicacionPeru,
  geocodificarInversaPeru,
  calcularDistanciaKm,
  obtenerCoordenadasDistribuidora,
} from '@/librerias/geo-utils';
import { useAuthStore } from '@/store/auth-store';
import { MobileProductosMapaUber } from '@/components/productos/MobileProductosMapaUber';
import { MobileTiendaDidi } from '@/components/productos/MobileTiendaDidi';
import './productos-store.css';
import {
  sincronizarCarritoGasDesdeTienda,
  guardarEmpresaSeleccionada,
  obtenerEmpresaSeleccionada,
  guardarDireccionGas,
  obtenerDireccionGas,
  obtenerMisDirecciones,
  agregarDireccionCliente,
  establecerDireccionPredeterminada,
  obtenerImagenProductoGas,
} from '@/librerias/carrito-gas';

// Import dinámico de Leaflet con SSR desactivado
const MapaCoberturaDistribuidores = dynamic(
  () =>
    import('@/components/mapa/mapa-cobertura-distribuidores').then(
      (mod) => mod.MapaCoberturaDistribuidores
    ),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[280px] rounded-2xl bg-slate-100 flex flex-col items-center justify-center text-slate-400 animate-pulse border border-slate-200">
        <MapPin className="w-6 h-6 text-primary animate-bounce mb-1" />
        <span className="text-xs font-semibold text-slate-700">
          Cargando mapa interactivo de distribuidores...
        </span>
      </div>
    ),
  }
);

// Fallback estático de departamentos principales para carga instantánea
const DEPARTAMENTOS_DEFAULT = [
  'LIMA',
  'CALLAO',
  'AREQUIPA',
  'LA LIBERTAD',
  'CUSCO',
  'PIURA',
  'LAMBAYEQUE',
  'JUNIN',
  'ANCASH',
  'ICA',
  'TACNA',
  'PUNO',
  'SAN MARTIN',
  'LORETO',
  'CAJAMARCA',
];

// Fallback de provincias para Lima
const PROVINCIAS_LIMA_DEFAULT = ['LIMA', 'BARRANCA', 'CANETE', 'HUARAL', 'HUAURA'];

// Fallback de distritos para Lima Metropolitana
const DISTRITOS_LIMA_DEFAULT = [
  'LOS OLIVOS',
  'SAN MARTIN DE PORRES',
  'INDEPENDENCIA',
  'COMAS',
  'MIRAFLORES',
  'SAN ISIDRO',
  'SANTIAGO DE SURCO',
  'SAN BORJA',
  'ATE',
  'SAN JUAN DE LURIGANCHO',
  'SAN MIGUEL',
  'PUEBLO LIBRE',
  'MAGDALENA DEL MAR',
  'SURQUILLO',
  'CHORRILLOS',
  'LIMA (CERCADO)',
];

// Catálogo enriquecido de cilindros y accesorios de gas (con UUIDs compatibles con backend)
const PRODUCTOS_CATALOGO = [
  {
    id: 1,
    tenantId: 2,
    publicId: '56cabcdf-d1c4-401e-ae21-0a53be0bf8ed',
    sku: 'BALON-10KG-PREM',
    nombre: 'Balón de Gas 10kg Válvula Premium Click-On',
    descripcion: 'Tara: 10.2 kg • Gas Neto: 10.0 kg • Acople rápido hermético antifugas Osinergmin con precinto intacto.',
    tipoGas: 'GLP_10KG',
    tipoValvula: 'PREMIUM',
    marca: 'Solgas / RappiGas',
    precio: 48.0,
    puntos: 50,
    destacado: true,
    tag: 'El Más Pedido ⭐',
    norma: 'NTP 350.011',
    garantia: 'Pesaje Digital en Puerta',
    tiempoEstimado: '20-30 min',
    imagenUrl: '/products/balon-10kg-premium.png',
    estado: 'ACTIVO',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    especificaciones: {
      capacidad: '10 Kilogramos netos de GLP',
      taraPromedio: '10.2 kg',
      valvula: 'Click-On de 20 mm antifugas',
      certificacion: 'Osinergmin & NTP 350.011',
      seguridad: 'Termosello termoencogible original de planta',
      ideal: 'Cocinas modernas, departamentos y familias de 3 a 5 personas',
    },
  },
  {
    id: 2,
    tenantId: 2,
    publicId: 'a53ccf40-32a5-40f6-8043-591eca1ed26a',
    sku: 'BALON-10KG-ROSC',
    nombre: 'Balón de Gas 10kg Válvula Rosca Estándar',
    descripcion: 'Tara: 10.5 kg • Gas Neto: 10.0 kg • Rosca universal 7/8" de bronce tradicional compatible con reguladores clásicos.',
    tipoGas: 'GLP_10KG',
    tipoValvula: 'ROSCA',
    marca: 'Primax Gas',
    precio: 45.0,
    puntos: 45,
    destacado: false,
    tag: 'Económico Tradicional',
    norma: 'NTP 350.011',
    garantia: 'Pesaje Digital en Puerta',
    tiempoEstimado: '20-30 min',
    imagenUrl: '/products/balon-10kg-rosca.png',
    estado: 'ACTIVO',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    especificaciones: {
      capacidad: '10 Kilogramos netos de GLP',
      taraPromedio: '10.5 kg',
      valvula: 'Rosca tradicional 7/8" POL',
      certificacion: 'Osinergmin & NTP 350.011',
      seguridad: 'Precinto numerado de planta de envasado',
      ideal: 'Hogares peruanos con regulador de rosca tradicional',
    },
  },
  {
    id: 3,
    tenantId: 2,
    publicId: '8bd1cd6c-633e-4429-99ae-561546f886db',
    sku: 'BALON-15KG-PREM',
    nombre: 'Balón Comercial 15kg Gas Alta Demanda',
    descripcion: 'Para pollerías, chifas, panaderías, restaurantes y cafeterías. Presión constante, llama azul de alto poder y boleta/factura.',
    tipoGas: 'GLP_15KG',
    tipoValvula: 'ROSCA',
    marca: 'Zeta Gas',
    precio: 72.0,
    puntos: 75,
    destacado: true,
    tag: 'Ideal Negocios 👨‍🍳',
    norma: 'NTP 350.011',
    garantia: 'Facturación Inmediata',
    tiempoEstimado: '25-35 min',
    imagenUrl: '/products/balon-15kg-premium.png',
    estado: 'ACTIVO',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    especificaciones: {
      capacidad: '15 Kilogramos netos de GLP',
      taraPromedio: '14.8 kg',
      valvula: 'Rosca reforzada de alto flujo',
      certificacion: 'Osinergmin comercial',
      seguridad: 'Doble válvula de alivio para uso continuo',
      ideal: 'Restaurantes, hornos industriales, chifas y cafeterías',
    },
  },
  {
    id: 4,
    tenantId: 2,
    publicId: 'cdf027f4-3a26-4317-a115-4c99fcf944c7',
    sku: 'BALON-45KG-IND',
    nombre: 'Cilindro Industrial 45kg GLP Edificios',
    descripcion: 'Abastecimiento continuo para edificios multifamiliares, calderas, secadoras industriales, granjas y montacargas.',
    tipoGas: 'GLP_45KG',
    tipoValvula: 'ROSCA',
    marca: 'Llama Gas',
    precio: 205.0,
    puntos: 200,
    destacado: false,
    tag: 'Industrial / Edificios 🏭',
    norma: 'NTP 350.011',
    garantia: 'Transporte Especializado',
    tiempoEstimado: '30-45 min',
    imagenUrl: '/products/balon-45kg-industrial.png',
    estado: 'ACTIVO',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    especificaciones: {
      capacidad: '45 Kilogramos netos de GLP',
      taraPromedio: '42.0 kg',
      valvula: 'Rosca industrial 3/4" NPT con regulador de caudal',
      certificacion: 'Osinergmin industrial clase 1',
      seguridad: 'Cilindro reforzado de alta presión con prueba hidrostática',
      ideal: 'Edificios, condominios, panaderías industriales y calderos',
    },
  },
  {
    id: 5,
    tenantId: 2,
    publicId: 'a60134f4-f3b6-41cc-bf09-830531fdb520',
    sku: 'VALV-REG-PREM-005',
    nombre: 'Regulador Premium Click-On con Manómetro',
    descripcion: 'Medidor de aguja de nivel de gas restante y corte automático ante fugas o manguera cortada. Conexión en 1 clic.',
    tipoGas: 'VALVULA_ACCESORIO',
    tipoValvula: 'PREMIUM',
    marca: 'RappiGas Certificado',
    precio: 38.0,
    puntos: 40,
    destacado: true,
    tag: 'Seguridad Certificada 🛡️',
    norma: 'NTP 350.011',
    garantia: 'Garantía 2 Años',
    tiempoEstimado: 'Inmediato con tu balón',
    imagenUrl: '/products/regulador-manometro.svg',
    estado: 'ACTIVO',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    especificaciones: {
      capacidad: 'Regulador de presión doméstica 28-30 mbar',
      taraPromedio: '450 g',
      valvula: 'Acople rápido Click-On 20mm con sistema antifugas',
      certificacion: 'Osinergmin & CE',
      seguridad: 'Manómetro indicador de presión y corte instantáneo de emergencia',
      ideal: 'Cualquier cocina residencial con balón Premium Click-On',
    },
  },
  {
    id: 6,
    tenantId: 2,
    publicId: 'b28f72a9-7c19-482a-a92c-5b23d9b4b011',
    sku: 'VALV-KIT-INSTAL-006',
    nombre: 'Kit de Seguridad: Manguera Reforzada + Abrazaderas',
    descripcion: 'Manguera de gas GLP de alta presión con malla interna trenzada de seguridad y 2 abrazaderas inoxidables de ajuste fácil.',
    tipoGas: 'VALVULA_ACCESORIO',
    tipoValvula: 'UNIVERSAL',
    marca: 'RappiGas Pro',
    precio: 22.0,
    puntos: 25,
    destacado: false,
    tag: 'Prevención Antifugas',
    norma: 'NTP 350.011',
    garantia: '100% Incombustible',
    tiempoEstimado: 'Inmediato con tu balón',
    imagenUrl: '/products/regulador-manometro.svg',
    estado: 'ACTIVO',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    especificaciones: {
      capacidad: '1.5 metros de manguera GLP certificada',
      taraPromedio: '300 g',
      valvula: 'Universal para rosca o click-on',
      certificacion: 'NTP 350.011 / Osinergmin',
      seguridad: 'Malla textil interna resistente a cortes e inflamación',
      ideal: 'Reemplazo obligatorio preventivo cada 2 años en hogares',
    },
  },
  {
    id: 7,
    tenantId: 2,
    publicId: 'e713600f-8c35-4309-8472-3c81e813f420',
    sku: 'BALON-10KG-SOLGAS',
    nombre: 'Balón de Gas 10kg Solgas Azul Clásico',
    descripcion: 'Tara: 10.3 kg • Gas Neto: 10.0 kg • Balón azul tradicional con sello de garantía termoencogible original de planta.',
    tipoGas: 'GLP_10KG',
    tipoValvula: 'UNIVERSAL',
    marca: 'Solgas Perú',
    precio: 47.0,
    puntos: 48,
    destacado: true,
    tag: 'Oferta Especial 🔥',
    norma: 'NTP 350.011',
    garantia: 'Pesaje Digital en Puerta',
    tiempoEstimado: '20-30 min',
    imagenUrl: '/products/balon-10kg-solgas.png',
    estado: 'ACTIVO',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    especificaciones: {
      capacidad: '10 Kilogramos netos de GLP',
      taraPromedio: '10.3 kg',
      valvula: 'Universal Click-On / Rosca',
      certificacion: 'Osinergmin & NTP 350.011',
      seguridad: 'Precinto termosellado original de planta',
      ideal: 'Hogares que prefieren la marca tradicional Solgas',
    },
  },
];

export default function ProductosContent() {
  const router = useRouter();
  const pathname = usePathname();
  const esRutaCliente = Boolean(pathname?.startsWith('/cliente'));

  // ---------------------------------------------------------------------------
  // SESIÓN DE CLIENTE (AUTH STORE)
  // ---------------------------------------------------------------------------
  const { usuario, estaAutenticado, cargarSesionDesdeStorage } = useAuthStore();

  useEffect(() => {
    cargarSesionDesdeStorage();
  }, [cargarSesionDesdeStorage]);

  // Referencias para evitar que la cascada de ubigeo sobrescriba las coordenadas/provincia/distrito del usuario o GPS
  const mantenerCoordsGpsRef = React.useRef<boolean>(false);
  const provinciaDeseadaRef = React.useRef<string | null>(null);
  const distritoGpsRef = React.useRef<string | null>(null);
  const seleccionManualEmpresaRef = React.useRef<boolean>(false);

  const normalizarTexto = (valor?: string) =>
    (valor || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toUpperCase();

  // ---------------------------------------------------------------------------
  // 1. ESTADO DE UBIGEO CASCADA (PERÚ -> DEPARTAMENTO -> PROVINCIA -> DISTRITO)
  // ---------------------------------------------------------------------------
  const [departamentos, setDepartamentos] = useState<string[]>(DEPARTAMENTOS_DEFAULT);
  const [provincias, setProvincias] = useState<string[]>(PROVINCIAS_LIMA_DEFAULT);
  const [distritos, setDistritos] = useState<string[]>(DISTRITOS_LIMA_DEFAULT);

  const [deptoSeleccionado, setDeptoSeleccionado] = useState<string>('LIMA');
  const [provinciaSeleccionada, setProvinciaSeleccionada] = useState<string>('LIMA');
  const [distritoSeleccionado, setDistritoSeleccionado] = useState<string>('LOS OLIVOS');
  const [direccionExacta, setDireccionExacta] = useState<string>('');

  const [busquedaTexto, setBusquedaTexto] = useState<string>('');
  const [cargandoUbigeo, setCargandoUbigeo] = useState<boolean>(false);
  const [obteniendoGps, setObteniendoGps] = useState<boolean>(false);
  const [buscandoDireccion, setBuscandoDireccion] = useState<boolean>(false);

  // Coordenadas actuales del mapa
  const [latitud, setLatitud] = useState<number>(-11.9912);
  const [longitud, setLongitud] = useState<number>(-77.0711);

  // ---------------------------------------------------------------------------
  // 2. ESTADOS DE FILTRO, VISTA Y DISTRIBUIDOR SELECCIONADO
  // ---------------------------------------------------------------------------
  const [filtroTipoGas, setFiltroTipoGas] = useState<string>('TODOS');
  const [filtroMarca, setFiltroMarca] = useState<string>('TODAS');
  const [vistaPrincipal, setVistaPrincipal] = useState<'catalogo' | 'mapa'>('mapa');
  const [busquedaTiendaLista, setBusquedaTiendaLista] = useState<string>('');
  const [mostrarPopupMapa, setMostrarPopupMapa] = useState<boolean>(true);
  const [ubicacionPendienteGuardar, setUbicacionPendienteGuardar] = useState<boolean>(false);
  const [actualizandoDireccionPin, setActualizandoDireccionPin] = useState<boolean>(false);
  const [direccionGuardadaAviso, setDireccionGuardadaAviso] = useState<boolean>(false);
  const [mostrarUbigeo, setMostrarUbigeo] = useState<boolean>(false);
  const [ubicacionConfirmada, setUbicacionConfirmada] = useState<boolean>(false);
  const [avisoUbicacionCerrado, setAvisoUbicacionCerrado] = useState<boolean>(false);
  const [productoFichaModal, setProductoFichaModal] = useState<typeof PRODUCTOS_CATALOGO[0] | null>(null);
  const [misDirecciones, setMisDirecciones] = useState<any[]>([]);
  const [etiquetaUbicacionGuardar, setEtiquetaUbicacionGuardar] = useState<string>('Casa');
  const [tipoIconoGuardar, setTipoIconoGuardar] = useState<'casa' | 'trabajo' | 'departamento' | 'otro'>('casa');

  // Cargar direcciones guardadas y restaurar última ubicación activa o predeterminada del usuario
  useEffect(() => {
    const aplicarUbicacionGuardada = () => {
      const lista = obtenerMisDirecciones(usuario?.publicId);
      setMisDirecciones(lista);
      const guardada = obtenerDireccionGas();
      const predeterminada = lista.find((d) => d.esPredeterminada) || lista[0];
      const fuente = guardada && guardada.direccionExacta ? guardada : predeterminada;

      if (fuente) {
        mantenerCoordsGpsRef.current = true;
        if (fuente.direccionExacta) setDireccionExacta(fuente.direccionExacta);
        if (fuente.distrito) {
          const distNorm = normalizarTexto(fuente.distrito);
          distritoGpsRef.current = distNorm;
          setDistritoSeleccionado(distNorm);
        }
        if (fuente.ciudad) {
          const provNorm = normalizarTexto(fuente.ciudad);
          provinciaDeseadaRef.current = provNorm;
          setProvinciaSeleccionada(provNorm);
        }
        if (fuente.departamento) {
          setDeptoSeleccionado(normalizarTexto(fuente.departamento));
        }
        if (typeof fuente.latitud === 'number' && typeof fuente.longitud === 'number') {
          setLatitud(fuente.latitud);
          setLongitud(fuente.longitud);
        }
        setUbicacionConfirmada(true);
      }
    };

    aplicarUbicacionGuardada();
    window.addEventListener('mis_direcciones_actualizadas', aplicarUbicacionGuardada);
    return () => window.removeEventListener('mis_direcciones_actualizadas', aplicarUbicacionGuardada);
  }, [usuario?.publicId]);

  const registrarUbicacionGuardada = (opts?: {
    direccion?: string;
    distrito?: string;
    provincia?: string;
    departamento?: string;
    lat?: number;
    lng?: number;
    etiqueta?: string;
    tipoIcono?: 'casa' | 'trabajo' | 'departamento' | 'otro';
  }) => {
    const dirTexto = (opts?.direccion ?? direccionExacta).trim();
    const distTexto = (opts?.distrito ?? distritoSeleccionado).trim();
    const provTexto = (opts?.provincia ?? provinciaSeleccionada).trim();
    const depTexto = (opts?.departamento ?? deptoSeleccionado).trim();
    const latFinal = opts?.lat ?? latitud;
    const lngFinal = opts?.lng ?? longitud;
    const etiq = (opts?.etiqueta ?? etiquetaUbicacionGuardar).trim() || 'Casa';
    const icono = opts?.tipoIcono ?? tipoIconoGuardar;

    // 1. Guardar como dirección activa para checkout
    guardarDireccionGas({
      direccionExacta: dirTexto || `Distrito de ${distTexto}`,
      distrito: distTexto,
      ciudad: provTexto,
      departamento: depTexto,
      referencia: '',
      latitud: latFinal,
      longitud: lngFinal,
      telefono: (usuario as any)?.telefono || '',
      notas: '',
    });

    // 2. Registrar en Mis Direcciones si no es duplicado exacto
    if (dirTexto) {
      const actual = obtenerMisDirecciones(usuario?.publicId);
      const yaExiste = actual.some(
        (d) =>
          normalizarTexto(d.direccionExacta) === normalizarTexto(dirTexto) &&
          normalizarTexto(d.distrito) === normalizarTexto(distTexto)
      );
      if (!yaExiste) {
        agregarDireccionCliente(
          {
            etiqueta: etiq,
            tipoIcono: icono,
            direccionExacta: dirTexto,
            distrito: distTexto,
            ciudad: provTexto,
            departamento: depTexto,
            referencia: '',
            latitud: latFinal,
            longitud: lngFinal,
            telefono: (usuario as any)?.telefono || '',
            esPredeterminada: true,
          },
          usuario?.publicId
        );
      }
      setMisDirecciones(obtenerMisDirecciones(usuario?.publicId));
    }
  };

  // Estado del distribuidor que vende actualmente
  const [distribuidoraSeleccionada, setDistribuidoraSeleccionada] = useState<any>(null);
  const [empresasReales, setEmpresasReales] = useState<EmpresaDetalle[]>([]);
  const [productosEmpresa, setProductosEmpresa] = useState<any[]>([]);
  const [cargandoProductos, setCargandoProductos] = useState<boolean>(false);
  const ultimaEmpresaProductosRef = React.useRef<string | null>(null);

  // ---------------------------------------------------------------------------
  // 3. ESTADOS DE CARRITO Y COMPRA
  // ---------------------------------------------------------------------------
  const [carrito, setCarrito] = useState<{ [id: string]: number }>({});
  const [ultimoWhatsappUrl, setUltimoWhatsappUrl] = useState<string | null>(null);
  const [metodoPago, setMetodoPago] = useState<'YAPE' | 'PLIN' | 'EFECTIVO' | 'TARJETA'>('YAPE');
  const [codigoCupon, setCodigoCupon] = useState<string>('');
  const [cuponAplicado, setCuponAplicado] = useState<string | null>(null);
  const [descuentoCupon, setDescuentoCupon] = useState<number>(0);

  // Modal checkout para visitantes (pide registro para puntos + opción invitado)
  const [modalCheckoutAbierto, setModalCheckoutAbierto] = useState<boolean>(false);
  const [mostrarFormInvitado, setMostrarFormInvitado] = useState<boolean>(false);
  const [drawerCarritoAbierto, setDrawerCarritoAbierto] = useState<boolean>(false);
  const [nombreCliente, setNombreCliente] = useState<string>('');
  const [telefonoCliente, setTelefonoCliente] = useState<string>('');
  const [pedidoExitoso, setPedidoExitoso] = useState<boolean>(false);

  // ---------------------------------------------------------------------------
  // CARGA DE UBIGEO DESDE LA API DEL BACKEND
  // ---------------------------------------------------------------------------
  useEffect(() => {
    async function cargarDepartamentos() {
      try {
        const lista = await ubigeoApi.listarDepartamentos();
        if (Array.isArray(lista) && lista.length > 0) {
          setDepartamentos(lista);
        }
      } catch (err) {
        // Fallback activo silencioso
      }
    }
    cargarDepartamentos();
  }, []);

  useEffect(() => {
    async function cargarEmpresas() {
      try {
        const emps = await empresasApi.listarEmpresasPublicas();
        if (Array.isArray(emps) && emps.length > 0) {
          setEmpresasReales(emps);
        }
      } catch {
        // Fallback activo silencioso
      }
    }
    cargarEmpresas();
  }, []);

  useEffect(() => {
    async function cargarProvincias() {
      if (!deptoSeleccionado) return;
      // Centrar en el departamento solo si el usuario no acaba de fijar su ubicación con GPS
      if (!mantenerCoordsGpsRef.current) {
        const coordsDepto = obtenerCoordenadasPorUbigeo(undefined, deptoSeleccionado);
        setLatitud(coordsDepto.lat);
        setLongitud(coordsDepto.lng);
      }

      setCargandoUbigeo(true);
      try {
        const lista = await ubigeoApi.listarProvincias(deptoSeleccionado);
        if (Array.isArray(lista) && lista.length > 0) {
          setProvincias(lista);
          const deseada = provinciaDeseadaRef.current;
          const matchDeseada = deseada
            ? lista.find((p) => normalizarTexto(p) === normalizarTexto(deseada))
            : undefined;
          const matchActual = lista.find(
            (p) => normalizarTexto(p) === normalizarTexto(provinciaSeleccionada)
          );
          const matchCapital = lista.find(
            (p) => normalizarTexto(p) === normalizarTexto(deptoSeleccionado)
          );
          setProvinciaSeleccionada(matchDeseada || matchActual || matchCapital || lista[0]);
        } else {
          setProvincias([deptoSeleccionado]);
          setProvinciaSeleccionada(deptoSeleccionado);
        }
      } catch (err) {
        if (deptoSeleccionado === 'LIMA') {
          setProvincias(PROVINCIAS_LIMA_DEFAULT);
          setProvinciaSeleccionada(provinciaDeseadaRef.current || 'LIMA');
        } else {
          setProvincias([deptoSeleccionado]);
          setProvinciaSeleccionada(deptoSeleccionado);
        }
      } finally {
        setCargandoUbigeo(false);
      }
    }
    cargarProvincias();
  }, [deptoSeleccionado]);

  useEffect(() => {
    async function cargarDistritos() {
      if (!deptoSeleccionado || !provinciaSeleccionada) return;
      setCargandoUbigeo(true);
      try {
        const items = await ubigeoApi.listarDistritos(deptoSeleccionado, provinciaSeleccionada);
        if (Array.isArray(items) && items.length > 0) {
          const nombres = items.map((i) => i.distrito);
          if (distritoGpsRef.current) {
            const target = distritoGpsRef.current;
            const match = nombres.find((n) => normalizarTexto(n) === normalizarTexto(target));
            const finalDist = match || target;
            setDistritos(match ? nombres : [finalDist, ...nombres]);
            setDistritoSeleccionado(finalDist);
          } else {
            setDistritos(nombres);
            const matchActual = nombres.find(
              (n) => normalizarTexto(n) === normalizarTexto(distritoSeleccionado)
            );
            setDistritoSeleccionado(matchActual || nombres[0] || 'CERCADO');
          }
        } else if (!distritoGpsRef.current) {
          setDistritos([provinciaSeleccionada]);
          setDistritoSeleccionado(provinciaSeleccionada);
        }
      } catch (err) {
        if (provinciaSeleccionada === 'LIMA') {
          if (distritoGpsRef.current) {
            const target = distritoGpsRef.current;
            const match = DISTRITOS_LIMA_DEFAULT.find(
              (n) => normalizarTexto(n) === normalizarTexto(target)
            );
            const finalDist = match || target;
            setDistritos(match ? DISTRITOS_LIMA_DEFAULT : [finalDist, ...DISTRITOS_LIMA_DEFAULT]);
            setDistritoSeleccionado(finalDist);
          } else {
            setDistritos(DISTRITOS_LIMA_DEFAULT);
            setDistritoSeleccionado('LOS OLIVOS');
          }
        } else if (!distritoGpsRef.current) {
          setDistritos([provinciaSeleccionada]);
          setDistritoSeleccionado(provinciaSeleccionada);
        }
      } finally {
        setCargandoUbigeo(false);
      }
    }
    cargarDistritos();
  }, [deptoSeleccionado, provinciaSeleccionada]);

  // Actualizar coordenadas estimadas cuando cambia el ubigeo (departamento, provincia, distrito)
  useEffect(() => {
    if (!deptoSeleccionado && !provinciaSeleccionada && !distritoSeleccionado) return;
    // Si las coordenadas vienen directamente del GPS, respetarlas y no pisarlas con el centro del distrito
    if (mantenerCoordsGpsRef.current) {
      mantenerCoordsGpsRef.current = false;
      return;
    }

    // 1. Coordenadas sincrónicas locales inmediatas para respuesta sin demora
    const coords = obtenerCoordenadasPorUbigeo(
      undefined,
      deptoSeleccionado,
      distritoSeleccionado,
      provinciaSeleccionada
    );
    setLatitud(coords.lat);
    setLongitud(coords.lng);

    // 2. Geocodificación precisa en segundo plano vía Nominatim de OpenStreetMap
    let cancelado = false;
    const query = `${distritoSeleccionado || ''}, ${provinciaSeleccionada || ''}, ${deptoSeleccionado || ''}, Peru`.replace(/^,\s*/, '');
    geocodificarUbicacionPeru(query).then((res) => {
      if (!cancelado && res && !mantenerCoordsGpsRef.current) {
        setLatitud(res.lat);
        setLongitud(res.lng);
      }
    });

    return () => {
      cancelado = true;
    };
  }, [distritoSeleccionado, provinciaSeleccionada, deptoSeleccionado]);

  // Manejador para usar GPS del navegador
  const handleUsarGps = () => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      alert('Tu navegador no soporta geolocalización GPS.');
      return;
    }
    setObteniendoGps(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const nLat = Number(pos.coords.latitude.toFixed(6));
        const nLng = Number(pos.coords.longitude.toFixed(6));
        mantenerCoordsGpsRef.current = true;
        seleccionManualEmpresaRef.current = false;
        setLatitud(nLat);
        setLongitud(nLng);

        try {
          const info = await geocodificarInversaPeru(nLat, nLng);
          if (info) {
            if (info.direccion) {
              setDireccionExacta(info.direccion);
            }
            const distReal = info.distrito
              ? normalizarTexto(info.distrito)
              : info.direccion
              ? normalizarTexto(info.direccion.split(',')[0])
              : '';
            if (distReal) {
              distritoGpsRef.current = distReal;
              setDistritos((prev) =>
                prev.some((d) => normalizarTexto(d) === normalizarTexto(distReal))
                  ? prev
                  : [distReal, ...prev]
              );
              setDistritoSeleccionado(distReal);
            }

            if (info.provincia) {
              const provNorm = normalizarTexto(info.provincia).replace(/^PROVINCIA DE\s+/, '');
              const provMatch = provincias.find((p) => normalizarTexto(p) === provNorm);
              if (provMatch) {
                setProvinciaSeleccionada(provMatch);
              } else {
                setProvincias((prev) =>
                  prev.some((p) => normalizarTexto(p) === provNorm) ? prev : [provNorm, ...prev]
                );
                setProvinciaSeleccionada(provNorm);
              }
            }
            if (info.departamento) {
              const depNorm = normalizarTexto(info.departamento);
              const depMatch = departamentos.find(
                (d) => normalizarTexto(d) === depNorm || depNorm.includes(normalizarTexto(d))
              );
              if (depMatch) setDeptoSeleccionado(depMatch);
            }
            setUbicacionConfirmada(true);
          }
        } catch (e) {
          console.warn('Error en reverse geocoding GPS:', e);
        } finally {
          setObteniendoGps(false);
        }
      },
      (err) => {
        console.warn('Error de GPS:', err);
        alert('No se pudo obtener la ubicación GPS actual. Puedes ingresar tu dirección manualmente o mover el pin en el mapa.');
        setObteniendoGps(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Manejador para buscar dirección escrita por el usuario
  const handleBuscarDireccion = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!direccionExacta.trim()) return;

    setBuscandoDireccion(true);
    try {
      const queryCompleto = `${direccionExacta}, ${distritoSeleccionado}, ${provinciaSeleccionada}, Peru`;
      const res = (await geocodificarUbicacionPeru(queryCompleto)) || (await geocodificarUbicacionPeru(`${direccionExacta}, Peru`));
      if (res) {
        setLatitud(res.lat);
        setLongitud(res.lng);
      } else {
        alert('No pudimos localizar la dirección exacta en el mapa. Revisa el texto o ajusta el marcador directamente en el mapa.');
      }
    } catch (err) {
      console.warn('Error al buscar dirección:', err);
    } finally {
      setBuscandoDireccion(false);
    }
  };

  // Manejador cuando el usuario mueve el marcador en el mapa
  const handleCambiarUbicacionMapa = async (lat: number, lng: number) => {
    mantenerCoordsGpsRef.current = true;
    seleccionManualEmpresaRef.current = false;
    setLatitud(lat);
    setLongitud(lng);
    setUbicacionPendienteGuardar(true);
    setDireccionGuardadaAviso(false);
    setActualizandoDireccionPin(true);

    try {
      const info = await geocodificarInversaPeru(lat, lng);
      if (info) {
        if (info.direccion) setDireccionExacta(info.direccion);
        if (info.distrito) {
          const distReal = normalizarTexto(info.distrito);
          distritoGpsRef.current = distReal;
          setDistritos((prev) =>
            prev.some((d) => normalizarTexto(d) === distReal) ? prev : [distReal, ...prev]
          );
          setDistritoSeleccionado(distReal);
          setUbicacionConfirmada(true);
        }
      }
    } catch {
      // Silencioso
    } finally {
      setActualizandoDireccionPin(false);
    }
  };

  // ---------------------------------------------------------------------------
  // DISTRIBUIDORAS EN RED PARA LA ZONA SELECCIONADA
  // ---------------------------------------------------------------------------
  const DISTRIBUIDORAS_FALLBACK: EmpresaDetalle[] = useMemo(() => [
    {
      id: 1,
      publicId: 'f30db6ba-559c-438e-8586-6282c465fe37',
      nombreComercial: `Solgas Express ${distritoSeleccionado}`,
      ruc: '20609876543',
      direccionFiscal: `Av. Principal 450, ${distritoSeleccionado}`,
      telefono: '912 345 678',
      emailContacto: 'contacto@solgasnorte.pe',
      latitud: latitud + 0.007,
      longitud: longitud - 0.005,
      estado: 'APROBADA',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tieneCoberturaDirecta: true,
      zonaNombre: `Cobertura Directa ${distritoSeleccionado}`,
    },
    {
      id: 2,
      publicId: 'bbfb7316-1762-478c-b746-b3e9e8d8cd28',
      nombreComercial: `Zeta Gas Express ${distritoSeleccionado}`,
      ruc: '20512345001',
      direccionFiscal: `Av. Central 890, ${distritoSeleccionado}`,
      telefono: '987 110 001',
      emailContacto: 'admin.smp@zetagasnorte.pe',
      latitud: latitud - 0.008,
      longitud: longitud + 0.006,
      estado: 'APROBADA',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tieneCoberturaDirecta: true,
      zonaNombre: `Zona ${distritoSeleccionado} y alrededores`,
    },
    {
      id: 3,
      publicId: '6e7e9cf5-dd72-415d-a37f-e6acff3f80d7',
      nombreComercial: `Primax Gas Express ${distritoSeleccionado}`,
      ruc: '20512345010',
      direccionFiscal: `Av. Los Próceres 2150, ${distritoSeleccionado}`,
      telefono: '987 110 010',
      emailContacto: 'admin.sjl@sanjuanagas.pe',
      latitud: latitud + 0.012,
      longitud: longitud + 0.009,
      estado: 'APROBADA',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tieneCoberturaDirecta: true,
      zonaNombre: `Planta Autorizada ${distritoSeleccionado}`,
    },
    {
      id: 4,
      publicId: '12b58233-20b3-4031-a56e-6863dd113d9a',
      nombreComercial: `Llama Gas Oficial ${distritoSeleccionado}`,
      ruc: '20512345011',
      direccionFiscal: `Av. Nicolás Ayllón 4200, ${distritoSeleccionado}`,
      telefono: '987 110 011',
      emailContacto: 'admin.ate@ategas.pe',
      latitud: latitud + 0.004,
      longitud: longitud + 0.008,
      estado: 'APROBADA',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tieneCoberturaDirecta: true,
      zonaNombre: `Distribuidor Oficial ${distritoSeleccionado}`,
    },
  ], [distritoSeleccionado, latitud, longitud]);

  const distribuidorasMapa = useMemo(() => {
    const fuente = empresasReales.length > 0 ? empresasReales : DISTRIBUIDORAS_FALLBACK;
    return fuente.map((emp, idx) => {
      const coords = emp.latitud && emp.longitud
        ? { lat: emp.latitud, lng: emp.longitud }
        : obtenerCoordenadasDistribuidora(emp, latitud, longitud, idx, fuente.length);
      const distKm = calcularDistanciaKm(latitud, longitud, coords.lat, coords.lng);
      const tiempoMin = Math.min(60, Math.max(15, Math.round(distKm * 6 + 12)));
      const tiempoMax = Math.min(75, Math.max(25, Math.round(distKm * 6 + 22)));
      return {
        ...emp,
        latitud: coords.lat,
        longitud: coords.lng,
        distanciaKm: distKm,
        tiempoMin,
        tiempoMax,
        tieneCoberturaDirecta: distKm <= 10.0,
        zonaNombre: emp.zonaNombre || `Distribuidor Oficial ${distritoSeleccionado}`,
      };
    }).sort((a, b) => (a.distanciaKm || 0) - (b.distanciaKm || 0));
  }, [empresasReales, DISTRIBUIDORAS_FALLBACK, latitud, longitud, distritoSeleccionado]);

  // Restaurar distribuidora elegida desde Cobertura o Tienda
  useEffect(() => {
    const guardada = obtenerEmpresaSeleccionada();
    if (guardada) {
      setDistribuidoraSeleccionada(guardada);
      if (typeof guardada.latitud === 'number' && guardada.latitud !== 0) {
        setLatitud(guardada.latitud);
      }
      if (typeof guardada.longitud === 'number' && guardada.longitud !== 0) {
        setLongitud(guardada.longitud);
      }
    }
  }, []);

  // Reasignar automáticamente al distribuidor más cercano cuando cambia la ubicación
  useEffect(() => {
    if (distribuidorasMapa.length === 0) return;
    const existe = distribuidorasMapa.find(
      (d) => d.publicId === distribuidoraSeleccionada?.publicId
    );
    if (!existe || !seleccionManualEmpresaRef.current) {
      setDistribuidoraSeleccionada(distribuidorasMapa[0]);
    }
  }, [distribuidorasMapa, distribuidoraSeleccionada?.publicId]);

  // Cargar catálogo REAL del distribuidor seleccionado desde el backend
  useEffect(() => {
    const empresaId = distribuidoraSeleccionada?.publicId;
    if (!empresaId) return;

    // Si cambió de distribuidora, limpiar el carrito para evitar UUIDs cruzados
    if (ultimaEmpresaProductosRef.current && ultimaEmpresaProductosRef.current !== empresaId) {
      setCarrito({});
    }
    ultimaEmpresaProductosRef.current = empresaId;

    let cancelado = false;
    setCargandoProductos(true);

    catalogoApi
      .listarProductosPublicos(empresaId)
      .then((prods) => {
        if (cancelado) return;
        const activos = (Array.isArray(prods) ? prods : []).filter(
          (p) => p.estado !== 'INACTIVO'
        );
        const normalizados = activos.map((p) => {
          const marcaInferida =
            (p as any).marca ||
            (p.nombre?.toLowerCase().includes('solgas')
              ? 'Solgas'
              : p.nombre?.toLowerCase().includes('primax')
              ? 'Primax Gas'
              : p.nombre?.toLowerCase().includes('zeta')
              ? 'Zeta Gas'
              : p.nombre?.toLowerCase().includes('llama')
              ? 'Llama Gas'
              : distribuidoraSeleccionada?.nombreComercial || 'RappiGas');
          return {
            ...p,
            marca: marcaInferida,
            descripcion:
              p.descripcion ||
              'Gas GLP certificado con pesaje digital en puerta y precinto intacto Osinergmin.',
            puntos: Math.max(10, Math.round(Number(p.precio || 0))),
            norma: 'NTP 350.011',
            garantia: 'Pesaje Digital en Puerta',
            tiempoEstimado: `${distribuidoraSeleccionada?.tiempoMin || 20}-${distribuidoraSeleccionada?.tiempoMax || 30} min`,
            imagenUrl: p.imagenUrl || obtenerImagenProductoGas(p),
            especificaciones: {
              capacidad:
                p.tipoGas === 'GLP_45KG'
                  ? '45 Kilogramos netos de GLP'
                  : p.tipoGas === 'GLP_15KG'
                  ? '15 Kilogramos netos de GLP'
                  : '10 Kilogramos netos de GLP',
              taraPromedio: p.tipoGas === 'GLP_45KG' ? '34 kg' : p.tipoGas === 'GLP_15KG' ? '14 kg' : '10.2 kg',
              valvula: p.tipoValvula === 'ROSCA' ? 'Rosca tradicional POL' : 'Click-On antifugas',
              certificacion: 'Osinergmin & NTP 350.011',
              seguridad: 'Termosello original de planta',
              ideal: 'Hogares y negocios con entrega express',
            },
          };
        });
        setProductosEmpresa(normalizados);
      })
      .catch(() => {
        if (!cancelado) {
          setProductosEmpresa([]);
        }
      })
      .finally(() => {
        if (!cancelado) {
          setCargandoProductos(false);
        }
      });

    return () => {
      cancelado = true;
    };
  }, [distribuidoraSeleccionada?.publicId]);

  // Fuente única de productos: catálogo real del distribuidor seleccionado
  const productosDisponibles = productosEmpresa;

  // ---------------------------------------------------------------------------
  // FILTRADO DINÁMICO DE PRODUCTOS
  // ---------------------------------------------------------------------------
  const productosFiltrados = useMemo(() => {
    return productosDisponibles.filter((prod) => {
      const cumpleTipo =
        filtroTipoGas === 'TODOS' || prod.tipoGas === filtroTipoGas;
      const cumpleMarca =
        filtroMarca === 'TODAS' || (prod.marca || '').toLowerCase().includes(filtroMarca.toLowerCase());
      const cumpleBusqueda =
        !busquedaTexto ||
        (prod.nombre || '').toLowerCase().includes(busquedaTexto.toLowerCase()) ||
        (prod.descripcion || '').toLowerCase().includes(busquedaTexto.toLowerCase()) ||
        (prod.sku || '').toLowerCase().includes(busquedaTexto.toLowerCase());

      return cumpleTipo && cumpleMarca && cumpleBusqueda;
    });
  }, [productosDisponibles, filtroTipoGas, filtroMarca, busquedaTexto]);

  // ---------------------------------------------------------------------------
  // MANEJO DE CARRITO
  // ---------------------------------------------------------------------------
  const modificarCantidad = (id: string, delta: number) => {
    setCarrito((prev) => {
      const actual = prev[id] || 0;
      const nuevo = actual + delta;
      if (nuevo <= 0) {
        const copia = { ...prev };
        delete copia[id];
        return copia;
      }
      return { ...prev, [id]: nuevo };
    });
  };

  const subtotal = useMemo(() => {
    return Object.entries(carrito).reduce((sum, [id, cant]) => {
      const prod = productosDisponibles.find((p) => p.publicId === id);
      return sum + (prod ? prod.precio * cant : 0);
    }, 0);
  }, [carrito, productosDisponibles]);

  const puntosTotales = useMemo(() => {
    return Object.entries(carrito).reduce((sum, [id, cant]) => {
      const prod = productosDisponibles.find((p) => p.publicId === id);
      return sum + (prod ? prod.puntos * cant : 0);
    }, 0);
  }, [carrito, productosDisponibles]);

  const totalFinal = Math.max(0, subtotal - descuentoCupon);
  const totalItems = Object.values(carrito).reduce((a, b) => a + b, 0);

  // Sincronizar contador con el ícono de carrito del menú superior
  useEffect(() => {
    try {
      localStorage.setItem('rappigas_cart_count', String(totalItems));
    } catch {
      // Silencioso
    }
    window.dispatchEvent(
      new CustomEvent('rappigas_carrito_actualizado', { detail: { count: totalItems } })
    );
  }, [totalItems]);

  // Abrir el drawer derecho cuando el usuario hace clic en el ícono de carrito del header
  useEffect(() => {
    const abrir = () => setDrawerCarritoAbierto(true);
    window.addEventListener('rappigas_abrir_carrito', abrir);
    return () => window.removeEventListener('rappigas_abrir_carrito', abrir);
  }, []);

  // ---------------------------------------------------------------------------
  // FLUJO HÍBRIDO INTELIGENTE:
  // Si está logueado -> Sincroniza y va directo al Carrito (/cliente/checkout)
  // Si no está logueado -> Abre Modal Express Híbrido (Pide con Celular y guarda Puntos)
  // ---------------------------------------------------------------------------
  const handleProcederCheckout = () => {
    if (totalItems === 0) return;

    // Sincronizar hacia el almacenamiento global de RappiGas
    sincronizarCarritoGasDesdeTienda(
      carrito,
      productosDisponibles as any,
      distribuidoraSeleccionada
    );
    guardarEmpresaSeleccionada(distribuidoraSeleccionada);
    guardarDireccionGas({
      direccionExacta,
      distrito: distritoSeleccionado,
      ciudad: provinciaSeleccionada,
      departamento: deptoSeleccionado,
      referencia: `Referencia en ${distritoSeleccionado}`,
      telefono: telefonoCliente || '',
      notas: '',
      latitud,
      longitud,
    });

    if (estaAutenticado && usuario?.rol === 'CLIENTE') {
      // CLIENTE LOGUEADO: Va directamente a la página interna de Checkout / Carrito
      router.push('/cliente/checkout');
    } else {
      // INVITADO / SIN LOGIN: Abre modal híbrido express para no perder la venta
      setModalCheckoutAbierto(true);
    }
  };

  const handleIrARegistro = () => {
    sincronizarCarritoGasDesdeTienda(
      carrito,
      productosDisponibles as any,
      distribuidoraSeleccionada
    );
    guardarEmpresaSeleccionada(distribuidoraSeleccionada);
    guardarDireccionGas({
      direccionExacta,
      distrito: distritoSeleccionado,
      ciudad: provinciaSeleccionada,
      departamento: deptoSeleccionado,
      referencia: `Referencia en ${distritoSeleccionado}`,
      telefono: telefonoCliente || '',
      notas: '',
      latitud,
      longitud,
    });
    router.push('/auth/registro-cliente?redirect=/cliente/checkout');
  };

  const handleIrALogin = () => {
    sincronizarCarritoGasDesdeTienda(
      carrito,
      productosDisponibles as any,
      distribuidoraSeleccionada
    );
    guardarEmpresaSeleccionada(distribuidoraSeleccionada);
    router.push('/auth/login?redirect=/cliente/checkout');
  };

  const handleAplicarCupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (codigoCupon.trim().toUpperCase() === 'GASPRIMERO') {
      setCuponAplicado('GASPRIMERO');
      setDescuentoCupon(5.0);
    } else {
      alert('Cupón no válido. Prueba con: GASPRIMERO (S/ 5.00 de descuento de bienvenida).');
    }
  };

  const handleConfirmarPedido = (e: React.FormEvent) => {
    e.preventDefault();

    const lineasProductos = Object.entries(carrito)
      .map(([id, cant]) => {
        const prod = productosDisponibles.find((p) => p.publicId === id);
        if (!prod) return null;
        return `• ${cant}x ${prod.nombre} (S/ ${(prod.precio * cant).toFixed(2)})`;
      })
      .filter(Boolean)
      .join('\n');

    const telefonoDestinoRaw = (distribuidoraSeleccionada?.telefono || '977665554').replace(/\D/g, '');
    const telefonoDestino = telefonoDestinoRaw.length === 9 ? `51${telefonoDestinoRaw}` : telefonoDestinoRaw || '51977665554';

    const mensaje = [
      `Hola *${distribuidoraSeleccionada?.nombreComercial || 'RappiGas'}*, quiero pedir gas:`,
      '',
      lineasProductos,
      cuponAplicado ? `Cupón: ${cuponAplicado} (-S/ ${descuentoCupon.toFixed(2)})` : '',
      `*Total a pagar:* S/ ${totalFinal.toFixed(2)} (${metodoPago})`,
      `Puntos a acumular: +${puntosTotales} pts`,
      '',
      `*Cliente:* ${nombreCliente}`,
      `*Celular:* ${telefonoCliente}`,
      `*Dirección:* ${direccionExacta}, ${distritoSeleccionado}, ${provinciaSeleccionada}`,
      `Ubicación GPS: https://maps.google.com/?q=${latitud},${longitud}`,
    ]
      .filter((l) => l !== '')
      .join('\n');

    const whatsappUrl = `https://wa.me/${telefonoDestino}?text=${encodeURIComponent(mensaje)}`;
    setUltimoWhatsappUrl(whatsappUrl);

    try {
      localStorage.setItem(
        'rappigas_ultimo_pedido_express',
        JSON.stringify({
          fecha: new Date().toISOString(),
          distribuidor: distribuidoraSeleccionada?.nombreComercial,
          nombreCliente,
          telefonoCliente,
          direccionExacta,
          distrito: distritoSeleccionado,
          metodoPago,
          totalFinal,
          puntosTotales,
          items: carrito,
        })
      );
    } catch {
      // Silencioso si localStorage no está disponible
    }

    setPedidoExitoso(true);
    if (typeof window !== 'undefined') {
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="rg-store-page w-full">
      {/* --------------------------------------------------------------------- */}
      {/* 1. ENCABEZADO DESKTOP: COMPACTO EN /cliente/tienda, BANNER EN PÚBLICO */}
      {/* --------------------------------------------------------------------- */}
      {esRutaCliente ? (
        <div className="hidden lg:block w-full bg-white border-b border-slate-200/80">
          <div className="w-full px-5 h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <h1 className="text-[18px] font-extrabold text-[#0B304D] tracking-tight truncate">
                {vistaPrincipal === 'mapa' ? 'Tiendas cerca de ti' : 'Catálogo de productos'}
              </h1>
              {vistaPrincipal === 'mapa' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold whitespace-nowrap">
                  {distribuidorasMapa.length} disponibles
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMostrarUbigeo(true);
                  setAvisoUbicacionCerrado(true);
                }}
                className="h-9 px-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[#0B304D] text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                title="Cambiar dirección o zona de entrega"
              >
                <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="max-w-[150px] truncate">
                  {ubicacionConfirmada ? distritoSeleccionado : 'Tu ubicación'}
                </span>
                <span className="text-slate-400 text-[10px]">▾</span>
              </button>

              <div
                className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200"
                role="tablist"
                aria-label="Cambiar vista"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={vistaPrincipal === 'mapa'}
                  onClick={() => setVistaPrincipal('mapa')}
                  className={`h-8 px-3 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                    vistaPrincipal === 'mapa'
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-slate-600 hover:text-[#0B304D]'
                  }`}
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>Tiendas</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={vistaPrincipal === 'catalogo'}
                  onClick={() => setVistaPrincipal('catalogo')}
                  className={`h-8 px-3 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                    vistaPrincipal === 'catalogo'
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-slate-600 hover:text-[#0B304D]'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Catálogo</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rg-store-hero hidden lg:block">
          <div className="rg-store-hero-inner">
            <div className="rg-store-hero-content">
              <h1>
                <span className="rg-store-hero-title-full">Catálogo Oficial de Productos de Gas</span>
                <span className="rg-store-hero-title-short">Catálogo</span>
              </h1>
              <div className="rg-store-hero-features">
                <div className="rg-store-hero-feat">
                  <Truck />
                  <span>Despacho express a domicilio</span>
                </div>
                <div className="rg-store-hero-feat">
                  <Scale />
                  <span>Peso exacto verificado</span>
                </div>
                <div className="rg-store-hero-feat">
                  <ShieldCheck />
                  <span>Seguridad Osinergmin</span>
                </div>
              </div>
            </div>

            <div className="rg-store-hero-actions">
              <div className="rg-store-loc-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setMostrarUbigeo(true);
                    setAvisoUbicacionCerrado(true);
                  }}
                  className={`rg-store-loc-btn${!estaAutenticado && !ubicacionConfirmada && !avisoUbicacionCerrado ? ' rg-store-loc-btn--pulse' : ''}`}
                  title="Cambiar dirección o zona de entrega"
                >
                  <MapPin />
                  <span>{ubicacionConfirmada ? distritoSeleccionado : 'Tu ubicación'}</span>
                  <span style={{ opacity: 0.75, fontSize: '10px' }}>▾</span>
                </button>

                {!estaAutenticado && !ubicacionConfirmada && !avisoUbicacionCerrado && !mostrarUbigeo && (
                  <div className="rg-loc-callout" role="status">
                    <div
                      className="rg-loc-callout-text"
                      onClick={() => {
                        setMostrarUbigeo(true);
                        setAvisoUbicacionCerrado(true);
                      }}
                    >
                      <strong>Agrega tu dirección</strong>
                      para buscar un distribuidor cercano.
                    </div>
                    <button
                      type="button"
                      className="rg-loc-callout-close"
                      onClick={() => setAvisoUbicacionCerrado(true)}
                      aria-label="Cerrar aviso"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setVistaPrincipal(vistaPrincipal === 'mapa' ? 'catalogo' : 'mapa')}
                className="rg-store-hero-cta"
              >
                <span>{vistaPrincipal === 'mapa' ? 'Ver Catálogo' : 'Ver Mapa'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

    <div
      className={
        vistaPrincipal === 'mapa'
          ? esRutaCliente
            ? 'w-full lg:px-5 lg:pt-4 lg:pb-8 lg:space-y-4 font-sans'
            : 'w-full lg:max-w-7xl lg:mx-auto lg:px-6 lg:pt-5 lg:pb-14 lg:space-y-4 font-sans'
          : esRutaCliente
            ? 'w-full px-3 sm:px-5 lg:px-5 pt-4 md:pt-5 pb-14 space-y-4 font-sans'
            : 'w-full max-w-7xl mx-auto px-3 sm:px-5 lg:px-6 pt-4 md:pt-5 pb-14 space-y-4 font-sans'
      }
    >

      {/* --------------------------------------------------------------------- */}
      {/* 2. MODAL DE UBICACIÓN (se abre desde el botón del banner)             */}
      {/* --------------------------------------------------------------------- */}
      {mostrarUbigeo && (
        <div
          className="fixed inset-0 z-[1100] bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
          onClick={() => setMostrarUbigeo(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-5 space-y-4 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/25 text-primary flex items-center justify-center shrink-0">
                  <MapPin className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-[#000365] text-sm leading-snug">
                    ¿Dónde te entregamos tu gas?
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Actual: {distritoSeleccionado}, {provinciaSeleccionada}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMostrarUbigeo(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center font-bold cursor-pointer"
                aria-label="Cerrar"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500 block">
                Calle, avenida o referencia
              </label>
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={direccionExacta}
                  onChange={(e) => setDireccionExacta(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleBuscarDireccion();
                      setUbicacionConfirmada(true);
                      setMostrarUbigeo(false);
                    }
                  }}
                  placeholder="Ej. Av. Antúnez de Mayolo 1234..."
                  className="w-full h-10 pl-3.5 pr-22 text-xs font-medium rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-primary/30 hover:border-primary/60 transition"
                />
                <button
                  type="button"
                  onClick={() => {
                    handleBuscarDireccion();
                    setUbicacionConfirmada(true);
                    setMostrarUbigeo(false);
                  }}
                  disabled={buscandoDireccion || !direccionExacta.trim()}
                  className="absolute right-1.5 h-7 px-3 rounded-lg bg-primary hover:opacity-90 disabled:opacity-50 text-primary-foreground text-[11px] font-bold transition cursor-pointer flex items-center gap-1"
                >
                  {buscandoDireccion ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Search className="w-3 h-3" />}
                  <span>Ubicar</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                handleUsarGps();
                setUbicacionConfirmada(true);
                setMostrarUbigeo(false);
              }}
              disabled={obteniendoGps}
              className="w-full h-10 px-4 rounded-xl border border-primary/25 bg-primary/10 hover:bg-primary/15 text-primary text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Navigation className={`w-3.5 h-3.5 text-primary shrink-0 ${obteniendoGps ? 'animate-spin' : ''}`} />
              <span>{obteniendoGps ? 'Ubicando...' : 'Usar mi ubicación actual (GPS)'}</span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-100">
              <label className="block space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                  Departamento
                </span>
                <select
                  value={deptoSeleccionado}
                  onChange={(e) => {
                    provinciaDeseadaRef.current = null;
                    distritoGpsRef.current = null;
                    seleccionManualEmpresaRef.current = false;
                    setDeptoSeleccionado(e.target.value);
                  }}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs font-bold focus:ring-1 focus:ring-orange-500 cursor-pointer"
                >
                  {departamentos.map((dep) => (
                    <option key={dep} value={dep}>
                      {dep}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                  Provincia
                </span>
                <select
                  value={provinciaSeleccionada}
                  onChange={(e) => {
                    distritoGpsRef.current = null;
                    seleccionManualEmpresaRef.current = false;
                    setProvinciaSeleccionada(e.target.value);
                  }}
                  disabled={provincias.length === 0}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs font-bold focus:ring-1 focus:ring-orange-500 disabled:bg-slate-100 cursor-pointer"
                >
                  {provincias.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                  Distrito
                </span>
                <select
                  value={distritoSeleccionado}
                  onChange={(e) => {
                    distritoGpsRef.current = null;
                    seleccionManualEmpresaRef.current = false;
                    setDistritoSeleccionado(e.target.value);
                  }}
                  disabled={distritos.length === 0}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs font-bold focus:ring-1 focus:ring-orange-500 disabled:bg-slate-100 cursor-pointer"
                >
                  {distritos.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Mis ubicaciones guardadas (Casa, Trabajo, etc.) */}
            {misDirecciones.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                  Mis ubicaciones guardadas
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {misDirecciones.slice(0, 5).map((dir) => (
                    <button
                      key={dir.id}
                      type="button"
                      onClick={() => {
                        mantenerCoordsGpsRef.current = true;
                        const distNorm = normalizarTexto(dir.distrito);
                        distritoGpsRef.current = distNorm;
                        setDireccionExacta(dir.direccionExacta);
                        setDistritoSeleccionado(distNorm);
                        if (dir.ciudad) setProvinciaSeleccionada(normalizarTexto(dir.ciudad));
                        if (dir.departamento) setDeptoSeleccionado(normalizarTexto(dir.departamento));
                        if (typeof dir.latitud === 'number' && typeof dir.longitud === 'number') {
                          setLatitud(dir.latitud);
                          setLongitud(dir.longitud);
                        }
                        establecerDireccionPredeterminada(dir.id, usuario?.publicId);
                        guardarDireccionGas({
                          direccionExacta: dir.direccionExacta,
                          distrito: dir.distrito,
                          ciudad: dir.ciudad,
                          departamento: dir.departamento,
                          referencia: dir.referencia || '',
                          latitud: dir.latitud,
                          longitud: dir.longitud,
                          telefono: dir.telefono || '',
                          notas: '',
                        });
                        setUbicacionConfirmada(true);
                        setMostrarUbigeo(false);
                      }}
                      className="h-8 px-3 rounded-full bg-slate-100 hover:bg-[#000365] text-[#000365] hover:text-white border border-slate-200 text-[11px] font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span>{dir.etiqueta}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Guardar esta ubicación como... */}
            <div className="space-y-1.5 pt-1 border-t border-slate-100">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block">
                Guardar esta ubicación como
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'casa', label: 'Casa' },
                  { id: 'trabajo', label: 'Trabajo' },
                  { id: 'departamento', label: 'Depa' },
                  { id: 'otro', label: 'Otro' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTipoIconoGuardar(opt.id as any);
                      setEtiquetaUbicacionGuardar(opt.label);
                    }}
                    className={`h-7 px-3 rounded-full text-[11px] font-bold border transition cursor-pointer ${
                      tipoIconoGuardar === opt.id
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                registrarUbicacionGuardada();
                setUbicacionConfirmada(true);
                setMostrarUbigeo(false);
              }}
              className="w-full h-10 rounded-xl bg-[#000480] hover:bg-[#000365] text-white text-xs font-bold transition cursor-pointer"
            >
              Guardar como {etiquetaUbicacionGuardar} y ver distribuidores
            </button>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* 3. LAYOUT PRINCIPAL: MAPA 2-COLS O TIENDA ESTILO UBER EATS            */}
      {/* --------------------------------------------------------------------- */}
      <div className="space-y-6">
        {/* COLUMNA PRINCIPAL */}
        <div className="space-y-4">

          {/* VISTA DE BUSCADOR DE DISTRIBUIDORES (MÓVIL UBER EATS + LAPTOP STORE LOCATOR) */}
          {vistaPrincipal === 'mapa' && (
            <>
              <MobileProductosMapaUber
                esRutaCliente={esRutaCliente}
                latitud={latitud}
                longitud={longitud}
                distritoSeleccionado={distritoSeleccionado}
                provinciaSeleccionada={provinciaSeleccionada}
                direccionExacta={direccionExacta}
                obteniendoGps={obteniendoGps}
                buscandoDireccion={buscandoDireccion}
                ubicacionPendienteGuardar={ubicacionPendienteGuardar}
                actualizandoDireccionPin={actualizandoDireccionPin}
                direccionGuardadaAviso={direccionGuardadaAviso}
                distribuidorasMapa={distribuidorasMapa}
                distribuidoraSeleccionada={distribuidoraSeleccionada}
                onCambiarDireccionExacta={setDireccionExacta}
                onBuscarDireccion={(e) => {
                  e.preventDefault();
                  handleBuscarDireccion(e);
                  registrarUbicacionGuardada();
                  setUbicacionConfirmada(true);
                }}
                onAbrirModalUbicacion={() => {
                  setMostrarUbigeo(true);
                  setAvisoUbicacionCerrado(true);
                }}
                onUsarGps={() => {
                  handleUsarGps();
                  setUbicacionConfirmada(true);
                }}
                onCambiarUbicacionMapa={handleCambiarUbicacionMapa}
                onGuardarUbicacion={() => {
                  registrarUbicacionGuardada();
                  setUbicacionConfirmada(true);
                  setUbicacionPendienteGuardar(false);
                  setDireccionGuardadaAviso(true);
                  setTimeout(() => setDireccionGuardadaAviso(false), 2800);
                }}
                onDescartarUbicacionPendiente={() =>
                  setUbicacionPendienteGuardar(false)
                }
                onSeleccionarDistribuidora={(dist) => {
                  seleccionManualEmpresaRef.current = true;
                  setDistribuidoraSeleccionada(dist);
                  guardarEmpresaSeleccionada(dist);
                }}
                onVerTienda={(dist) => {
                  seleccionManualEmpresaRef.current = true;
                  setDistribuidoraSeleccionada(dist);
                  guardarEmpresaSeleccionada(dist);
                  setVistaPrincipal('catalogo');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />

              {/* STORE LOCATOR DESKTOP MINIMALISTA (MÓVIL INTACTO ARRIBA) */}
              {(() => {
                const terminoFiltro = normalizarTexto(busquedaTiendaLista);
                const tiendasFiltradas = terminoFiltro
                  ? distribuidorasMapa.filter(
                      (d) =>
                        normalizarTexto(d.nombreComercial).includes(terminoFiltro) ||
                        normalizarTexto(d.direccionFiscal).includes(terminoFiltro) ||
                        normalizarTexto(d.zonaNombre).includes(terminoFiltro)
                    )
                  : distribuidorasMapa;
                const sinCoberturaCercana =
                  typeof tiendasFiltradas[0]?.distanciaKm === 'number' &&
                  tiendasFiltradas[0].distanciaKm > 10;

                return (
                  <div className="hidden lg:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in fade-in duration-150">
                    <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] xl:grid-cols-[340px_1fr] items-stretch">
                      {/* COLUMNA IZQUIERDA: Filtros + Tarjetas compactas */}
                      <div className={`flex flex-col border-b lg:border-b-0 lg:border-r border-slate-200 bg-[#F4F7FB] ${esRutaCliente ? 'lg:h-[calc(100vh-156px)] lg:min-h-[600px]' : 'lg:h-[620px]'} p-2.5 gap-2`}>
                        {/* Tarjeta de filtros compacta */}
                        <div className="bg-white rounded-xl border border-slate-200/90 p-2.5 shadow-2xs space-y-2 shrink-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Buscador
                            </span>
                            <span className="inline-flex items-center rounded-full bg-slate-50 border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600 whitespace-nowrap">
                              {tiendasFiltradas.length}{' '}
                              {tiendasFiltradas.length === 1 ? 'tienda' : 'tiendas'}
                            </span>
                          </div>

                          {/* Input buscar tienda o dirección */}
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (busquedaTiendaLista.trim()) {
                                setDireccionExacta(busquedaTiendaLista.trim());
                                handleBuscarDireccion(e);
                                setUbicacionConfirmada(true);
                              }
                            }}
                            className="relative"
                          >
                            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="text"
                              value={busquedaTiendaLista}
                              onChange={(e) => setBusquedaTiendaLista(e.target.value)}
                              placeholder="Buscar tienda o dirección..."
                              className="w-full h-8 pl-8 pr-2.5 rounded-lg bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-primary text-[11px] font-medium text-[#0B304D] placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-primary/15 transition"
                            />
                          </form>

                          {/* 2 selectores: Departamento y Distrito */}
                          <div className="grid grid-cols-2 gap-1.5">
                            <select
                              value={deptoSeleccionado}
                              onChange={(e) => {
                                provinciaDeseadaRef.current = null;
                                distritoGpsRef.current = null;
                                seleccionManualEmpresaRef.current = false;
                                setDeptoSeleccionado(e.target.value);
                              }}
                              aria-label="Departamento"
                              className="w-full h-8 px-2 rounded-lg border border-slate-200 bg-white text-[10.5px] font-semibold text-slate-700 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/15 cursor-pointer truncate"
                            >
                              {departamentos.map((dep) => (
                                <option key={dep} value={dep}>
                                  {dep}
                                </option>
                              ))}
                            </select>

                            <select
                              value={distritoSeleccionado}
                              onChange={(e) => {
                                distritoGpsRef.current = null;
                                seleccionManualEmpresaRef.current = false;
                                setDistritoSeleccionado(e.target.value);
                                setUbicacionConfirmada(true);
                              }}
                              aria-label="Distrito"
                              disabled={distritos.length === 0}
                              className="w-full h-8 px-2 rounded-lg border border-slate-200 bg-white text-[10.5px] font-semibold text-slate-700 focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:bg-slate-100 cursor-pointer truncate"
                            >
                              {distritos.map((dist) => (
                                <option key={dist} value={dist}>
                                  {dist}
                                </option>
                              ))}
                            </select>
                          </div>

                          {/* Botón Restablecer filtros */}
                          <button
                            type="button"
                            onClick={() => {
                              setBusquedaTiendaLista('');
                              setDireccionExacta('');
                              distritoGpsRef.current = null;
                              seleccionManualEmpresaRef.current = false;
                              setDeptoSeleccionado('LIMA');
                              setProvinciaSeleccionada('LIMA');
                              setDistritoSeleccionado('LOS OLIVOS');
                              setMostrarPopupMapa(true);
                            }}
                            className="w-full h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-[#0B304D] text-[10.5px] font-semibold inline-flex items-center justify-center gap-1 transition cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>Restablecer filtros</span>
                          </button>
                        </div>

                        {/* Aviso compacto si el más cercano supera 10 km */}
                        {sinCoberturaCercana && (
                          <div className="px-2.5 py-1.5 rounded-lg bg-primary/10 border border-primary/30 flex items-center gap-1.5 text-[10.5px] font-medium text-[#0B304D] shrink-0">
                            <Info className="w-3 h-3 text-primary shrink-0" />
                            <span className="leading-tight">
                              Mostrando las más cercanas a tu zona.
                            </span>
                          </div>
                        )}

                        {/* Lista vertical de tarjetas compactas */}
                        <div className="flex-1 overflow-y-auto space-y-2 pr-0.5">
                          {tiendasFiltradas.length === 0 ? (
                            <div className="bg-white rounded-xl border border-slate-200 p-4 text-center space-y-1.5">
                              <Store className="w-5 h-5 text-slate-300 mx-auto" />
                              <p className="text-[11.5px] font-bold text-[#000365]">
                                Sin resultados
                              </p>
                              <p className="text-[10.5px] text-slate-500">
                                Prueba otro término o restablece filtros.
                              </p>
                            </div>
                          ) : (
                            tiendasFiltradas.map((dist) => {
                              const esSeleccionado =
                                dist.publicId === distribuidoraSeleccionada?.publicId;
                              const enRadio =
                                typeof dist.distanciaKm !== 'number' || dist.distanciaKm <= 15;
                              const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${dist.latitud},${dist.longitud}`;

                              return (
                                <div
                                  key={dist.publicId}
                                  onClick={() => {
                                    seleccionManualEmpresaRef.current = true;
                                    setDistribuidoraSeleccionada(dist);
                                    guardarEmpresaSeleccionada(dist);
                                    setMostrarPopupMapa(true);
                                  }}
                                  className={`p-2.5 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                                    esSeleccionado
                                      ? 'bg-primary/8 border-primary/75 ring-1 ring-primary/20 shadow-xs'
                                      : 'bg-white border-slate-200/90 hover:border-slate-300 shadow-2xs'
                                  }`}
                                >
                                  {/* Nombre + distancia */}
                                  <div className="flex items-start justify-between gap-2">
                                    <h5 className="font-bold text-[#0B304D] text-[12.5px] leading-tight line-clamp-1">
                                      {dist.nombreComercial}
                                    </h5>
                                    {typeof dist.distanciaKm === 'number' && (
                                      <span className="text-[10.5px] font-semibold text-slate-500 whitespace-nowrap shrink-0">
                                        {dist.distanciaKm.toFixed(1)} km
                                      </span>
                                    )}
                                  </div>

                                  {/* Dirección */}
                                  <div className="flex items-start gap-1.5 text-[10.5px] text-slate-600 leading-tight">
                                    <MapPin className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
                                    <span className="line-clamp-1">{dist.direccionFiscal}</span>
                                  </div>

                                  {/* Pill estado + teléfono en 1 fila */}
                                  <div className="flex items-center justify-between gap-2">
                                    <span
                                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                                        enRadio
                                          ? 'bg-primary/10 text-primary'
                                          : 'bg-slate-100 text-slate-600'
                                      }`}
                                    >
                                      <span
                                        className={`w-1.5 h-1.5 rounded-full ${
                                          enRadio ? 'bg-primary' : 'bg-slate-400'
                                        }`}
                                      />
                                      {enRadio
                                        ? `${dist.tiempoMin}-${dist.tiempoMax} min`
                                        : `Extendida`}
                                    </span>

                                    <span className="inline-flex items-center gap-1 text-[10.5px] text-slate-500 truncate">
                                      <Phone className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                                      <span className="truncate">
                                        {dist.telefono || 'En línea'}
                                      </span>
                                    </span>
                                  </div>

                                  {/* Botones de acción compactos */}
                                  <div className="flex items-center gap-1.5 pt-0.5">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        seleccionManualEmpresaRef.current = true;
                                        setDistribuidoraSeleccionada(dist);
                                        guardarEmpresaSeleccionada(dist);
                                        setVistaPrincipal('catalogo');
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                      }}
                                      className={`h-7 px-2.5 rounded-lg text-[10.5px] font-semibold inline-flex items-center gap-1 transition cursor-pointer whitespace-nowrap ${
                                        esSeleccionado
                                          ? 'bg-primary hover:opacity-90 text-primary-foreground shadow-2xs'
                                          : 'bg-slate-50 hover:bg-primary text-[#0B304D] hover:text-primary-foreground border border-slate-200 hover:border-primary'
                                      }`}
                                    >
                                      <Store className="w-3 h-3" />
                                      <span>Ver tienda</span>
                                    </button>

                                    <a
                                      href={gmapsUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      title="Cómo llegar en Google Maps"
                                      className="h-7 px-2 rounded-lg bg-white hover:bg-slate-50 text-slate-600 hover:text-[#0B304D] border border-slate-200 text-[10.5px] font-semibold inline-flex items-center gap-1 transition whitespace-nowrap"
                                    >
                                      <Navigation className="w-2.5 h-2.5" />
                                      <span>Ruta</span>
                                    </a>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* COLUMNA DERECHA: Mapa tono plomo claro con popup cerrable */}
                      <div className={`relative isolate z-0 w-full h-[460px] ${esRutaCliente ? 'lg:h-[calc(100vh-156px)] lg:min-h-[600px]' : 'lg:h-[620px]'} bg-slate-100`}>
                        <MapaCoberturaDistribuidores
                          latCliente={latitud}
                          lngCliente={longitud}
                          direccionCliente={
                            direccionExacta
                              ? `${direccionExacta} (${distritoSeleccionado}, ${provinciaSeleccionada})`
                              : `Distrito de ${distritoSeleccionado}, ${provinciaSeleccionada}`
                          }
                          distribuidoras={tiendasFiltradas as any}
                          distribuidoraSeleccionadaId={distribuidoraSeleccionada?.publicId}
                          onSeleccionarDistribuidora={(dist) => {
                            seleccionManualEmpresaRef.current = true;
                            setDistribuidoraSeleccionada(dist);
                            guardarEmpresaSeleccionada(dist);
                            setMostrarPopupMapa(true);
                          }}
                          permitirMoverCliente={true}
                          onCambiarUbicacionCliente={handleCambiarUbicacionMapa}
                          estiloMapa="plomo"
                        />

                        {/* Aviso flotante cuando el usuario mueve la casa de ubicación */}
                        {ubicacionPendienteGuardar && (
                          <div
                            role="status"
                            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[460] w-[420px] max-w-[calc(100%-32px)] bg-white rounded-xl border border-primary/40 shadow-xl px-3 py-2.5 flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-2 duration-150"
                          >
                            <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/30 text-primary flex items-center justify-center shrink-0">
                              <MapPin className="w-3.5 h-3.5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-bold text-[#0B304D] leading-tight">
                                Ubicación movida · actualiza tu dirección
                              </p>
                              <p className="text-[10.5px] text-slate-500 truncate">
                                {actualizandoDireccionPin
                                  ? 'Detectando nueva dirección...'
                                  : direccionExacta || `${distritoSeleccionado}, ${provinciaSeleccionada}`}
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={actualizandoDireccionPin}
                              onClick={() => {
                                registrarUbicacionGuardada();
                                setUbicacionConfirmada(true);
                                setUbicacionPendienteGuardar(false);
                                setDireccionGuardadaAviso(true);
                                setTimeout(() => setDireccionGuardadaAviso(false), 2800);
                              }}
                              className="h-7 px-2.5 rounded-lg bg-primary hover:opacity-90 disabled:opacity-60 text-primary-foreground text-[10.5px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition"
                            >
                              Guardar
                            </button>
                            <button
                              type="button"
                              onClick={() => setUbicacionPendienteGuardar(false)}
                              aria-label="Descartar aviso"
                              className="w-6 h-6 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 inline-flex items-center justify-center shrink-0 cursor-pointer transition"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}

                        {!ubicacionPendienteGuardar && direccionGuardadaAviso && (
                          <div
                            role="status"
                            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[460] bg-emerald-600 text-white rounded-full shadow-lg px-3.5 py-1.5 text-[11px] font-bold inline-flex items-center gap-1.5 animate-in fade-in slide-in-from-bottom-2 duration-150"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Dirección actualizada y guardada</span>
                          </div>
                        )}

                        {/* Botón flotante minimalista "Ir a mi ubicación" */}
                        <button
                          type="button"
                          onClick={() => {
                            handleUsarGps();
                            setUbicacionConfirmada(true);
                          }}
                          disabled={obteniendoGps}
                          title="Ir a mi ubicación actual"
                          className="absolute bottom-4 left-4 z-[450] h-9 px-3 rounded-lg bg-white hover:bg-slate-50 text-[#0B304D] border border-slate-200 shadow-sm text-[11.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition"
                        >
                          <Navigation
                            className={`w-3.5 h-3.5 text-primary ${
                              obteniendoGps ? 'animate-spin' : ''
                            }`}
                          />
                          <span>{obteniendoGps ? 'Ubicando...' : 'Mi ubicación'}</span>
                        </button>

                        {/* Popup flotante compacto con botón cerrar (×) */}
                        {mostrarPopupMapa && distribuidoraSeleccionada && (
                          <div className="absolute top-2.5 left-14 z-[450] w-[244px] max-w-[calc(100%-68px)] bg-white rounded-xl border border-slate-200 shadow-lg p-2.5 space-y-1.5 animate-in fade-in zoom-in-95 duration-150">
                            <div className="flex items-start justify-between gap-1.5">
                              <h6 className="font-bold text-[#0B304D] text-[12px] leading-tight line-clamp-1">
                                {distribuidoraSeleccionada.nombreComercial}
                              </h6>
                              <button
                                type="button"
                                onClick={() => setMostrarPopupMapa(false)}
                                aria-label="Cerrar detalle"
                                className="w-5 h-5 -mt-0.5 -mr-0.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 inline-flex items-center justify-center shrink-0 cursor-pointer transition"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>

                            <div className="flex items-center gap-1.5 text-[10.5px] text-slate-600 leading-tight">
                              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                              <span className="truncate">{distribuidoraSeleccionada.direccionFiscal}</span>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              {(() => {
                                const enRadioSel =
                                  typeof distribuidoraSeleccionada.distanciaKm !== 'number' ||
                                  distribuidoraSeleccionada.distanciaKm <= 15;
                                return (
                                  <span
                                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-semibold whitespace-nowrap ${
                                      enRadioSel
                                        ? 'bg-primary/10 text-primary'
                                        : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${
                                        enRadioSel ? 'bg-primary' : 'bg-slate-400'
                                      }`}
                                    />
                                    {enRadioSel
                                      ? `${distribuidoraSeleccionada.tiempoMin}-${distribuidoraSeleccionada.tiempoMax} min`
                                      : `Extendida`}
                                  </span>
                                );
                              })()}

                              <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 truncate">
                                <Phone className="w-2.5 h-2.5 text-slate-400 shrink-0" />
                                <span className="truncate">
                                  {distribuidoraSeleccionada.telefono || 'En línea'}
                                </span>
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 pt-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setVistaPrincipal('catalogo');
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="flex-1 h-7 px-2.5 rounded-lg bg-primary hover:opacity-90 text-primary-foreground text-[10.5px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap transition"
                              >
                                <Store className="w-3 h-3" />
                                <span>Ver tienda</span>
                              </button>
                              <a
                                href={`https://www.google.com/maps/dir/?api=1&destination=${distribuidoraSeleccionada.latitud},${distribuidoraSeleccionada.longitud}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="h-7 px-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-[#0B304D] border border-slate-200 text-[10.5px] font-semibold inline-flex items-center gap-1 whitespace-nowrap transition"
                              >
                                <Navigation className="w-2.5 h-2.5" />
                                <span>Ruta</span>
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </>
          )}

          {/* VISTA DE TIENDA DEL DISTRIBUIDOR (MÓVIL DIDI + LAPTOP UBER EATS INTACTO) */}
          {vistaPrincipal === 'catalogo' && (
            <>
              <MobileTiendaDidi
                distribuidoraSeleccionada={distribuidoraSeleccionada}
                distritoSeleccionado={distritoSeleccionado}
                busquedaTexto={busquedaTexto}
                filtroTipoGas={filtroTipoGas}
                productosFiltrados={productosFiltrados}
                cargandoProductos={cargandoProductos}
                carrito={carrito}
                totalItems={totalItems}
                totalFinal={totalFinal}
                esRutaCliente={esRutaCliente}
                estaAutenticado={estaAutenticado}
                esClienteRol={usuario?.rol === 'CLIENTE'}
                onCambiarBusqueda={setBusquedaTexto}
                onCambiarTipoGas={setFiltroTipoGas}
                onVolverMapa={() => setVistaPrincipal('mapa')}
                onAbrirUbicacion={() => {
                  setMostrarUbigeo(true);
                  setAvisoUbicacionCerrado(true);
                }}
                onAbrirFichaProducto={(prod) => setProductoFichaModal(prod as any)}
                onModificarCantidad={modificarCantidad}
                onAbrirCarrito={() => setDrawerCarritoAbierto(true)}
                onResetFiltrosYMapa={() => {
                  setFiltroTipoGas('TODOS');
                  setFiltroMarca('TODAS');
                  setBusquedaTexto('');
                  setVistaPrincipal('mapa');
                }}
              />

              <div className="hidden lg:block bg-white lg:rounded-2xl lg:border lg:border-slate-200/80 lg:shadow-xs px-3 pt-2 pb-4 sm:px-5 lg:p-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
                {/* COLUMNA IZQUIERDA UNIFICADA (SOLO LAPTOP >= lg) */}
                <aside className="hidden lg:block lg:col-span-3 space-y-5 lg:sticky lg:top-[108px]">
                  <div className="space-y-2 pb-4 border-b border-slate-100">
                    <h2 className="text-xl font-black text-[#000365] leading-tight tracking-tight">
                      {distribuidoraSeleccionada?.nombreComercial || `Solgas Express ${distritoSeleccionado}`}
                    </h2>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Envío gratis · Gas GLP · Osinergmin
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {distribuidoraSeleccionada?.direccionFiscal || `Distrito de ${distritoSeleccionado}, ${provinciaSeleccionada}`}
                    </p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setVistaPrincipal('mapa')}
                        className="px-3.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#000365] text-xs font-bold transition cursor-pointer"
                      >
                        Cambiar distribuidor
                      </button>
                    </div>
                  </div>

                  {/* Categorías verticales */}
                  <div className="space-y-1">
                    <div className="px-3 pb-2 border-b border-slate-100">
                      <div className="text-sm font-extrabold text-[#000365]">Catálogo</div>
                      <div className="text-[11px] text-slate-500">Lun-Dom · 7:00 AM - 10:00 PM</div>
                    </div>
                    {[
                      { id: 'TODOS', label: 'Todos' },
                      { id: 'GLP_10KG', label: 'Balones 10 kg' },
                      { id: 'GLP_15KG', label: 'Balones 15 kg' },
                      { id: 'GLP_45KG', label: 'Cilindros 45 kg' },
                      { id: 'VALVULA_ACCESORIO', label: 'Válvulas y Accesorios' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setFiltroTipoGas(cat.id)}
                        className={`w-full text-left px-3 py-2.5 text-[13px] transition cursor-pointer border-l-[3px] ${
                          filtroTipoGas === cat.id
                            ? 'border-[#000365] bg-slate-100 font-bold text-[#000365]'
                            : 'border-transparent text-slate-600 hover:bg-slate-50 hover:text-[#000365] font-medium'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* Filtro de marca sutil */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div className="px-3 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
                      Marcas
                    </div>
                    <div className="flex flex-wrap gap-1.5 px-2">
                      {['TODAS', 'Solgas', 'Primax Gas', 'Zeta Gas', 'Llama Gas', 'RappiGas'].map((marca) => (
                        <button
                          key={marca}
                          type="button"
                          onClick={() => setFiltroMarca(marca)}
                          className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition cursor-pointer ${
                            filtroMarca === marca
                              ? 'border-[#000365] bg-[#000365] text-white'
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
                          }`}
                        >
                          {marca}
                        </button>
                      ))}
                    </div>
                  </div>
                </aside>

                {/* COLUMNA DERECHA UNIFICADA: Portada + Buscador + Barra Info + Productos */}
                <div className="lg:col-span-9 space-y-3.5 lg:space-y-4">
                  {/* Portada horizontal */}
                  <div className="relative w-full h-36 sm:h-44 lg:h-48 rounded-2xl overflow-hidden border border-slate-200 bg-gradient-to-r from-[#000365] via-[#000480] to-[#1456B8]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/assets/img/work/work-img2.png"
                      alt={distribuidoraSeleccionada?.nombreComercial || 'RappiGas Delivery'}
                      className="w-full h-full object-cover object-[50%_22%] opacity-85"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
                    {/* Botón flotante volver al mapa (SOLO MÓVIL) */}
                    <button
                      type="button"
                      onClick={() => setVistaPrincipal('mapa')}
                      aria-label="Volver al mapa de distribuidores"
                      className="lg:hidden absolute top-3 left-3 size-9 rounded-full bg-white/95 backdrop-blur-xs text-black shadow-md flex items-center justify-center active:scale-95 transition cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4 rotate-180" />
                    </button>
                    <div className="absolute top-3 right-3 px-2.5 lg:px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#000365] text-[10.5px] lg:text-[11px] font-extrabold shadow-sm inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Autorizado</span>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-white">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-emerald-500 text-white px-2.5 py-0.5 rounded-full shadow-xs">
                        <span className="w-1.5 h-1.5 rounded-full bg-white" />
                        Abierto ahora · {distribuidoraSeleccionada?.tiempoMin || 20}-{distribuidoraSeleccionada?.tiempoMax || 30} min
                      </span>
                    </div>
                  </div>

                  {/* CABECERA COMPACTA DE TIENDA + FILTROS HORIZONTALES (SOLO MÓVIL < lg) */}
                  <div className="lg:hidden space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="text-[19px] font-black text-[#000365] leading-tight tracking-tight truncate">
                          {distribuidoraSeleccionada?.nombreComercial || `Solgas Express ${distritoSeleccionado}`}
                        </h2>
                        <p className="text-[11.5px] text-slate-500 truncate mt-0.5">
                          {distribuidoraSeleccionada?.direccionFiscal || `Distrito de ${distritoSeleccionado}, ${provinciaSeleccionada}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setVistaPrincipal('mapa')}
                        className="h-8 px-3 rounded-full bg-slate-100 hover:bg-slate-200 text-[#000365] text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        Cambiar
                      </button>
                    </div>

                    {/* Resumen rápido estilo Uber Eats */}
                    <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70 py-2 text-center">
                      <div className="px-1">
                        <div className="text-[12px] font-extrabold text-[#000365]">S/ 0.00</div>
                        <div className="text-[10px] text-slate-500">Envío</div>
                      </div>
                      <div className="px-1">
                        <div className="text-[12px] font-extrabold text-[#000365]">
                          {distribuidoraSeleccionada?.tiempoMin || 20}-{distribuidoraSeleccionada?.tiempoMax || 30} min
                        </div>
                        <div className="text-[10px] text-slate-500">Entrega</div>
                      </div>
                      <div className="px-1">
                        <div className="text-[12px] font-extrabold text-emerald-700">10 kg</div>
                        <div className="text-[10px] text-slate-500">Peso exacto</div>
                      </div>
                    </div>

                    {/* Categorías en tabs horizontales deslizables */}
                    <div className="flex gap-1.5 overflow-x-auto pb-0.5 -mx-3 px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {[
                        { id: 'TODOS', label: 'Todos' },
                        { id: 'GLP_10KG', label: '10 kg' },
                        { id: 'GLP_15KG', label: '15 kg' },
                        { id: 'GLP_45KG', label: '45 kg' },
                        { id: 'VALVULA_ACCESORIO', label: 'Accesorios' },
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setFiltroTipoGas(cat.id)}
                          className={`h-8 px-3.5 rounded-full text-[12px] font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
                            filtroTipoGas === cat.id
                              ? 'bg-black text-white shadow-xs'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    {/* Marcas en chips horizontales deslizables */}
                    <div className="flex gap-1.5 overflow-x-auto pb-0.5 -mx-3 px-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {['TODAS', 'Solgas', 'Primax Gas', 'Zeta Gas', 'Llama Gas', 'RappiGas'].map((marca) => (
                        <button
                          key={marca}
                          type="button"
                          onClick={() => setFiltroMarca(marca)}
                          className={`h-7 px-3 rounded-full text-[11px] font-semibold whitespace-nowrap shrink-0 border transition cursor-pointer ${
                            filtroMarca === marca
                              ? 'border-[#000365] bg-[#000365] text-white'
                              : 'border-slate-200 bg-white text-slate-600'
                          }`}
                        >
                          {marca}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Buscador pill alineado a la derecha */}
                  <div className="flex justify-end">
                    <div className="relative w-full sm:w-80">
                      <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={busquedaTexto}
                        onChange={(e) => setBusquedaTexto(e.target.value)}
                        placeholder={`Buscar en ${distribuidoraSeleccionada?.nombreComercial || 'la tienda'}...`}
                        className="w-full h-10 pl-10 pr-8 rounded-full bg-slate-100 hover:bg-slate-200/70 focus:bg-white border border-transparent focus:border-slate-300 text-xs font-medium text-slate-900 placeholder:text-slate-500 focus:outline-hidden transition"
                      />
                      {busquedaTexto && (
                        <button
                          type="button"
                          onClick={() => setBusquedaTexto('')}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-900 text-xs font-bold cursor-pointer"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Barra horizontal de delivery / tiempo (SOLO LAPTOP >= lg) */}
                  <div className="hidden lg:flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-2.5 bg-white">
                    <div className="inline-flex items-center rounded-full bg-slate-100 p-1 text-xs font-bold">
                      <span className="px-3.5 py-1 rounded-full bg-white text-[#000365] shadow-2xs">
                        Delivery
                      </span>
                      <span className="px-3.5 py-1 text-slate-500">
                        Balanza en puerta
                      </span>
                    </div>

                    <div className="flex items-center gap-6 text-xs">
                      <div className="text-center pr-6 border-r border-slate-200">
                        <div className="font-extrabold text-[#000365]">S/ 0.00</div>
                        <div className="text-[10.5px] text-slate-500">Costo de envío</div>
                      </div>
                      <div className="text-center">
                        <div className="font-extrabold text-[#000365]">
                          {distribuidoraSeleccionada?.tiempoMin || 20}-{distribuidoraSeleccionada?.tiempoMax || 30} min
                        </div>
                        <div className="text-[10.5px] text-slate-500">Entrega estimada</div>
                      </div>
                    </div>
                  </div>

                  {/* Título de sección + Grid 2 columnas de productos */}
                  <div className="flex items-baseline justify-between gap-2 pt-2">
                    <h3 className="text-xl font-black text-[#000365] tracking-tight">
                      {filtroTipoGas === 'TODOS'
                        ? 'Todos los productos'
                        : filtroTipoGas === 'GLP_10KG'
                        ? 'Balones 10 kg'
                        : filtroTipoGas === 'GLP_15KG'
                        ? 'Balones 15 kg'
                        : filtroTipoGas === 'GLP_45KG'
                        ? 'Cilindros 45 kg'
                        : 'Válvulas y Accesorios'}
                    </h3>
                    <span className="text-xs text-slate-500 font-medium">
                      {productosFiltrados.length} productos
                    </span>
                  </div>

                  <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${totalItems > 0 ? 'pb-28 md:pb-2' : 'pb-20 md:pb-2'}`}>
                    {cargandoProductos && (
                      <div className="col-span-full py-10 text-center text-xs font-semibold text-slate-500 animate-pulse">
                        Cargando catálogo real de {distribuidoraSeleccionada?.nombreComercial || 'la distribuidora'}...
                      </div>
                    )}
                    {!cargandoProductos && productosFiltrados.length === 0 && (
                      <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-10 px-4 text-center space-y-2">
                        <p className="text-sm font-bold text-[#000365]">
                          Esta distribuidora aún no tiene productos publicados con estos filtros.
                        </p>
                        <p className="text-xs text-slate-500">
                          Prueba cambiando los filtros o elige otra distribuidora en el mapa.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setFiltroTipoGas('TODOS');
                            setFiltroMarca('TODAS');
                            setBusquedaTexto('');
                            setVistaPrincipal('mapa');
                          }}
                          className="mt-2 h-9 px-4 rounded-full bg-[#000365] text-white text-xs font-bold cursor-pointer"
                        >
                          Elegir otra distribuidora
                        </button>
                      </div>
                    )}
                    {!cargandoProductos && productosFiltrados.map((prod) => {
                      const cantidadEnCarrito = carrito[prod.publicId] || 0;

                      return (
                        <div
                          key={prod.publicId}
                          onClick={() => setProductoFichaModal(prod)}
                          className={`bg-white rounded-xl border transition-all duration-200 flex items-stretch justify-between gap-3 p-3.5 cursor-pointer group ${
                            cantidadEnCarrito > 0
                              ? 'border-primary ring-1 ring-primary/25 shadow-sm'
                              : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
                          }`}
                        >
                          {/* Texto izquierdo */}
                          <div className="flex-1 min-w-0 flex flex-col justify-between gap-2 py-0.5">
                            <div className="space-y-1">
                              <h4 className="font-bold text-[14.5px] text-[#000365] leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                                {prod.nombre}
                              </h4>
                              <div className="text-[13.5px] font-bold text-slate-900 font-mono">
                                S/ {prod.precio.toFixed(2)}
                              </div>
                              <p className="text-[12px] text-slate-500 line-clamp-2 leading-relaxed">
                                {prod.descripcion}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 text-[10.5px]">
                              <span className="font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                +{prod.puntos} pts
                              </span>
                              <span className="text-slate-400 font-medium truncate">
                                {prod.marca}
                              </span>
                            </div>
                          </div>

                          {/* Imagen derecha + botón circular "+" estilo Uber Eats */}
                          <div className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center p-2 overflow-hidden">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={prod.imagenUrl}
                              alt={prod.nombre}
                              className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = '/products/balon-10kg-premium.png';
                              }}
                            />

                            {cantidadEnCarrito > 0 ? (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-full px-1.5 py-1 shadow-md"
                              >
                                <button
                                  type="button"
                                  onClick={() => modificarCantidad(prod.publicId, -1)}
                                  className="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 text-[#000365] flex items-center justify-center cursor-pointer"
                                  aria-label="Quitar uno"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-xs font-black text-[#000365] min-w-[14px] text-center">
                                  {cantidadEnCarrito}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => modificarCantidad(prod.publicId, 1)}
                                  className="w-6 h-6 rounded-full bg-primary hover:opacity-90 text-primary-foreground flex items-center justify-center cursor-pointer"
                                  aria-label="Agregar uno"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  modificarCantidad(prod.publicId, 1);
                                }}
                                aria-label={`Agregar ${prod.nombre}`}
                                className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white hover:bg-primary text-[#000365] hover:text-primary-foreground border border-slate-200 shadow-md flex items-center justify-center transition cursor-pointer"
                              >
                                <Plus className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Barra inferior de pedido flotante cuando hay productos (siempre arriba del BottomNav móvil) */}
                  {totalItems > 0 && (
                    <div
                      className={`fixed inset-x-3 z-[60] md:sticky md:bottom-4 md:inset-x-auto md:z-30 md:pt-2 ${
                        esRutaCliente ? 'bottom-[76px]' : 'bottom-3'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setDrawerCarritoAbierto(true)}
                        className="w-full h-12 px-5 rounded-xl bg-primary hover:opacity-90 text-primary-foreground shadow-2xl flex items-center justify-between gap-3 cursor-pointer transition"
                      >
                        <span className="inline-flex items-center gap-2.5 text-sm font-bold">
                          <span className="w-6 h-6 rounded-md bg-white/20 text-xs font-black flex items-center justify-center">
                            {totalItems}
                          </span>
                          <span>
                            {estaAutenticado && usuario?.rol === 'CLIENTE'
                              ? 'Ir a Mi Carrito / Checkout'
                              : 'Ver resumen y confirmar pedido'}
                          </span>
                        </span>
                        <span className="text-sm font-black font-mono">
                          S/ {totalFinal.toFixed(2)} →
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            </>
          )}

          {/* Mantener carrito lateral deshabilitado en modo Uber Eats (reemplazado por barra flotante) */}
          {false && (
          <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-4">
            {productosFiltrados.map((prod) => {
              const cantidadEnCarrito = carrito[prod.publicId] || 0;

              return (
                <div
                  key={prod.publicId}
                  className={`catalogo-product-card bg-white rounded-2xl border transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1.5 flex flex-col justify-between overflow-hidden group ${
                    cantidadEnCarrito > 0
                      ? 'border-primary ring-2 ring-primary/25'
                      : 'border-slate-200/90 hover:border-primary/50'
                  }`}
                >
                  {/* Contenido Superior Clickeable para abrir la Ficha Técnica */}
                  <div
                    onClick={() => setProductoFichaModal(prod)}
                    className="p-4 sm:p-4.5 space-y-2.5 block cursor-pointer group flex-1"
                  >
                    {/* Cabecera de la Tarjeta */}
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs truncate">
                        {prod.marca}
                      </span>

                      <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100 shrink-0">
                        {prod.norma}
                      </span>
                    </div>

                    {/* Contenedor de Imagen con Fondo Gradiente y Hover Zoom */}
                    <div className="w-full h-40 sm:h-44 bg-gradient-to-b from-slate-50 to-slate-100/70 rounded-xl p-3 flex items-center justify-center border border-slate-100/90 overflow-hidden relative shadow-inner">
                      {prod.destacado && (
                        <div className="absolute top-2 left-2 z-10 flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 via-amber-600 to-orange-500 text-white text-[9px] font-black shadow-md border border-amber-300 uppercase tracking-wider animate-in fade-in">
                          <Sparkles className="w-2.5 h-2.5 fill-white text-white" />
                          <span>{prod.tag}</span>
                        </div>
                      )}

                      {/* Badge de Balanza Digital */}
                      <div className="absolute bottom-2 right-2 z-10 flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-xs text-slate-700 text-[9px] font-bold shadow-xs border border-slate-200">
                        <Scale className="w-2.5 h-2.5 text-primary" />
                        <span>Balanza Digital</span>
                      </div>

                      <img
                        src={prod.imagenUrl}
                        alt={prod.nombre}
                        className="max-h-full max-w-full object-contain filter drop-shadow-md group-hover:scale-108 transition-transform duration-300 ease-out"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = '/products/balon-10kg-premium.png';
                        }}
                      />
                    </div>

                    {/* Nombre y Descripción */}
                    <div className="pt-0.5 space-y-1">
                      <h3
                        className="card-title font-black text-sm text-[#03246b] line-clamp-1 group-hover:text-primary transition-colors"
                        title={prod.nombre}
                      >
                        {prod.nombre}
                      </h3>
                      <p className="card-desc text-xs text-slate-500 line-clamp-2 leading-relaxed min-h-[32px]">
                        {prod.descripcion}
                      </p>
                    </div>

                    {/* Distribuidor que Vende este Balón */}
                    <div className="flex items-center gap-1.5 p-1.5 rounded-lg bg-primary/10 border border-primary/25 text-[10px]">
                      <Store className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span className="text-primary font-bold shrink-0">Vende:</span>
                      <span className="font-extrabold text-slate-900 truncate" title={distribuidoraSeleccionada?.nombreComercial}>
                        {distribuidoraSeleccionada?.nombreComercial || 'Solgas Express'}
                      </span>
                    </div>

                    {/* Chips de Seguridad Osinergmin */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5 text-[10px]">
                      <span className="font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center gap-1">
                        <Check className="w-2.5 h-2.5 text-emerald-600" />
                        {prod.garantia}
                      </span>
                      <span className="font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                        ⚡ {distribuidoraSeleccionada?.tiempoMin || 20}-{distribuidoraSeleccionada?.tiempoMax || 30} min
                      </span>
                    </div>
                  </div>

                  {/* Pie con Costo en Soles, Puntos RappiGas y Botón de Pedido */}
                  <div className="p-3.5 bg-gradient-to-b from-slate-50/80 to-slate-100/50 border-t border-slate-100/90 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block leading-none">
                          Precio Oficial:
                        </span>
                        <div className="flex items-baseline gap-1 mt-1">
                          <span className="text-lg font-black text-primary font-mono tracking-tight leading-none">
                            S/ {prod.precio.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      {/* Bonus de Puntos */}
                      <div className="text-right">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block leading-none">
                          Puntos:
                        </span>
                        <span className="inline-flex items-center gap-0.5 text-xs font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 mt-1">
                          +{prod.puntos} PTS
                        </span>
                      </div>
                    </div>

                    {/* Acciones de Tarjeta: Incrementar o Agregar */}
                    <div className="flex items-center gap-2 pt-0.5">
                      {cantidadEnCarrito > 0 ? (
                        <div className="flex-1 flex items-center justify-between bg-white border border-orange-400 rounded-xl px-2 py-1 shadow-xs">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              modificarCantidad(prod.publicId, -1);
                            }}
                            className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center justify-center transition cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>

                          <div className="text-center">
                            <span className="font-black text-xs text-slate-900 block leading-none">
                              {cantidadEnCarrito} en pedido
                            </span>
                            <span className="text-[10px] text-orange-600 font-bold font-mono">
                              S/ {(prod.precio * cantidadEnCarrito).toFixed(2)}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              modificarCantidad(prod.publicId, 1);
                            }}
                            className="w-6 h-6 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold flex items-center justify-center transition cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            modificarCantidad(prod.publicId, 1);
                          }}
                          className="flex-1 py-2 px-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-xs shadow-sm hover:shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Pedir Balón
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setProductoFichaModal(prod)}
                        title="Ver Ficha Técnica"
                        className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 transition cursor-pointer shrink-0"
                      >
                        <Info className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Comparativa Educativa de Válvulas */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <h3 className="font-black text-slate-900 text-sm sm:text-base">
                Guía Técnica: ¿Cuál es la válvula recomendada para tu cocina?
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2">
                <div className="flex items-center gap-2 font-bold text-emerald-900">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span>Válvula Click-On Premium (Recomendada por Osinergmin)</span>
                </div>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  Se conecta a presión en 1 solo movimiento sin herramientas. Incorpora corte automático instantáneo si la manguera se desprende, evitando fugas de gas.
                </p>
                <div className="text-[10px] font-bold text-emerald-700 bg-emerald-100/70 p-2 rounded-lg">
                  ✓ 100% Hermética • Cero herramientas • Corte automático
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-800">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
                  <span>Válvula de Rosca Tradicional (Universal 7/8" POL)</span>
                </div>
                <p className="text-slate-600 leading-relaxed text-[11px]">
                  La rosca universal presente en hogares peruanos convencionales. Requiere ajuste manual. Nuestros repartidores verifican con detector de burbujas en tu puerta.
                </p>
                <div className="text-[10px] font-bold text-slate-700 bg-slate-200/70 p-2 rounded-lg">
                  ✓ Compatible con regulador roscado • Sello de fábrica
                </div>
              </div>
            </div>
          </div>
          </>
          )}
        </div>

        {/* COLUMNA DERECHA: RESUMEN DEL PEDIDO (solo cuando se usa layout antiguo) */}
        {false && (
        <div className="lg:col-span-4 xl:col-span-4 space-y-4 lg:sticky lg:top-[115px] xl:top-[120px] self-start z-20">
          <div className="bg-gradient-to-b from-orange-50/80 via-amber-50/30 to-white rounded-2xl border-2 border-orange-300/80 shadow-lg p-4 sm:p-5 space-y-3.5 max-h-[calc(100vh-140px)] overflow-y-auto">
            {/* Header Distintivo de Resumen */}
            <div className="bg-gradient-to-r from-[#00035C] via-[#000480] to-[#000599] -mx-4 -mt-4 sm:-mx-5 sm:-mt-5 p-4 rounded-t-2xl text-white flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/20 shadow-inner">
                  <ShoppingBag className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="font-black text-white text-xs sm:text-sm leading-tight flex items-center gap-1.5">
                    Resumen del Pedido
                  </h2>
                  <p className="text-[10px] text-orange-100 leading-none mt-0.5">
                    Despacho Exprés RappiGas
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-black text-amber-950 bg-amber-300 px-2.5 py-1 rounded-lg shadow-xs font-mono">
                {totalItems} {totalItems === 1 ? 'balón' : 'balones'}
              </span>
            </div>

            {/* Distribuidor Asignado en el Resumen */}
            <div className="p-2.5 bg-orange-50/70 rounded-xl border border-orange-200/80 space-y-1 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-black uppercase text-orange-800 tracking-wider">
                  Distribuidor que te vende:
                </span>
                <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                  Osinergmin
                </span>
              </div>
              <p className="font-black text-slate-900 text-xs truncate">
                🏪 {distribuidoraSeleccionada?.nombreComercial || 'Solgas Express'}
              </p>
              <div className="flex items-center justify-between text-[10px] text-slate-600">
                <span>RUC: {distribuidoraSeleccionada?.ruc || '20609876543'}</span>
                <span className="font-bold text-emerald-700">⚡ {distribuidoraSeleccionada?.tiempoMin || 20}-{distribuidoraSeleccionada?.tiempoMax || 30} min</span>
              </div>
            </div>

            {/* Lista de Items en el Resumen */}
            {totalItems === 0 ? (
              <div className="p-5 text-center space-y-2 border border-dashed border-orange-200 rounded-xl bg-white/90 shadow-2xs">
                <ShoppingBag className="w-8 h-8 text-orange-300 mx-auto" />
                <p className="text-xs font-bold text-slate-700">Tu pedido está vacío</p>
                <p className="text-[11px] text-slate-400">
                  Haz clic en "Pedir Balón" en el catálogo para agregarlo a tu resumen.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-xl p-2.5 border border-orange-100 shadow-2xs divide-y divide-slate-100 max-h-56 overflow-y-auto pr-1 space-y-1">
                {Object.entries(carrito).map(([id, cant]) => {
                  const prod = productosDisponibles.find((p) => p.publicId === id);
                  if (!prod) return null;

                  return (
                    <div key={id} className="pt-2 pb-2 flex items-center justify-between text-xs gap-2">
                      <div className="min-w-0 pr-1 flex-1">
                        <p className="font-black text-slate-900 truncate text-[11px]" title={prod.nombre}>
                          {prod.nombre}
                        </p>
                        <span className="text-[10px] text-slate-500 font-mono">
                          S/ {prod.precio.toFixed(2)} c/u
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => modificarCantidad(id, -1)}
                          className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center justify-center transition cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-black text-xs w-4 text-center text-slate-900">
                          {cant}
                        </span>
                        <button
                          type="button"
                          onClick={() => modificarCantidad(id, 1)}
                          className="w-6 h-6 rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold flex items-center justify-center transition cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Cupón de Descuento */}
            <form onSubmit={handleAplicarCupon} className="flex gap-1.5 pt-2 border-t border-slate-100">
              <input
                type="text"
                value={codigoCupon}
                onChange={(e) => setCodigoCupon(e.target.value)}
                placeholder="Cupón (ej. GASPRIMERO)"
                className="flex-1 px-3 py-1.5 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-orange-500 uppercase font-mono"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shrink-0 transition cursor-pointer"
              >
                Aplicar
              </button>
            </form>

            {cuponAplicado && (
              <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center justify-between text-[11px] text-emerald-800">
                <span>Cupón <strong>{cuponAplicado}</strong> aplicado (-S/ 5.00)</span>
                <button
                  type="button"
                  onClick={() => {
                    setCuponAplicado(null);
                    setDescuentoCupon(0);
                  }}
                  className="text-emerald-950 font-bold hover:underline cursor-pointer"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Desglose de Precios */}
            <div className="space-y-1.5 text-xs p-3 bg-white/90 rounded-xl border border-orange-100 shadow-2xs">
              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>Subtotal balones:</span>
                <span className="font-mono">S/ {subtotal.toFixed(2)}</span>
              </div>
              {descuentoCupon > 0 && (
                <div className="flex justify-between text-emerald-600 text-[11px] font-bold">
                  <span>Descuento cupón:</span>
                  <span className="font-mono">-S/ {descuentoCupon.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>Delivery express:</span>
                <span className="font-bold text-emerald-600">GRATIS</span>
              </div>
              <div className="flex justify-between text-slate-900 text-sm font-black pt-1.5 border-t border-slate-200">
                <span>Total a Pagar:</span>
                <span className="text-orange-600 font-mono text-base">S/ {totalFinal.toFixed(2)}</span>
              </div>
            </div>

            {/* Puntos Ganables */}
            {puntosTotales > 0 && (
              <div className="p-2.5 bg-gradient-to-r from-amber-50 to-yellow-50 rounded-xl border border-amber-200 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-amber-900 font-bold">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  <span>Puntos a ganar:</span>
                </div>
                <span className="font-black text-amber-950 font-mono bg-white/80 px-2 py-0.5 rounded border border-amber-200">
                  +{puntosTotales} PTS
                </span>
              </div>
            )}

            {/* Formas de Pago Contra Entrega */}
            <div className="space-y-1.5 pt-1 border-t border-slate-100">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                Forma de Pago Contra Entrega:
              </span>
              <div className="grid grid-cols-2 gap-1 text-[11px]">
                {[
                  { id: 'YAPE', label: '🟣 Yape' },
                  { id: 'PLIN', label: '🔵 Plin' },
                  { id: 'EFECTIVO', label: '💵 Efectivo' },
                  { id: 'TARJETA', label: '💳 POS Tarjeta' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMetodoPago(m.id as any)}
                    className={`p-1.5 rounded-lg border font-bold text-center transition cursor-pointer text-[10px] ${
                      metodoPago === m.id
                        ? 'border-primary bg-primary/10 text-primary shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Invitación a Crear Cuenta para acumular puntos si no está logeado */}
            {!estaAutenticado && (
              <div className="p-2.5 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200/80 rounded-xl flex items-center justify-between text-[11px] gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Sparkles className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                  <span className="text-slate-700 font-medium truncate">
                    ¿Quieres acumular los <strong className="text-orange-700">+{puntosTotales} pts</strong> de este pedido?
                  </span>
                </div>
                <Link
                  href="/auth/login?modo=registro"
                  className="font-black text-orange-700 hover:text-orange-900 underline shrink-0 whitespace-nowrap"
                >
                  Crear cuenta gratis
                </Link>
              </div>
            )}

            {/* Botón Principal de Confirmación */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleProcederCheckout}
                disabled={totalItems === 0}
                className="w-full py-2.5 bg-primary hover:opacity-90 disabled:opacity-50 text-primary-foreground rounded-xl font-black text-xs shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Truck className="w-4 h-4" />
                <span>
                  {estaAutenticado && usuario?.rol === 'CLIENTE'
                    ? 'Ir a Mi Carrito / Checkout'
                    : 'Confirmar Pedido Express'}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <Link
                href="/cliente/tienda"
                className="w-full py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-[11px] transition flex items-center justify-center gap-1 text-center"
              >
                Abrir Tienda Completa de Cliente
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
        )}
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* 4. BARRA FLOTANTE MÓVIL (VISIBLE SOLO EN PANTALLAS PEQUEÑAS)          */}
      {/* --------------------------------------------------------------------- */}
      {totalItems > 0 && (
        <div className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-md px-3 animate-in slide-in-from-bottom-5">
          <div className="bg-slate-900/95 backdrop-blur-md text-white rounded-2xl p-3 shadow-2xl border border-slate-700 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xs text-white">
                  {totalItems} {totalItems === 1 ? 'balón' : 'balones'}
                </span>
                <span className="text-[10px] font-bold text-amber-300 bg-amber-400/20 px-1.5 py-0.2 rounded-full">
                  +{puntosTotales} PTS
                </span>
              </div>
              <span className="text-base font-black text-orange-400 font-mono block leading-tight">
                S/ {totalFinal.toFixed(2)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleProcederCheckout}
              className="py-2 px-3.5 bg-primary hover:opacity-90 text-primary-foreground font-black text-xs rounded-xl shadow-md transition flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>
                {estaAutenticado && usuario?.rol === 'CLIENTE'
                  ? 'Ir a Mi Carrito'
                  : 'Pedir Express'}
              </span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* 5. MODAL DE FICHA TÉCNICA DEL BALÓN                                   */}
      {/* --------------------------------------------------------------------- */}
      {productoFichaModal && (
        <div className="fixed inset-0 z-[1050] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden p-5 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-black uppercase text-primary tracking-wider">
                  Ficha Técnica Oficial • {productoFichaModal.norma}
                </span>
                <h3 className="font-black text-slate-900 text-base leading-snug">
                  {productoFichaModal.nombre}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setProductoFichaModal(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="w-full h-44 bg-gradient-to-b from-slate-50 to-slate-100 rounded-xl p-4 flex items-center justify-center border border-slate-100 relative">
              <img
                src={productoFichaModal.imagenUrl}
                alt={productoFichaModal.nombre}
                className="max-h-full max-w-full object-contain filter drop-shadow-md"
              />
              <div className="absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-md bg-white text-slate-800 text-[10px] font-bold border border-slate-200 shadow-xs">
                <Award className="w-3 h-3 text-primary" />
                <span>{productoFichaModal.marca}</span>
              </div>
            </div>

            {/* Identificación del Distribuidor que Atiende */}
            <div className="p-3 bg-primary/10 rounded-xl border border-primary/25 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-black uppercase tracking-wider text-primary">
                  Distribuidor Oficial que Despacha:
                </span>
                <span className="text-[9px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                  Activo
                </span>
              </div>
              <p className="font-black text-slate-900 text-xs">
                🏪 {distribuidoraSeleccionada?.nombreComercial || 'Solgas Express'}
              </p>
              <div className="flex items-center justify-between text-[10px] text-slate-600">
                <span>RUC: {distribuidoraSeleccionada?.ruc || '20609876543'}</span>
                <span className="text-emerald-700 font-bold">⚡ {distribuidoraSeleccionada?.tiempoMin || 20}-{distribuidoraSeleccionada?.tiempoMax || 30} min</span>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 uppercase text-[10px] tracking-wider text-slate-400">
                Especificaciones Certificadas:
              </h4>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[9px] font-bold uppercase">Capacidad Neta:</span>
                  <span className="font-bold text-slate-800">{productoFichaModal.especificaciones.capacidad}</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[9px] font-bold uppercase">Tara Cilindro:</span>
                  <span className="font-bold text-slate-800">{productoFichaModal.especificaciones.taraPromedio}</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[9px] font-bold uppercase">Válvula:</span>
                  <span className="font-bold text-slate-800">{productoFichaModal.especificaciones.valvula}</span>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[9px] font-bold uppercase">Certificación:</span>
                  <span className="font-bold text-slate-800">{productoFichaModal.especificaciones.certificacion}</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Precio Oficial:</span>
                <span className="text-xl font-black text-primary font-mono">
                  S/ {productoFichaModal.precio.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    modificarCantidad(productoFichaModal.publicId, 1);
                    setProductoFichaModal(null);
                  }}
                  className="py-2.5 px-4 bg-primary hover:opacity-90 text-primary-foreground rounded-xl font-extrabold text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Agregar al Pedido
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* 6. MODAL DE REGISTRO LIMPIO (ESTILO UBER EATS / RAPPI)                */}
      {/* --------------------------------------------------------------------- */}
      {modalCheckoutAbierto && (
        <div
          className="fixed inset-0 z-[1150] bg-black/55 backdrop-blur-[3px] flex items-center justify-center p-4"
          onClick={() => {
            setModalCheckoutAbierto(false);
            setMostrarFormInvitado(false);
          }}
        >
          <div
            className="relative bg-white rounded-3xl shadow-2xl max-w-[400px] w-full max-h-[90vh] overflow-y-auto px-7 py-7 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Botón cerrar discreto */}
            <button
              type="button"
              onClick={() => {
                setModalCheckoutAbierto(false);
                setMostrarFormInvitado(false);
              }}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 hover:text-[#000365] flex items-center justify-center text-sm font-semibold transition cursor-pointer"
              aria-label="Cerrar"
            >
              ✕
            </button>

            {!mostrarFormInvitado ? (
              <div className="space-y-5">
                {/* Logo + Título centrado */}
                <div className="text-center space-y-3 pt-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/img/logo/Logo_rappi_gas.png"
                    alt="RappiGas"
                    className="h-9 w-auto mx-auto object-contain"
                  />
                  <div className="space-y-1.5">
                    <h3 className="text-[22px] font-extrabold text-[#000365] tracking-tight leading-tight">
                      Regístrate para continuar
                    </h3>
                    <p className="text-[13px] text-slate-500 leading-relaxed max-w-[300px] mx-auto">
                      Para acumular <strong className="text-[#FF5722]">+{puntosTotales} pts</strong> y canjear premios necesitas una cuenta.
                    </p>
                  </div>
                </div>

                {/* Resumen compacto en una sola píldora */}
                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[12px]">
                  <span className="font-semibold text-[#000365] truncate">
                    {distribuidoraSeleccionada?.nombreComercial || `Distribuidor ${distritoSeleccionado}`}
                  </span>
                  <span className="text-slate-600 font-bold whitespace-nowrap shrink-0 font-mono">
                    S/ {totalFinal.toFixed(2)}
                  </span>
                </div>

                {/* Botones estilo Uber Eats / Rappi */}
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleIrARegistro}
                    className="w-full h-12 rounded-xl bg-[#000365] hover:bg-[#000480] text-white font-bold text-[14px] transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Crear cuenta gratis</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleIrALogin}
                    className="w-full h-12 rounded-xl bg-white hover:bg-slate-50 text-[#000365] border border-slate-300 font-bold text-[14px] transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Iniciar sesión</span>
                  </button>
                </div>

                {/* Separador limpio "o" */}
                <div className="relative flex items-center justify-center py-0.5">
                  <span className="w-full border-t border-slate-200" />
                  <span className="absolute bg-white px-3 text-[11px] font-medium text-slate-400">
                    o
                  </span>
                </div>

                {/* Opción discreta de invitado */}
                <button
                  type="button"
                  onClick={() => setMostrarFormInvitado(true)}
                  className="w-full h-10 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-semibold text-[12.5px] transition cursor-pointer"
                >
                  Continuar como invitado (sin puntos)
                </button>

                <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                  Conservamos tu carrito y tu distribuidor elegido automáticamente.
                </p>
              </div>
            ) : pedidoExitoso ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="font-black text-slate-900 text-lg">¡Pedido listo para confirmar!</h4>
                <p className="text-xs text-slate-600 max-w-xs mx-auto">
                  Abrimos WhatsApp con todo el detalle para <strong>{distribuidoraSeleccionada?.nombreComercial}</strong>. Envía el mensaje para que asignen tu repartidor con balanza digital.
                </p>
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-950 font-medium">
                  Pedido como invitado sin puntos. <strong>Regístrate</strong> en tu próxima compra para acumular y canjear premios.
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 font-mono text-xs">
                  Total contra entrega: <strong>S/ {totalFinal.toFixed(2)}</strong> ({metodoPago})
                </div>
                <div className="flex flex-col gap-2 pt-1">
                  {ultimoWhatsappUrl && (
                    <a
                      href={ultimoWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs transition inline-flex items-center justify-center gap-2"
                    >
                      Abrir WhatsApp con mi pedido
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setModalCheckoutAbierto(false);
                      setPedidoExitoso(false);
                      setCarrito({});
                    }}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition cursor-pointer"
                  >
                    Cerrar y vaciar carrito
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmarPedido} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tu Nombre Completo:</label>
                  <input
                    type="text"
                    required
                    value={nombreCliente}
                    onChange={(e) => setNombreCliente(e.target.value)}
                    placeholder="Ej. Carlos Mendoza"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-orange-500 font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Teléfono Celular (aquí se guardan tus puntos):
                  </label>
                  <input
                    type="tel"
                    required
                    value={telefonoCliente}
                    onChange={(e) => setTelefonoCliente(e.target.value)}
                    placeholder="Ej. 987 654 321"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-orange-500 font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Dirección de Entrega (
                    {distritoSeleccionado === provinciaSeleccionada
                      ? distritoSeleccionado
                      : `${distritoSeleccionado}, ${provinciaSeleccionada}`}
                    ):
                  </label>
                  <input
                    type="text"
                    required
                    value={direccionExacta}
                    onChange={(e) => setDireccionExacta(e.target.value)}
                    placeholder="Ej. Av. Antúnez de Mayolo 1234, Dpto 402"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-orange-500 font-semibold"
                  />
                </div>

                {/* Forma de Pago */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700 block">Forma de Pago Contra Entrega:</label>
                  <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                    {[
                      { id: 'YAPE', label: '🟣 Yape' },
                      { id: 'PLIN', label: '🔵 Plin' },
                      { id: 'EFECTIVO', label: '💵 Efectivo' },
                      { id: 'TARJETA', label: '💳 POS Tarjeta' },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMetodoPago(m.id as any)}
                        className={`p-2 rounded-xl border font-bold text-center transition cursor-pointer ${
                          metodoPago === m.id
                            ? 'border-primary bg-primary/10 text-primary shadow-2xs'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                  <span className="text-slate-600 font-semibold">Total a pagar:</span>
                  <span className="font-black text-primary text-base font-mono">
                    S/ {totalFinal.toFixed(2)}
                  </span>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-primary hover:opacity-90 text-primary-foreground font-black rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Truck className="w-4 h-4" />
                  Confirmar y Despachar a Mi Domicilio
                </button>

                {/* Alternativa para Clientes Registrados */}
                <div className="pt-2 text-center border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setMostrarFormInvitado(false)}
                    className="text-[11px] text-[#000365] hover:text-[#FF5722] font-semibold underline cursor-pointer"
                  >
                    ← Volver para registrarme y ganar +{puntosTotales} pts
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* --------------------------------------------------------------------- */}
      {/* 7. DRAWER / SHEET DE PEDIDO Y CHECKOUT (ESTILO DIDI FOOD EN MÓVIL)    */}
      {/* --------------------------------------------------------------------- */}
      {drawerCarritoAbierto && (
        <div
          className="fixed inset-0 z-[1250] bg-black/55 backdrop-blur-[2px] flex justify-end"
          onClick={() => setDrawerCarritoAbierto(false)}
        >
          <aside
            className="w-full md:max-w-md h-[100dvh] bg-[#f5f6f8] md:bg-white shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom md:slide-in-from-right duration-200"
            onClick={(e) => e.stopPropagation()}
            aria-label="Detalle del pedido"
          >
            {/* Header sticky estilo DiDi Food */}
            <div className="bg-white px-4 h-14 border-b border-slate-200/80 flex items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setDrawerCarritoAbierto(false)}
                className="size-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 flex items-center justify-center cursor-pointer shrink-0 active:scale-95 transition"
                aria-label="Volver a la tienda"
              >
                <ArrowLeft className="w-4.5 h-4.5" />
              </button>

              <div className="flex-1 min-w-0 text-center">
                <h3 className="font-extrabold text-slate-900 text-[15px] leading-tight truncate">
                  Confirmar pedido
                </h3>
                <p className="text-[11px] text-slate-500 truncate">
                  {distribuidoraSeleccionada?.nombreComercial || `Distribuidor en ${distritoSeleccionado}`}
                </p>
              </div>

              {totalItems > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    setCarrito({});
                    setCuponAplicado(null);
                    setDescuentoCupon(0);
                  }}
                  title="Vaciar carrito"
                  aria-label="Vaciar carrito"
                  className="size-9 rounded-full hover:bg-red-50 text-slate-400 hover:text-red-600 flex items-center justify-center cursor-pointer shrink-0 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              ) : (
                <div className="size-9 shrink-0" />
              )}
            </div>

            {/* Cuerpo scrollable con tarjetas limpias estilo DiDi Food */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {totalItems === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/70 py-14 px-6 text-center space-y-3 shadow-2xs">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <p className="font-extrabold text-slate-900 text-sm">Tu carrito está vacío</p>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto">
                    Agrega balones o accesorios con el botón <strong>+</strong> para ver el detalle y confirmar tu compra.
                  </p>
                  <button
                    type="button"
                    onClick={() => setDrawerCarritoAbierto(false)}
                    className="mt-1 h-10 px-5 rounded-full bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
                  >
                    Explorar productos
                  </button>
                </div>
              ) : (
                <>
                  {/* Card 1: Dirección de entrega + Tiempo estimado */}
                  <div className="bg-white rounded-2xl border border-slate-200/70 shadow-2xs overflow-hidden">
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerCarritoAbierto(false);
                        setMostrarUbigeo(true);
                      }}
                      className="w-full p-3.5 flex items-center gap-3 text-left hover:bg-slate-50/80 transition cursor-pointer"
                    >
                      <div className="size-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <MapPin className="w-4.5 h-4.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                          Entregar en
                        </span>
                        <p className="text-[13px] font-bold text-slate-900 truncate">
                          {direccionExacta?.trim() || `${distritoSeleccionado}, ${provinciaSeleccionada}`}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {distritoSeleccionado}, {provinciaSeleccionada}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                    </button>

                    <div className="border-t border-slate-100 px-3.5 py-2.5 flex items-center justify-between gap-2 bg-slate-50/50">
                      <div className="flex items-center gap-2 text-[11.5px] font-semibold text-slate-700">
                        <Clock className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span>
                          Entrega express ·{' '}
                          <strong className="text-slate-900">
                            {distribuidoraSeleccionada?.tiempoMin || 20}-{distribuidoraSeleccionada?.tiempoMax || 30} min
                          </strong>
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-extrabold">
                        ENVÍO GRATIS
                      </span>
                    </div>
                  </div>

                  {/* Card 2: Productos seleccionados */}
                  <div className="bg-white rounded-2xl border border-slate-200/70 shadow-2xs p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                      <div className="flex items-center gap-2 min-w-0">
                        <Store className="w-4 h-4 text-primary shrink-0" />
                        <span className="text-[13px] font-extrabold text-slate-900 truncate">
                          {distribuidoraSeleccionada?.nombreComercial || 'Tu pedido'}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-extrabold shrink-0">
                          {totalItems}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDrawerCarritoAbierto(false)}
                        className="text-[11.5px] font-bold text-primary hover:underline inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Agregar</span>
                      </button>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {Object.entries(carrito).map(([id, cant]) => {
                        const prod = productosDisponibles.find((p) => p.publicId === id);
                        if (!prod) return null;

                        return (
                          <div
                            key={id}
                            className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                          >
                            <div className="size-14 rounded-xl bg-[#f5f6f8] border border-slate-200/70 flex items-center justify-center p-1.5 shrink-0">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={prod.imagenUrl}
                                alt={prod.nombre}
                                className="max-h-full max-w-full object-contain"
                              />
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-slate-900 text-[12.5px] line-clamp-2 leading-snug">
                                {prod.nombre}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[13px] font-black text-slate-900 font-mono">
                                  S/ {(prod.precio * cant).toFixed(2)}
                                </span>
                                <span className="text-[10px] text-amber-700 font-bold bg-amber-50 border border-amber-200/70 px-1.5 py-0.2 rounded-md">
                                  +{prod.puntos * cant} pts
                                </span>
                              </div>
                            </div>

                            <div className="inline-flex items-center gap-1.5 bg-[#f5f6f8] border border-slate-200 rounded-full p-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => modificarCantidad(id, -1)}
                                className="size-7 rounded-full bg-white hover:bg-slate-100 text-slate-800 flex items-center justify-center cursor-pointer shadow-2xs active:scale-95 transition"
                                aria-label="Disminuir cantidad"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-black text-slate-900 min-w-[18px] text-center">
                                {cant}
                              </span>
                              <button
                                type="button"
                                onClick={() => modificarCantidad(id, 1)}
                                className="size-7 rounded-full bg-primary hover:opacity-90 text-primary-foreground flex items-center justify-center cursor-pointer shadow-2xs active:scale-95 transition"
                                aria-label="Aumentar cantidad"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card 3: Cupón de descuento */}
                  <div className="bg-white rounded-2xl border border-slate-200/70 shadow-2xs p-3.5 space-y-2.5">
                    <div className="flex items-center gap-2 text-[12.5px] font-bold text-slate-900">
                      <Tag className="w-4 h-4 text-primary shrink-0" />
                      <span>Cupón o promoción</span>
                    </div>

                    <form onSubmit={handleAplicarCupon} className="flex gap-2">
                      <input
                        type="text"
                        value={codigoCupon}
                        onChange={(e) => setCodigoCupon(e.target.value)}
                        placeholder="Ingresa cupón (ej. GASPRIMERO)"
                        className="flex-1 h-9 px-3 text-xs font-semibold border border-slate-200 rounded-xl bg-[#f5f6f8] focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-primary/20 focus:border-primary uppercase font-mono transition"
                      />
                      <button
                        type="submit"
                        className="h-9 px-4 bg-primary hover:opacity-90 text-primary-foreground rounded-xl text-xs font-bold shrink-0 cursor-pointer transition"
                      >
                        Aplicar
                      </button>
                    </form>

                    {cuponAplicado && (
                      <div className="px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-[11px] text-emerald-800">
                        <span>Cupón <strong>{cuponAplicado}</strong> aplicado (-S/ {descuentoCupon.toFixed(2)})</span>
                        <button
                          type="button"
                          onClick={() => {
                            setCuponAplicado(null);
                            setDescuentoCupon(0);
                          }}
                          className="font-bold hover:underline cursor-pointer"
                        >
                          Quitar
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Card 4: Resumen de pago */}
                  <div className="bg-white rounded-2xl border border-slate-200/70 shadow-2xs p-3.5 space-y-2 text-xs">
                    <h4 className="text-[12.5px] font-extrabold text-slate-900 pb-1">
                      Resumen del pago
                    </h4>
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal ({totalItems} {totalItems === 1 ? 'producto' : 'productos'})</span>
                      <span className="font-mono font-semibold text-slate-900">S/ {subtotal.toFixed(2)}</span>
                    </div>
                    {descuentoCupon > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Descuento cupón</span>
                        <span className="font-mono">-S/ {descuentoCupon.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-600">
                      <span>Delivery express</span>
                      <span className="font-extrabold text-emerald-600">GRATIS</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>RappiPuntos que acumulas</span>
                      <span className="font-extrabold text-amber-600">+{puntosTotales} pts</span>
                    </div>
                    <div className="flex justify-between items-center text-slate-900 text-[15px] font-black pt-2.5 mt-1 border-t border-dashed border-slate-200">
                      <span>Total a pagar</span>
                      <span className="font-mono text-primary">S/ {totalFinal.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Sello de garantía */}
                  <div className="flex items-center justify-center gap-3 py-1 text-[11px] font-semibold text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5 text-primary" />
                      10 kg exactos con balanza
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Osinergmin
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Footer sticky estilo DiDi Food (siempre visible y nunca tapado) */}
            {totalItems > 0 && (
              <div className="bg-white border-t border-slate-200/90 px-4 pt-3 pb-[max(14px,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(0,0,0,0.08)] shrink-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="shrink-0">
                    <span className="text-[10.5px] font-semibold text-slate-500 block leading-none">
                      Total ({totalItems})
                    </span>
                    <span className="text-[19px] font-black text-slate-900 font-mono leading-tight block mt-0.5">
                      S/ {totalFinal.toFixed(2)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setDrawerCarritoAbierto(false);
                      handleProcederCheckout();
                    }}
                    className="flex-1 h-12 px-5 rounded-full bg-primary hover:opacity-90 text-primary-foreground font-extrabold text-[13.5px] shadow-lg transition flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
                  >
                    <span>
                      {estaAutenticado && usuario?.rol === 'CLIENTE'
                        ? 'Ir a pagar'
                        : 'Confirmar pedido'}
                    </span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
    </div>
  );
}
