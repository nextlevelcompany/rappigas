'use client';

import Link from 'next/link';
import './rappigas-chrome.css';

export default function FooterPrincipal() {
  return (
    <>
      <footer className="site-footer" id="contacto">
        <div className="footer-inner">
          {/* 1. Centered CTA */}
          <div className="ft-cta">
            <h2 className="ft-cta-title">¿Listo para recibir tu balón de<br />gas hoy?</h2>
            <p className="ft-cta-sub">Delivery gratis en 25 a 35 min con balanza digital en tu puerta.</p>
            <Link className="ft-cta-btn" href="/productos">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 3h6v3H9z" />
                <path d="M8 6h8a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z" />
                <line x1="9" y1="21" x2="15" y2="21" />
              </svg>
              <span>Pedir mi balón</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>

          <hr className="ft-divider" />

          {/* 2. Brand + Five Columns */}
          <div className="ft-grid">
            <div className="ft-brand-col">
              <Link className="ft-logo-link" href="/" aria-label="RappiGas Inicio">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/assets/img/logo/Logo_rappi_gas.png" alt="Logo RappiGas Perú" />
              </Link>
              <p className="ft-brand-desc">
                Delivery de gas a domicilio, rápido y seguro. Peso exacto verificado, Rappipuntos y premios para tu hogar.
              </p>
              <div className="ft-socials">
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z" /></svg>
                </a>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>
                </a>
                <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" /></svg>
                </a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.58 7.19a2.5 2.5 0 0 0-1.76-1.77C18.25 5 12 5 12 5s-6.25 0-7.82.42a2.5 2.5 0 0 0-1.76 1.77A26.1 26.1 0 0 0 2 12a26.1 26.1 0 0 0 .42 4.81 2.5 2.5 0 0 0 1.76 1.77C5.75 19 12 19 12 19s6.25 0 7.82-.42a2.5 2.5 0 0 0 1.76-1.77A26.1 26.1 0 0 0 22 12a26.1 26.1 0 0 0-.42-4.81zM10 15V9l5.2 3-5.2 3z" /></svg>
                </a>
                <a href="https://wa.me/51977665554" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" /></svg>
                </a>
              </div>
            </div>

            <div>
              <div className="ft-col-title">RappiGas</div>
              <ul className="ft-links">
                <li><Link href="/">Inicio</Link></li>
                <li><Link href="/nosotros">Sobre nosotros</Link></li>
                <li><Link href="/premios">Club de premios</Link></li>
                <li><Link href="/premios/catalogo">Catálogo de premios</Link></li>
                <li><Link href="/distribuidores">Afiliar distribuidora</Link></li>
                <li><Link href="/auth/login">Ingresar</Link></li>
                <li><Link href="/auth/registro-cliente">Crear cuenta</Link></li>
              </ul>
            </div>

            <div>
              <div className="ft-col-title">Productos</div>
              <ul className="ft-links">
                <li><Link href="/productos">Catálogo de balones</Link></li>
                <li><Link href="/productos">Doméstico 10 kg</Link></li>
                <li><Link href="/productos">Premium Click-On</Link></li>
                <li><Link href="/productos">Comercial 15 kg</Link></li>
                <li><Link href="/productos">Industrial 45 kg</Link></li>
                <li><Link href="/productos">Válvulas y reguladores</Link></li>
              </ul>
            </div>

            <div>
              <div className="ft-col-title">Ayuda</div>
              <ul className="ft-links">
                <li><Link href="/contacto">Contáctanos</Link></li>
                <li><Link href="/nosotros#nuestra-historia">Nuestra historia</Link></li>
                <li><Link href="/premios#consulta-puntos">Consultar Rappipuntos</Link></li>
                <li><Link href="/libro-de-reclamaciones">Libro de Reclamaciones</Link></li>
              </ul>
              <a className="ft-whatsapp-box" href="https://wa.me/51977665554" target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
                <span className="ft-whatsapp-text">
                  <small>WhatsApp</small>
                  <span>977 665 554</span>
                </span>
              </a>
            </div>

            <div>
              <div className="ft-col-title">Cobertura</div>
              <ul className="ft-links">
                <li><Link href="/cobertura">Mapa nacional</Link></li>
                <li><Link href="/cobertura">Lima y Callao</Link></li>
                <li><Link href="/cobertura">Arequipa y Sur</Link></li>
                <li><Link href="/cobertura">Norte del Perú</Link></li>
                <li><Link href="/cobertura">Ver todas las zonas</Link></li>
              </ul>
            </div>

            <div>
              <div className="ft-col-title">Medios de pago</div>
              <ul className="ft-pay-list">
                <li className="ft-pay-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg>
                  <span>Yape</span>
                </li>
                <li className="ft-pay-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5" /><line x1="12" y1="18" x2="12.01" y2="18" /></svg>
                  <span>Plin</span>
                </li>
                <li className="ft-pay-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>
                  <span>POS Tarjetas</span>
                </li>
                <li className="ft-pay-item">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="2.5" /></svg>
                  <span>Efectivo contraentrega</span>
                </li>
              </ul>
            </div>
          </div>

          {/* 3. Bottom Legal Bar */}
          <div className="ft-bottom">
            <p className="ft-copy">© 2026 RappiGas Perú S.A.C. · RUC 20609876543</p>
            <div className="ft-policies">
              <Link href="/nosotros">Términos</Link>
              <Link href="/nosotros">Privacidad</Link>
              <Link href="/libro-de-reclamaciones">Libro de Reclamaciones</Link>
            </div>
          </div>
        </div>
      </footer>

      <a className="chat" href="https://wa.me/51977665554" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp RappiGas">
        <svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 5.5h14v10H9.5L5 19z"></path>
          <path d="M9 11.5c1.8 1.2 4.2 1.2 6 0"></path>
        </svg>
      </a>
    </>
  );
}
