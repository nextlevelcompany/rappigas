'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const DEFAULT_SLIDES = [
  {
    id: 1,
    eyebrow: 'Gas de Cocina Limpio y Rendidor',
    titleStart: 'Tu Balón de Gas a Domicilio',
    titleHighlight: 'en 30 Minutos',
    content:
      'Delivery 100% gratis directo a tu puerta. Comprueba los 10 kg exactos en balanza digital y paga contraentrega con Yape, Plin, POS o efectivo.',
    primaryBtn: { label: 'Pedir Gas Ahora', href: '/pedir-gas' },
    secondaryBtn: { label: 'Ver Cobertura', href: '/cobertura' },
    trustPills: [
      { icon: 'bi-patch-check-fill', text: '10 kg exactos' },
      { icon: 'bi-truck', text: 'Delivery S/ 0' },
      { icon: 'bi-credit-card-2-front-fill', text: 'Yape, Plin o POS' },
    ],
    image: '/assets/img/hero/hero1-image2.png',
    imageAlt: 'Repartidor RappiGas entregando balón de gas de cocina a domicilio',
    topBadge: {
      title: 'Delivery 100% Gratis',
      subtitle: 'Llegamos en 25 a 35 min',
      icon: 'bi-truck',
      color: '#16A34A',
      bg: '#DCFCE7',
    },
    bottomBadge: {
      title: 'Balanza Digital en Puerta',
      subtitle: '10 kg exactos verificados',
      icon: 'bi-shield-check',
      color: '#FF5722',
      bg: '#FFEDD5',
    },
  },
  {
    id: 2,
    eyebrow: 'Club de Recompensas Rappipuntos',
    titleStart: 'Suma Puntos y Canjea',
    titleHighlight: 'Premios Gratis',
    content:
      'Pide por la app o la web y acumula puntos automáticos con cada balón. Canjea recargas gratis, ollas, sartenes y electrohogar sin sorteos.',
    primaryBtn: { label: 'Ver Premios y Puntos', href: '/premios' },
    secondaryBtn: { label: 'Pedir Gas Ahora', href: '/pedir-gas' },
    trustPills: [
      { icon: 'bi-stars', text: '+50 pts por balón' },
      { icon: 'bi-gift-fill', text: 'Canje sin sorteos' },
      { icon: 'bi-truck', text: 'Entrega gratis' },
    ],
    image: '/assets/img/hero/premios_rappigas.png',
    imageAlt: 'Cliente feliz canjeando premios gratis con Rappipuntos',
    topBadge: {
      title: '+50 Puntos por Balón',
      subtitle: 'Acumula en cada pedido',
      icon: 'bi-stars',
      color: '#D97706',
      bg: '#FEF3C7',
    },
    bottomBadge: {
      title: 'Canjea Premios Gratis',
      subtitle: 'Electrohogar y balones',
      icon: 'bi-gift-fill',
      color: '#DC2626',
      bg: '#FEE2E2',
    },
  },
];

export default function HomeHeroBanner({ bgImg = '/assets/img/bg/hero1-bg.png', slides }) {
  const activeSlides = slides && slides.length > 0 ? slides : DEFAULT_SLIDES;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused || activeSlides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isPaused, activeSlides.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
  };

  const slide = activeSlides[currentIndex] || DEFAULT_SLIDES[0];

  return (
    <div
      className="rg-hero-wrapper"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      style={{
        backgroundImage: bgImg
          ? `linear-gradient(135deg, rgba(248, 250, 252, 0.92) 0%, rgba(241, 245, 252, 0.86) 55%, rgba(255, 247, 237, 0.85) 100%), url(${bgImg})`
          : 'linear-gradient(135deg, #F8FAFC 0%, #EEF2FF 60%, #FFF7ED 100%)',
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <style dangerouslySetInnerHTML={{ __html: `
        .rg-hero-wrapper {
          position: relative;
          overflow: hidden;
          padding: 136px 0 96px;
          border-bottom: 1px solid rgba(15, 23, 42, 0.06);
        }

        .rg-hero-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.02fr) minmax(0, 0.98fr);
          gap: 40px;
          align-items: center;
          min-height: 510px;
        }

        .rg-hero-content {
          position: relative;
          z-index: 3;
          animation: rgHeroFadeIn 0.35s ease;
        }

        @keyframes rgHeroFadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .rg-hero-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #FFFFFF;
          border: 1px solid rgba(255, 87, 34, 0.22);
          color: #C2410C;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          padding: 6px 14px;
          border-radius: 9999px;
          box-shadow: 0 2px 10px rgba(255, 87, 34, 0.08);
          margin-bottom: 18px;
        }

        .rg-hero-title {
          font-size: clamp(32px, 3.8vw, 52px);
          font-weight: 900;
          line-height: 1.1;
          letter-spacing: -0.025em;
          color: #0B1538;
          margin: 0 0 16px;
        }

        .rg-hero-title-accent {
          color: #FF5722;
          display: inline-block;
        }

        .rg-hero-desc {
          font-size: 16px;
          line-height: 1.6;
          color: #475569;
          max-width: 520px;
          margin: 0 0 26px;
        }

        .rg-hero-actions {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin-bottom: 24px;
        }

        .rg-btn-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          background: linear-gradient(135deg, #FF5722 0%, #D84315 100%);
          color: #FFFFFF !important;
          font-weight: 800;
          font-size: 15px;
          padding: 14px 26px;
          border-radius: 12px;
          text-decoration: none !important;
          box-shadow: 0 10px 24px rgba(216, 67, 21, 0.3);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .rg-btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 28px rgba(216, 67, 21, 0.38);
          color: #FFFFFF !important;
        }

        .rg-btn-secondary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: #FFFFFF;
          color: #0B1538 !important;
          border: 1.5px solid #CBD5E1;
          font-weight: 700;
          font-size: 15px;
          padding: 13px 22px;
          border-radius: 12px;
          text-decoration: none !important;
          transition: border-color 0.2s ease, background 0.2s ease, transform 0.2s ease;
        }

        .rg-btn-secondary:hover {
          border-color: #0B1538;
          background: #F8FAFC;
          transform: translateY(-2px);
          color: #0B1538 !important;
        }

        .rg-hero-trust-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px 18px;
        }

        .rg-hero-trust-item {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 600;
          color: #334155;
        }

        .rg-hero-trust-item i {
          color: #FF5722;
          font-size: 14px;
        }

        /* Columna Visual */
        .rg-hero-visual {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 470px;
          animation: rgHeroFadeIn 0.4s ease;
        }

        .rg-hero-img {
          max-height: 460px;
          max-width: 92%;
          width: auto;
          object-fit: contain;
          filter: drop-shadow(0 22px 32px rgba(11, 21, 56, 0.16));
          position: relative;
          z-index: 2;
        }

        .rg-hero-badge {
          position: absolute;
          z-index: 5;
          background: rgba(255, 255, 255, 0.96);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(15, 23, 42, 0.08);
          border-radius: 14px;
          padding: 12px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          box-shadow: 0 14px 30px rgba(15, 23, 42, 0.12);
          max-width: 270px;
        }

        .rg-hero-badge-top {
          top: 22px;
          right: 8px;
          animation: rgFloatTop 4s ease-in-out infinite;
        }

        .rg-hero-badge-bottom {
          bottom: 24px;
          left: 6px;
          animation: rgFloatBottom 4s ease-in-out infinite;
        }

        @keyframes rgFloatTop {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }

        @keyframes rgFloatBottom {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(6px); }
        }

        .rg-hero-badge-icon {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          flex-shrink: 0;
        }

        .rg-hero-badge-title {
          font-size: 13.5px;
          font-weight: 800;
          color: #0B1538;
          line-height: 1.2;
        }

        .rg-hero-badge-sub {
          font-size: 12px;
          color: #64748B;
          line-height: 1.25;
          margin-top: 2px;
        }

        /* Controles inferiores del slider (dots + flechas limpias) */
        .rg-hero-controls {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 22px;
          position: relative;
          z-index: 6;
        }

        .rg-hero-dots {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .rg-hero-dot {
          width: 10px;
          height: 10px;
          border-radius: 9999px;
          border: none;
          padding: 0;
          background: #CBD5E1;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .rg-hero-dot.active {
          width: 30px;
          background: #FF5722;
        }

        .rg-hero-arrows {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .rg-hero-arrow {
          width: 42px;
          height: 42px;
          border-radius: 9999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease;
          font-size: 16px;
        }

        .rg-hero-arrow.prev {
          background: #FFFFFF !important;
          color: #0B1538 !important;
          border: 1px solid #CBD5E1 !important;
          box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
        }

        .rg-hero-arrow.prev:hover {
          border-color: #0B1538 !important;
          background: #F8FAFC !important;
        }

        .rg-hero-arrow.next {
          background: #FF5722 !important;
          color: #FFFFFF !important;
          border: 1px solid #FF5722 !important;
          box-shadow: 0 6px 16px rgba(255, 87, 34, 0.3);
        }

        .rg-hero-arrow.next:hover {
          background: #D84315 !important;
        }

        /* Tablet (768px - 991px) */
        @media (max-width: 991px) {
          .rg-hero-wrapper {
            padding: 136px 0 84px;
          }
          .rg-hero-grid {
            grid-template-columns: 1fr;
            gap: 28px;
            min-height: auto;
          }
          .rg-hero-visual {
            min-height: 360px;
          }
          .rg-hero-img {
            max-height: 350px;
          }
          .rg-hero-badge {
            padding: 10px 14px;
            max-width: 240px;
          }
          .rg-hero-badge-top {
            top: 10px;
            right: 12px;
          }
          .rg-hero-badge-bottom {
            bottom: 10px;
            left: 12px;
          }
        }

        /* Móvil (< 640px) */
        @media (max-width: 639px) {
          .rg-hero-wrapper {
            padding: 86px 0 58px;
          }
          .rg-hero-eyebrow {
            font-size: 11px;
            padding: 5px 12px;
            margin-bottom: 12px;
          }
          .rg-hero-title {
            font-size: 30px;
            margin-bottom: 12px;
          }
          .rg-hero-desc {
            font-size: 14.5px;
            margin-bottom: 18px;
          }
          .rg-hero-actions {
            flex-direction: column;
            align-items: stretch;
            gap: 10px;
            margin-bottom: 16px;
          }
          .rg-btn-primary,
          .rg-btn-secondary {
            width: 100%;
            padding: 13px 18px;
            font-size: 14.5px;
          }
          .rg-hero-trust-row {
            gap: 8px 14px;
          }
          .rg-hero-trust-item {
            font-size: 12px;
          }
          .rg-hero-visual {
            min-height: 290px;
            margin-top: 6px;
          }
          .rg-hero-img {
            max-height: 270px;
          }
          .rg-hero-badge {
            padding: 8px 11px;
            gap: 8px;
            max-width: 195px;
            border-radius: 10px;
          }
          .rg-hero-badge-top {
            top: 2px;
            right: 0;
          }
          .rg-hero-badge-bottom {
            bottom: 2px;
            left: 0;
          }
          .rg-hero-badge-icon {
            width: 34px;
            height: 34px;
            font-size: 16px;
            border-radius: 8px;
          }
          .rg-hero-badge-title {
            font-size: 12px;
          }
          .rg-hero-badge-sub {
            font-size: 10.5px;
          }
          .rg-hero-controls {
            justify-content: center;
            margin-top: 16px;
          }
          .rg-hero-arrows {
            display: none;
          }
        }
      ` }} />

      <div className="container">
        <div className="rg-hero-grid" key={slide.id}>
          {/* Columna Izquierda: Mensaje, CTAs y Confianza */}
          <div className="rg-hero-content">
            <span className="rg-hero-eyebrow">
              <i className="bi bi-fire" style={{ color: '#FF5722', fontSize: '14px' }}></i>
              <span>{slide.eyebrow}</span>
            </span>

            <h1 className="rg-hero-title">
              {slide.titleStart}{' '}
              <span className="rg-hero-title-accent">{slide.titleHighlight}</span>
            </h1>

            <p className="rg-hero-desc">{slide.content}</p>

            <div className="rg-hero-actions">
              <Link href={slide.primaryBtn.href} className="rg-btn-primary">
                <span>{slide.primaryBtn.label}</span>
                <i className="bi bi-arrow-right"></i>
              </Link>
              <Link href={slide.secondaryBtn.href} className="rg-btn-secondary">
                <span>{slide.secondaryBtn.label}</span>
              </Link>
            </div>

            <div className="rg-hero-trust-row">
              {slide.trustPills.map((pill, idx) => (
                <span key={idx} className="rg-hero-trust-item">
                  <i className={`bi ${pill.icon}`}></i>
                  <span>{pill.text}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Columna Derecha: Visual del Producto y Badges */}
          <div className="rg-hero-visual">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={slide.image} alt={slide.imageAlt} className="rg-hero-img" />

            {slide.topBadge && (
              <div className="rg-hero-badge rg-hero-badge-top">
                <div
                  className="rg-hero-badge-icon"
                  style={{ backgroundColor: slide.topBadge.bg, color: slide.topBadge.color }}
                >
                  <i className={`bi ${slide.topBadge.icon}`}></i>
                </div>
                <div>
                  <div className="rg-hero-badge-title">{slide.topBadge.title}</div>
                  <div className="rg-hero-badge-sub">{slide.topBadge.subtitle}</div>
                </div>
              </div>
            )}

            {slide.bottomBadge && (
              <div className="rg-hero-badge rg-hero-badge-bottom">
                <div
                  className="rg-hero-badge-icon"
                  style={{ backgroundColor: slide.bottomBadge.bg, color: slide.bottomBadge.color }}
                >
                  <i className={`bi ${slide.bottomBadge.icon}`}></i>
                </div>
                <div>
                  <div className="rg-hero-badge-title">{slide.bottomBadge.title}</div>
                  <div className="rg-hero-badge-sub">{slide.bottomBadge.subtitle}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Controles del Slider */}
        {activeSlides.length > 1 && (
          <div className="rg-hero-controls">
            <div className="rg-hero-dots" role="tablist" aria-label="Cambiar diapositiva del inicio">
              {activeSlides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={currentIndex === idx}
                  aria-label={`Ver diapositiva ${idx + 1}`}
                  className={`rg-hero-dot ${currentIndex === idx ? 'active' : ''}`}
                  onClick={() => setCurrentIndex(idx)}
                />
              ))}
            </div>

            <div className="rg-hero-arrows">
              <button
                type="button"
                className="rg-hero-arrow prev"
                onClick={handlePrev}
                aria-label="Diapositiva anterior"
              >
                <i className="bi bi-chevron-left"></i>
              </button>
              <button
                type="button"
                className="rg-hero-arrow next"
                onClick={handleNext}
                aria-label="Siguiente diapositiva"
              >
                <i className="bi bi-chevron-right"></i>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
