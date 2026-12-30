'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Award, Crown, Gem, Medal } from 'lucide-react';

// Se conservan exactamente los 4 niveles, rangos de puntos y beneficios vigentes
const NIVELES_SOCIO = [
  {
    nombre: 'Socio Bronce',
    rango: '0 a 300 puntos',
    beneficio: 'Acceso a vales de descuento de S/ 5 y S/ 10 para tu balón de gas.',
    icono: Award,
    cardCls: 'bg-white border-amber-700/20 hover:border-amber-700/45',
    iconCls: 'bg-amber-50 text-amber-700 border-amber-200',
    badgeCls: 'bg-amber-50 text-amber-800',
    textCls: 'text-[#000365]',
    descCls: 'text-slate-600',
  },
  {
    nombre: 'Socio Plata',
    rango: '301 a 800 puntos',
    beneficio: 'Doble puntaje en fechas especiales y canje de menaje de cocina.',
    icono: Medal,
    cardCls: 'bg-white border-slate-300/80 hover:border-slate-400',
    iconCls: 'bg-slate-100 text-slate-700 border-slate-200',
    badgeCls: 'bg-slate-100 text-slate-700',
    textCls: 'text-[#000365]',
    descCls: 'text-slate-600',
  },
  {
    nombre: 'Socio Oro',
    rango: '801 a 1,500 puntos',
    beneficio: 'Balones de 10kg 100% gratis y delivery express prioritario.',
    icono: Crown,
    destacado: true,
    cardCls:
      'bg-gradient-to-br from-[#070B24] to-[#000365] border-[#FF5722]/60 text-white shadow-[0_18px_40px_rgba(0,3,101,0.18)]',
    iconCls: 'bg-[#FF5722] text-white border-[#FF8A65]/40',
    badgeCls: 'bg-[#FF5722]/20 text-[#FF8A65]',
    textCls: 'text-white',
    descCls: 'text-white/80',
  },
  {
    nombre: 'Socio Diamante',
    rango: '+1,500 puntos',
    beneficio: 'Electrodomésticos premium (freidoras de aire, licuadoras) y atención VIP.',
    icono: Gem,
    cardCls: 'bg-[#F8F9FF] border-indigo-200 hover:border-indigo-400',
    iconCls: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    badgeCls: 'bg-indigo-100 text-indigo-800',
    textCls: 'text-[#000365]',
    descCls: 'text-slate-600',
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

export default function NivelesFidelizacion() {
  return (
    <section className="py-20 lg:py-24 bg-white">
      <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          className="text-center max-w-2xl mx-auto space-y-2.5"
        >
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5722]">
            NIVELES DE FIDELIZACIÓN
          </span>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#000365] tracking-tight m-0">
            Mientras más acumulas, mejores beneficios desbloqueas.
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 m-0">
            Tu nivel en el Club Rappipuntos escala automáticamente con tus compras de gas.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {NIVELES_SOCIO.map((nivel, idx) => {
            const Icono = nivel.icono;
            return (
              <motion.div
                key={nivel.nombre}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                custom={idx * 0.08}
                variants={fadeUp}
                className={`relative rounded-2xl border p-6 flex flex-col justify-between gap-6 transition-all duration-300 hover:-translate-y-1.5 ${nivel.cardCls}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${nivel.iconCls}`}
                    >
                      <Icono className="w-5 h-5" />
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10.5px] font-mono font-bold ${nivel.badgeCls}`}
                    >
                      {nivel.rango}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className={`text-lg font-extrabold m-0 ${nivel.textCls}`}>
                      {nivel.nombre}
                    </h3>
                    <p className={`text-xs sm:text-[13px] leading-relaxed m-0 ${nivel.descCls}`}>
                      {nivel.beneficio}
                    </p>
                  </div>
                </div>

                {nivel.destacado && (
                  <div className="pt-3 border-t border-white/15 text-[11px] font-bold text-[#FF8A65] uppercase tracking-wider">
                    Nivel preferido por clientes frecuentes
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
