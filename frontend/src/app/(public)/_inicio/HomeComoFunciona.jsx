'use client';

import Link from 'next/link';
import data from './choose1.json';

const HomeComoFunciona = () => {
  const mainContent = {
    subTitle: 'Delivery Express en 3 Pasos',
    title: 'Tu Balón de Gas en Casa en Menos de 35 Minutos',
    content:
      'Despacho express asignado a la distribuidora autorizada más cercana a tu puerta, con pesaje verificado en balanza digital y delivery 100% gratis.',
    btnName: 'Pedir Balón de Gas',
    btnUrl: '/pedir-gas',
    img1: '/assets/img/work/work-img1.png',
    img2: '/assets/img/work/work-img3.png',
    img3: '/assets/img/work/work-img2.png',
  };

  return (
    <div className="rg-how-it-works">
      <style dangerouslySetInnerHTML={{ __html: `
        .rg-how-it-works {
          background: #FFFFFF;
          padding: clamp(48px, 6vw, 88px) 0;
        }
        .rg-how-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
          gap: 44px;
          align-items: center;
        }
        .rg-how-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #FFF7ED;
          border: 1px solid #FFEDD5;
          color: #EA580C;
          font-size: 11.5px;
          font-weight: 800;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          padding: 5px 12px;
          border-radius: 9999px;
          margin-bottom: 14px;
        }
        .rg-how-title {
          font-size: clamp(26px, 3vw, 38px);
          font-weight: 900;
          color: #0B1538;
          line-height: 1.18;
          letter-spacing: -0.02em;
          margin: 0 0 14px;
        }
        .rg-how-desc {
          font-size: 15px;
          color: #475569;
          line-height: 1.6;
          margin: 0 0 24px;
        }
        .rg-how-steps {
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-bottom: 28px;
        }
        .rg-how-step {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          background: #F8FAFC;
          border: 1px solid #E2E8F0;
          border-radius: 14px;
          padding: 14px 16px;
          transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
        }
        .rg-how-step:hover {
          border-color: rgba(255, 87, 34, 0.35);
          transform: translateY(-2px);
          box-shadow: 0 10px 22px rgba(15, 23, 42, 0.05);
        }
        .rg-how-step-icon {
          width: 46px;
          height: 46px;
          border-radius: 12px;
          background: #FFFFFF;
          border: 1px solid #E2E8F0;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          padding: 8px;
        }
        .rg-how-step-icon img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
        .rg-how-step-title {
          font-size: 15.5px;
          font-weight: 800;
          color: #0B1538;
          margin: 0 0 4px;
          line-height: 1.3;
        }
        .rg-how-step-title a {
          color: inherit;
          text-decoration: none;
        }
        .rg-how-step-title a:hover {
          color: #FF5722;
        }
        .rg-how-step-desc {
          font-size: 13.5px;
          color: #64748B;
          margin: 0;
          line-height: 1.45;
        }
        .rg-how-cta {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          background: linear-gradient(135deg, #FF5722 0%, #D84315 100%);
          color: #FFFFFF !important;
          font-weight: 800;
          font-size: 15px;
          padding: 13px 28px;
          border-radius: 10px;
          text-decoration: none !important;
          box-shadow: 0 8px 20px rgba(216, 67, 21, 0.28);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .rg-how-cta:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px rgba(216, 67, 21, 0.36);
          color: #FFFFFF !important;
        }

        /* Bento Collage Limpio y Balanceado (sin recortes ni desalineación) */
        .rg-how-collage {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
          align-items: stretch;
        }
        .rg-how-collage-col {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .rg-how-photo-card {
          border-radius: 18px;
          overflow: hidden;
          border: 1px solid #E2E8F0;
          box-shadow: 0 14px 32px rgba(15, 23, 42, 0.08);
          background: #F8FAFC;
        }
        .rg-how-photo-card img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .rg-how-photo-small {
          aspect-ratio: 4 / 3;
        }
        .rg-how-photo-tall {
          height: 100%;
          min-height: 360px;
        }

        @media (max-width: 991px) {
          .rg-how-grid {
            grid-template-columns: 1fr;
            gap: 32px;
          }
          .rg-how-photo-tall {
            min-height: 300px;
          }
        }
        @media (max-width: 639px) {
          .rg-how-cta {
            width: 100%;
          }
          .rg-how-collage {
            grid-template-columns: 1fr;
            gap: 12px;
          }
          .rg-how-collage-col {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
          }
          .rg-how-photo-tall {
            min-height: auto;
            aspect-ratio: 16 / 10;
          }
        }
      ` }} />

      <div className="container">
        <div className="rg-how-grid">
          <div>
            <span className="rg-how-eyebrow">
              <i className="bi bi-fire"></i>
              <span>{mainContent.subTitle}</span>
            </span>

            <h2 className="rg-how-title">{mainContent.title}</h2>
            <p className="rg-how-desc">{mainContent.content}</p>

            <div className="rg-how-steps">
              {data.map((item, i) => (
                <div key={i} className="rg-how-step">
                  <div className="rg-how-step-icon">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.img} alt={item.title} />
                  </div>
                  <div>
                    <h3 className="rg-how-step-title">
                      <Link href="/cobertura">{item.title}</Link>
                    </h3>
                    <p className="rg-how-step-desc">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <Link className="rg-how-cta" href={mainContent.btnUrl}>
              <span>{mainContent.btnName}</span>
              <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          <div className="rg-how-collage">
            <div className="rg-how-collage-col">
              <div className="rg-how-photo-card rg-how-photo-small">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mainContent.img1} alt="Ingresa tu dirección o activa GPS en RappiGas" />
              </div>
              <div className="rg-how-photo-card rg-how-photo-small">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mainContent.img2} alt="Elige tu balón y método de pago en la app" />
              </div>
            </div>
            <div className="rg-how-photo-card rg-how-photo-tall">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mainContent.img3} alt="Repartidor entregando balón de gas a domicilio" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeComoFunciona;
