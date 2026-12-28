'use client';

import { useRouter } from 'next/navigation';
import { Clock, Gift, ShieldCheck, Truck } from 'lucide-react';
import { Card3DList } from '@/components/ui/card-3d';

const HomeGarantias = () => {
  const router = useRouter();

  const pilares = [
    {
      id: 'suma-puntos',
      title: 'Suma en Cada Compra',
      description:
        'Puntos automáticos en tu cuenta por cada balón de gas solicitado.',
      icon: <Clock className="w-5 h-5" />,
      badge: 'Rappipuntos',
      actionLabel: 'Ver puntos',
      theme: 'orange',
      onClick: () => router.push('/premios/catalogo'),
    },
    {
      id: 'canjea-premios',
      title: 'Canjea Premios Gratis',
      description:
        'Ollas, sartenes, recargas y electrohogar directo sin sorteos.',
      icon: <Gift className="w-5 h-5" />,
      badge: 'Sin sorteos',
      actionLabel: 'Ver catálogo',
      theme: 'danger',
      onClick: () => router.push('/premios/catalogo'),
    },
    {
      id: 'balanza-digital',
      title: 'Balanza Digital en Puerta',
      description:
        'Pesaje verificado de 10 kg frente a ti antes de pagar contraentrega.',
      icon: <ShieldCheck className="w-5 h-5" />,
      badge: 'Peso exacto',
      actionLabel: 'Conocer más',
      theme: 'navy',
      onClick: () => {
        const el = document.getElementById('inicio-sobre-rappigas');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
        else router.push('/pedir-gas');
      },
    },
    {
      id: 'delivery-gratis',
      title: 'Delivery 100% Gratis',
      description:
        'Llegamos en 25 a 35 min sin costo de envío. Yape, Plin o POS.',
      icon: <Truck className="w-5 h-5" />,
      badge: '25-35 min',
      actionLabel: 'Pedir ahora',
      theme: 'success',
      onClick: () => router.push('/pedir-gas'),
    },
  ];

  return (
    <div className="rg-guarantees-wrap">
      <style dangerouslySetInnerHTML={{ __html: `
        .rg-guarantees-wrap {
          position: relative;
          z-index: 10;
          margin-top: -48px;
          padding-bottom: 20px;
        }
        @media (max-width: 639px) {
          .rg-guarantees-wrap {
            margin-top: -28px;
            padding-bottom: 16px;
          }
        }
      ` }} />

      <div className="container">
        <Card3DList
          cards={pilares}
          columns={4}
          gap="md"
          size="xs"
          variant="premium"
          staggerDelay={0.07}
        />
      </div>
    </div>
  );
};

export default HomeGarantias;
