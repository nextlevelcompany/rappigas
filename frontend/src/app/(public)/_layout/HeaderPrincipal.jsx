'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import './rappigas-chrome.css';

const NAV_ITEMS = [
  { href: '/', label: 'Inicio' },
  { href: '/productos', label: 'Productos' },
  { href: '/cobertura', label: 'Cobertura' },
  {
    href: '/premios',
    label: 'Premios',
    children: [
      { href: '/premios', label: 'Club de Premios' },
      { href: '/premios/catalogo', label: 'Catálogo de Premios' },
    ],
  },
  { href: '/nosotros', label: 'Nosotros' },
  { href: '/contacto', label: 'Contacto' },
];

export default function HeaderPrincipal() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const { estaAutenticado, usuario, cargarSesionDesdeStorage } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(null);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    cargarSesionDesdeStorage();
  }, [cargarSesionDesdeStorage]);

  const rutaPanel =
    usuario?.rol === 'ADMIN'
      ? '/admin/dashboard'
      : usuario?.rol === 'EMPRESA'
      ? '/empresa/dashboard'
      : '/cliente/tienda';

  const primerNombre = usuario?.nombres?.trim().split(/\s+/)[0] || 'Mi cuenta';

  // Sync live cart count from localStorage + custom events
  useEffect(() => {
    const leerCantidad = () => {
      try {
        const raw = localStorage.getItem('rappigas_cart_count');
        const n = raw ? parseInt(raw, 10) : 0;
        setCartCount(Number.isFinite(n) && n > 0 ? n : 0);
      } catch {
        setCartCount(0);
      }
    };
    leerCantidad();
    const onUpdate = (e) => {
      if (e && e.detail && typeof e.detail.count === 'number') {
        setCartCount(Math.max(0, e.detail.count));
      } else {
        leerCantidad();
      }
    };
    window.addEventListener('rappigas_carrito_actualizado', onUpdate);
    window.addEventListener('storage', leerCantidad);
    return () => {
      window.removeEventListener('rappigas_carrito_actualizado', onUpdate);
      window.removeEventListener('storage', leerCantidad);
    };
  }, []);

  const handleOpenCart = () => {
    if (pathname === '/productos') {
      window.dispatchEvent(new CustomEvent('rappigas_abrir_carrito'));
    } else {
      window.location.href = '/productos';
    }
  };

  // Measure real header height so spacer leaves zero gap on non-home pages
  useEffect(() => {
    const header = document.getElementById('siteHeader');
    if (!header) return;
    const measure = () => setHeaderHeight(header.offsetHeight);
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro) ro.observe(header);
    window.addEventListener('resize', measure);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [pathname]);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Lock body scroll & support Escape key when mobile drawer is open
  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  // Scroll state & reading progress bar
  useEffect(() => {
    const bar = document.getElementById('rgScrollProgress');
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
      if (bar) {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
        bar.style.width = `${pct.toFixed(2)}%`;
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  return (
    <>
      <div className="rg-scroll-progress" id="rgScrollProgress" aria-hidden="true" />
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`} id="siteHeader">
        <div className="topbar">
          <div className="header-inner">
            <div className="topbar-grid">
              <div className="topbar-left">
                <Link className="topbar-link" href="/#club-recompensas">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="6" y="2.5" width="12" height="19" rx="2.5"></rect>
                    <line x1="10" y1="18" x2="14" y2="18"></line>
                  </svg>
                  <span>Descargar App</span>
                </Link>
              </div>

              <div className="topbar-center">
                Gas de Cocina con Balanza Digital para Hogares y Negocios
              </div>

              <div className="topbar-right">
                <Link className="topbar-link" href="/auth/registro-empresa">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="7" width="18" height="13" rx="2"></rect>
                    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                  <span className="topbar-aff-full">¿Eres Distribuidor? Afíliate</span>
                  <span className="topbar-aff-short">Afíliate</span>
                </Link>
                <span className="topbar-sep" aria-hidden="true">|</span>
                <a className="topbar-link" href="tel:977665554">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.34 1.77.65 2.6a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.48-1.22a2 2 0 0 1 2.11-.45c.83.31 1.7.53 2.6.65A2 2 0 0 1 22 16.92z"></path>
                  </svg>
                  <span>977 665 554</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="nav">
          <div className="header-inner">
            <div className="nav-bar">
              <Link className="logo" href="/" aria-label="RappiGas Inicio">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/img/logo/Logo_rappi_gas.png" alt="Logo RappiGas Perú" />
              </Link>

              <nav className="nav-center" aria-label="Menú principal">
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    pathname === item.href ||
                    (item.children && pathname?.startsWith(`${item.href}/`));

                  if (item.children) {
                    return (
                      <div key={item.href} className="nav-item-dropdown">
                        <Link
                          className={`nav-link nav-link--has-sub${isActive ? ' is-active' : ''}`}
                          href={item.href}
                        >
                          <span>{item.label}</span>
                          <svg
                            className="nav-chevron"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <polyline points="6 9 12 15 18 9"></polyline>
                          </svg>
                        </Link>
                        <div className="nav-dropdown-menu" role="menu">
                          {item.children.map((sub) => (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              role="menuitem"
                              className={`nav-dropdown-link${pathname === sub.href ? ' is-active' : ''}`}
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.href}
                      className={`nav-link${isActive ? ' is-active' : ''}`}
                      href={item.href}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="nav-right">
                {estaAutenticado && usuario ? (
                  <Link className="nav-signin" href={rutaPanel} title={`Ir al panel de ${usuario.nombres}`}>
                    {primerNombre}
                  </Link>
                ) : (
                  <>
                    <Link className="nav-login" href="/auth/login">Ingresar</Link>
                    <Link className="nav-signin" href="/auth/registro-cliente">Registrarse</Link>
                  </>
                )}
                <Link className="nav-order" href="/productos">Pedir Gas</Link>
                <Link className="nav-icon" href="/productos" aria-label="Buscar">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                    <circle cx="10.5" cy="10.5" r="6.5"></circle>
                    <path d="M15.5 15.5l5 5"></path>
                  </svg>
                </Link>
                <button
                  type="button"
                  className="nav-icon nav-cart-btn"
                  onClick={handleOpenCart}
                  aria-label={`Abrir carrito (${cartCount} productos)`}
                  title="Ver mi carrito"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
                    <path d="M5.5 9h13l-1.2 11h-10.6z"></path>
                    <path d="M8.7 9V7.2a3.3 3.3 0 0 1 6.6 0V9"></path>
                    <path d="M6 13.2h12"></path>
                  </svg>
                  {cartCount > 0 && (
                    <span className="nav-cart-badge">{cartCount > 99 ? '99+' : cartCount}</span>
                  )}
                </button>
                <button
                  type="button"
                  className="nav-icon nav-menu-toggle"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
                  aria-expanded={menuOpen}
                  aria-controls="rgMobileDrawer"
                >
                  {menuOpen ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <path d="M6 6l12 12M18 6L6 18"></path>
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                      <path d="M3 6.5h18M3 12h18M3 17.5h18"></path>
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <div
        className={`rg-mobile-overlay${menuOpen ? ' is-open' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden={!menuOpen}
      />
      <aside
        id="rgMobileDrawer"
        className={`rg-mobile-drawer${menuOpen ? ' is-open' : ''}`}
        aria-label="Menú móvil"
        aria-hidden={!menuOpen}
      >
        <div className="rg-mobile-drawer-head">
          <Link href="/" onClick={() => setMenuOpen(false)} aria-label="RappiGas Inicio">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/img/logo/Logo_rappi_gas.png" alt="Logo RappiGas Perú" />
          </Link>
          <button
            type="button"
            className="rg-mobile-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Cerrar menú"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18"></path>
            </svg>
          </button>
        </div>

        <nav className="rg-mobile-nav">
          {NAV_ITEMS.map((item) => (
            <div key={item.href}>
              <Link
                href={item.href}
                className={`rg-mobile-link${
                  pathname === item.href ||
                  (item.children && pathname?.startsWith(`${item.href}/`))
                    ? ' is-active'
                    : ''
                }`}
                onClick={() => setMenuOpen(false)}
              >
                <span>{item.label}</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </Link>
              {item.children && (
                <div className="rg-mobile-subnav">
                  {item.children.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      className={`rg-mobile-sublink${pathname === sub.href ? ' is-active' : ''}`}
                      onClick={() => setMenuOpen(false)}
                    >
                      <span>{sub.label}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="rg-mobile-actions">
          <Link href="/productos" className="rg-mobile-btn rg-mobile-btn--orange" onClick={() => setMenuOpen(false)}>
            Pedir Gas Ahora
          </Link>
          {estaAutenticado && usuario ? (
            <Link href={rutaPanel} className="rg-mobile-btn rg-mobile-btn--navy" onClick={() => setMenuOpen(false)}>
              Mi cuenta ({primerNombre})
            </Link>
          ) : (
            <>
              <Link href="/auth/login" className="rg-mobile-btn rg-mobile-btn--navy" onClick={() => setMenuOpen(false)}>
                Ingresar
              </Link>
              <Link href="/auth/registro-cliente" className="rg-mobile-affiliate" onClick={() => setMenuOpen(false)}>
                ¿Nuevo aquí? Crear cuenta →
              </Link>
            </>
          )}
          <Link href="/auth/registro-empresa" className="rg-mobile-affiliate" onClick={() => setMenuOpen(false)}>
            ¿Eres Distribuidor? Afíliate →
          </Link>
          <a href="https://wa.me/51977665554" target="_blank" rel="noopener noreferrer" className="rg-mobile-wa">
            WhatsApp · 977 665 554
          </a>
        </div>
      </aside>

      {!isHome && (
        <div
          className="rg-header-spacer"
          style={headerHeight ? { height: `${headerHeight}px` } : undefined}
          aria-hidden="true"
        />
      )}
    </>
  );
}
