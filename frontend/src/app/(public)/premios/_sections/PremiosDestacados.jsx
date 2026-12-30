'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Coins, Gift, Sparkles } from 'lucide-react';

// Categorías visuales mapeadas directamente a las categorías reales del catálogo interno
const CATEGORIAS_VISUALES = [
  { id: 'TODOS', label: 'Destacados' },
  { id: 'GAS_VALES', label: 'Balones de gas' },
  { id: 'ELECTROHOGAR', label: 'Electrodomésticos' },
  { id: 'COCINA_MENAJE', label: 'Cocina y menaje' },
  { id: 'HOGAR_TEXTIL', label: 'Hogar' },
  { id: 'TECNOLOGIA', label: 'Tecnología' },
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function PremiosDestacados({
  premios = [],
  esClienteAutenticado = false,
}) {
  const [categoriaActiva, setCategoriaActiva] = useState('TODOS');

  // Filtrar únicamente productos disponibles (stock > 0) del catálogo interno
  const premiosDisponibles = useMemo(
    () => premios.filter((p) => (p.stock ?? 0) > 0),
    [premios]
  );

  const premiosMostrados = useMemo(() => {
    if (categoriaActiva === 'TODOS') {
      const destacados = premiosDisponibles.filter((p) => p.destacado);
      return (destacados.length >= 8 ? destacados : premiosDisponibles).slice(0, 8);
    }
    return premiosDisponibles
      .filter((p) => p.categoria === categoriaActiva)
      .slice(0, 8);
  }, [premiosDisponibles, categoriaActiva]);

  const obtenerHrefPremio = () => '/premios/catalogo';

  const hrefCatalogoInterno = '/premios/catalogo';

  return (
    <section id="premios-destacados" className="scroll-mt-24 py-20 lg:py-24 bg-white">
      <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 space-y-10">
        {/* Encabezado + Tabs de categorías */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2">
              <span className="h-[2px] w-7 bg-[#FF5722] rounded-full" />
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5722]">
                PREMIOS DESTACADOS
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#000365] tracking-tight m-0">
              Premios que puedes conseguir.
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xl m-0">
              Selección real del catálogo oficial de Rappipuntos con puntaje actualizado y disponibilidad inmediata.
            </p>
          </div>

          {/* Selector horizontal de categorías */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORIAS_VISUALES.map((cat) => {
              const activo = categoriaActiva === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoriaActiva(cat.id)}
                  className={`h-9 px-4 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    activo
                      ? 'bg-[#000365] text-white shadow-sm'
                      : 'bg-[#F5F6F8] text-slate-600 hover:bg-slate-200/80 hover:text-[#000365]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid de premios reales */}
        {premiosMostrados.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-10 text-center space-y-2">
            <Gift className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-[#000365] m-0">
              No hay premios disponibles en esta categoría por el momento.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {premiosMostrados.map((premio, idx) => {
              const imgSrc = premio.imagen || '/products/balon-10kg-premium.png';
              const esSvg = imgSrc.endsWith('.svg');

              return (
                <motion.article
                  key={premio.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  custom={idx * 0.05}
                  variants={fadeUp}
                  className="group rounded-2xl bg-white border border-slate-200/90 hover:border-[#FF5722]/45 hover:shadow-[0_18px_38px_rgba(0,3,101,0.09)] p-4 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1"
                >
                  <div>
                    {/* Fotografía optimizada */}
                    <div className="relative w-full aspect-square rounded-xl bg-[#F6F8FC] p-4 flex items-center justify-center overflow-hidden mb-4">
                      <span className="absolute top-2.5 left-2.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#000365] text-white text-[10px] font-bold uppercase tracking-wide">
                        <Sparkles className="w-2.5 h-2.5 text-[#FF8A65]" />
                        {premio.badgeInicio || 'Destacado'}
                      </span>

                      <div className="relative w-full h-full">
                        <Image
                          src={imgSrc}
                          alt={premio.nombre}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          unoptimized={esSvg}
                          className="object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    </div>

                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                      {premio.marca}
                    </span>

                    <h3 className="text-sm font-bold text-[#000365] group-hover:text-[#FF5722] line-clamp-2 leading-snug m-0 transition-colors min-h-[38px]">
                      {premio.nombre}
                    </h3>
                  </div>

                  {/* Puntos reales + Botón Ver premio */}
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5">
                      <Coins className="w-4 h-4 text-[#FF5722] shrink-0" />
                      <span className="text-base font-extrabold text-[#000365] font-mono">
                        {premio.puntos.toLocaleString()}
                      </span>
                      <span className="text-[10.5px] font-bold text-slate-500">PTS</span>
                    </div>

                    <Link
                      href={obtenerHrefPremio(premio.id)}
                      className="h-9 px-3.5 rounded-xl bg-[#F6F8FC] group-hover:bg-[#FF5722] text-[#000365] group-hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors shrink-0"
                    >
                      <span>Ver premio</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Acceso al catálogo completo */}
        <div className="flex justify-center pt-2">
          <Link
            href={hrefCatalogoInterno}
            className="inline-flex items-center gap-2 h-11 px-6 rounded-xl border border-slate-300 hover:border-[#000365] bg-white hover:bg-[#000365] text-[#000365] hover:text-white text-xs sm:text-sm font-bold transition-all"
          >
            <Gift className="w-4 h-4" />
            <span>Ir al catálogo completo de canjes</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
