'use client';

import { useEffect, useRef } from 'react';
import './_inicio/rappigas-home.css';

const HOME_MARKUP = "<section class=\"rg-hero\" id=\"hero\">\n  <!-- Independent CSS + SVG Organic Wave Background -->\n  <div class=\"rg-wave-bg\" data-depth=\"4\" aria-hidden=\"true\">\n    <div class=\"rg-sheen\"></div>\n    <div class=\"rg-ambient-blue\"></div>\n    <svg class=\"rg-wave-svg\" viewBox=\"0 0 1440 900\" preserveAspectRatio=\"xMidYMid slice\" fill=\"none\">\n      <defs>\n        <linearGradient id=\"rgSkyWave\" x1=\"1440\" y1=\"0\" x2=\"620\" y2=\"900\" gradientUnits=\"userSpaceOnUse\">\n          <stop offset=\"0%\" stop-color=\"#000480\" stop-opacity=\"0.22\"/>\n          <stop offset=\"45%\" stop-color=\"#BBD9FA\" stop-opacity=\"0.58\"/>\n          <stop offset=\"100%\" stop-color=\"#E7F0F8\" stop-opacity=\"0.24\"/>\n        </linearGradient>\n        <linearGradient id=\"rgBlueWaveMain\" x1=\"900\" y1=\"0\" x2=\"1440\" y2=\"900\" gradientUnits=\"userSpaceOnUse\">\n          <stop offset=\"0%\" stop-color=\"#000480\" stop-opacity=\"0.98\"/>\n          <stop offset=\"52%\" stop-color=\"#000480\" stop-opacity=\"0.96\"/>\n          <stop offset=\"100%\" stop-color=\"#000480\" stop-opacity=\"0.96\"/>\n        </linearGradient>\n        <linearGradient id=\"rgDeepWave\" x1=\"1440\" y1=\"520\" x2=\"420\" y2=\"900\" gradientUnits=\"userSpaceOnUse\">\n          <stop offset=\"0%\" stop-color=\"#000480\" stop-opacity=\"0.99\"/>\n          <stop offset=\"56%\" stop-color=\"#000480\" stop-opacity=\"0.94\"/>\n          <stop offset=\"100%\" stop-color=\"#000480\" stop-opacity=\"0.82\"/>\n        </linearGradient>\n        <linearGradient id=\"rgLightBottom\" x1=\"0\" y1=\"740\" x2=\"1440\" y2=\"900\" gradientUnits=\"userSpaceOnUse\">\n          <stop offset=\"0%\" stop-color=\"#BBD9FA\" stop-opacity=\"0.52\"/>\n          <stop offset=\"50%\" stop-color=\"#E7F0F8\" stop-opacity=\"0.28\"/>\n          <stop offset=\"100%\" stop-color=\"#000480\" stop-opacity=\"0.45\"/>\n        </linearGradient>\n        <linearGradient id=\"rgOrangeRibbon\" x1=\"1440\" y1=\"680\" x2=\"740\" y2=\"900\" gradientUnits=\"userSpaceOnUse\">\n          <stop offset=\"0%\" stop-color=\"#F28A24\" stop-opacity=\"0.95\"/>\n          <stop offset=\"55%\" stop-color=\"#F28A24\" stop-opacity=\"0.72\"/>\n          <stop offset=\"100%\" stop-color=\"#F28A24\" stop-opacity=\"0\"/>\n        </linearGradient>\n        <linearGradient id=\"rgSheenLine\" x1=\"940\" y1=\"0\" x2=\"1440\" y2=\"760\" gradientUnits=\"userSpaceOnUse\">\n          <stop offset=\"0%\" stop-color=\"#FFFFFF\" stop-opacity=\"0.45\"/>\n          <stop offset=\"48%\" stop-color=\"#BBD9FA\" stop-opacity=\"0.25\"/>\n          <stop offset=\"100%\" stop-color=\"#FFFFFF\" stop-opacity=\"0\"/>\n        </linearGradient>\n      </defs>\n\n      <!-- Soft celeste/sky sweeping organic halo shifted ~10% left -->\n      <path class=\"rg-wave-right\" d=\"M808,-40 C888,145 680,295 772,485 C848,642 1038,718 1480,692 L1480,-40 Z\" fill=\"url(#rgSkyWave)\"/>\n\n      <!-- Main dark-blue wave shifted ~10% left with greater visual presence (preserves navbar 'Log in' contrast) -->\n      <path class=\"rg-wave-right\" d=\"M1025,-40 C1048,140 830,328 938,526 C1018,672 1158,745 1480,718 L1480,-40 Z\" fill=\"url(#rgBlueWaveMain)\"/>\n\n      <!-- Subtle luminous edge highlight along right wave -->\n      <path class=\"rg-wave-right\" d=\"M1025,-40 C1048,140 830,328 938,526 C1018,672 1158,745 1480,718\" stroke=\"url(#rgSheenLine)\" stroke-width=\"2.2\" fill=\"none\"/>\n\n      <!-- Soft celeste bottom sweep -->\n      <path class=\"rg-wave-bottom-1\" d=\"M-40,790 C220,735 460,845 770,795 C1060,748 1245,675 1480,725 L1480,940 L-40,940 Z\" fill=\"url(#rgLightBottom)\"/>\n\n      <!-- Deep blue bottom organic wave -->\n      <path class=\"rg-wave-bottom-1\" d=\"M120,940 C370,858 625,832 910,782 C1165,738 1325,686 1480,652 L1480,940 Z\" fill=\"url(#rgDeepWave)\"/>\n\n      <!-- Subtle orange accent ribbon along lower right curve -->\n      <path class=\"rg-wave-bottom-orange\" d=\"M620,940 C835,885 1035,855 1230,780 C1340,738 1415,698 1480,664 L1480,718 C1410,758 1320,804 1200,844 C1030,900 845,922 710,940 Z\" fill=\"url(#rgOrangeRibbon)\"/>\n      <path d=\"M740,905 C960,865 1175,805 1480,680\" stroke=\"#FFFFFF\" stroke-opacity=\"0.32\" stroke-width=\"1.4\" fill=\"none\"/>\n    </svg>\n  </div>\n  <div class=\"rg-grid-bg\" aria-hidden=\"true\"></div>\n  <div class=\"rg-particles\" id=\"rgParticles\" aria-hidden=\"true\"></div>\n\n  <div class=\"rg-hero-inner\">\n    <!-- ZONA IZQUIERDA -->\n    <div class=\"rg-left\">\n      <div class=\"rg-eyebrow rg-anim rg-from-fade rg-d1\">\n        <svg class=\"rg-eyebrow-truck\" viewBox=\"0 0 38 24\" fill=\"currentColor\" aria-hidden=\"true\">\n          <rect x=\"0\" y=\"5\" width=\"9\" height=\"2.4\" rx=\"1.2\"/>\n          <rect x=\"3\" y=\"9.5\" width=\"6\" height=\"2.4\" rx=\"1.2\"/>\n          <rect x=\"1\" y=\"14\" width=\"8\" height=\"2.4\" rx=\"1.2\"/>\n          <path d=\"M11 4.5a2 2 0 0 1 2-2h11.5a2 2 0 0 1 2 2v2h4.2a2 2 0 0 1 1.65.87l3.2 4.63a2 2 0 0 1 .35 1.13V17a2 2 0 0 1-2 2h-1.6a3.4 3.4 0 0 1-6.6 0H20.3a3.4 3.4 0 0 1-6.6 0H13a2 2 0 0 1-2-2V4.5Zm16 4.5v3.5h5.7L30.2 9H27Zm-9.9 8.2a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm11.9 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Z\"/>\n        </svg>\n        <span class=\"rg-eyebrow-sep\" aria-hidden=\"true\"></span>\n        <span>GAS A DOMICILIO Y PREMIOS PARA TI</span>\n      </div>\n\n      <h1 class=\"rg-title rg-anim rg-from-left rg-d2\">\n        <span class=\"rg-title-line rg-title-top\">Tu gas llega rápido.</span>\n        <span class=\"rg-title-line rg-title-mid\">¡Tus compras</span>\n        <span class=\"rg-title-line rg-title-bot\">TE PREMIAN!</span>\n      </h1>\n\n      <p class=\"rg-desc rg-anim rg-from-up rg-d3\">\n        Delivery gratuito en <strong>30 MINUTOS</strong>, 10 kg exactos y puntos por cada compra. Canjéalos por <strong>RECARGAS GRATIS</strong> y <strong>GRANDES PREMIOS.</strong> <span class=\"rg-desc-teal\">¡Sin sorteos!</span>\n      </p>\n\n      <div class=\"rg-actions rg-anim rg-from-up rg-d4\">\n        <a class=\"rg-btn-primary\" href=\"/productos\">\n          <span class=\"rg-arrow\" aria-hidden=\"true\">→</span>\n          <span>PEDIR GAS AHORA</span>\n        </a>\n        <a class=\"rg-btn-secondary\" href=\"/premios\">\n          <span>DESCUBRIR PREMIOS</span>\n        </a>\n      </div>\n\n      <a class=\"rg-coverage-link rg-anim rg-from-up rg-d6\" href=\"/cobertura\">\n        <svg class=\"rg-coverage-pin\" viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\">\n          <path d=\"M12 2C7.86 2 4.5 5.31 4.5 9.4c0 5.45 7.5 12.6 7.5 12.6s7.5-7.15 7.5-12.6C19.5 5.31 16.14 2 12 2Zm0 10.2a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6Z\"/>\n        </svg>\n        <span class=\"rg-coverage-text\">Ver cobertura</span>\n      </a>\n    </div>\n\n    <!-- ZONA DERECHA (60%) -->\n    <div class=\"rg-right\">\n      <div class=\"rg-stage\" id=\"rgStage\">\n        <!-- Glow ambiental detrás del balón -->\n        <div class=\"rg-cylinder-glow\" aria-hidden=\"true\"></div>\n\n        <!-- Anillos orbitales luminosos SVG -->\n        <div class=\"rg-orbit-wrap\" data-depth=\"10\" aria-hidden=\"true\">\n          <svg class=\"rg-orbit-svg\" viewBox=\"0 0 600 600\" fill=\"none\">\n            <defs>\n              <linearGradient id=\"rgBlueGrad\" x1=\"0\" y1=\"0\" x2=\"600\" y2=\"600\" gradientUnits=\"userSpaceOnUse\">\n                <stop offset=\"0%\" stop-color=\"#000480\" stop-opacity=\"0.72\"/>\n                <stop offset=\"50%\" stop-color=\"#000480\" stop-opacity=\"0.08\"/>\n                <stop offset=\"100%\" stop-color=\"#000480\" stop-opacity=\"0.58\"/>\n              </linearGradient>\n              <linearGradient id=\"rgOrangeGrad\" x1=\"600\" y1=\"0\" x2=\"0\" y2=\"600\" gradientUnits=\"userSpaceOnUse\">\n                <stop offset=\"0%\" stop-color=\"#F28A24\" stop-opacity=\"0.82\"/>\n                <stop offset=\"55%\" stop-color=\"#F28A24\" stop-opacity=\"0.1\"/>\n                <stop offset=\"100%\" stop-color=\"#F28A24\" stop-opacity=\"0.6\"/>\n              </linearGradient>\n            </defs>\n\n            <g class=\"rg-orbit-ring-blue\">\n              <ellipse cx=\"300\" cy=\"300\" rx=\"268\" ry=\"204\" transform=\"rotate(-24 300 300)\" stroke=\"url(#rgBlueGrad)\" stroke-width=\"1.8\" stroke-dasharray=\"10 8\"/>\n              <circle cx=\"536\" cy=\"196\" r=\"6\" fill=\"#000480\"/>\n              <circle cx=\"536\" cy=\"196\" r=\"12\" fill=\"#000480\" opacity=\"0.18\"/>\n            </g>\n\n            <g class=\"rg-orbit-ring-orange\">\n              <ellipse cx=\"300\" cy=\"300\" rx=\"242\" ry=\"178\" transform=\"rotate(28 300 300)\" stroke=\"url(#rgOrangeGrad)\" stroke-width=\"1.6\"/>\n              <circle cx=\"90\" cy=\"186\" r=\"5\" fill=\"#F28A24\"/>\n              <circle cx=\"90\" cy=\"186\" r=\"11\" fill=\"#F28A24\" opacity=\"0.22\"/>\n            </g>\n          </svg>\n        </div>\n\n        <!-- Protagonista: Intercambio automático entre Clienta y Repartidor -->\n        <div class=\"rg-worker-layer rg-anim rg-from-right rg-d5\" data-depth=\"18\">\n          <div class=\"rg-worker-frame\" id=\"rgBigSlot\">\n            <img class=\"rg-worker-img is-active\" data-swap-slot=\"big\" data-swap-index=\"0\" src=\"/matcha-test/assets/clienta-recompensa.png\" alt=\"Clienta feliz con su premio canjeado en la app de RappiGas\">\n            <img class=\"rg-worker-img is-inactive\" data-swap-slot=\"big\" data-swap-index=\"1\" src=\"/matcha-test/assets/repartidor-hero.png\" alt=\"Repartidor oficial de RappiGas cargando un balón de gas\">\n          </div>\n        </div>\n\n        <!-- Glassmorphism Cards -->\n        <div class=\"rg-glass-card rg-card-top-left rg-anim rg-from-up rg-d7\" data-depth=\"26\">\n          <span class=\"rg-glass-icon blue\" aria-hidden=\"true\">\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z\"/><path d=\"m9 12 2 2 4-4\"/></svg>\n          </span>\n          <div>\n            <div class=\"rg-glass-title\">Peso verificado</div>\n            <div class=\"rg-glass-sub\">En tu puerta</div>\n          </div>\n        </div>\n\n        <div class=\"rg-glass-card rg-card-top-right rg-anim rg-from-up rg-d8\" data-depth=\"22\">\n          <span class=\"rg-glass-icon orange\" aria-hidden=\"true\">\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"1\" y=\"3\" width=\"15\" height=\"13\" rx=\"2\"/><path d=\"M16 8h4l3 3v5h-7V8z\"/><circle cx=\"5.5\" cy=\"18.5\" r=\"2.5\"/><circle cx=\"18.5\" cy=\"18.5\" r=\"2.5\"/></svg>\n          </span>\n          <div>\n            <div class=\"rg-glass-title\">Delivery gratuito</div>\n            <div class=\"rg-glass-sub\">A domicilio</div>\n          </div>\n        </div>\n\n        <!-- Segunda Imagen: Intercambio automático entre Repartidor y Clienta -->\n        <div class=\"rg-reward-layer rg-anim rg-from-bottom rg-d7\" data-depth=\"32\">\n          <div class=\"rg-reward-float\">\n            <div class=\"rg-reward-bubble\" id=\"rgSmallSlot\">\n              <div class=\"rg-reward-slot\">\n                <img class=\"rg-reward-img is-active\" data-swap-slot=\"small\" data-swap-index=\"0\" src=\"/matcha-test/assets/repartidor-hero.png\" alt=\"Repartidor oficial de RappiGas cargando un balón de gas\">\n                <img class=\"rg-reward-img rg-crop-clienta is-inactive\" data-swap-slot=\"small\" data-swap-index=\"1\" src=\"/matcha-test/assets/clienta-recompensa.png\" alt=\"Clienta feliz con su premio canjeado en la app de RappiGas\">\n              </div>\n            </div>\n            <div class=\"rg-reward-caption\">\n              <span class=\"rg-reward-caption-dot\" aria-hidden=\"true\"></span>\n              <span>Tus compras tienen recompensa</span>\n            </div>\n          </div>\n        </div>\n      </div>\n    </div>\n  </div>\n</section>\n\n<!-- ========================================================= -->\n<!-- RAPPIGAS LANDING CONTENT (Clean Modern Design)            -->\n<!-- ========================================================= -->\n<main class=\"rg-lp\" id=\"rgLanding\">\n\n  <!-- 1. BENEFICIOS & ESTADO EN VIVO -->\n  <section class=\"rg-lp-benefits\" aria-label=\"Beneficios principales\">\n    <div class=\"rg-lp-wrap\">\n      <div class=\"rg-lp-ben-grid\">\n        <div class=\"rg-lp-ben-card\">\n          <div class=\"rg-lp-ben-left\">\n            <span class=\"rg-lp-ben-ico\" aria-hidden=\"true\">\n              <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/></svg>\n            </span>\n            <span class=\"rg-lp-ben-num\" aria-hidden=\"true\">01</span>\n          </div>\n          <div class=\"rg-lp-ben-body\">\n            <h3 class=\"rg-lp-ben-title\">Suma en Cada Compra</h3>\n            <p class=\"rg-lp-ben-desc\">Puntos automáticos en tu cuenta por cada balón de gas solicitado.</p>\n          </div>\n        </div>\n\n        <div class=\"rg-lp-ben-card\">\n          <div class=\"rg-lp-ben-left\">\n            <span class=\"rg-lp-ben-ico\" aria-hidden=\"true\">\n              <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M20 12v10H4V12\"/><rect x=\"2\" y=\"7\" width=\"20\" height=\"5\"/><path d=\"M12 22V7\"/><path d=\"M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z\"/><path d=\"M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z\"/></svg>\n            </span>\n            <span class=\"rg-lp-ben-num\" aria-hidden=\"true\">02</span>\n          </div>\n          <div class=\"rg-lp-ben-body\">\n            <h3 class=\"rg-lp-ben-title\">Canjea Premios Gratis</h3>\n            <p class=\"rg-lp-ben-desc\">Ollas, sartenes, recargas y electrohogar directo sin sorteos.</p>\n          </div>\n        </div>\n\n        <div class=\"rg-lp-ben-card\">\n          <div class=\"rg-lp-ben-left\">\n            <span class=\"rg-lp-ben-ico\" aria-hidden=\"true\">\n              <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z\"/><path d=\"m9 12 2 2 4-4\"/></svg>\n            </span>\n            <span class=\"rg-lp-ben-num\" aria-hidden=\"true\">03</span>\n          </div>\n          <div class=\"rg-lp-ben-body\">\n            <h3 class=\"rg-lp-ben-title\">Balanza Digital en Puerta</h3>\n            <p class=\"rg-lp-ben-desc\">Pesaje verificado de 10 kg frente a ti antes de pagar contraentrega.</p>\n          </div>\n        </div>\n\n        <div class=\"rg-lp-ben-card\">\n          <div class=\"rg-lp-ben-left\">\n            <span class=\"rg-lp-ben-ico\" aria-hidden=\"true\">\n              <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"1\" y=\"3\" width=\"15\" height=\"13\" rx=\"2\"/><path d=\"M16 8h4l3 3v5h-7V8z\"/><circle cx=\"5.5\" cy=\"18.5\" r=\"2.5\"/><circle cx=\"18.5\" cy=\"18.5\" r=\"2.5\"/></svg>\n            </span>\n            <span class=\"rg-lp-ben-num\" aria-hidden=\"true\">04</span>\n          </div>\n          <div class=\"rg-lp-ben-body\">\n            <h3 class=\"rg-lp-ben-title\">Delivery 100% Gratis</h3>\n            <p class=\"rg-lp-ben-desc\">Llegamos en 25 a 35 min sin costo de envío. Yape, Plin o POS.</p>\n          </div>\n        </div>\n      </div>\n    </div>\n  </section>\n\n  <!-- 2. ¿POR QUÉ ELEGIR RAPPIGAS? -->\n  <section class=\"rg-lp-sec\" id=\"por-que-rappigas\">\n    <div class=\"rg-lp-wrap\">\n      <div class=\"rg-lp-why-grid\">\n        <!-- Columna izquierda: texto editorial, lista con checks y CTA -->\n        <div>\n          <span class=\"rg-lp-why-eyebrow\">¿Por qué elegir RappiGas para tu cocina?</span>\n          <h2 class=\"rg-lp-why-title\">Gas con balanza digital, delivery gratis y premios</h2>\n          <p class=\"rg-lp-why-lead\">\n            Peso exacto verificado en tu puerta, pago contraentrega y puntos en cada compra.\n          </p>\n\n          <ul class=\"rg-lp-why-list\">\n            <li>\n              <span class=\"rg-lp-why-check\" aria-hidden=\"true\">\n                <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"20 6 9 17 4 12\"/></svg>\n              </span>\n              Proveedores 100% formales y verificados\n            </li>\n            <li>\n              <span class=\"rg-lp-why-check\" aria-hidden=\"true\">\n                <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"20 6 9 17 4 12\"/></svg>\n              </span>\n              Peso exacto con balanza digital en puerta\n            </li>\n            <li>\n              <span class=\"rg-lp-why-check\" aria-hidden=\"true\">\n                <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"20 6 9 17 4 12\"/></svg>\n              </span>\n              Suma puntos en cada pedido y canjea premios\n            </li>\n          </ul>\n\n          <a class=\"rg-lp-why-cta\" href=\"/productos\">\n            <span>Ver precios y pedir mi gas</span>\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"7\" y1=\"17\" x2=\"17\" y2=\"7\"/><polyline points=\"7 7 17 7 17 17\"/></svg>\n          </a>\n        </div>\n\n        <!-- Columna central: foto vertical + botón flotante circular + badge destacado -->\n        <div class=\"rg-lp-why-media\">\n          <a class=\"rg-lp-why-play\" href=\"#club-recompensas\" aria-label=\"Ver cómo funciona la App RappiGas\">\n            <span class=\"rg-lp-why-play-inner\">\n              <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linejoin=\"round\"><polygon points=\"6 4 20 12 6 20 6 4\"/></svg>\n            </span>\n          </a>\n\n          <div class=\"rg-lp-why-photo\">\n            <img src=\"/assets/img/about/about1-img2.png\" alt=\"Cliente feliz recibiendo gas de cocina con RappiGas\">\n          </div>\n\n          <div class=\"rg-lp-why-badge\">\n            <div class=\"rg-lp-why-badge-num\">10<span>kg</span></div>\n            <div class=\"rg-lp-why-badge-label\">Peso Exacto<br>Verificado</div>\n            <span class=\"rg-lp-why-badge-line\" aria-hidden=\"true\"></span>\n          </div>\n        </div>\n\n        <!-- Columna derecha: 3 métricas apiladas con divisores -->\n        <div class=\"rg-lp-why-stats\">\n          <div class=\"rg-lp-why-stat\">\n            <div class=\"rg-lp-why-stat-num\">25,000+</div>\n            <div class=\"rg-lp-why-stat-label\">Familias Felices</div>\n          </div>\n\n          <div class=\"rg-lp-why-stat\">\n            <div class=\"rg-lp-why-stat-num\">25-35</div>\n            <div class=\"rg-lp-why-stat-label\">Minutos de Entrega</div>\n          </div>\n\n          <div class=\"rg-lp-why-stat\">\n            <div class=\"rg-lp-why-stat-num\">100%</div>\n            <div class=\"rg-lp-why-stat-label\">Delivery Gratis</div>\n          </div>\n        </div>\n      </div>\n    </div>\n  </section>\n\n  <!-- 3. CLUB DE RECOMPENSAS APP (Evea index-1 inspired layout) -->\n  <section class=\"rg-lp-evea\" id=\"club-recompensas\">\n    <div class=\"rg-lp-wrap\">\n      <div class=\"rg-lp-evea-grid\">\n        <!-- Columna izquierda: copy limpio, bono de bienvenida y botones de descarga -->\n        <div>\n          <span class=\"rg-lp-evea-eyebrow\">Club de Recompensas RappiGas</span>\n          <h2 class=\"rg-lp-evea-title\">\n            Pide tu gas y<br>\n            <span class=\"rg-lp-evea-accent\">gana premios</span> siempre\n          </h2>\n          <p class=\"rg-lp-evea-desc\">\n            Descarga nuestra app, pide tu balón con balanza digital en vivo y acumula puntos automáticos en cada compra para canjear por balones gratis, descuentos y electrohogar.\n          </p>\n\n          <div class=\"rg-lp-evea-bonus\">\n            <span class=\"rg-lp-evea-bonus-pill\">+150 Pts Gratis</span>\n            <span>De bienvenida al registrarte en la App · Nivel Bronce</span>\n          </div>\n\n          <div class=\"rg-lp-evea-stores\">\n            <a class=\"rg-lp-store-btn\" href=\"https://play.google.com/store\" target=\"_blank\" rel=\"noopener noreferrer\" aria-label=\"Descargar en Google Play\">\n              <svg viewBox=\"0 0 24 24\" fill=\"none\" aria-hidden=\"true\">\n                <path d=\"M3.6 2.3C3.2 2.7 3 3.3 3 4.1v15.8c0 .8.2 1.4.6 1.8l.1.1 8.9-8.9v-.2L3.7 2.2l-.1.1z\" fill=\"#38BDF8\"/>\n                <path d=\"M15.6 15.9l-3-3v-.2l3-3 .1.1 3.5 2c1 .6 1 1.5 0 2.1l-3.6 2z\" fill=\"#FBBF24\"/>\n                <path d=\"M15.7 15.8l-3.1-3.1-9 9c.3.3.9.4 1.5 0l10.6-5.9z\" fill=\"#F87171\"/>\n                <path d=\"M15.7 8.2L5.1 2.2c-.6-.3-1.2-.3-1.5 0l9 9 3.1-3z\" fill=\"#34D399\"/>\n              </svg>\n              <span class=\"rg-lp-store-meta\">\n                <small>Disponible en</small>\n                <strong>Google Play</strong>\n              </span>\n            </a>\n\n            <a class=\"rg-lp-store-btn\" href=\"/productos\" aria-label=\"Pedir en App Store / Web App\">\n              <svg viewBox=\"0 0 24 24\" fill=\"currentColor\" aria-hidden=\"true\">\n                <path d=\"M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.68-.83 1.14-1.99 1.01-3.14-.98.04-2.16.65-2.86 1.48-.62.72-1.17 1.9-1.02 3.02 1.09.08 2.19-.54 2.87-1.36\"/>\n              </svg>\n              <span class=\"rg-lp-store-meta\">\n                <small>Descárgala en</small>\n                <strong>App Store</strong>\n              </span>\n            </a>\n          </div>\n\n          <a class=\"rg-lp-evea-catalog-link\" href=\"/premios\">\n            <span>Conoce el Catálogo de Premios</span>\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"5\" y1=\"12\" x2=\"19\" y2=\"12\"/><polyline points=\"12 5 19 12 12 19\"/></svg>\n          </a>\n        </div>\n\n        <!-- Columna derecha: mockup real del teléfono + badges flotantes -->\n        <div class=\"rg-lp-evea-stage\">\n          <svg class=\"rg-lp-evea-scribble\" viewBox=\"0 0 64 36\" fill=\"none\" aria-hidden=\"true\">\n            <path d=\"M4 30L18 10L24 26L40 8L44 24L60 6\" stroke=\"currentColor\" stroke-width=\"3.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>\n          </svg>\n\n          <svg class=\"rg-lp-evea-dashes\" viewBox=\"0 0 120 120\" fill=\"none\" aria-hidden=\"true\">\n            <g stroke=\"#000480\" stroke-width=\"4\" stroke-linecap=\"round\" opacity=\"0.55\">\n              <line x1=\"20\" y1=\"20\" x2=\"28\" y2=\"34\"/>\n              <line x1=\"48\" y1=\"14\" x2=\"54\" y2=\"28\"/>\n              <line x1=\"76\" y1=\"26\" x2=\"82\" y2=\"40\"/>\n              <line x1=\"34\" y1=\"52\" x2=\"42\" y2=\"66\"/>\n              <line x1=\"64\" y1=\"58\" x2=\"72\" y2=\"72\"/>\n              <line x1=\"92\" y1=\"62\" x2=\"98\" y2=\"76\"/>\n              <line x1=\"48\" y1=\"88\" x2=\"56\" y2=\"102\"/>\n              <line x1=\"80\" y1=\"90\" x2=\"86\" y2=\"104\"/>\n            </g>\n          </svg>\n\n          <div class=\"rg-lp-float-pill rg-lp-float-pill--top\">\n            <span class=\"rg-lp-float-ico rg-lp-float-ico--blue\" aria-hidden=\"true\">\n              <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z\"/><polyline points=\"3.27 6.96 12 12.01 20.73 6.96\"/><line x1=\"12\" y1=\"22.08\" x2=\"12\" y2=\"12\"/></svg>\n            </span>\n            <span class=\"rg-lp-float-text\">\n              <span>Delivery Express</span>\n              <small>En 25-35 min gratis</small>\n            </span>\n          </div>\n\n          <div class=\"rg-lp-evea-phone-frame\">\n            <img src=\"/assets/img/app/rappigas-app-mockup.jpg\" alt=\"App RappiGas: pide tu balón, acumula Rappipuntos y canjea premios\">\n          </div>\n\n          <div class=\"rg-lp-float-pill rg-lp-float-pill--bottom\">\n            <span class=\"rg-lp-float-ico rg-lp-float-ico--orange\" aria-hidden=\"true\">\n              <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z\"/><path d=\"m9 12 2 2 4-4\"/></svg>\n            </span>\n            <span class=\"rg-lp-float-text\">\n              <span>Balanza Digital</span>\n              <small>10.00 kg verificados</small>\n            </span>\n          </div>\n        </div>\n      </div>\n    </div>\n  </section>\n\n  <!-- 6. PASO A PASO: CREAR CUENTA (Applock index-2 inspired dark sloped showcase) -->\n  <section class=\"rg-lp-applock\" id=\"como-crear-cuenta\">\n    <div class=\"rg-lp-wrap\">\n      <div class=\"rg-lp-applock-grid\">\n        <!-- Columna izquierda: imagen real de los 3 teléfonos RappiGas -->\n        <div class=\"rg-lp-applock-showcase\">\n          <img src=\"/assets/img/app/rappigas-3-phones.png\" alt=\"App RappiGas: Mi cuenta, Iniciar sesión y Mis pedidos\">\n        </div>\n\n        <!-- Columna derecha: título, pasos compactos y botones -->\n        <div>\n          <span class=\"rg-lp-applock-icon\" aria-hidden=\"true\">\n            <svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><polyline points=\"20 6 9 17 4 12\"/></svg>\n          </span>\n\n          <h2 class=\"rg-lp-applock-title\">¿Cómo creo mi cuenta en la RappiGas App?</h2>\n          <p class=\"rg-lp-applock-desc\">\n            Sigue estos 4 sencillos pasos para empezar a pedir tu balón con peso exacto en balanza digital, acumular Rappipuntos y ganar premios exclusivos.\n          </p>\n\n          <ul class=\"rg-lp-applock-steps\">\n            <li><span class=\"rg-lp-applock-step-num\">1</span>Descarga la app en Google Play</li>\n            <li><span class=\"rg-lp-applock-step-num\">2</span>Presiona \"registrarme\"</li>\n            <li><span class=\"rg-lp-applock-step-num\">3</span>Valida por SMS, Google o Correo</li>\n            <li><span class=\"rg-lp-applock-step-num\">4</span>¡Listo! Recibe +150 pts</li>\n          </ul>\n\n          <div class=\"rg-lp-applock-actions\">\n            <a class=\"rg-lp-applock-btn rg-lp-applock-btn--primary\" href=\"/auth/registro-cliente\">Crear mi Cuenta Ahora</a>\n            <a class=\"rg-lp-applock-btn rg-lp-applock-btn--ghost\" href=\"https://play.google.com/store\" target=\"_blank\" rel=\"noopener noreferrer\">Descargar App</a>\n          </div>\n        </div>\n      </div>\n    </div>\n  </section>\n\n</main>";

export default function HomeContent() {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(max-width: 820px), (pointer: coarse)').matches;

    // Trigger hero staggered entrance
    const raf1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.documentElement.classList.add('rg-ready');
      });
    });
    const readyTimer = setTimeout(() => {
      document.documentElement.classList.add('rg-ready');
    }, 600);

    // Ambient particles (blue & orange)
    const ptWrap = root.querySelector('#rgParticles');
    const createdParticles = [];
    if (ptWrap && !reduced) {
      const count = isTouch ? 8 : 18;
      for (let i = 0; i < count; i++) {
        const p = document.createElement('span');
        const isOrange = i % 3 === 0;
        const size = (isOrange ? 6 : 8) + Math.random() * 14;
        p.className = 'rg-pt ' + (isOrange ? 'orange' : 'blue');
        p.style.width = size + 'px';
        p.style.height = size + 'px';
        p.style.left = (Math.random() * 96 + 2) + '%';
        p.style.top = (Math.random() * 90 + 6) + '%';
        p.style.setProperty('--dur', (10 + Math.random() * 10) + 's');
        p.style.setProperty('--delay', (-Math.random() * 12) + 's');
        p.style.setProperty('--dx', ((Math.random() - 0.5) * 38) + 'px');
        p.style.setProperty('--alpha', (0.28 + Math.random() * 0.34).toFixed(2));
        ptWrap.appendChild(p);
        createdParticles.push(p);
      }
    }

    // 3D mouse parallax (desktop only)
    const hero = root.querySelector('#hero');
    const layers = [...root.querySelectorAll('[data-depth]')];
    let parallaxRaf = 0;
    let onMove = null;
    let onLeave = null;
    if (hero && layers.length && !reduced && !isTouch) {
      let tx = 0, ty = 0, cx = 0, cy = 0;
      onMove = (e) => {
        const r = hero.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      };
      onLeave = () => { tx = 0; ty = 0; };
      hero.addEventListener('pointermove', onMove, { passive: true });
      hero.addEventListener('pointerleave', onLeave);

      const loop = () => {
        cx += (tx - cx) * 0.065;
        cy += (ty - cy) * 0.065;
        for (const el of layers) {
          const d = parseFloat(el.getAttribute('data-depth')) || 12;
          const rx = (-cy * d * 0.08).toFixed(2);
          const ry = (cx * d * 0.08).toFixed(2);
          const px = (cx * d).toFixed(2);
          const py = (cy * d * 0.8).toFixed(2);
          el.style.transform = `translate3d(${px}px, ${py}px, 0) rotateX(${rx}deg) rotateY(${ry}deg)`;
        }
        parallaxRaf = requestAnimationFrame(loop);
      };
      parallaxRaf = requestAnimationFrame(loop);
    }

    // Automatic image swap between Clienta & Repartidor (if present)
    const bigSlots = [...root.querySelectorAll('[data-swap-slot="big"]')];
    const smallSlots = [...root.querySelectorAll('[data-swap-slot="small"]')];
    let swapInterval = null;
    if (bigSlots.length >= 2 && smallSlots.length >= 2 && !reduced) {
      let swapIdx = 0;
      swapInterval = setInterval(() => {
        swapIdx = (swapIdx + 1) % 2;
        bigSlots.forEach((el, i) => {
          el.classList.toggle('is-active', i === swapIdx);
          el.classList.toggle('is-inactive', i !== swapIdx);
        });
        smallSlots.forEach((el, i) => {
          el.classList.toggle('is-active', i === swapIdx);
          el.classList.toggle('is-inactive', i !== swapIdx);
        });
      }, 4200);
    }

    // Scroll reveal animations across landing sections
    const targets = [
      { sel: '.rg-lp-ben-card', cls: 'rg-reveal', stagger: 90 },
      { sel: '.rg-lp-why-grid > div:nth-child(1)', cls: 'rg-reveal rg-reveal--left', stagger: 0 },
      { sel: '.rg-lp-why-media', cls: 'rg-reveal rg-reveal--scale', stagger: 120 },
      { sel: '.rg-lp-why-stat', cls: 'rg-reveal rg-reveal--right', stagger: 110 },
      { sel: '.rg-lp-evea-grid > div:nth-child(1)', cls: 'rg-reveal rg-reveal--left', stagger: 0 },
      { sel: '.rg-lp-evea-stage', cls: 'rg-reveal rg-reveal--right', stagger: 120 },
      { sel: '.rg-lp-applock-showcase', cls: 'rg-reveal rg-reveal--left', stagger: 0 },
      { sel: '.rg-lp-applock-grid > div:nth-child(2)', cls: 'rg-reveal rg-reveal--right', stagger: 120 },
      { sel: '.ft-cta', cls: 'rg-reveal', stagger: 0 },
    ];

    const revealNodes = [];
    targets.forEach((cfg) => {
      document.querySelectorAll(cfg.sel).forEach((el, idx) => {
        cfg.cls.split(' ').forEach((c) => el.classList.add(c));
        if (cfg.stagger) el.style.transitionDelay = `${idx * cfg.stagger}ms`;
        revealNodes.push(el);
      });
    });

    let io = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
      );
      revealNodes.forEach((el) => io.observe(el));
    } else {
      revealNodes.forEach((el) => el.classList.add('is-visible'));
    }

    // Count-up animation for stat numbers
    const animateCounter = (el, end, suffix, useComma) => {
      const duration = 1200;
      let startTime = null;
      const step = (ts) => {
        if (!startTime) startTime = ts;
        const progress = Math.min((ts - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = Math.round(end * eased);
        el.textContent = (useComma ? val.toLocaleString('en-US') : val) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    let statsObserver = null;
    const statNums = root.querySelectorAll('.rg-lp-why-stat-num');
    if (statNums.length && 'IntersectionObserver' in window) {
      statsObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const txt = el.textContent.trim();
            if (txt === '25,000+') animateCounter(el, 25000, '+', true);
            else if (txt === '100%') animateCounter(el, 100, '%', false);
            statsObserver.unobserve(el);
          });
        },
        { threshold: 0.5 }
      );
      statNums.forEach((el) => statsObserver.observe(el));
    }

    return () => {
      cancelAnimationFrame(raf1);
      clearTimeout(readyTimer);
      if (parallaxRaf) cancelAnimationFrame(parallaxRaf);
      if (swapInterval) clearInterval(swapInterval);
      if (hero && onMove) hero.removeEventListener('pointermove', onMove);
      if (hero && onLeave) hero.removeEventListener('pointerleave', onLeave);
      if (io) io.disconnect();
      if (statsObserver) statsObserver.disconnect();
      createdParticles.forEach((p) => p.remove());
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="rg-home-wrapper"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: HOME_MARKUP }}
    />
  );
}
