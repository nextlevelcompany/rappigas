'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowDown, Coins, Gift, Sparkles, Trophy } from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function HeroPremios({ premiosDestacadosHero = [] }) {
  const tarjetaTop = premiosDestacadosHero[0] || {
    nombre: 'Balón Solgas 10kg Gratis',
    puntos: 480,
    imagen: '/products/balon-10kg-premium.png',
  };
  const tarjetaBottom = premiosDestacadosHero[1] || {
    nombre: 'Vale de Descuento S/ 20',
    puntos: 180,
    imagen: '/products/balon-10kg-rosca.png',
  };

  return (
    <section
      className="relative w-full overflow-hidden bg-[#070B22] text-white"
      style={{
        background:
          'radial-gradient(ellipse at 78% 45%, rgba(255, 87, 34, 0.22) 0%, transparent 52%), radial-gradient(ellipse at 18% 85%, rgba(0, 4, 128, 0.55) 0%, transparent 55%), linear-gradient(135deg, #06091D 0%, #000365 56%, #0B122C 100%)',
      }}
    >
      {/* Retícula tecnológica sutil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
        }}
      />

      <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Columna izquierda: Copy comercial + CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              initial="hidden"
              animate="visible"
              custom={0.05}
              variants={fadeUp}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FF8A65]" />
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/90">
                Club Oficial Rappipuntos
              </span>
            </motion.div>

            <motion.h1
              initial="hidden"
              animate="visible"
              custom={0.14}
              variants={fadeUp}
              className="text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.08] text-white m-0"
            >
              Gana puntos.{' '}
              <span className="text-[#FF8A65]">Elige premios.</span>{' '}
              Disfruta más.
            </motion.h1>

            <motion.p
              initial="hidden"
              animate="visible"
              custom={0.24}
              variants={fadeUp}
              className="text-sm sm:text-base lg:text-lg text-white/80 leading-relaxed max-w-xl m-0"
            >
              Cada compra de gas te acerca a nuevos beneficios. Acumula Rappipuntos y canjéalos por productos, descuentos y balones de gas.
            </motion.p>

            <motion.div
              initial="hidden"
              animate="visible"
              custom={0.34}
              variants={fadeUp}
              className="pt-2 flex flex-wrap items-center gap-3.5"
            >
              <a
                href="#premios-destacados"
                className="group inline-flex items-center gap-2.5 h-12 px-6 rounded-xl bg-[#FF5722] hover:bg-[#E64A19] text-white text-sm font-bold shadow-lg shadow-[#FF5722]/25 transition-all hover:-translate-y-0.5"
              >
                <Gift className="w-4 h-4" />
                <span>Ver premios disponibles</span>
                <ArrowDown className="w-4 h-4 transition-transform group-hover:translate-y-0.5" />
              </a>

              <a
                href="#consulta-puntos"
                className="inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-white/10 hover:bg-white/18 border border-white/25 text-white text-sm font-semibold backdrop-blur-xs transition-all"
              >
                <Coins className="w-4 h-4 text-[#FF8A65]" />
                <span>Consultar mis puntos</span>
              </a>
            </motion.div>
          </div>

          {/* Columna derecha: Composición visual con premios flotantes */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[300px] sm:min-h-[360px]">
            {/* Halo luminoso */}
            <div
              aria-hidden="true"
              className="absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full blur-3xl opacity-35"
              style={{
                background:
                  'radial-gradient(circle, rgba(255,87,34,0.65) 0%, rgba(0,4,128,0.2) 70%)',
              }}
            />

            {/* Imagen central de premios */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-[260px] sm:w-[330px] h-[250px] sm:h-[310px]"
            >
              <Image
                src="/assets/img/hero/premios_rappigas.png"
                alt="Premios canjeables con Rappipuntos"
                fill
                priority
                sizes="(max-width: 640px) 260px, 330px"
                className="object-contain drop-shadow-[0_24px_40px_rgba(0,0,0,0.45)]"
              />
            </motion.div>

            {/* Tarjeta flotante superior izquierda */}
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex absolute top-2 -left-2 z-20 items-center gap-2.5 bg-white/95 text-[#000365] rounded-2xl px-3.5 py-2.5 shadow-xl border border-white/60 max-w-[215px]"
            >
              <div className="relative w-10 h-10 rounded-xl bg-[#F5F6F8] p-1 shrink-0">
                <Image
                  src={tarjetaTop.imagen}
                  alt={tarjetaTop.nombre}
                  fill
                  sizes="40px"
                  unoptimized={tarjetaTop.imagen?.endsWith('.svg')}
                  className="object-contain p-0.5"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[#000365] truncate m-0">
                  {tarjetaTop.nombre}
                </p>
                <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-[#FF5722] font-mono">
                  <Trophy className="w-3 h-3" />
                  {tarjetaTop.puntos} PTS
                </span>
              </div>
            </motion.div>

            {/* Tarjeta flotante inferior derecha */}
            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex absolute bottom-2 -right-2 z-20 items-center gap-2.5 bg-[#0F1736]/95 backdrop-blur-md text-white rounded-2xl px-3.5 py-2.5 shadow-xl border border-white/15 max-w-[215px]"
            >
              <div className="relative w-10 h-10 rounded-xl bg-white/10 p-1 shrink-0">
                <Image
                  src={tarjetaBottom.imagen}
                  alt={tarjetaBottom.nombre}
                  fill
                  sizes="40px"
                  unoptimized={tarjetaBottom.imagen?.endsWith('.svg')}
                  className="object-contain p-0.5"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-white truncate m-0">
                  {tarjetaBottom.nombre}
                </p>
                <span className="inline-flex items-center gap-1 text-[10.5px] font-extrabold text-[#FF8A65] font-mono">
                  <Sparkles className="w-3 h-3" />
                  {tarjetaBottom.puntos} PTS
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
