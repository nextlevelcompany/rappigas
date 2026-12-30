'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Compass,
  Cpu,
  Headphones,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';

// Animaciones reutilizables (suaves y sin afectar el rendimiento)
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

const viewportOnce = { once: true, amount: 0.2 };

// 3 diferenciales de la sección Quiénes Somos
const DESTACADOS_QUIENES_SOMOS = [
  {
    icono: Users,
    titulo: 'Atención personalizada',
    detalle: 'Acompañamiento cercano para hogares y negocios en cada pedido.',
  },
  {
    icono: Cpu,
    titulo: 'Tecnología aplicada al servicio',
    detalle: 'Pedidos digitales ágiles con asignación a distribuidores cercanos.',
  },
  {
    icono: ShieldCheck,
    titulo: 'Seguridad en cada entrega',
    detalle: 'Verificación de precintos, conexión preventiva y trato responsable.',
  },
];

// Línea de tiempo basada estrictamente en información real del proyecto (sin inventar fechas ni cifras)
const HITOS_HISTORIA = [
  {
    etapa: 'Etapa 01',
    titulo: 'El compromiso con el peso exacto',
    descripcion:
      'RappiGas nace para erradicar la incertidumbre del gas incompleto, incorporando el pesaje verificado en balanza digital directamente en la puerta del cliente.',
    imagen: '/assets/img/about/about2-img2.png',
    alt: 'Entrega de balón de gas a domicilio con verificación en puerta',
  },
  {
    etapa: 'Etapa 02',
    titulo: 'Alianza con marcas y plantas formales',
    descripcion:
      'Consolidamos una red de distribuidores autorizados con registro Osinergmin y marcas reconocidas del país, garantizando cilindros con sellos originales intactos.',
    imagen: '/assets/img/about/about2-img1.png',
    alt: 'Unidad de distribución oficial de RappiGas',
  },
  {
    etapa: 'Etapa 03',
    titulo: 'Instalación segura y pagos contraentrega',
    descripcion:
      'Integramos revisión preventiva de válvulas y mangueras junto con métodos de pago flexibles contraentrega: Yape, Plin, POS inalámbrico y efectivo.',
    imagen: '/assets/img/about/visiton-img3.png',
    alt: 'Técnico de RappiGas realizando instalación segura en cocina',
  },
  {
    etapa: 'Etapa 04',
    titulo: 'Plataforma digital y Club Rappipuntos',
    descripcion:
      'Evolucionamos la experiencia de compra mediante pedidos en línea, cobertura geolocalizada y un programa de puntos canjeables por premios y beneficios.',
    imagen: '/assets/img/about/visiton-img1.png',
    alt: 'Cliente utilizando la plataforma digital RappiGas',
  },
];

// 4 Pilares institucionales
const PILARES = [
  {
    numero: '01',
    icono: Scale,
    titulo: 'PESO EXACTO',
    descripcion: 'Compromiso con la transparencia y el peso correcto del producto.',
  },
  {
    numero: '02',
    icono: ShieldCheck,
    titulo: 'SEGURIDAD',
    descripcion: 'Procesos orientados a garantizar una distribución responsable.',
  },
  {
    numero: '03',
    icono: Headphones,
    titulo: 'SERVICIO',
    descripcion: 'Atención personalizada y soluciones para nuestros clientes.',
  },
  {
    numero: '04',
    icono: Sparkles,
    titulo: 'INNOVACIÓN',
    descripcion: 'Tecnología para mejorar continuamente la experiencia de compra.',
  },
];

// Marcas distribuidas presentes en la página actual
const MARCAS_ALIADAS = [
  {
    nombre: 'Solgas',
    lema: 'Líder histórico del GLP en el Perú',
    norma: 'Osinergmin Reg. 001-GLP',
    acento: '#0284C7',
  },
  {
    nombre: 'Zeta Gas',
    lema: 'Válvula Premium Click-On y máxima seguridad',
    norma: 'Osinergmin Reg. 014-GLP',
    acento: '#16A34A',
  },
  {
    nombre: 'Primax Gas',
    lema: 'Alto poder calorífico y combustión limpia',
    norma: 'Osinergmin Reg. 028-GLP',
    acento: '#EA580C',
  },
  {
    nombre: 'Llamagas',
    lema: 'Rendimiento eficiente para hogares y comercios',
    norma: 'Osinergmin Reg. 009-GLP',
    acento: '#DC2626',
  },
];

export default function NosotrosContent() {
  return (
    <div className="w-full bg-white text-slate-900 font-sans overflow-x-clip">
      {/* ================================================================= */}
      {/* SECCIÓN 1: HERO PRINCIPAL PANORÁMICO (~650px EN ESCRITORIO)       */}
      {/* ================================================================= */}
      <section className="relative w-full min-h-[540px] sm:min-h-[600px] lg:h-[650px] flex items-center overflow-hidden bg-[#060A1F]">
        {/* Fotografía panorámica optimizada */}
        <Image
          src="/assets/img/about/about2-img1.png"
          alt="Unidad de distribución oficial de RappiGas en servicio"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center scale-[1.02]"
        />

        {/* Superposición oscura editorial para máxima legibilidad */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(5, 9, 32, 0.92) 0%, rgba(0, 3, 101, 0.78) 48%, rgba(5, 9, 32, 0.45) 100%)',
          }}
        />

        {/* Elemento decorativo sutil naranja */}
        <motion.div
          aria-hidden="true"
          animate={{ opacity: [0.22, 0.36, 0.22], scale: [1, 1.06, 1] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-32 -left-24 w-[420px] h-[420px] rounded-full blur-3xl"
          style={{ background: 'radial-gradient(circle, rgba(255,87,34,0.38) 0%, transparent 70%)' }}
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16">
          <div className="max-w-2xl space-y-6">
            <motion.div
              initial="hidden"
              animate="visible"
              custom={0.05}
              variants={fadeUp}
              className="inline-flex items-center gap-2.5"
            >
              <span className="h-[2px] w-8 bg-[#FF5722] rounded-full" />
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#FF8A65]">
                CONOCE RAPPIGAS
              </span>
            </motion.div>

            <motion.h1
              initial="hidden"
              animate="visible"
              custom={0.14}
              variants={fadeUp}
              className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold text-white tracking-tight leading-[1.08] m-0"
            >
              Transformamos la manera de recibir gas en tu hogar.
            </motion.h1>

            <motion.p
              initial="hidden"
              animate="visible"
              custom={0.24}
              variants={fadeUp}
              className="text-sm sm:text-base lg:text-lg text-white/80 leading-relaxed max-w-xl m-0"
            >
              Conectamos tecnología, seguridad y confianza para ofrecer una experiencia de distribución de gas más rápida, práctica y segura.
            </motion.p>

            <motion.div
              initial="hidden"
              animate="visible"
              custom={0.34}
              variants={fadeUp}
              className="pt-2 flex flex-wrap items-center gap-4"
            >
              <a
                href="#nuestra-historia"
                className="group inline-flex items-center gap-2.5 h-12 px-6 rounded-xl bg-[#FF5722] hover:bg-[#E64A19] text-white text-sm font-bold shadow-lg shadow-[#FF5722]/25 transition-all hover:-translate-y-0.5"
              >
                <span>Conoce nuestra historia</span>
                <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
              </a>

              <Link
                href="/productos"
                className="inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/25 text-white text-sm font-semibold backdrop-blur-xs transition-all"
              >
                <span>Ver productos</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 2: QUIÉNES SOMOS (DOS COLUMNAS CON LOGO FLOTANTE)         */}
      {/* ================================================================= */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Columna izquierda: Fotografía + Elemento gráfico flotante con logotipo */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
              variants={fadeUp}
              className="lg:col-span-6 relative"
            >
              <div className="relative rounded-3xl overflow-hidden shadow-[0_24px_60px_rgba(0,3,101,0.12)] border border-slate-200/80 aspect-[4/3]">
                <Image
                  src="/assets/img/about/about2-img2.png"
                  alt="Especialista RappiGas entregando balón de gas en el hogar"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>

              {/* Elemento gráfico flotante con logotipo original de RappiGas */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-6 right-4 sm:right-6 bg-white rounded-2xl px-5 py-3.5 shadow-[0_18px_40px_rgba(0,3,101,0.16)] border border-slate-200/90 flex items-center gap-3.5"
              >
                <div className="relative w-28 sm:w-32 h-9">
                  <Image
                    src="/assets/img/logo/Logo_rappi_gas.png"
                    alt="Logotipo oficial de RappiGas"
                    fill
                    sizes="128px"
                    className="object-contain"
                  />
                </div>
                <span className="h-7 w-px bg-slate-200 hidden sm:block" />
                <span className="hidden sm:block text-[11px] font-semibold text-slate-500 leading-tight">
                  Servicio formal
                  <br />
                  <strong className="text-[#000365]">en tu hogar</strong>
                </span>
              </motion.div>
            </motion.div>

            {/* Columna derecha: Contenido editorial + 3 elementos visuales */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
              custom={0.12}
              variants={fadeUp}
              className="lg:col-span-6 space-y-6 pt-4 lg:pt-0"
            >
              <div className="inline-flex items-center gap-2">
                <span className="h-[2px] w-7 bg-[#FF5722] rounded-full" />
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5722]">
                  QUIÉNES SOMOS
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#000365] tracking-tight leading-tight m-0">
                Más que entregar gas, entregamos confianza.
              </h2>

              <p className="text-sm sm:text-base text-slate-600 leading-relaxed m-0">
                Somos una empresa comprometida con transformar la experiencia de compra y distribución de gas doméstico y comercial. Integramos tecnología, atención personalizada y procesos de seguridad para brindar un servicio eficiente y confiable.
              </p>

              {/* 3 Elementos visuales */}
              <div className="space-y-3.5 pt-2">
                {DESTACADOS_QUIENES_SOMOS.map((item, idx) => {
                  const Icono = item.icono;
                  return (
                    <motion.div
                      key={item.titulo}
                      initial="hidden"
                      whileInView="visible"
                      viewport={viewportOnce}
                      custom={0.18 + idx * 0.08}
                      variants={fadeUp}
                      className="group flex items-start gap-4 p-4 rounded-2xl bg-[#F8FAFC] hover:bg-white border border-slate-200/80 hover:border-[#FF5722]/35 hover:shadow-sm transition-all"
                    >
                      <div className="w-11 h-11 rounded-xl bg-white border border-slate-200/90 group-hover:border-[#FF5722]/40 text-[#FF5722] flex items-center justify-center shrink-0 shadow-2xs transition-colors">
                        <Icono className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5">
                        <h3 className="text-sm sm:text-[15px] font-bold text-[#000365] m-0">
                          {item.titulo}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-slate-500 m-0 leading-relaxed">
                          {item.detalle}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 3: NUESTRA HISTORIA (LÍNEA DE TIEMPO MODERNA)             */}
      {/* ================================================================= */}
      <section
        id="nuestra-historia"
        className="scroll-mt-24 py-20 lg:py-24 bg-[#F6F8FC] border-y border-slate-200/70"
      >
        <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            variants={fadeUp}
            className="max-w-2xl space-y-3"
          >
            <div className="inline-flex items-center gap-2">
              <span className="h-[2px] w-7 bg-[#FF5722] rounded-full" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5722]">
                NUESTRA HISTORIA
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#000365] tracking-tight m-0">
              Una historia que sigue creciendo.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 m-0 leading-relaxed">
              Cada etapa de nuestra evolución responde a una misma meta: elevar el estándar de confianza, transparencia y servicio en la distribución de gas.
            </p>
          </motion.div>

          {/* Línea de tiempo moderna */}
          <div className="relative">
            {/* Línea conectora en escritorio */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-11 left-0 right-0 h-px bg-gradient-to-r from-[#FF5722]/40 via-slate-300 to-[#000365]/30"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {HITOS_HISTORIA.map((hito, idx) => (
                <motion.article
                  key={hito.etapa}
                  initial="hidden"
                  whileInView="visible"
                  viewport={viewportOnce}
                  custom={idx * 0.1}
                  variants={fadeUp}
                  className="group relative flex flex-col"
                >
                  {/* Indicador de nodo en la línea de tiempo */}
                  <div className="flex items-center gap-3 mb-5">
                    <div className="relative z-10 w-10 h-10 rounded-full bg-white border-2 border-[#FF5722] text-[#000365] font-mono text-xs font-extrabold flex items-center justify-center shadow-sm group-hover:bg-[#FF5722] group-hover:text-white transition-colors">
                      0{idx + 1}
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      {hito.etapa}
                    </span>
                  </div>

                  {/* Tarjeta del hito */}
                  <div className="flex-1 rounded-2xl bg-white border border-slate-200/80 group-hover:border-[#FF5722]/40 group-hover:shadow-[0_16px_36px_rgba(0,3,101,0.08)] overflow-hidden transition-all duration-300 flex flex-col">
                    <div className="relative w-full h-40 overflow-hidden bg-slate-100">
                      <Image
                        src={hito.imagen}
                        alt={hito.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 space-y-2 flex-1">
                      <h3 className="text-base font-extrabold text-[#000365] leading-snug m-0">
                        {hito.titulo}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed m-0">
                        {hito.descripcion}
                      </p>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 4: MISIÓN Y VISIÓN (UN BLOQUE OSCURO Y UNO CLARO)         */}
      {/* ================================================================= */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {/* Tarjeta MISIÓN (Fondo oscuro) */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
              custom={0.05}
              variants={fadeUp}
              className="relative overflow-hidden rounded-3xl p-8 sm:p-10 lg:p-12 text-white flex flex-col justify-between min-h-[320px] shadow-[0_20px_50px_rgba(0,3,101,0.16)]"
              style={{
                background:
                  'radial-gradient(circle at 90% 15%, rgba(255, 87, 34, 0.22) 0%, transparent 45%), linear-gradient(145deg, #070B24 0%, #000365 100%)',
              }}
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#FF8A65]">
                  MISIÓN
                </span>
                <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-[#FF8A65]">
                  <Target className="w-6 h-6" strokeWidth={1.8} />
                </div>
              </div>

              <div className="pt-8 space-y-4">
                <h2 className="text-2xl sm:text-[28px] font-bold text-white leading-snug tracking-tight m-0">
                  &ldquo;Ofrecer soluciones de distribución de gas eficientes, seguras y accesibles, brindando confianza y tranquilidad a nuestros clientes.&rdquo;
                </h2>
                <div className="h-[3px] w-14 bg-[#FF5722] rounded-full" />
              </div>
            </motion.div>

            {/* Tarjeta VISIÓN (Fondo claro) */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
              custom={0.15}
              variants={fadeUp}
              className="relative overflow-hidden rounded-3xl p-8 sm:p-10 lg:p-12 bg-[#F6F8FC] border border-slate-200/90 flex flex-col justify-between min-h-[320px] hover:border-[#000365]/25 transition-colors"
            >
              <div className="flex items-center justify-between gap-4">
                <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#000365]">
                  VISIÓN
                </span>
                <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-[#000365] shadow-2xs">
                  <Compass className="w-6 h-6" strokeWidth={1.8} />
                </div>
              </div>

              <div className="pt-8 space-y-4">
                <h2 className="text-2xl sm:text-[28px] font-bold text-[#000365] leading-snug tracking-tight m-0">
                  &ldquo;Ser una plataforma referente en distribución de gas en el Perú, reconocida por su innovación, calidad de servicio y compromiso con las familias.&rdquo;
                </h2>
                <div className="h-[3px] w-14 bg-[#000365] rounded-full" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 5: NUESTROS PILARES (FONDO OSCURO DE ALTO CONTRASTE)      */}
      {/* ================================================================= */}
      <section className="py-20 lg:py-24 bg-[#070B22] text-white relative overflow-hidden">
        {/* Retícula sutil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            variants={fadeUp}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2">
                <span className="h-[2px] w-7 bg-[#FF5722] rounded-full" />
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF8A65]">
                  NUESTROS PILARES
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight m-0">
                Lo que nos diferencia.
              </h2>
            </div>

            <p className="text-sm text-white/70 max-w-md m-0 leading-relaxed">
              Cuatro principios operativos que guían cada entrega, cada inspección y cada interacción con nuestros clientes.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PILARES.map((pilar, idx) => {
              const Icono = pilar.icono;
              return (
                <motion.div
                  key={pilar.titulo}
                  initial="hidden"
                  whileInView="visible"
                  viewport={viewportOnce}
                  custom={idx * 0.08}
                  variants={fadeUp}
                  className="group rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#FF5722]/60 p-6 flex flex-col justify-between gap-8 transition-all duration-300 hover:-translate-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-xl bg-[#FF5722]/15 border border-[#FF5722]/30 text-[#FF8A65] group-hover:bg-[#FF5722] group-hover:text-white flex items-center justify-center transition-colors">
                      <Icono className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono font-bold text-white/35 group-hover:text-[#FF8A65] transition-colors">
                      {pilar.numero}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-base font-extrabold tracking-wide text-white m-0">
                      {pilar.titulo}
                    </h3>
                    <p className="text-xs sm:text-[13.5px] text-white/70 leading-relaxed m-0">
                      {pilar.descripcion}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 6: NUESTROS ALIADOS (FONDO NEUTRO Y DISTRIBUCIÓN HORIZ.)  */}
      {/* ================================================================= */}
      <section className="py-18 lg:py-22 bg-[#F8FAFC] border-b border-slate-200/80">
        <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 space-y-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            variants={fadeUp}
            className="text-center max-w-2xl mx-auto space-y-2.5"
          >
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5722]">
              NUESTROS ALIADOS
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#000365] tracking-tight m-0">
              Trabajamos con marcas de confianza.
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 m-0">
              Distribuimos cilindros oficiales de las principales marcas formales del país bajo fiscalización de Osinergmin.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MARCAS_ALIADAS.map((marca, idx) => (
              <motion.div
                key={marca.nombre}
                initial="hidden"
                whileInView="visible"
                viewport={viewportOnce}
                custom={idx * 0.07}
                variants={fadeUp}
                className="group rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 hover:shadow-md p-6 flex flex-col justify-between gap-4 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xl font-extrabold tracking-tight"
                      style={{ color: marca.acento }}
                    >
                      {marca.nombre}
                    </span>
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: marca.acento }}
                    />
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed m-0">
                    {marca.lema}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-semibold text-slate-600">
                  <span>{marca.norma}</span>
                  <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Oficial
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SECCIÓN 7: LLAMADA A LA ACCIÓN FINAL                              */}
      {/* ================================================================= */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            variants={fadeUp}
            className="relative overflow-hidden rounded-3xl bg-[#070B22] text-white shadow-[0_24px_60px_rgba(0,3,101,0.22)]"
          >
            {/* Fotografía relacionada con el servicio */}
            <Image
              src="/assets/img/others/solution-img1.png"
              alt="Repartidor motorizado de RappiGas listo para entregar tu balón"
              fill
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover object-center opacity-35"
            />

            {/* Gradiente oscuro con detalle naranja */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(105deg, rgba(6, 10, 31, 0.96) 0%, rgba(0, 3, 101, 0.86) 55%, rgba(255, 87, 34, 0.28) 100%)',
              }}
            />

            <div className="relative z-10 p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-xl space-y-3.5">
                <div className="inline-flex items-center gap-2">
                  <span className="h-[2px] w-7 bg-[#FF5722] rounded-full" />
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF8A65]">
                    RAPPIGAS PERÚ
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight m-0">
                  La confianza comienza con un buen servicio.
                </h2>
                <p className="text-sm sm:text-base text-white/80 m-0 leading-relaxed">
                  Descubre una nueva experiencia al solicitar tu balón de gas.
                </p>
              </div>

              <div className="shrink-0">
                <Link
                  href="/productos"
                  className="group inline-flex items-center gap-2.5 h-13 px-7 rounded-xl bg-[#FF5722] hover:bg-[#E64A19] text-white text-sm sm:text-base font-bold shadow-xl shadow-[#FF5722]/30 transition-all hover:-translate-y-0.5"
                >
                  <span>Solicitar mi balón de gas</span>
                  <ArrowRight className="w-4.5 h-4.5 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
