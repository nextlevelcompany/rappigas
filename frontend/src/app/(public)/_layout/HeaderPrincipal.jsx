'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Nav from './Nav';
import { useAuthStore } from '@/store/auth-store';
import { useUIThemeStore } from '@/store/ui-theme.store';

const DRAWER_ITEMS = [
  { name: 'Inicio', href: '/', icon: 'bi-house-door' },
  { name: 'Productos', href: '/productos', icon: 'bi-box-seam' },
  { name: 'Cobertura', href: '/cobertura', icon: 'bi-geo-alt' },
  {
    name: 'Premios',
    href: '/premios',
    icon: 'bi-gift',
    subItems: [
      { name: 'Club de Premios', href: '/premios' },
      { name: 'Catálogo de Canjes', href: '/premios/catalogo' },
    ],
  },
  { name: 'Nosotros', href: '/nosotros', icon: 'bi-people' },
  { name: 'Contacto', href: '/contacto', icon: 'bi-chat-dots' },
  { name: 'Distribuidores', href: '/auth/registro-empresa', icon: 'bi-briefcase' },
];

export default function HeaderPrincipal({ variant }) {
  const pathname = usePathname();
  const [mobileToggle, setMobileToggle] = useState(false);
  const [drawerPremiosOpen, setDrawerPremiosOpen] = useState(
    () => Boolean(pathname && pathname.startsWith('/premios'))
  );
  const [isSticky, setIsSticky] = useState('');

  const { estaAutenticado, usuario, cargarSesionDesdeStorage } = useAuthStore();
  const {
    customWebLogoUrl,
    customWebLogoHeight,
    customLogoUrl,
    customLogoHeight,
    loadTheme,
  } = useUIThemeStore();

  useEffect(() => {
    cargarSesionDesdeStorage();
    loadTheme();
  }, [cargarSesionDesdeStorage, loadTheme]);

  // Cerrar el drawer con tecla Escape y bloquear scroll de fondo cuando está abierto
  useEffect(() => {
    if (!mobileToggle) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileToggle(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileToggle]);

  // Cerrar drawer automáticamente al cambiar de ruta
  useEffect(() => {
    setMobileToggle(false);
  }, [pathname]);

  const webLogo = customWebLogoUrl || customLogoUrl || '/assets/img/logo/Logo_rappi_gas.png';
  const logoHeight = customWebLogoHeight || customLogoHeight || 52;

  const dashboardUrl = usuario?.rol === 'ADMIN'
    ? '/admin/dashboard'
    : usuario?.rol === 'EMPRESA'
    ? '/empresa/dashboard'
    : usuario?.rol === 'REPARTIDOR'
    ? '/repartidor/pedidos'
    : '/cliente/tienda';

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollPos = window.scrollY;
      if (currentScrollPos <= 40) {
        setIsSticky('');
      } else {
        setIsSticky('cs-gescout_show cs-gescout_sticky');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const isDrawerItemActive = (item) => {
    if (item.href === '/') return pathname === '/';
    if (pathname === item.href) return true;
    if (item.subItems?.some((sub) => pathname === sub.href)) return true;
    return Boolean(pathname && pathname.startsWith(item.href));
  };

  return (
    <div className="header-area2 header_nav_03" id="inicio">
      <style dangerouslySetInnerHTML={{ __html: `
        .rg-topbar-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 6px 0;
        }
        .rg-topbar-subtitle {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.72);
          margin: 0;
        }
        .rg-mobile-quick-cta {
          display: none;
        }

        /* Desactivar por completo el menú desplegable legacy de main.css en <1200px */
        @media (max-width: 1199px) {
          .rg-topbar-subtitle {
            display: none !important;
          }
          .header-area2 .cs_nav .cs_nav_list {
            display: none !important;
          }
        }

        @media (max-width: 767px) {
          .rg-mobile-quick-cta {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: linear-gradient(135deg, #FF5722 0%, #D84315 100%);
            color: #ffffff !important;
            font-weight: 700;
            font-size: 13px;
            padding: 8px 14px;
            border-radius: 8px;
            text-decoration: none !important;
            box-shadow: 0 4px 12px rgba(216, 67, 21, 0.28);
            white-space: nowrap;
            margin-right: 46px;
          }
          .header-area2 .cs_main_header_in {
            min-height: 68px !important;
          }
          .header-area2 .cs_site_branding img {
            height: 42px !important;
            min-height: 38px !important;
            max-height: 44px !important;
          }
        }

        @media (max-width: 370px) {
          .rg-mobile-quick-cta {
            font-size: 12px;
            padding: 7px 10px;
            margin-right: 42px;
          }
        }

        /* ========================================================= */
        /* DRAWER LATERAL OSCURO MODERNO (MÓVIL & TABLET <1200px)    */
        /* ========================================================= */
        .rg-drawer-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(2, 6, 23, 0.62);
          backdrop-filter: blur(3px);
          -webkit-backdrop-filter: blur(3px);
          z-index: 9998;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.25s ease;
        }
        .rg-drawer-backdrop.open {
          opacity: 1;
          pointer-events: auto;
        }

        .rg-mobile-drawer {
          position: fixed;
          top: 0;
          left: 0;
          height: 100dvh;
          width: 300px;
          max-width: 84vw;
          background: #11161D;
          color: #E2E8F0;
          z-index: 9999;
          display: flex;
          flex-direction: column;
          border-right: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 20px 0 48px rgba(0, 0, 0, 0.48);
          transform: translateX(-104%);
          transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
          font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .rg-mobile-drawer.open {
          transform: translateX(0);
        }

        .rg-drawer-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 18px 18px 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
          flex-shrink: 0;
        }

        .rg-drawer-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          text-decoration: none !important;
        }

        .rg-drawer-brand-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #FF5722 0%, #D84315 100%);
          color: #FFFFFF;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          box-shadow: 0 4px 12px rgba(255, 87, 34, 0.32);
          flex-shrink: 0;
        }

        .rg-drawer-brand-name {
          font-size: 18px;
          font-weight: 800;
          color: #FFFFFF;
          letter-spacing: -0.02em;
          line-height: 1.1;
        }

        .rg-drawer-brand-sub {
          font-size: 11px;
          color: #94A3B8;
          display: block;
          font-weight: 500;
        }

        .rg-drawer-close {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          border: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(255, 255, 255, 0.04);
          color: #94A3B8;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .rg-drawer-close:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #FFFFFF;
        }

        .rg-drawer-body {
          flex: 1;
          overflow-y: auto;
          padding: 16px 14px;
          display: flex;
          flex-direction: column;
          gap: 4px;
          scrollbar-width: thin;
          scrollbar-color: rgba(148, 163, 184, 0.28) transparent;
        }

        .rg-drawer-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          padding: 12px 14px;
          border-radius: 10px;
          color: #CBD5E1 !important;
          text-decoration: none !important;
          font-size: 15px;
          font-weight: 500;
          background: transparent;
          border: 1px solid transparent;
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: left;
        }
        .rg-drawer-item:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #FFFFFF !important;
        }
        .rg-drawer-item.active {
          background: rgba(255, 87, 34, 0.12);
          border-color: rgba(255, 87, 34, 0.28);
          color: #FFFFFF !important;
          font-weight: 700;
        }

        .rg-drawer-item-left {
          display: inline-flex;
          align-items: center;
          gap: 13px;
        }

        .rg-drawer-item-icon {
          font-size: 18px;
          color: #94A3B8;
          width: 22px;
          text-align: center;
          transition: color 0.2s ease;
        }
        .rg-drawer-item.active .rg-drawer-item-icon,
        .rg-drawer-item:hover .rg-drawer-item-icon {
          color: #FF5722;
        }

        .rg-drawer-chevron {
          font-size: 13px;
          color: #94A3B8;
          transition: transform 0.22s ease;
        }
        .rg-drawer-chevron.open {
          transform: rotate(180deg);
          color: #FFFFFF;
        }

        /* Submenú con línea vertical izquierda estilo moderno */
        .rg-drawer-sublist {
          margin: 4px 0 8px 24px;
          padding-left: 14px;
          border-left: 1px solid rgba(255, 255, 255, 0.14);
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .rg-drawer-subitem {
          display: block;
          padding: 10px 14px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          color: #94A3B8 !important;
          text-decoration: none !important;
          border: 1px solid transparent;
          transition: all 0.2s ease;
        }
        .rg-drawer-subitem:hover {
          color: #FFFFFF !important;
          background: rgba(255, 255, 255, 0.05);
        }
        .rg-drawer-subitem.active {
          background: rgba(51, 65, 85, 0.55);
          border-color: rgba(148, 163, 184, 0.3);
          color: #FFFFFF !important;
          font-weight: 700;
        }

        /* Footer card fijo en la parte inferior del drawer */
        .rg-drawer-footer {
          padding: 14px;
          border-top: 1px solid rgba(255, 255, 255, 0.07);
          flex-shrink: 0;
        }

        .rg-drawer-footer-card {
          background: rgba(255, 255, 255, 0.035);
          border: 1px solid rgba(255, 255, 255, 0.09);
          border-radius: 14px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .rg-drawer-cta-primary {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 11px 14px;
          border-radius: 10px;
          background: linear-gradient(135deg, #FF5722 0%, #D84315 100%);
          color: #FFFFFF !important;
          font-size: 14px;
          font-weight: 700;
          text-decoration: none !important;
          box-shadow: 0 6px 16px rgba(216, 67, 21, 0.32);
        }

        .rg-drawer-cta-secondary {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 10px 14px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #F8FAFC !important;
          font-size: 13.5px;
          font-weight: 600;
          text-decoration: none !important;
        }

        .rg-drawer-phone {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          font-size: 12px;
          color: #94A3B8 !important;
          text-decoration: none !important;
          padding-top: 4px;
        }
        .rg-drawer-phone strong {
          color: #E2E8F0;
        }

        @media (min-width: 1200px) {
          .rg-drawer-backdrop,
          .rg-mobile-drawer {
            display: none !important;
          }
        }
      ` }} />

      <header
        className={`cs_site_header cs_style_1 ${
          variant ? variant : ''
        } cs_sticky_header cs_site_header_full_width ${isSticky ? isSticky : ''}`}
        style={{
          backgroundColor: '#ffffff',
          boxShadow: isSticky ? '0 4px 20px rgba(15, 23, 42, 0.08)' : '0 1px 0 rgba(15, 23, 42, 0.06)',
        }}
      >
        {/* Top Header */}
        {!isSticky && (
          <div className="cs_top_header" style={{ background: '#0B1538', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="container">
              <div className="rg-topbar-inner">
                <div className="d-flex align-items-center gap-2">
                  <a
                    href="#como-crear-cuenta"
                    className="badge bg-warning text-dark px-2 py-1 fw-bold text-decoration-none"
                    style={{ fontSize: '10.5px', borderRadius: '6px' }}
                  >
                    <i className="bi bi-phone me-1"></i> Descargar App
                  </a>
                  <p className="rg-topbar-subtitle">
                    Gas de Cocina con Balanza Digital para Hogares y Negocios
                  </p>
                </div>

                <div className="d-flex align-items-center justify-content-end gap-3 ms-auto" style={{ fontSize: '12.5px' }}>
                  <Link
                    href="/auth/registro-empresa"
                    className="text-warning text-decoration-none fw-bold d-inline-flex align-items-center"
                  >
                    <i className="bi bi-briefcase me-1"></i> ¿Eres Distribuidor? Afíliate
                  </Link>
                  <span className="text-white-50">|</span>
                  <a
                    href="tel:977665554"
                    className="text-white text-decoration-none d-inline-flex align-items-center fw-medium"
                  >
                    <i className="bi bi-telephone-fill me-1" style={{ color: '#FF5722', fontSize: '12px' }}></i> 977 665 554
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Header */}
        <div className="cs_main_header" style={{ backgroundColor: '#ffffff' }}>
          <div className="container">
            <div className="cs_main_header_in" style={{ minHeight: '76px', height: 'auto', paddingTop: '6px', paddingBottom: '6px' }}>
              {/* Logo */}
              <div className="cs_main_header_left d-flex align-items-center flex-shrink-0">
                <Link className="cs_site_branding d-flex align-items-center flex-shrink-0" href="/">
                  <img
                    src={webLogo}
                    alt="Logo RappiGas Perú"
                    style={{
                      height: `${logoHeight}px`,
                      maxHeight: `${Math.max(logoHeight, 52)}px`,
                      minHeight: '46px',
                      width: 'auto',
                      objectFit: 'contain',
                    }}
                  />
                </Link>
              </div>

              {/* Navigation Center */}
              <div className="cs_main_header_center">
                <div className="cs_nav cs_primary_font">
                  <span
                    className={
                      mobileToggle
                        ? 'cs-munu_toggle cs_teggle_active'
                        : 'cs-munu_toggle'
                    }
                    onClick={() => setMobileToggle(!mobileToggle)}
                    role="button"
                    tabIndex={0}
                    aria-label="Abrir menú de navegación"
                    aria-expanded={mobileToggle}
                  >
                    <span></span>
                  </span>
                  <Nav setMobileToggle={setMobileToggle} />
                </div>
              </div>

              {/* Quick CTA visible solo en móvil (<768px) junto al menú hamburguesa */}
              <Link href="/pedir-gas" className="rg-mobile-quick-cta">
                <i className="bi bi-bag-check-fill"></i>
                <span>Pedir Gas</span>
              </Link>

              {/* Right Action Buttons (Tablet + Desktop) */}
              <div className="cs_main_header_right header_right_one">
                <div className="header1-buttons d-flex align-items-center gap-2">
                  {/* Botón Secundario: Iniciar Sesión / Mi Panel */}
                  {estaAutenticado && usuario ? (
                    <Link
                      href={dashboardUrl}
                      className="btn fw-bold px-3 py-2 text-decoration-none text-white"
                      style={{
                        borderRadius: '10px',
                        backgroundColor: '#10B981',
                        border: '1.5px solid #10B981',
                        fontSize: '14px',
                        transition: 'all 0.25s ease',
                        display: 'inline-flex',
                        alignItems: 'center',
                      }}
                    >
                      <i className="bi bi-person-circle me-1"></i> Mi Panel ({usuario.nombres || 'Usuario'})
                    </Link>
                  ) : (
                    <Link
                      href="/auth/login"
                      className="btn fw-bold px-3 py-2 text-decoration-none"
                      style={{
                        borderRadius: '10px',
                        border: '1.5px solid #0B1538',
                        backgroundColor: (pathname === '/login' || pathname === '/auth/login') ? '#0B1538' : 'transparent',
                        color: (pathname === '/login' || pathname === '/auth/login') ? '#ffffff' : '#0B1538',
                        fontSize: '14px',
                        transition: 'all 0.25s ease',
                        display: 'inline-flex',
                        alignItems: 'center',
                      }}
                    >
                      <i className="bi bi-person-fill me-1"></i> Iniciar Sesión
                    </Link>
                  )}

                  {/* Botón Primario: Pedir Balón de Gas */}
                  <Link
                    href="/pedir-gas"
                    className="btn fw-bold px-4 py-2 text-decoration-none text-white"
                    style={{
                      background: 'linear-gradient(135deg, #FF5722 0%, #D84315 100%)',
                      boxShadow: pathname === '/pedir-gas'
                        ? '0 0 0 3px rgba(255, 87, 34, 0.35), 0 6px 14px rgba(216, 67, 21, 0.32)'
                        : '0 6px 14px rgba(216, 67, 21, 0.28)',
                      cursor: 'pointer',
                      padding: '10px 20px',
                      borderRadius: '10px',
                      fontSize: '14px',
                      display: 'inline-flex',
                      alignItems: 'center',
                    }}
                  >
                    <i className="bi bi-bag-check-fill me-1"></i> Solicitar Gas
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Backdrop del Drawer Móvil/Tablet */}
      <div
        className={`rg-drawer-backdrop ${mobileToggle ? 'open' : ''}`}
        onClick={() => setMobileToggle(false)}
        aria-hidden={!mobileToggle}
      />

      {/* Drawer Lateral Oscuro Moderno (Móvil & Tablet) */}
      <aside
        className={`rg-mobile-drawer ${mobileToggle ? 'open' : ''}`}
        aria-label="Menú principal móvil"
        aria-hidden={!mobileToggle}
      >
        <div className="rg-drawer-header">
          <Link href="/" className="rg-drawer-brand" onClick={() => setMobileToggle(false)}>
            <span className="rg-drawer-brand-icon">
              <i className="bi bi-fire"></i>
            </span>
            <div>
              <span className="rg-drawer-brand-name">RappiGas</span>
              <span className="rg-drawer-brand-sub">Gas rápido y seguro</span>
            </div>
          </Link>
          <button
            type="button"
            className="rg-drawer-close"
            onClick={() => setMobileToggle(false)}
            aria-label="Cerrar menú"
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>

        <nav className="rg-drawer-body">
          {DRAWER_ITEMS.map((item) => {
            const active = isDrawerItemActive(item);
            const hasChildren = Boolean(item.subItems?.length);

            if (hasChildren) {
              return (
                <div key={item.href}>
                  <button
                    type="button"
                    className={`rg-drawer-item ${active ? 'active' : ''}`}
                    onClick={() => setDrawerPremiosOpen((prev) => !prev)}
                    aria-expanded={drawerPremiosOpen}
                  >
                    <span className="rg-drawer-item-left">
                      <i className={`bi ${item.icon} rg-drawer-item-icon`}></i>
                      <span>{item.name}</span>
                    </span>
                    <i className={`bi bi-chevron-down rg-drawer-chevron ${drawerPremiosOpen ? 'open' : ''}`}></i>
                  </button>

                  {drawerPremiosOpen && (
                    <div className="rg-drawer-sublist">
                      {item.subItems.map((sub) => {
                        const subActive = pathname === sub.href;
                        return (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            className={`rg-drawer-subitem ${subActive ? 'active' : ''}`}
                            onClick={() => setMobileToggle(false)}
                          >
                            {sub.name}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rg-drawer-item ${active ? 'active' : ''}`}
                onClick={() => setMobileToggle(false)}
              >
                <span className="rg-drawer-item-left">
                  <i className={`bi ${item.icon} rg-drawer-item-icon`}></i>
                  <span>{item.name}</span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="rg-drawer-footer">
          <div className="rg-drawer-footer-card">
            <Link
              href="/pedir-gas"
              className="rg-drawer-cta-primary"
              onClick={() => setMobileToggle(false)}
            >
              <i className="bi bi-bag-check-fill"></i>
              <span>Solicitar Gas Ahora</span>
            </Link>

            {estaAutenticado && usuario ? (
              <Link
                href={dashboardUrl}
                className="rg-drawer-cta-secondary"
                onClick={() => setMobileToggle(false)}
              >
                <i className="bi bi-person-circle"></i>
                <span>Mi Panel ({usuario.nombres || 'Usuario'})</span>
              </Link>
            ) : (
              <Link
                href="/auth/login"
                className="rg-drawer-cta-secondary"
                onClick={() => setMobileToggle(false)}
              >
                <i className="bi bi-person-fill"></i>
                <span>Iniciar Sesión</span>
              </Link>
            )}

            <a href="tel:977665554" className="rg-drawer-phone">
              <i className="bi bi-telephone-fill" style={{ color: '#FF5722' }}></i>
              <span>Central 24/7: <strong>977 665 554</strong></span>
            </a>
          </div>
        </div>
      </aside>
    </div>
  );
}
