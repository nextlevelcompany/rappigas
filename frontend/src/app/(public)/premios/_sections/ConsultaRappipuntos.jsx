'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Coins,
  Crown,
  Gift,
  Phone,
  RefreshCw,
} from 'lucide-react';

export default function ConsultaRappipuntos({ estaAutenticado, usuario }) {
  const [telefonoConsulta, setTelefonoConsulta] = useState('');
  const [resultadoConsulta, setResultadoConsulta] = useState(null);
  const [consultandoPuntos, setConsultandoPuntos] = useState(false);

  const handleConsultarPuntos = (e) => {
    e.preventDefault();
    const tel = telefonoConsulta.trim().replace(/\s+/g, '');
    if (tel.length < 9) {
      alert('Ingresa un número de celular válido de 9 dígitos.');
      return;
    }

    setConsultandoPuntos(true);
    setTimeout(() => {
      setResultadoConsulta({
        nombre: 'Cliente RappiGas',
        puntos: 280,
        nivel: 'Socio Plata',
      });
      setConsultandoPuntos(false);
    }, 600);
  };

  return (
    <section
      id="consulta-puntos"
      className="scroll-mt-24 py-16 lg:py-20 bg-[#F6F8FC] border-y border-slate-200/70"
    >
      <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="rounded-3xl bg-white border border-slate-200/90 shadow-[0_14px_36px_rgba(0,3,101,0.06)] p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
        >
          {estaAutenticado && usuario ? (
            <>
              <div className="space-y-2 max-w-xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#FF5722]">
                  <Crown className="w-4 h-4" />
                  Sesión activa
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#000365] tracking-tight m-0">
                  ¡Hola, {usuario.nombres}! Descubre cuántos puntos tienes.
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 m-0 leading-relaxed">
                  Consulta tu saldo de Rappipuntos y descubre qué premios puedes conseguir directamente desde tu catálogo personal.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/cliente/canjes"
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-xl bg-[#FF5722] hover:bg-[#E64A19] text-white text-sm font-bold shadow-md shadow-[#FF5722]/20 transition"
                >
                  <Gift className="w-4 h-4" />
                  <span>Ir a mis canjes</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2 max-w-xl">
                <div className="inline-flex items-center gap-2">
                  <span className="h-[2px] w-7 bg-[#FF5722] rounded-full" />
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#FF5722]">
                    CONSULTA DE RAPPIPUNTOS
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#000365] tracking-tight m-0">
                  Descubre cuántos puntos tienes.
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 m-0 leading-relaxed">
                  Consulta tu saldo de Rappipuntos y descubre qué premios puedes conseguir.
                </p>
              </div>

              <form
                onSubmit={handleConsultarPuntos}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto"
              >
                <div className="relative flex-1 sm:w-64">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    maxLength={9}
                    value={telefonoConsulta}
                    onChange={(e) =>
                      setTelefonoConsulta(e.target.value.replace(/\D/g, ''))
                    }
                    placeholder="Ingresa tu celular (9 dígitos)"
                    className="w-full h-12 pl-10 pr-4 text-sm font-mono rounded-xl bg-[#F6F8FC] border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:border-[#FF5722] focus:ring-2 focus:ring-[#FF5722]/20 transition"
                  />
                </div>

                <button
                  type="submit"
                  disabled={consultandoPuntos || telefonoConsulta.length < 9}
                  className="h-12 px-6 rounded-xl bg-[#000365] hover:bg-[#000480] disabled:opacity-50 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer transition"
                >
                  {consultandoPuntos ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Coins className="w-4 h-4 text-[#FF8A65]" />
                  )}
                  <span>Consultar puntos</span>
                </button>
              </form>
            </>
          )}
        </motion.div>

        {resultadoConsulta && (
          <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 m-0">
                  Línea {telefonoConsulta}:{' '}
                  <strong className="text-emerald-700 font-mono">
                    +{resultadoConsulta.puntos} PUNTOS
                  </strong>
                </p>
                <span className="text-xs text-slate-600">
                  Nivel actual: <strong>{resultadoConsulta.nivel}</strong> • Tienes puntos disponibles para canjear en el catálogo.
                </span>
              </div>
            </div>

            <Link
              href="/auth/login?redirect=/cliente/canjes"
              className="h-10 px-5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 transition"
            >
              <span>Canjear ahora</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
