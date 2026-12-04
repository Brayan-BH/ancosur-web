import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "192.168.1.75",
    "192.168.1.131",
  ],

  poweredByHeader: false,


  images: {
    /* Se sirven los archivos originales, sin el optimizador de
       Vercel: al agotarse su cuota responde 402 y las imágenes
       nuevas (CRM, campañas) salían rotas. Las imágenes del
       sitio ya están en WEBP y a su tamaño final. */
    unoptimized: true,

    formats: [
      "image/avif",
      "image/webp",
    ],

    /* Toda calidad usada en <Image quality={…}> debe estar
       aquí; Next redondea al valor permitido más cercano. */
    qualities: [
      75,
      85,
      90,
    ],

    /* Fotos de proyectos y blog servidas por la API */
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ancosur-api-production.up.railway.app",
        pathname: "/api/**",
      },
      /* CRM nuevo: proyectos (producción, dev y local) */
      { protocol: "https", hostname: "api.ancosur.com", pathname: "/api/web/**" },
      { protocol: "https", hostname: "api-dev.ancosur.com", pathname: "/api/web/**" },
      { protocol: "http", hostname: "localhost", port: "5000", pathname: "/api/web/**" },
    ],

    /* Las imágenes optimizadas se cachean 30 días en la CDN */
    minimumCacheTTL: 2592000,
  },

  async headers() {
    return [
      {
        /* public/assets y public/og no llevan hash en el
           nombre: 7 días de caché y revalidación en segundo
           plano para no servir versiones viejas por meses. */
        source: "/:dir(assets|og)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value:
              "public, max-age=604800, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
