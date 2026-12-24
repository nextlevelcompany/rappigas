'use client';

const PILARES = [
  {
    icon: 'bi-stars',
    color: '#D97706',
    bg: '#FEF3C7',
    title: 'Suma en Cada Compra',
    desc: 'Puntos automáticos en tu cuenta por cada balón de gas solicitado.',
  },
  {
    icon: 'bi-gift-fill',
    color: '#DC2626',
    bg: '#FEE2E2',
    title: 'Canjea Premios Gratis',
    desc: 'Ollas, sartenes, recargas y electrohogar directo sin sorteos.',
  },
  {
    icon: 'bi-shield-check',
    color: '#2563EB',
    bg: '#DBEAFE',
    title: 'Balanza Digital en Puerta',
    desc: 'Pesaje verificado de 10 kg frente a ti antes de pagar contraentrega.',
  },
  {
    icon: 'bi-truck',
    color: '#16A34A',
    bg: '#DCFCE7',
    title: 'Delivery 100% Gratis',
    desc: 'Llegamos en 25 a 35 min sin costo de envío. Yape, Plin o POS.',
  },
];

const HomeGarantias = () => {
  return (
    <div className="rg-guarantees-wrap">
      <style dangerouslySetInnerHTML={{ __html: `
        .rg-guarantees-wrap {
          position: relative;
          z-index: 10;
          margin-top: -54px;
          padding-bottom: 12px;
        }
        .rg-guarantees-card {
          background: #FFFFFF;
          border: 1px solid rgba(15, 23, 42, 0.08);
          border-radius: 16px;
          box-shadow: 0 20px 45px rgba(11, 21, 56, 0.09);
          padding: 24px 26px;
        }
        .rg-guarantees-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 20px;
          align-items: start;
        }
        .rg-guarantee-item {
          display: flex;
          align-items: flex-start;
          gap: 14px;
          padding: 4px;
        }
        .rg-guarantee-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          flex-shrink: 0;
        }
        .rg-guarantee-title {
          font-size: 15px;
          font-weight: 800;
          color: #0B1538;
          margin: 0 0 4px;
          line-height: 1.25;
        }
        .rg-guarantee-desc {
          font-size: 13px;
          color: #64748B;
          margin: 0;
          line-height: 1.45;
        }
        @media (max-width: 1024px) {
          .rg-guarantees-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 18px;
          }
        }
        @media (max-width: 639px) {
          .rg-guarantees-wrap {
            margin-top: -32px;
          }
          .rg-guarantees-card {
            padding: 18px 16px;
            border-radius: 14px;
          }
          .rg-guarantees-grid {
            grid-template-columns: 1fr;
            gap: 14px;
          }
          .rg-guarantee-icon {
            width: 42px;
            height: 42px;
            font-size: 19px;
          }
          .rg-guarantee-title {
            font-size: 14px;
          }
          .rg-guarantee-desc {
            font-size: 12.5px;
          }
        }
      ` }} />

      <div className="container">
        <div className="rg-guarantees-card">
          <div className="rg-guarantees-grid">
            {PILARES.map((item) => (
              <div key={item.title} className="rg-guarantee-item">
                <div
                  className="rg-guarantee-icon"
                  style={{ backgroundColor: item.bg, color: item.color }}
                >
                  <i className={`bi ${item.icon}`}></i>
                </div>
                <div>
                  <h3 className="rg-guarantee-title">{item.title}</h3>
                  <p className="rg-guarantee-desc">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeGarantias;
