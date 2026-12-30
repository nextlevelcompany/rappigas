'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Coins, Flame, Gift, Truck } from 'lucide-react';

const PASOS = [
  {
    numero: '01',
    titulo: 'Compra tu balón de gas.',
    descripcion:
      'Solicita tu recarga desde la web o WhatsApp con delivery sin costo en tu zona.',
    icono: Flame,
  },
  {
    numero: '02',
    titulo: 'Acumula puntos automáticamente.',
    descripcion:
      'Al confirmar la entrega de tu balón, los Rappipuntos se suman directo a tu celular.',
    icono: Coins,
  },
  {
    numero: '03',
    titulo: 'Elige los premios disponibles.',
    descripcion:
      'Explora el catálogo oficial y selecciona vales, balones gratis o productos del hogar.',
    icono: Gift,
  },
  {
    numero: '04',
    titulo: 'Canjea y recibe tu recompensa.',
    descripcion:
      'Confirma tu canje sin sorteos y recibe tu premio con entrega gratuita en tu puerta.',
    icono: Truck,
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function ComoFuncionaPremios() {
  return (
    <section className="py-20 lg:py-24 bg-[#F6F8FC] border-y border-slate-200/70">
      <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          className="max-w-2xl space-y-2.5"
        >
          <div className="inline-flex items-center gap-2">
            <span className="h-[2px] w-7 bg-[#FF5722] rounded-full" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5722]">
              CÓMO FUNCIONA
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#000365] tracking-tight m-0">
            Con Rappipuntos, cada compra cuenta.
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 m-0">
            Un programa simple y transparente pensado para recompensar tus pedidos habituales.
          </p>
        </motion.div>

        {/* 4 tarjetas conectadas visualmente */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-10 left-8 right-8 h-[2px] bg-gradient-to-r from-[#FF5722]/45 via-[#000365]/25 to-[#FF5722]/45"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {PASOS.map((paso, idx) => {
              const Icono = paso.icono;
              return (
                <motion.div
                  key={paso.numero}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  custom={idx * 0.08}
                  variants={fadeUp}
                  className="group relative rounded-2xl bg-white border border-slate-200/85 hover:border-[#FF5722]/45 hover:shadow-[0_16px_36px_rgba(0,3,101,0.08)] p-6 space-y-4 transition-all duration-300"
                >
                  <div className="flex items-center justify-between">
                    <div className="relative z-10 w-12 h-12 rounded-2xl bg-[#000365] group-hover:bg-[#FF5722] text-white flex items-center justify-center shadow-sm transition-colors">
                      <Icono className="w-5 h-5" />
                    </div>
                    <span className="text-2xl font-mono font-extrabold text-slate-200 group-hover:text-[#FF5722]/35 transition-colors">
                      {paso.numero}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-base font-extrabold text-[#000365] leading-snug m-0">
                      {paso.titulo}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed m-0">
                      {paso.descripcion}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
