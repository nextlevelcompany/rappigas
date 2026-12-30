import CatalogoCanjesContent from "@/components/Premios/CatalogoCanjesContent";

export const metadata = {
  title: "Catálogo Oficial de Premios y Canjes Rappipuntos | RappiGas",
  description:
    "Explora más de 100 premios canjeables con tus puntos RappiGas: electrodomésticos, menaje de cocina, balones gratis y vales de descuento con delivery gratis.",
};

export default function CatalogoPremiosPublicoPage() {
  return (
    <div className="catalogo-public-page bg-[#F8F9FB] min-h-screen app-content-scoped font-sans pb-16">
      <style
        dangerouslySetInnerHTML={{
          __html: `
        /* Espaciado superior para que el header público fijo no tape el contenido */
        .catalogo-public-page {
          padding-top: 108px !important;
          font-family: 'Inter', var(--font-inter), ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
        }
        @media (max-width: 820px) {
          .catalogo-public-page {
            padding-top: 94px !important;
          }
        }
        .catalogo-public-page a {
          text-decoration: none !important;
        }
        .catalogo-public-page button {
          font-family: inherit !important;
          text-decoration: none !important;
        }
        .catalogo-public-page h1,
        .catalogo-public-page h2,
        .catalogo-public-page h3 {
          font-family: inherit !important;
        }
        .catalogo-public-page .catalogo-product-card img {
          max-height: 100% !important;
          max-width: 100% !important;
          object-fit: contain !important;
        }
      `,
        }}
      />

      <div className="w-full px-3 sm:px-6 lg:px-8">
        <CatalogoCanjesContent modo="publico" />
      </div>
    </div>
  );
}
