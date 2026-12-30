'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import {
  PREMIOS_ZETA_PREMIA,
  obtenerCatalogoPremios,
} from '@/app/(cliente)/cliente/canjes/premios-data';
import HeroPremios from './_sections/HeroPremios';
import PremiosDestacados from './_sections/PremiosDestacados';
import ComoFuncionaPremios from './_sections/ComoFuncionaPremios';
import NivelesFidelizacion from './_sections/NivelesFidelizacion';
import ConsultaRappipuntos from './_sections/ConsultaRappipuntos';
import CtaFinalPremios from './_sections/CtaFinalPremios';

export default function PremiosContent() {
  const { estaAutenticado, usuario, cargarSesionDesdeStorage } = useAuthStore();
  const [catalogoPremios, setCatalogoPremios] = useState(PREMIOS_ZETA_PREMIA);

  useEffect(() => {
    cargarSesionDesdeStorage();
    setCatalogoPremios(obtenerCatalogoPremios());

    const handleSync = () => setCatalogoPremios(obtenerCatalogoPremios());
    const handleStorage = (e) => {
      if (e.key === 'rappigas_catalogo_premios') {
        setCatalogoPremios(obtenerCatalogoPremios());
      }
    };

    window.addEventListener('catalogo_premios_actualizado', handleSync);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('catalogo_premios_actualizado', handleSync);
      window.removeEventListener('storage', handleStorage);
    };
  }, [cargarSesionDesdeStorage]);

  const esClienteAutenticado = Boolean(estaAutenticado && usuario?.rol === 'CLIENTE');

  // 2 premios destacados reales con stock para las tarjetas flotantes del Hero
  const premiosDestacadosHero = useMemo(() => {
    const disponibles = catalogoPremios.filter((p) => (p.stock ?? 0) > 0 && p.destacado);
    const balon = disponibles.find((p) => p.id === 'zp-05') || disponibles[0];
    const vale = disponibles.find((p) => p.id === 'zp-03') || disponibles[1];
    return [balon, vale].filter(Boolean);
  }, [catalogoPremios]);

  return (
    <div className="w-full bg-white text-slate-900 font-sans overflow-x-clip">
      <HeroPremios premiosDestacadosHero={premiosDestacadosHero} />

      <PremiosDestacados
        premios={catalogoPremios}
        esClienteAutenticado={esClienteAutenticado}
      />

      <ComoFuncionaPremios />

      <NivelesFidelizacion />

      <ConsultaRappipuntos
        estaAutenticado={estaAutenticado}
        usuario={usuario}
      />

      <CtaFinalPremios esClienteAutenticado={esClienteAutenticado} />
    </div>
  );
}
