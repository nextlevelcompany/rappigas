'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Nav from './Nav';
import { useAuthStore } from '@/store/auth-store';
import { useUIThemeStore } from '@/store/ui-theme.store';

export default function HeaderPrincipal({ variant }) {
  const pathname = usePathname();
  const [mobileToggle, setMobileToggle] = useState(false);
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

  return (
    <div className='header-area2 header_nav_03' id="inicio">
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
        @media (max-width: 1199px) {
          .rg-topbar-subtitle {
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
      ` }} />

      <header
        className={`cs_site_header cs_style_1 ${
          variant ? variant : ''
        } cs_sticky_header cs_site_header_full_width ${
          mobileToggle ? 'cs_mobile_toggle_active' : ''
        } ${isSticky ? isSticky : ''}`}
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
    </div>
  );
}
