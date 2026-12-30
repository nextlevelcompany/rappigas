'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Flame, Gift } from 'lucide-react';

export default function CtaFinalPremios() {
  const hrefExplorar = '/premios/catalogo';

  return (
    <section className="py-16 lg:py-20 bg-white">
      <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-3xl bg-[#070B22] text-white shadow-[0_24px_60px_rgba(0,3,101,0.22)]"
        >
          {/* Fotografía de fondo */}
          <Image
            src="/assets/img/about/visiton-img1.png"
            alt="Cliente disfrutando beneficios y Rappipuntos"
            fill
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-center opacity-25"
          />

          {/* Degradado corporativo oscuro con acento naranja */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(105deg, rgba(6, 10, 31, 0.96) 0%, rgba(0, 3, 101, 0.88) 58%, rgba(255, 87, 34, 0.3) 100%)',
            }}
          />

          <div className="relative z-10 p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl space-y-3.5">
              <div className="inline-flex items-center gap-2">
                <span className="h-[2px] w-7 bg-[#FF5722] rounded-full" />
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF8A65]">
                  CLUB RAPPIPUNTOS
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight m-0">
                Cada compra te acerca a un nuevo premio.
              </h2>
              <p className="text-sm sm:text-base text-white/80 m-0 leading-relaxed">
                Empieza a acumular Rappipuntos y disfruta de todos los beneficios de RappiGas.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Link
                href="/productos"
                className="group inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-[#FF5722] hover:bg-[#E64A19] text-white text-sm font-bold shadow-lg shadow-[#FF5722]/30 transition-all hover:-translate-y-0.5"
              >
                <Flame className="w-4 h-4" />
                <span>Pedir mi balón</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <Link
                href={hrefExplorar}
                className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold backdrop-blur-xs transition-all"
              >
                <Gift className="w-4 h-4 text-[#FF8A65]" />
                <span>Explorar premios</span>
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
