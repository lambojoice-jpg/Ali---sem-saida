const CANONICAL_ORIGIN = 'https://alisemsaida.com';
const FIREBASE_PROJECT_ID = 'uplifted-reducer-9pthm';
const FIRESTORE_DATABASE_ID = 'ai-studio-semsadalojaonlin-8c509a8b-4546-45ea-9579-d6f5c7845e02';

interface SeoProduct {
  id: string;
  sku?: string;
  name: string;
  slug?: string;
  description?: string;
  category: string;
  originalPrice?: number;
  currentPrice: number;
  stock?: number;
  status: string;
  mainImage?: string;
  gallery?: string[];
  features?: string[];
  isFeatured?: boolean;
  isPromo?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface SeoCategory {
  id: string;
  name: string;
  description: string;
}

// @SEO_DATA_START
const INDEX_HTML_SHELL: string = "<!doctype html>\n<html lang=\"pt-AO\">\n  <head>\n    <script>\n      (function () {\n        if (typeof window === 'undefined') return;\n        var originalError = console.error;\n        console.error = function () {\n          var msg = arguments[0] ? String(arguments[0]) : '';\n          if (\n            msg.indexOf('[vite]') !== -1 ||\n            msg.indexOf('failed to connect to websocket') !== -1 ||\n            msg.indexOf('WebSocket') !== -1 ||\n            msg.indexOf('vite-plugin-pwa') !== -1\n          ) {\n            return;\n          }\n          return originalError.apply(console, arguments);\n        };\n        var originalWarn = console.warn;\n        console.warn = function () {\n          var msg = arguments[0] ? String(arguments[0]) : '';\n          if (\n            msg.indexOf('[vite]') !== -1 ||\n            msg.indexOf('failed to connect to websocket') !== -1\n          ) {\n            return;\n          }\n          return originalWarn.apply(console, arguments);\n        };\n      })();\n    </script>\n    <meta charset=\"UTF-8\" />\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no\" />\n    <!-- SEO:START -->\n    <title>Ali Sem Saída – Loja Online em Luanda, Angola</title>\n    <meta name=\"description\" content=\"Compre eletrodomésticos, utensílios de cozinha, eletrónicos, material escolar, escritório e utilidades na Ali Sem Saída com entregas rápidas em Luanda.\" />\n    <meta name=\"robots\" content=\"index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1\" />\n    <link rel=\"canonical\" href=\"https://alisemsaida.com/\" />\n    <meta property=\"og:site_name\" content=\"Ali Sem Saída\" />\n    <meta property=\"og:locale\" content=\"pt_AO\" />\n    <meta property=\"og:type\" content=\"website\" />\n    <meta property=\"og:title\" content=\"Ali Sem Saída – Loja Online em Luanda, Angola\" />\n    <meta property=\"og:description\" content=\"Compre eletrodomésticos, utensílios de cozinha, eletrónicos, material escolar, escritório e utilidades na Ali Sem Saída com entregas rápidas em Luanda.\" />\n    <meta property=\"og:url\" content=\"https://alisemsaida.com/\" />\n    <meta property=\"og:image\" content=\"https://alisemsaida.com/icon-512.png\" />\n    <meta name=\"twitter:card\" content=\"summary_large_image\" />\n    <meta name=\"twitter:title\" content=\"Ali Sem Saída – Loja Online em Luanda, Angola\" />\n    <meta name=\"twitter:description\" content=\"Compre eletrodomésticos, utensílios de cozinha, eletrónicos, material escolar, escritório e utilidades na Ali Sem Saída com entregas rápidas em Luanda.\" />\n    <meta name=\"twitter:image\" content=\"https://alisemsaida.com/icon-512.png\" />\n    <script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"Store\",\"name\":\"Ali Sem Saída\",\"legalName\":\"Azenide - Comércio e Serviços (SU), LDA\",\"url\":\"https://alisemsaida.com/\",\"logo\":\"https://alisemsaida.com/logo.png\",\"image\":\"https://alisemsaida.com/icon-512.png\",\"telephone\":\"+244951000202\",\"priceRange\":\"Kz\",\"currenciesAccepted\":\"AOA\",\"paymentAccepted\":\"Cash, TPA, Multicaixa Express, Bank Transfer\",\"address\":{\"@type\":\"PostalAddress\",\"streetAddress\":\"Morro Bento, em frente ao Hotel Fleuma\",\"addressLocality\":\"Luanda\",\"addressCountry\":\"AO\"},\"sameAs\":[\"https://www.instagram.com/ali.semsaida/\",\"https://www.tiktok.com/@alikhatoun13\",\"https://www.facebook.com/Alisemsaida1?locale=pt_BR\",\"https://www.youtube.com/@AliKhatoun13\"]}</script>\n    <script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"WebSite\",\"name\":\"Ali Sem Saída\",\"url\":\"https://alisemsaida.com/\",\"inLanguage\":\"pt-AO\"}</script>\n    <!-- SEO:END -->\n    <meta name=\"theme-color\" content=\"#70375E\" />\n    <meta name=\"mobile-web-app-capable\" content=\"yes\" />\n    <meta name=\"apple-mobile-web-app-capable\" content=\"yes\" />\n    <meta name=\"apple-mobile-web-app-status-bar-style\" content=\"black-translucent\" />\n    <meta name=\"apple-mobile-web-app-title\" content=\"Sem Saída\" />\n    <link rel=\"icon\" type=\"image/png\" href=\"/logo.png\" />\n    <link rel=\"shortcut icon\" href=\"/logo.png\" />\n    <link rel=\"apple-touch-icon\" href=\"/icon-192.png\" />\n    <link rel=\"preconnect\" href=\"https://images.unsplash.com\" crossorigin />\n    <link rel=\"dns-prefetch\" href=\"https://images.unsplash.com\" />\n    <link rel=\"preconnect\" href=\"https://img.youtube.com\" crossorigin />\n    <link rel=\"dns-prefetch\" href=\"https://img.youtube.com\" />\n    <meta name=\"application-name\" content=\"Sem Saída\" />\n    <!-- Android Package Identifier: ao.semsaida.app -->\n    <meta name=\"android-package\" content=\"ao.semsaida.app\" />\n    <script type=\"module\" crossorigin src=\"/assets/index-acz6X1RD.js\"></script>\n    <link rel=\"stylesheet\" crossorigin href=\"/assets/index-q7l4-c5v.css\">\n  <link rel=\"manifest\" href=\"/manifest.webmanifest\"><script id=\"vite-plugin-pwa:register-sw\" src=\"/registerSW.js\"></script></head>\n  <body class=\"bg-[#FFFFFF] text-[#222222] antialiased selection:bg-[#E27B88] selection:text-white\">\n    <div id=\"root\"><main id=\"seo-ssr-home\"><h1>Ali Sem Saída – Loja Online em Luanda, Angola</h1><p>Eletrodomésticos, utensílios de cozinha, pequenos eletrónicos, material escolar, escritório e plásticos com entregas em Luanda.</p><section><h2>Categorias</h2><ul><li><a href=\"https://alisemsaida.com/categoria/eletrodomesticos\">Eletrodomésticos</a></li><li><a href=\"https://alisemsaida.com/categoria/utensilios-cozinha\">Utensílios de Cozinha</a></li><li><a href=\"https://alisemsaida.com/categoria/pequenos-eletronicos\">Pequenos Eletrónicos</a></li><li><a href=\"https://alisemsaida.com/categoria/malas-acessorios\">Malas, Pastas e Acessórios</a></li><li><a href=\"https://alisemsaida.com/categoria/variedades-utilidades\">Variedades e Utilidades</a></li><li><a href=\"https://alisemsaida.com/categoria/material-escolar\">Material Escolar</a></li><li><a href=\"https://alisemsaida.com/categoria/material-escritorio\">Material de Escritório</a></li><li><a href=\"https://alisemsaida.com/categoria/plasticos\">Plásticos e Utilidades</a></li></ul></section><section><h2>Artigos em Destaque</h2><ul><li><a href=\"https://alisemsaida.com/produto/fogao-4-bocas-inox-grill\">Fogão 4 Bocas Inox com Forno Grill — 159 000 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/micro-ondas-digital-25l-espelhado\">Micro-ondas Digital 25L Espelhado — 69 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/geleira-duplex-frost-free-380l-inox\">Geleira Duplex Frost Free 380L Inox — 325 000 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/maquina-lavar-automatica-8kg\">Máquina de Lavar Automática 8kg Rápida — 210 000 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/smart-tv-led-43-4k-uhd-wifi\">Smart TV LED 43&quot; 4K UHD Wi-Fi Bluetooth — 219 000 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/ar-condicionado-split-12000-btus-inverter\">Ar-Condicionado Split 12.000 BTUs Inverter — 269 000 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/jogo-panelas-granito-antiaderente-7-pecas\">Jogo de Panelas Granito Antiaderente 7 Peças — 69 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/liquidificador-turbo-inox-1200w-vidro\">Liquidificador Turbo Inox 1200W Copo Vidro — 29 500 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/jogo-tacas-cristal-borda-dourada-6-pecas\">Jogo de Taças em Cristal Borda Dourada 6 Peças — 22 000 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/conjunto-facas-chef-6-pecas-aco-preto\">Conjunto de Facas Chef 6 Peças Aço Preto Antiaderente — 17 500 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/batedeira-planetaria-profissional-5l\">Batedeira Planetária Profissional 5 Litros 1000W — 54 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/chaleira-eletrica-rapida-2l-inox\">Chaleira Elétrica Rápida 2L Aço Inox 1500W — 11 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/coluna-bluetooth-portatil-alta-potencia-bass\">Coluna Bluetooth Portátil Alta Potência Bass — 34 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/fones-ouvido-sem-fio-tws-anc\">Fones de Ouvido Sem Fio TWS com Cancelamento de Ruído — 18 500 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/ring-light-12-polegadas-tripe-profissional\">Ring Light 12 Polegadas com Tripé de 2.1m e Suporte — 16 500 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/power-bank-30000mah-carregamento-rapido\">Power Bank 30.000mAh Carregamento Rápido 22.5W — 24 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/maquina-cortar-cabelo-barba-vintage-t9\">Máquina de Cortar Cabelo e Barba Vintage T9 Dragão — 9 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/smartwatch-fitness-monitor-cardiaco-chamadas\">Smartwatch Fitness com Monitor Cardíaco e Chamadas Bluetooth — 19 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/headset-gamer-surround-7-1-rgb\">Headset Gamer Surround 7.1 com Microfone e LED RGB — 19 500 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/mochila-executiva-impermeavel-antifurto-usb\">Mochila Executiva Impermeável Antifurto com USB — 27 500 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/mala-viagem-rigida-abs-rodas-360-media\">Mala de Viagem Rígida em ABS com Rodas 360° Média — 49 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/pasta-executiva-masculina-couro-pu\">Pasta Executiva Masculina em Couro PU para Escritório — 29 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/bolsa-carteira-feminina-elegante-alca\">Bolsa Carteira Feminina Elegante com Alça Transversal — 14 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/fritadeira-eletrica-sem-oleo-air-fryer-5l\">Fritadeira Elétrica sem Óleo Air Fryer 5.5L Inox — 59 000 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/garrafa-termica-digital-led-500ml\">Garrafa Térmica com Display LED de Temperatura 500ml — 7 500 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/ferro-engomar-vapor-base-ceramica-2200w\">Ferro de Engomar a Vapor Base Cerâmica 2200W — 16 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/ventilador-coluna-silencioso-comando-40cm\">Ventilador de Coluna Silencioso com Comando e Timer 40cm — 27 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/bomba-eletrica-garrafao-agua-usb\">Bomba Elétrica para Garrafão de Água Recarregável USB — 7 900 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/kit-escolar-completo-mochila-acessorios\">Kit Escolar Completo com Mochila Reforçada e Acessórios 12 Peças — 19 500 Kz</a></li><li><a href=\"https://alisemsaida.com/produto/caixa-cadernos-universitarios-capa-dura-pack10\">Caixa de Cadernos Universitários Capa Dura A4 (Pack 10 Unidades) — 13 900 Kz</a></li></ul></section></main></div>\n  </body>\n</html>\n\n";
const STORE_META = {"legalName":"Azenide - Comércio e Serviços (SU), LDA","nif":"5000481572","phonePrimary":"+244951000202","addressMain":"Morro Bento, em frente ao Hotel Fleuma, Luanda, Angola","addressBranch":"Rua Cônego Manuel das Neves, Bairro São Paulo, Luanda, Angola","instagramUrl":"https://www.instagram.com/ali.semsaida/","tiktokUrl":"https://www.tiktok.com/@alikhatoun13","facebookUrl":"https://www.facebook.com/Alisemsaida1?locale=pt_BR","youtubeUrl":"https://www.youtube.com/@AliKhatoun13"};
const SEED_CATEGORIES: SeoCategory[] = [{"id":"eletrodomesticos","name":"Eletrodomésticos","description":"Fogões, geleiras, micro-ondas, TVs, ar-condicionado e máquinas de lavar"},{"id":"utensilios-cozinha","name":"Utensílios de Cozinha","description":"Panelas de granito, facas chef, batedeiras, liquidificadores e taças"},{"id":"pequenos-eletronicos","name":"Pequenos Eletrónicos","description":"Colunas Bluetooth, fones ANC, smartwatches, ring lights e tosquiadeiras"},{"id":"malas-acessorios","name":"Malas, Pastas e Acessórios","description":"Mochilas reforçadas, pastas de couro, malas de viagem rígidas e carteiras"},{"id":"variedades-utilidades","name":"Variedades e Utilidades","description":"Air fryers, garrafas térmicas LED, ferros a vapor e ventiladores"},{"id":"material-escolar","name":"Material Escolar","description":"Mochilas escolares, kits de cadernos, lápis de cor, calculadoras e estojos"},{"id":"material-escritorio","name":"Material de Escritório","description":"Resmas de papel A4, organizadores de mesa, agrafadores, dossiers e quadros"},{"id":"plasticos","name":"Plásticos e Utilidades","description":"Caixas organizadoras, potes herméticos, gaveteiros, bacias e baldes"}];
const SEED_PRODUCTS: SeoProduct[] = [{"id":"prod-fogao-4bocas-inox","sku":"SS-ELET-001","name":"Fogão 4 Bocas Inox com Forno Grill","slug":"fogao-4-bocas-inox-grill","description":"Fogão a gás robusto em aço inoxidável com 4 queimadores de alta potência, forno esmaltado autolimpante com iluminação interna e acendimento automático.","category":"eletrodomesticos","originalPrice":195000,"currentPrice":159000,"stock":6,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1588854337236-6889d631faa8?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1588854337236-6889d631faa8?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800&q=80&auto=format&fit=crop"],"features":["4 Queimadores selados de alta eficiência","Forno amplo com porta de vidro duplo","Mesa em aço inox escovado resistente","Garantia oficial e assistência técnica em Luanda"],"isFeatured":true,"isPromo":true,"createdAt":"2026-01-15","updatedAt":"2026-02-28"},{"id":"prod-microondas-digital-25l","sku":"SS-ELET-002","name":"Micro-ondas Digital 25L Espelhado","slug":"micro-ondas-digital-25l-espelhado","description":"Micro-ondas com design moderno, porta espelhada, menu com receitas rápidas pré-programadas, função desodorizador e descongelamento inteligente por peso.","category":"eletrodomesticos","originalPrice":85000,"currentPrice":69900,"stock":12,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade de 25 Litros","Potência 900W com 10 níveis de aquecimento","Painel digital tátil intuitivo","Trava de segurança para crianças"],"isFeatured":true,"isPromo":true,"createdAt":"2026-01-18","updatedAt":"2026-02-20"},{"id":"prod-geleira-duplex-frostfree","sku":"SS-ELET-003","name":"Geleira Duplex Frost Free 380L Inox","slug":"geleira-duplex-frost-free-380l-inox","description":"Frigorífico espaçoso e com baixo consumo energético A++. Sistema Frost Free sem necessidade de descongelar manualmente e prateleiras reguláveis em vidro temperado.","category":"eletrodomesticos","originalPrice":380000,"currentPrice":325000,"stock":4,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556912173-3bb406ef7e77?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade líquida total 380L","Tecnologia Inverter de poupança elétrica","Controle externo de temperatura","Gaveta com controle de humidade para vegetais"],"isFeatured":false,"isPromo":false,"createdAt":"2026-02-01","updatedAt":"2026-03-01"},{"id":"prod-maquina-lavar-8kg","sku":"SS-ELET-004","name":"Máquina de Lavar Automática 8kg Rápida","slug":"maquina-lavar-automatica-8kg","description":"Lavadora inteligente com motor silencioso, 12 programas de lavagem, centrifugação rápida de 1200 RPM e ciclo rápido de 15 minutos.","category":"eletrodomesticos","originalPrice":240000,"currentPrice":210000,"stock":5,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade de 8kg de roupa seca","Lavagem económica com dosagem automática","Painel digital LED","Tambor em inox antidesgaste"],"isFeatured":false,"isPromo":false,"createdAt":"2026-01-10","updatedAt":"2026-02-15"},{"id":"prod-smart-tv-43-4k-uhd","sku":"SS-ELET-005","name":"Smart TV LED 43\" 4K UHD Wi-Fi Bluetooth","slug":"smart-tv-led-43-4k-uhd-wifi","description":"Televisor inteligente com resolução 4K Ultra HD impressionante, bordas ultrafinas, compatível com YouTube, Netflix, Prime Video e espelhamento de tela do smartphone.","category":"eletrodomesticos","originalPrice":260000,"currentPrice":219000,"stock":8,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1461151304267-38535e780c79?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=800&q=80&auto=format&fit=crop"],"features":["Ecrã 43 polegadas 4K HDR10","Áudio Dolby Digital Plus imersivo","3 Entradas HDMI + 2 USB","Wi-Fi integrado e comando com atalhos rápidos"],"isFeatured":true,"isPromo":false,"createdAt":"2026-02-05","updatedAt":"2026-03-01"},{"id":"prod-ar-condicionado-12000-inverter","sku":"SS-ELET-006","name":"Ar-Condicionado Split 12.000 BTUs Inverter","slug":"ar-condicionado-split-12000-btus-inverter","description":"Climatizador silencioso com tecnologia Inverter que arrefece rapidamente e economiza até 60% de energia elétrica. Filtro antibacteriano lavável e display digital no painel.","category":"eletrodomesticos","originalPrice":310000,"currentPrice":269000,"stock":5,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade 12.000 BTUs Frio","Gás ecológico R410A de alto rendimento","Operação ultrassilenciosa (Modo Sono)","Controlo remoto com visor luminoso"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-15","updatedAt":"2026-03-02"},{"id":"prod-jogo-panelas-granito-7pcs","sku":"SS-COZ-001","name":"Jogo de Panelas Granito Antiaderente 7 Peças","slug":"jogo-panelas-granito-antiaderente-7-pecas","description":"Conjunto premium de panelas em alumínio forjado com revestimento em mármore granito suíço. Não pega, fácil de limpar, tampas em vidro temperado com saída de vapor.","category":"utensilios-cozinha","originalPrice":89000,"currentPrice":69900,"stock":15,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584990347449-39908cfd5a7d?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1584990347449-39908cfd5a7d?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&q=80&auto=format&fit=crop"],"features":["Conjunto completo com 3 caçarolas, 1 panela e 1 frigideira","Cabos de silicone com toque suave que não aquecem","Compatível com fogão a gás, elétrico e indução","Livre de PFOA e metais tóxicos"],"isFeatured":true,"isPromo":true,"createdAt":"2026-01-20","updatedAt":"2026-03-02"},{"id":"prod-liquidificador-inox-potente","sku":"SS-COZ-002","name":"Liquidificador Turbo Inox 1200W Copo Vidro","slug":"liquidificador-turbo-inox-1200w-vidro","description":"Liquidificador de alta rotação com lâminas sextavadas em titânio que trituram gelo em segundos. Copo em vidro grosso resistente a choques térmicos com capacidade de 1.75L.","category":"utensilios-cozinha","originalPrice":38000,"currentPrice":29500,"stock":24,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1578643463396-0997cb5328c1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&q=80&auto=format&fit=crop"],"features":["Potência real de 1200W","6 Lâminas serrilhadas de titânio","5 Velocidades + Função Pulsar/Gelo","Copo de vidro fácil de lavar e higienizar"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-05","updatedAt":"2026-03-01"},{"id":"prod-jogo-tacas-cristal-6pcs","sku":"SS-COZ-003","name":"Jogo de Taças em Cristal Borda Dourada 6 Peças","slug":"jogo-tacas-cristal-borda-dourada-6-pecas","description":"Conjunto requintado com 6 taças lapidadas com acabamento de luxo na borda dourada, ideais para mesas de festas, reuniões e ocasiões especiais.","category":"utensilios-cozinha","originalPrice":28000,"currentPrice":22000,"stock":18,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade 350ml por taça","Cristal ecológico de alta transparência","Acabamento artesanal dourado elegante","Embalagem reforçada de presente"],"isFeatured":false,"isPromo":false,"createdAt":"2026-02-12","updatedAt":"2026-02-28"},{"id":"prod-conjunto-facas-chef-6pcs","sku":"SS-COZ-004","name":"Conjunto de Facas Chef 6 Peças Aço Preto Antiaderente","slug":"conjunto-facas-chef-6-pecas-aco-preto","description":"Jogo completo com faca de corte, faca de pão, faca santoku, faca para legumes, tesoura multiuso e descascador cerâmico com lâminas afiadas a laser.","category":"utensilios-cozinha","originalPrice":24000,"currentPrice":17500,"stock":22,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1614332284683-51bbe9033d9f?w=800&q=80&auto=format&fit=crop"],"features":["Aço inox de alta dureza com revestimento cerâmico preto","Cabos ergonómicos antiderrapantes","Fácil higienização e afiação duradoura","Caixa estojo para presente inclusa"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-18","updatedAt":"2026-03-02"},{"id":"prod-batedeira-planetaria-5l","sku":"SS-COZ-005","name":"Batedeira Planetária Profissional 5 Litros 1000W","slug":"batedeira-planetaria-profissional-5l","description":"Batedeira de alto desempenho com taça em aço inoxidável de 5 litros, 6 velocidades + pulsar e 3 batedores para massas leves, médias e pesadas.","category":"utensilios-cozinha","originalPrice":68000,"currentPrice":54900,"stock":9,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1594385208974-2e75f8d7bb48?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1594385208974-2e75f8d7bb48?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1584990347449-39908cfd5a7d?w=800&q=80&auto=format&fit=crop"],"features":["Taça em aço inox de 5 litros com tampa antirrespingos","Movimento planetário para mistura homogénea","Inclui fouet, gancho de massa e pá misturadora","Pés com ventosas que fixam com firmeza na bancada"],"isFeatured":false,"isPromo":false,"createdAt":"2026-02-10","updatedAt":"2026-03-01"},{"id":"prod-chaleira-eletrica-inox-2l","sku":"SS-COZ-006","name":"Chaleira Elétrica Rápida 2L Aço Inox 1500W","slug":"chaleira-eletrica-rapida-2l-inox","description":"Chaleira elétrica veloz que ferve água em menos de 3 minutos para chás, cafés e papas. Desligamento automático de segurança e base giratória 360° sem fios.","category":"utensilios-cozinha","originalPrice":16000,"currentPrice":11900,"stock":30,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade de 2.0 Litros","Corpo em aço inoxidável escovado","Proteção contra fervura a seco","Luz piloto indicadora de funcionamento"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-22","updatedAt":"2026-03-02"},{"id":"prod-coluna-bluetooth-potente-bass","sku":"SS-ELET-005","name":"Coluna Bluetooth Portátil Alta Potência Bass","slug":"coluna-bluetooth-portatil-alta-potencia-bass","description":"Coluna sem fio resistente a salpicos de água (IPX7), com graves profundos, luzes LED sincronizadas com o ritmo da música e autonomia de até 15 horas contínuas.","category":"pequenos-eletronicos","originalPrice":45000,"currentPrice":34900,"stock":20,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&q=80&auto=format&fit=crop"],"features":["Potência 40W RMS com radiadores passivos","Bateria de 5000mAh recarregável por USB-C","Conexão Bluetooth 5.3 estável até 15 metros","Entrada USB, Cartão TF e Cabo Auxiliar"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-10","updatedAt":"2026-03-02"},{"id":"prod-fones-sem-fio-anc-bluetooth","sku":"SS-ELET-006","name":"Fones de Ouvido Sem Fio TWS com Cancelamento de Ruído","slug":"fones-ouvido-sem-fio-tws-anc","description":"Auriculares ergonómicos com cancelamento ativo de ruído ambiente (ANC), microfone duplo para chamadas limpas no WhatsApp e estojo com display digital de bateria.","category":"pequenos-eletronicos","originalPrice":25000,"currentPrice":18500,"stock":35,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&q=80&auto=format&fit=crop"],"features":["Autonomia de até 28h com estojo de carregamento","Sensor touch para controle de músicas e chamadas","Baixa latência para vídeos e jogos","Compatível com Android e iPhone"],"isFeatured":true,"isPromo":true,"createdAt":"2026-01-25","updatedAt":"2026-03-01"},{"id":"prod-ringlight-12pol-tripe-profissional","sku":"SS-ELET-007","name":"Ring Light 12 Polegadas com Tripé de 2.1m e Suporte","slug":"ring-light-12-polegadas-tripe-profissional","description":"Iluminador circular LED para criadores de conteúdo no TikTok, Instagram e lives. Possui 3 temperaturas de cor (quente, neutra e fria) e 10 níveis de brilho.","category":"pequenos-eletronicos","originalPrice":22000,"currentPrice":16500,"stock":14,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&q=80&auto=format&fit=crop"],"features":["Diâmetro de 30cm (12 polegadas)","Tripé de alumínio reforçado ajustável até 2.10 metros","Suporte flexível 360° para telemóveis","Alimentação USB universal com comando integrado"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-08","updatedAt":"2026-03-01"},{"id":"prod-powerbank-30000mah-fastcharge","sku":"SS-ELET-008","name":"Power Bank 30.000mAh Carregamento Rápido 22.5W","slug":"power-bank-30000mah-carregamento-rapido","description":"Bateria externa de altíssima capacidade que carrega até 3 dispositivos simultaneamente. Display digital percentual em tempo real e lanterna LED integrada para cortes de energia.","category":"pequenos-eletronicos","originalPrice":32000,"currentPrice":24900,"stock":22,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1609592424369-0268ecf91a5e?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1609592424369-0268ecf91a5e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade real de 30.000mAh","Portas Type-C PD 20W e 2x USB Quick Charge 3.0","Carrega um telemóvel padrão entre 6 a 8 vezes","Proteção contra sobreaquecimento e curto-circuito"],"isFeatured":true,"isPromo":false,"createdAt":"2026-01-30","updatedAt":"2026-03-02"},{"id":"prod-maquina-cortar-cabelo-vintage-t9","sku":"SS-ELET-009","name":"Máquina de Cortar Cabelo e Barba Vintage T9 Dragão","slug":"maquina-cortar-cabelo-barba-vintage-t9","description":"Tosquiadeira e aparador profissional recarregável com lâmina de aço carbono que corta rente sem ferir a pele. Corpo metálico entalhado com estilo clássico.","category":"pequenos-eletronicos","originalPrice":15000,"currentPrice":9900,"stock":40,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1621607512214-68297480165e?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1621607512214-68297480165e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&q=80&auto=format&fit=crop"],"features":["Bateria de lítio com duração de 120 minutos","Inclui 4 pentes guias (1.5mm, 2mm, 3mm, 4mm)","Cabo de carregamento USB e óleo lubrificante inclusos","Motor silencioso de alta potência"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-14","updatedAt":"2026-03-02"},{"id":"prod-smartwatch-sport-waterproof","sku":"SS-ELET-010","name":"Smartwatch Fitness com Monitor Cardíaco e Chamadas Bluetooth","slug":"smartwatch-fitness-monitor-cardiaco-chamadas","description":"Relógio inteligente com tela HD sensível ao toque, medição de frequência cardíaca, oxigénio no sangue (SpO2), rastreamento de sono e notificações das redes sociais.","category":"pequenos-eletronicos","originalPrice":28000,"currentPrice":19900,"stock":25,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1510017803434-a899398421b3?w=800&q=80&auto=format&fit=crop"],"features":["Atende e faz chamadas diretamente pelo relógio","Resistente a água e poeira certificação IP68","Mais de 50 modalidades desportivas","Bateria duradoura de 5 a 7 dias de uso contínuo"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-20","updatedAt":"2026-03-02"},{"id":"prod-headset-gamer-rgb-surround","sku":"SS-ELET-011","name":"Headset Gamer Surround 7.1 com Microfone e LED RGB","slug":"headset-gamer-surround-7-1-rgb","description":"Auscultador gamer circumaural confortável com almofadas de couro respiráveis, microfone com cancelamento de ruído e iluminação RGB dinâmica nas conchas.","category":"pequenos-eletronicos","originalPrice":26000,"currentPrice":19500,"stock":16,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&q=80&auto=format&fit=crop"],"features":["Som surround 7.1 para localização exata de passos nos jogos","Drivers de áudio potentes de 50mm","Microfone ajustável e flexível","Compatível com Computador, PlayStation, Xbox e Telemóvel"],"isFeatured":false,"isPromo":false,"createdAt":"2026-02-17","updatedAt":"2026-03-01"},{"id":"prod-mochila-executiva-impermeavel-usb","sku":"SS-MAL-001","name":"Mochila Executiva Impermeável Antifurto com USB","slug":"mochila-executiva-impermeavel-antifurto-usb","description":"Mochila reforçada para computadores portáteis até 15.6 polegadas, com tecido oxford à prova de chuva, zíper oculto antifurto e porta externa de carregamento USB.","category":"malas-acessorios","originalPrice":35000,"currentPrice":27500,"stock":16,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1546938576-6e6a64f317cc?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=800&q=80&auto=format&fit=crop"],"features":["Compartimento almofadado para notebook de até 15.6\"","Costas acolchoadas respiráveis em malha","Bolso traseiro secreto para telemóvel e passaporte","Alça superior reforçada com cabo de aço"],"isFeatured":true,"isPromo":false,"createdAt":"2026-01-22","updatedAt":"2026-03-01"},{"id":"prod-mala-viagem-fibra-rodas-360","sku":"SS-MAL-002","name":"Mala de Viagem Rígida em ABS com Rodas 360° Média","slug":"mala-viagem-rigida-abs-rodas-360-media","description":"Mala de bordo resistente a impactos, com 4 rodas duplas multidirecionais super silenciosas, cadeado de segredo embutido e puxador telescópico ajustável em alumínio.","category":"malas-acessorios","originalPrice":65000,"currentPrice":49900,"stock":9,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1581553680321-4fffae59fccd?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80&auto=format&fit=crop"],"features":["Material ABS virgem leve e ultrarresistente","Rodas com rotação 360 graus suaves","Divisória interna com zíper e tiras elásticas","Tamanho ideal para viagens aéreas e terrestres"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-04","updatedAt":"2026-03-02"},{"id":"prod-pasta-executiva-couro-premium","sku":"SS-MAL-003","name":"Pasta Executiva Masculina em Couro PU para Escritório","slug":"pasta-executiva-masculina-couro-pu","description":"Pasta elegante para documentos de negócios, processos, tablet e laptop de 14 polegadas. Conta com alça de ombro removível e fechos metálicos dourados reforçados.","category":"malas-acessorios","originalPrice":38000,"currentPrice":29900,"stock":12,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop"],"features":["Couro ecológico resistente à água e riscos","Divisórias internas inteligentes para canetas e cartões","Alça tiracolo regulável com protetor de ombro","Acabamento executivo premium"],"isFeatured":false,"isPromo":false,"createdAt":"2026-02-11","updatedAt":"2026-03-01"},{"id":"prod-bolsa-carteira-feminina-elegance","sku":"SS-MAL-004","name":"Bolsa Carteira Feminina Elegante com Alça Transversal","slug":"bolsa-carteira-feminina-elegante-alca","description":"Bolsa compacta e sofisticada com textura suave, detalhes dourados, fecho magnético e espaço sob medida para telemóvel, maquilhagem, cartões e chaves.","category":"malas-acessorios","originalPrice":20000,"currentPrice":14900,"stock":20,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80&auto=format&fit=crop"],"features":["Material sintético de alta textura luxuosa","Compartimento central com zíper de segurança","Alça de corrente dourada entrelaçada com couro","Design versátil para dia a dia ou festas"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-24","updatedAt":"2026-03-02"},{"id":"prod-air-fryer-digital-5l-inox","sku":"SS-VAR-001","name":"Fritadeira Elétrica sem Óleo Air Fryer 5.5L Inox","slug":"fritadeira-eletrica-sem-oleo-air-fryer-5l","description":"Fritadeira a ar quente com cesto antiaderente de grande capacidade para toda a família. Frita batatas, carnes e frango crocantes com 85% menos gordura.","category":"variedades-utilidades","originalPrice":75000,"currentPrice":59000,"stock":11,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1562967914-608f82629710?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade generosa de 5.5 Litros","Timer até 60 minutos com desligamento automático","Temperatura ajustável de 80°C a 200°C","Cesto removível que pode ir à máquina de lavar"],"isFeatured":true,"isPromo":true,"createdAt":"2026-01-28","updatedAt":"2026-03-02"},{"id":"prod-garrafa-termica-digital-inox-500ml","sku":"SS-VAR-002","name":"Garrafa Térmica com Display LED de Temperatura 500ml","slug":"garrafa-termica-digital-led-500ml","description":"Garrafa inteligente em aço inoxidável com sensor touch que mostra a temperatura do líquido no topo da tampa. Mantém bebidas quentes ou geladas por até 12 horas.","category":"variedades-utilidades","originalPrice":12000,"currentPrice":7500,"stock":50,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1570831739435-6601aa3fa4fb?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=800&q=80&auto=format&fit=crop"],"features":["Tampa com tela LED tátil embutida","Aço inox 304 de grau alimentar sem gosto","Infusor de chá em inox incluso","Design compacto para bolsa, carro ou mochila"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-16","updatedAt":"2026-03-01"},{"id":"prod-ferro-vapor-ceramica-antiaderente","sku":"SS-VAR-003","name":"Ferro de Engomar a Vapor Base Cerâmica 2200W","slug":"ferro-engomar-vapor-base-ceramica-2200w","description":"Ferro de passar roupas rápido com vapor vertical e horizontal potente para desamassar tecidos difíceis. Base de cerâmica que desliza suavemente sem grudar.","category":"variedades-utilidades","originalPrice":22000,"currentPrice":16900,"stock":19,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1489274495757-95c7c837b101?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=800&q=80&auto=format&fit=crop"],"features":["Potência 2200W para aquecimento veloz","Função vapor extra e spray borrifador","Sistema autolimpante e anticalcário","Cabo com rotação livre 360 graus"],"isFeatured":false,"isPromo":false,"createdAt":"2026-02-18","updatedAt":"2026-03-01"},{"id":"prod-ventilador-coluna-silencioso-remote","sku":"SS-VAR-004","name":"Ventilador de Coluna Silencioso com Comando e Timer 40cm","slug":"ventilador-coluna-silencioso-comando-40cm","description":"Ventilador potente de 5 pás translúcidas de alta vazão de ar, 3 velocidades, oscilação automática de 90° e altura regulável. Perfeito para o clima quente de Luanda.","category":"variedades-utilidades","originalPrice":35000,"currentPrice":27900,"stock":25,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1618941716939-553df3c6c278?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1618941716939-553df3c6c278?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop"],"features":["Controlo remoto com alcance de até 5 metros","Grade de proteção reforçada segura para crianças","Timer programável de desligamento até 7 horas","Motor eficiente de baixo consumo elétrico"],"isFeatured":true,"isPromo":false,"createdAt":"2026-02-12","updatedAt":"2026-03-02"},{"id":"prod-dispensador-agua-recipiente-eletrico","sku":"SS-VAR-005","name":"Bomba Elétrica para Garrafão de Água Recarregável USB","slug":"bomba-eletrica-garrafao-agua-usb","description":"Dispensador automático para garrafões de água mineral de 5L a 20L. Acionamento por um toque, bateria de lítio recarregável via USB e mangueira de silicone atóxica.","category":"variedades-utilidades","originalPrice":12000,"currentPrice":7900,"stock":45,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=800&q=80&auto=format&fit=crop"],"features":["Compatível com todos os garrafões padrão de Angola","Carregamento USB prático","Autonomia para esvaziar até 6 garrafões com uma carga","Bico em aço inoxidável e silicone alimentar"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-25","updatedAt":"2026-03-02"},{"id":"prod-kit-escolar-completo-12pcs","sku":"SS-ESC-001","name":"Kit Escolar Completo com Mochila Reforçada e Acessórios 12 Peças","slug":"kit-escolar-completo-mochila-acessorios","description":"Conjunto escolar indispensável com mochila ergonómica resistente à chuva, estojo com compartimento duplo, 4 cadernos pautados, kit de canetas azuis/pretas/vermelhas, lápis de grafite, régua de 30cm e borracha.","category":"material-escolar","originalPrice":25000,"currentPrice":19500,"stock":35,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1588072432836-e10032774350?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=800&q=80&auto=format&fit=crop"],"features":["Mochila ergonómica com alças acolchoadas respiráveis","Inclui 4 cadernos capa dura pautados de 100 folhas","Estojo multifunções com fecho reforçado","Conjunto completo pronto para o início do ano letivo"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-15","updatedAt":"2026-03-02"},{"id":"prod-cadernos-universitarios-pack10","sku":"SS-ESC-002","name":"Caixa de Cadernos Universitários Capa Dura A4 (Pack 10 Unidades)","slug":"caixa-cadernos-universitarios-capa-dura-pack10","description":"Pacote económico com 10 cadernos espirais de formato universitário A4, capa dura plastificada com estampas modernas e papel alvura 75g/m² que não transfere tinta de caneta.","category":"material-escolar","originalPrice":18000,"currentPrice":13900,"stock":40,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=800&q=80&auto=format&fit=crop"],"features":["Pack com 10 cadernos universitários A4","100 Folhas pautadas por caderno","Espiral metálica antidesfiamento","Excelente custo-benefício para estudantes e famílias"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-18","updatedAt":"2026-03-02"},{"id":"prod-lapis-cor-48cores-lata","sku":"SS-ESC-003","name":"Conjunto de Lápis de Cor Artístico 48 Cores Estojo Metálico","slug":"lapis-de-cor-artistico-48-cores-lata","description":"Estojo profissional de lápis de cor de alta pigmentação com 48 tons vibrantes, mina macia e resistente a quebras, perfeito para desenhos artísticos e trabalhos escolares.","category":"material-escolar","originalPrice":12000,"currentPrice":8900,"stock":28,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=800&q=80&auto=format&fit=crop"],"features":["48 Cores com excelente cobertura e fácil mistura","Estojo de lata resistente que protege e organiza","Madeira reflorestada de corte macio","Material 100% não tóxico e seguro"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-20","updatedAt":"2026-03-01"},{"id":"prod-calculadora-cientifica-240f","sku":"SS-ESC-004","name":"Calculadora Científica 240 Funções com Ecrã de 2 Linhas","slug":"calculadora-cientifica-240-funcoes-duas-linhas","description":"Calculadora de alta precisão para estudantes do ensino secundário, técnico e universitário. Suporta frações, estatística, trigonometria e cálculo algébrico com tampa protetora rígida.","category":"material-escolar","originalPrice":11000,"currentPrice":7900,"stock":30,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80&auto=format&fit=crop"],"features":["240 Funções científicas pré-programadas","Ecrã LCD de 2 linhas com visualização simultânea de fórmula e resultado","Capa protetora de deslize antichoque","Desligamento automático inteligente para poupança de bateria"],"isFeatured":false,"isPromo":false,"createdAt":"2026-02-12","updatedAt":"2026-03-01"},{"id":"prod-estojo-triplo-capacidade","sku":"SS-ESC-005","name":"Estojo Escolar Triplo de Grande Capacidade em Oxford","slug":"estojo-escolar-triplo-capacidade-oxford","description":"Estojo organizador espaçoso com 3 fechos e múltiplos compartimentos internos elásticos. Comporta facilmente até 60 canetas, réguas, tesouras e corretores.","category":"material-escolar","originalPrice":7500,"currentPrice":4900,"stock":50,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1568667256549-094345857637?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80&auto=format&fit=crop"],"features":["3 Divisórias independentes com fechos de zíper reforçados","Tecido Oxford impermeável e lavável","Separadores internos de canetas e bolso de rede","Compacto por fora e surpreendentemente espaçoso por dentro"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-22","updatedAt":"2026-03-02"},{"id":"prod-papel-a4-caixa-5resmas","sku":"SS-ECR-001","name":"Caixa de Papel A4 Report / Chamex 80g (5 Resmas de 500 Folhas)","slug":"caixa-papel-a4-80g-5-resmas-2500fls","description":"Caixa fechada contendo 5 resmas de papel A4 branco de alta brancura (80g/m²). Papel premium sem atolamento, perfeito para impressoras laser, fotocopiadoras e jato de tinta em escritórios e empresas.","category":"material-escritorio","originalPrice":31000,"currentPrice":24900,"stock":60,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&q=80&auto=format&fit=crop"],"features":["Caixa com 2.500 folhas no total (5 embalagens de 500 folhas)","Gramagem encorpada de 80g/m²","Alto índice de brancura para impressões nítidas","Produzido com celulose sustentável de alta durabilidade"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-01","updatedAt":"2026-03-02"},{"id":"prod-organizador-secretaria-metal","sku":"SS-ECR-002","name":"Organizador de Secretária em Malha de Aço Preto com Gaveta","slug":"organizador-secretaria-malha-aco-preto","description":"Suporte organizador de escritório com 6 compartimentos e gaveta deslizante para notas adesivas, canetas, clips, cartões de visita e pequenos acessórios de trabalho.","category":"material-escritorio","originalPrice":15500,"currentPrice":11900,"stock":22,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&q=80&auto=format&fit=crop"],"features":["Estrutura em malha de metal eletrostático anticorrosão","Base com 4 pés emborrachados que não riscam a mesa","Gavetinha extra para itens miúdos","Mantém a secretária sempre limpa e organizada"],"isFeatured":true,"isPromo":false,"createdAt":"2026-02-14","updatedAt":"2026-03-01"},{"id":"prod-agrafador-pesado-metalico-agrafos","sku":"SS-ECR-003","name":"Agrafador Metálico de Mesa para até 50 Folhas + 1000 Agrafos","slug":"agrafador-metalico-mesa-50-folhas-agrafos","description":"Agrafador de alto rendimento com corpo em aço cromado, braço articulado anatómico que reduz o esforço e base giratória para grampeamento aberto ou fechado.","category":"material-escritorio","originalPrice":9500,"currentPrice":6900,"stock":25,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80&auto=format&fit=crop"],"features":["Agrafa com firmeza até 50 folhas de papel de uma só vez","Acompanha caixa com 1.000 agrafos galvanizados 24/6","Compartimento com mola rápida de recarga fácil","Construção totalmente metálica super resistente"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-19","updatedAt":"2026-03-02"},{"id":"prod-dossier-arquivo-alavanca-kit5","sku":"SS-ECR-004","name":"Dossier de Arquivo de Alavanca A4 Lombada 7.5cm (Kit 5 Unidades)","slug":"dossier-arquivo-alavanca-a4-lombada-75mm-kit5","description":"Conjunto com 5 pastas arquivo de alavanca para documentos contábeis, contratos e processos fiscais. Cantos metálicos de proteção contra desgaste e etiqueta de lombada substituível.","category":"material-escritorio","originalPrice":16000,"currentPrice":12500,"stock":35,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&q=80&auto=format&fit=crop"],"features":["Kit completo com 5 pastas para arquivo morto ou ativo","Lombada larga de 75mm (capacidade para até 500 folhas cada)","Mecanismo de alavanca com pressão de travamento seguro","Orifício com anel de metal para puxar facilmente da estante"],"isFeatured":false,"isPromo":false,"createdAt":"2026-02-08","updatedAt":"2026-03-01"},{"id":"prod-quadro-branco-magnetico-90x60","sku":"SS-ECR-005","name":"Quadro Branco Magnético 90x60cm com Moldura de Alumínio e Kit","slug":"quadro-branco-magnetico-90x60-kit-marcadores","description":"Lousa branca magnética para salas de reuniões, escritórios, consultórios ou estudo em casa. Inclui 4 marcadores apagáveis de cores diferentes, apagador magnético e 6 ímanes.","category":"material-escritorio","originalPrice":24000,"currentPrice":18500,"stock":14,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80&auto=format&fit=crop"],"features":["Dimensão ampla de 90cm x 60cm","Superfície de esmalte cerâmico que apaga sem deixar manchas","Moldura elegante em alumínio anodizado com cantos arredondados","Inclui kit com marcadores, apagador e parafusos para fixação"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-16","updatedAt":"2026-03-02"},{"id":"prod-caixa-organizadora-plastica-50l","sku":"SS-PLA-001","name":"Caixa Organizadora Plástica Transparente 50L com Travas e Rodízios","slug":"caixa-organizadora-plastica-50l-travas-rodinhas","description":"Caixa multiuso em polipropileno de alta transparência com tampa de travas laterais seguras e 4 rodinhas inferiores para arrastar com facilidade. Ideal para roupas de cama, calçados, ferramentas e brinquedos.","category":"plasticos","originalPrice":21000,"currentPrice":16500,"stock":35,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1584990347449-39908cfd5a7d?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade de 50 Litros","Travas de clique laterais que vedam contra poeira e humidade","4 Rodinhas que facilitam o deslizamento sem esforço","Corpo transparente para identificar o conteúdo instantaneamente"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-10","updatedAt":"2026-03-02"},{"id":"prod-conjunto-potes-hermeticos-7pcs","sku":"SS-PLA-002","name":"Conjunto de Potes Herméticos Tupperware 7 Peças com Travas nos 4 Lados","slug":"conjunto-potes-hermeticos-tupperware-7-pecas","description":"Set com 7 recipientes de tamanhos variados para conservação de alimentos, carnes, massas, frutas e grãos. Tampa com vedação hermética em silicone à prova de fugas de líquidos.","category":"plasticos","originalPrice":18500,"currentPrice":13900,"stock":45,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1584990347449-39908cfd5a7d?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop"],"features":["Livre de BPA (BPA Free) - 100% seguro para alimentos","Apropriado para micro-ondas, frigorífico e congelador","Tampa com 4 travas laterais e borracha de silicone anti-derrame","Empilháveis para economizar espaço nos armários da cozinha"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-12","updatedAt":"2026-03-02"},{"id":"prod-gaveteiro-plastico-4gavetas-rodizios","sku":"SS-PLA-003","name":"Gaveteiro Plástico Organizador 4 Gavetas com Rodízios Deslizantes","slug":"gaveteiro-plastico-organizador-4-gavetas","description":"Armário organizador vertical compacto em plástico rígido de alta durabilidade com 4 gavetões translúcidos e puxadores anatómicos. Ótimo para quartos, escritórios e casas de banho.","category":"plasticos","originalPrice":32000,"currentPrice":25900,"stock":15,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop"],"features":["4 Gavetas fundas com batente antiqueda","Equipado com rodízios giratórios para deslocação prática","Estrutura em plástico grosso reforçado que suporta peso","Fácil de higienizar e resistente à humidade"],"isFeatured":true,"isPromo":false,"createdAt":"2026-02-18","updatedAt":"2026-03-01"},{"id":"prod-balde-bacia-plasticos-reforcados","sku":"SS-PLA-004","name":"Conjunto Balde Reforçado 20L + Bacia Grande 30L com Pegas","slug":"conjunto-balde-20l-bacia-30l-reforcados","description":"Par de utilidades indispensáveis para lavandaria e limpeza doméstica. Balde com bico direcionador e alça metálica com pega plástica, e bacia larga com pegas anatómicas laterais.","category":"plasticos","originalPrice":11500,"currentPrice":8500,"stock":40,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585421514738-01798e348b17?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1563453392212-326f5e854473?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&q=80&auto=format&fit=crop"],"features":["Balde graduado de 20 litros com bico corta-pingos","Bacia grande de 30 litros com bordas arredondadas confortáveis","Plástico virgem ultrarresistente que não resseca ao sol","Ideal para tarefas diárias de limpeza e lavagem de roupas"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-23","updatedAt":"2026-03-02"},{"id":"prod-kit-20-cabides-plasticos-reforcados","sku":"SS-PLA-005","name":"Kit com 20 Cabides Plásticos Reforçados Antideslizantes com Cavas","slug":"kit-20-cabides-plasticos-reforcados-antideslizantes","description":"Conjunto de 20 cabides elegantes em plástico resistente que mantém as peças no formato correto sem deformar ombros. Conta com cavas para vestidos de alça e gancho central para gravatas.","category":"plasticos","originalPrice":8900,"currentPrice":6500,"stock":55,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80&auto=format&fit=crop"],"features":["Pack com 20 cabides padronizados","Design slim que economiza até 50% de espaço no guarda-roupa","Cavas duplas especiais para saias e blusas de alcinha","Material plástico flexível e inquebrável para casacos pesados"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-25","updatedAt":"2026-03-02"}];
// @SEO_DATA_END

function decodeFirestoreValue(val: any): any {
  if (!val || typeof val !== 'object') return undefined;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) {
    const arr = val.arrayValue?.values;
    return Array.isArray(arr) ? arr.map(decodeFirestoreValue) : [];
  }
  if ('mapValue' in val) {
    const out: Record<string, any> = {};
    const fields = val.mapValue?.fields || {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

let cachedLiveProducts: SeoProduct[] | null = null;
let cachedLiveProductsAt = 0;
const CATALOG_CACHE_TTL_MS = 60_000;

async function fetchExternalStoreProducts(): Promise<any[] | null> {
  const kvUrl = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const kvToken = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  const supaUrl = (process.env.SUPABASE_URL || '').trim();
  const supaKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!kvUrl && !supaUrl) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 900);
  try {
    if (kvUrl && kvToken) {
      const res = await fetch(`${kvUrl.replace(/\/+$/, '')}/get/${encodeURIComponent('semsaida:store:v1')}`, {
        headers: { Authorization: `Bearer ${kvToken}` },
        signal: controller.signal,
      });
      if (res.ok) {
        const json: any = await res.json();
        const parsed = typeof json?.result === 'string' ? JSON.parse(json.result) : json?.result;
        if (Array.isArray(parsed?.products)) return parsed.products;
      }
    } else if (supaUrl && supaKey) {
      const res = await fetch(
        `${supaUrl.replace(/\/+$/, '')}/rest/v1/semsaida_store_state?id=eq.main&select=payload`,
        {
          headers: { apikey: supaKey, Authorization: `Bearer ${supaKey}` },
          signal: controller.signal,
        }
      );
      if (res.ok) {
        const rows: any = await res.json();
        if (Array.isArray(rows) && Array.isArray(rows[0]?.payload?.products)) {
          return rows[0].payload.products;
        }
      }
    }
  } catch {
    // fallback gracefully
  } finally {
    clearTimeout(timer);
  }
  return null;
}

async function fetchLiveCatalogProducts(): Promise<SeoProduct[]> {
  if (cachedLiveProducts && Date.now() - cachedLiveProductsAt < CATALOG_CACHE_TTL_MS) {
    return cachedLiveProducts;
  }

  const byId = new Map<string, SeoProduct>();
  for (const p of SEED_PRODUCTS) {
    byId.set(p.id, { ...p });
  }

  try {
    const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      FIREBASE_PROJECT_ID
    )}/databases/${encodeURIComponent(FIRESTORE_DATABASE_ID)}/documents/products?pageSize=300`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 900);
    const firestorePromise = fetch(endpoint, { signal: controller.signal })
      .then(async (res) => (res.ok ? res.json() : null))
      .catch(() => null)
      .finally(() => clearTimeout(timer));

    const [externalProducts, fsJson] = await Promise.all([
      fetchExternalStoreProducts(),
      firestorePromise,
    ]);

    if (externalProducts && externalProducts.length > 0) {
      byId.clear();
      for (const decoded of externalProducts) {
        if (decoded && decoded.id && decoded.name) {
          byId.set(String(decoded.id), {
            ...decoded,
            id: String(decoded.id),
            currentPrice: Number(decoded.currentPrice) || 0,
            stock: decoded.stock !== undefined ? Number(decoded.stock) : 0,
            status: String(decoded.status || 'ATIVO'),
          });
        }
      }
    }

    const docs = Array.isArray((fsJson as any)?.documents) ? (fsJson as any).documents : [];
    for (const doc of docs) {
      const decoded = decodeFirestoreValue({ mapValue: { fields: doc?.fields || {} } });
      if (decoded && decoded.name) {
        const docId = decoded.id || String(doc.name || '').split('/').pop() || '';
        if (docId) {
          byId.set(docId, {
            ...decoded,
            id: docId,
            currentPrice: Number(decoded.currentPrice) || 0,
            stock: decoded.stock !== undefined ? Number(decoded.stock) : 0,
            status: String(decoded.status || 'ATIVO'),
          });
        }
      }
    }
  } catch {
    // Graceful fallback to embedded seed catalog
  }

  const result = Array.from(byId.values());
  cachedLiveProducts = result;
  cachedLiveProductsAt = Date.now();
  return result;
}

function getProductCanonicalSlug(product: Pick<SeoProduct, 'id' | 'slug'>): string {
  const raw = (product.slug || product.id || '').trim();
  return (
    raw
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || product.id
  );
}

function isProductIndexable(product: SeoProduct): boolean {
  return product.status === 'ATIVO' || product.status === 'ESGOTADO';
}

function escapeHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

function toAbsoluteImageUrl(img?: string | null): string {
  if (!img || typeof img !== 'string') return `${CANONICAL_ORIGIN}/icon-512.png`;
  const trimmed = img.trim();
  if (!trimmed || trimmed.startsWith('data:')) return `${CANONICAL_ORIGIN}/icon-512.png`;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return trimmed;
  if (trimmed.startsWith('/')) return `${CANONICAL_ORIGIN}${trimmed}`;
  return `${CANONICAL_ORIGIN}/${trimmed}`;
}

function isPublicImageUrl(img?: string | null): boolean {
  if (!img || typeof img !== 'string') return false;
  const trimmed = img.trim();
  return (
    (trimmed.startsWith('https://') ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('/uploads/') ||
      trimmed.startsWith('/assets/')) &&
    !trimmed.startsWith('data:')
  );
}

function truncateText(text: string, maxLen = 158): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function formatKwanzaPlain(val: number): string {
  return `${Math.round(val).toLocaleString('pt-AO')} Kz`;
}

interface SeoRoutePayload {
  statusCode: number;
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  ogType: 'website' | 'product';
  ogImage: string;
  productPrice?: number;
  jsonLdList: Array<Record<string, unknown>>;
  ssrHtml: string;
}

function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${CANONICAL_ORIGIN}/#organization`,
    name: 'Ali Sem Saída',
    legalName: STORE_META.legalName,
    url: `${CANONICAL_ORIGIN}/`,
    logo: `${CANONICAL_ORIGIN}/logo.png`,
    image: `${CANONICAL_ORIGIN}/icon-512.png`,
    telephone: STORE_META.phonePrimary,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Morro Bento, em frente ao Hotel Fleuma',
      addressLocality: 'Luanda',
      addressCountry: 'AO',
    },
    sameAs: [
      STORE_META.instagramUrl,
      STORE_META.tiktokUrl,
      STORE_META.facebookUrl,
      STORE_META.youtubeUrl,
    ].filter(Boolean),
  };
}

function buildWebsiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${CANONICAL_ORIGIN}/#website`,
    name: 'Ali Sem Saída',
    url: `${CANONICAL_ORIGIN}/`,
    inLanguage: 'pt-AO',
    publisher: {
      '@id': `${CANONICAL_ORIGIN}/#organization`,
    },
  };
}

function resolveSeoForRoute(
  rawPathname: string,
  searchParams: URLSearchParams,
  products: SeoProduct[]
): SeoRoutePayload {
  const cleanPath = rawPathname !== '/' ? rawPathname.replace(/\/+$/, '') : '/';
  const publishedProducts = products.filter(isProductIndexable);

  const hasTrackingParam =
    searchParams.has('track') || searchParams.has('rastreio') || searchParams.has('pedido');

  if (
    hasTrackingParam ||
    cleanPath === '/admin' ||
    cleanPath.startsWith('/admin/') ||
    cleanPath === '/carrinho' ||
    cleanPath === '/checkout' ||
    cleanPath === '/pesquisa'
  ) {
    const labelMap: Record<string, string> = {
      '/admin': 'Administração | Ali Sem Saída',
      '/carrinho': 'Carrinho de Compras | Ali Sem Saída',
      '/checkout': 'Finalizar Encomenda | Ali Sem Saída',
      '/pesquisa': 'Pesquisar Produtos | Ali Sem Saída',
    };
    const title = cleanPath.startsWith('/admin')
      ? 'Administração | Ali Sem Saída'
      : hasTrackingParam
      ? 'Acompanhar Encomenda | Ali Sem Saída'
      : labelMap[cleanPath] || 'Ali Sem Saída';

    return {
      statusCode: 200,
      title,
      description: 'Área privada da loja online Ali Sem Saída em Luanda, Angola.',
      canonicalUrl: `${CANONICAL_ORIGIN}/`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
      jsonLdList: [],
      ssrHtml: `<main><h1>${escapeHtml(title)}</h1><p><a href="${CANONICAL_ORIGIN}/">Voltar à loja Ali Sem Saída</a></p></main>`,
    };
  }

  if (cleanPath.startsWith('/produto/')) {
    const requestedSlug = decodeURIComponent(cleanPath.slice('/produto/'.length)).trim();
    const product = publishedProducts.find(
      (p) =>
        getProductCanonicalSlug(p) === requestedSlug.toLowerCase() ||
        p.slug === requestedSlug ||
        p.id === requestedSlug
    );

    if (!product) {
      return {
        statusCode: 404,
        title: 'Produto não encontrado | Ali Sem Saída',
        description: 'O artigo solicitado não se encontra disponível no catálogo atual da Ali Sem Saída Luanda.',
        canonicalUrl: `${CANONICAL_ORIGIN}/`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
        jsonLdList: [],
        ssrHtml: `<main><h1>Produto não encontrado</h1><p>Este artigo não existe ou já não se encontra publicado.</p><p><a href="${CANONICAL_ORIGIN}/">Ver catálogo completo da Ali Sem Saída</a></p></main>`,
      };
    }

    const canonicalSlug = getProductCanonicalSlug(product);
    const canonicalUrl = `${CANONICAL_ORIGIN}/produto/${encodeURIComponent(canonicalSlug)}`;
    const catInfo = SEED_CATEGORIES.find((c) => c.id === product.category);
    const ogImage = toAbsoluteImageUrl(product.mainImage);
    const isOutOfStock = (product.stock ?? 0) <= 0 || product.status === 'ESGOTADO';
    const priceText = product.currentPrice > 0 ? formatKwanzaPlain(product.currentPrice) : '';
    const title = truncateText(`${product.name} | Ali Sem Saída`, 65);
    const descBase = product.description || `${product.name} disponível na Ali Sem Saída em Angola.`;
    const description = truncateText(
      priceText ? `${descBase} Preço: ${priceText}. Loja online Ali Sem Saída em Angola com entregas em Luanda.` : descBase,
      158
    );

    const galleryAbs = [product.mainImage, ...(product.gallery || [])]
      .filter(Boolean)
      .map(toAbsoluteImageUrl)
      .filter((v, idx, arr) => arr.indexOf(v) === idx);

    const productSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description: product.description || product.name,
      image: galleryAbs.length > 0 ? galleryAbs : [ogImage],
      sku: product.sku || product.id,
      mpn: product.sku || product.id,
      category: catInfo?.name || product.category,
      brand: {
        '@type': 'Brand',
        name: 'Ali Sem Saída',
      },
      offers: {
        '@type': 'Offer',
        url: canonicalUrl,
        priceCurrency: 'AOA',
        price: Number(product.currentPrice).toFixed(2),
        availability: isOutOfStock
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition',
        seller: {
          '@type': 'Organization',
          name: 'Ali Sem Saída',
        },
      },
    };

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${CANONICAL_ORIGIN}/` },
        ...(catInfo
          ? [
              {
                '@type': 'ListItem',
                position: 2,
                name: catInfo.name,
                item: `${CANONICAL_ORIGIN}/categoria/${encodeURIComponent(catInfo.id)}`,
              },
            ]
          : []),
        { '@type': 'ListItem', position: catInfo ? 3 : 2, name: product.name, item: canonicalUrl },
      ],
    };

    const featuresHtml = (product.features || [])
      .slice(0, 8)
      .map((f) => `<li>${escapeHtml(f)}</li>`)
      .join('');

    const ssrHtml = `<main id="seo-ssr-product"><nav aria-label="Breadcrumb"><a href="${CANONICAL_ORIGIN}/">Início</a>${catInfo ? ` / <a href="${CANONICAL_ORIGIN}/categoria/${escapeHtml(catInfo.id)}">${escapeHtml(catInfo.name)}</a>` : ''} / <span>${escapeHtml(product.name)}</span></nav><article><h1>${escapeHtml(product.name)}</h1><img src="${escapeHtml(ogImage)}" alt="${escapeHtml(product.name)}" width="600" height="600" /><p><strong>Preço:</strong> ${escapeHtml(priceText)}</p><p><strong>Disponibilidade:</strong> ${isOutOfStock ? 'Esgotado' : `Em stock (${product.stock ?? 0} unidades)`}</p>${product.sku ? `<p><strong>Referência / SKU:</strong> ${escapeHtml(product.sku)}</p>` : ''}<p>${escapeHtml(product.description || '')}</p>${featuresHtml ? `<ul>${featuresHtml}</ul>` : ''}<p>Vendido por ${escapeHtml(STORE_META.legalName)} — Luanda, Angola. Contacto oficial: ${escapeHtml(STORE_META.phonePrimary)}.</p></article></main>`;

    return {
      statusCode: 200,
      title,
      description,
      canonicalUrl,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      ogType: 'product',
      ogImage,
      productPrice: product.currentPrice,
      jsonLdList: [productSchema, breadcrumbSchema],
      ssrHtml,
    };
  }

  if (cleanPath.startsWith('/categoria/')) {
    const catId = decodeURIComponent(cleanPath.slice('/categoria/'.length)).trim();
    const catInfo = SEED_CATEGORIES.find((c) => c.id === catId);

    if (!catInfo) {
      return {
        statusCode: 404,
        title: 'Categoria não encontrada | Ali Sem Saída',
        description: 'A categoria solicitada não existe na loja online Ali Sem Saída.',
        canonicalUrl: `${CANONICAL_ORIGIN}/categorias`,
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
        jsonLdList: [],
        ssrHtml: `<main><h1>Categoria não encontrada</h1><p><a href="${CANONICAL_ORIGIN}/categorias">Ver todas as categorias</a></p></main>`,
      };
    }

    const catProducts = publishedProducts.filter((p) => p.category === catInfo.id);
    const canonicalUrl = `${CANONICAL_ORIGIN}/categoria/${encodeURIComponent(catInfo.id)}`;
    const firstProdImage = catProducts.find((p) => isPublicImageUrl(p.mainImage))?.mainImage;

    const listItemsHtml = catProducts
      .slice(0, 40)
      .map(
        (p) =>
          `<li><a href="${CANONICAL_ORIGIN}/produto/${escapeHtml(getProductCanonicalSlug(p))}">${escapeHtml(p.name)} — ${escapeHtml(formatKwanzaPlain(p.currentPrice))}</a></li>`
      )
      .join('');

    return {
      statusCode: 200,
      title: truncateText(`${catInfo.name} | Ali Sem Saída`, 60),
      description: truncateText(`${catInfo.description}. Compra online na Ali Sem Saída em Angola com entregas em Luanda.`, 158),
      canonicalUrl,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1',
      ogType: 'website',
      ogImage: toAbsoluteImageUrl(firstProdImage),
      jsonLdList: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `${catInfo.name} | Ali Sem Saída`,
          description: catInfo.description,
          url: canonicalUrl,
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: catProducts.length,
            itemListElement: catProducts.slice(0, 24).map((p, idx) => ({
              '@type': 'ListItem',
              position: idx + 1,
              url: `${CANONICAL_ORIGIN}/produto/${encodeURIComponent(getProductCanonicalSlug(p))}`,
              name: p.name,
            })),
          },
        },
      ],
      ssrHtml: `<main id="seo-ssr-category"><h1>${escapeHtml(catInfo.name)} — Ali Sem Saída</h1><p>${escapeHtml(catInfo.description)}</p><ul>${listItemsHtml}</ul></main>`,
    };
  }

  if (cleanPath === '/categorias') {
    const catsHtml = SEED_CATEGORIES.map(
      (c) => `<li><a href="${CANONICAL_ORIGIN}/categoria/${escapeHtml(c.id)}">${escapeHtml(c.name)}</a> — ${escapeHtml(c.description)}</li>`
    ).join('');

    return {
      statusCode: 200,
      title: 'Categorias de Produtos | Ali Sem Saída',
      description: 'Explore todas as categorias da loja online Ali Sem Saída em Angola: produtos para casa, cozinha, eletrónicos, malas, material escolar, escritório e plásticos.',
      canonicalUrl: `${CANONICAL_ORIGIN}/categorias`,
      robots: 'index, follow, max-image-preview:large',
      ogType: 'website',
      ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
      jsonLdList: [buildOrganizationSchema(), buildWebsiteSchema()],
      ssrHtml: `<main id="seo-ssr-categories"><h1>Categorias de Produtos — Ali Sem Saída</h1><ul>${catsHtml}</ul></main>`,
    };
  }

  if (cleanPath === '/sobre') {
    return {
      statusCode: 200,
      title: 'Sobre a Loja e Contactos | Ali Sem Saída',
      description: 'Conheça a Ali Sem Saída em Angola: lojas no Morro Bento e São Paulo em Luanda, horários de atendimento, entregas e contactos oficiais.',
      canonicalUrl: `${CANONICAL_ORIGIN}/sobre`,
      robots: 'index, follow',
      ogType: 'website',
      ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
      jsonLdList: [buildOrganizationSchema(), buildWebsiteSchema()],
      ssrHtml: `<main id="seo-ssr-about"><h1>Ali Sem Saída — Sobre a Loja em Angola</h1><p>${escapeHtml(STORE_META.legalName)} (NIF ${escapeHtml(STORE_META.nif)}).</p><p>Morro Bento: ${escapeHtml(STORE_META.addressMain)}.</p><p>São Paulo: ${escapeHtml(STORE_META.addressBranch)}.</p></main>`,
    };
  }

  if (cleanPath === '' || cleanPath === '/') {
    return {
      statusCode: 200,
      title: 'Ali Sem Saída | Loja Online em Angola',
      description: 'Ali Sem Saída é a sua loja online em Angola com produtos para casa, cozinha, eletrónicos, escritório e material escolar, com entregas rápidas em Luanda.',
      canonicalUrl: `${CANONICAL_ORIGIN}/`,
      robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      ogType: 'website',
      ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
      jsonLdList: [buildOrganizationSchema(), buildWebsiteSchema()],
      ssrHtml: `<main id="seo-ssr-home"><h1>Ali Sem Saída — Loja Online em Angola</h1><p>Ali Sem Saída é uma loja online independente sediada em Angola com produtos para casa, cozinha, eletrónicos, escritório e material escolar, com entregas rápidas em Luanda.</p></main>`,
    };
  }

  return {
    statusCode: 404,
    title: 'Página não encontrada | Ali Sem Saída',
    description: 'A página solicitada não foi encontrada na loja online Ali Sem Saída.',
    canonicalUrl: `${CANONICAL_ORIGIN}/`,
    robots: 'noindex, nofollow',
    ogType: 'website',
    ogImage: `${CANONICAL_ORIGIN}/icon-512.png`,
    jsonLdList: [],
    ssrHtml: `<main id="seo-ssr-404"><h1>Página não encontrada</h1><p><a href="${CANONICAL_ORIGIN}/">Ir para a página inicial da Ali Sem Saída</a></p></main>`,
  };
}

function injectSeoIntoHtml(baseHtml: string, seo: SeoRoutePayload): string {
  const jsonLdScripts = seo.jsonLdList
    .map((obj) => `<script type="application/ld+json">${safeJsonLd(obj)}</script>`)
    .join('\n    ');

  const productMeta =
    seo.ogType === 'product' && typeof seo.productPrice === 'number'
      ? `\n    <meta property="product:price:amount" content="${escapeHtml(seo.productPrice.toFixed(2))}" />\n    <meta property="product:price:currency" content="AOA" />`
      : '';

  const seoHeadBlock = `
    <title>${escapeHtml(seo.title)}</title>
    <meta name="description" content="${escapeHtml(seo.description)}" />
    <meta name="robots" content="${escapeHtml(seo.robots)}" />
    <link rel="canonical" href="${escapeHtml(seo.canonicalUrl)}" />
    <meta property="og:site_name" content="Ali Sem Saída" />
    <meta property="og:locale" content="pt_AO" />
    <meta property="og:type" content="${escapeHtml(seo.ogType)}" />
    <meta property="og:title" content="${escapeHtml(seo.title)}" />
    <meta property="og:description" content="${escapeHtml(seo.description)}" />
    <meta property="og:url" content="${escapeHtml(seo.canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtml(seo.ogImage)}" />${productMeta}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(seo.title)}" />
    <meta name="twitter:description" content="${escapeHtml(seo.description)}" />
    <meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />
    ${jsonLdScripts}
  `.trim();

  let html = baseHtml || `<!doctype html><html lang="pt-AO"><head><!-- SEO:START --><!-- SEO:END --></head><body><div id="root"></div></body></html>`;
  html = html.replace(
    /<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/i,
    `<!-- SEO:START -->\n    ${seoHeadBlock}\n    <!-- SEO:END -->`
  );
  html = html.replace(/<noscript id="seo-noscript">[\s\S]*?<\/noscript>/i, '');
  html = html.replace(
    /<div id="root">[\s\S]*?<\/div>(\s*<script|\s*<\/body>)/i,
    `<div id="root"></div>\n    <noscript id="seo-noscript">${seo.ssrHtml}</noscript>$1`
  );
  return html;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).end('Method Not Allowed');
    return;
  }

  const rawUrl = String(req.url || '/');
  const parsed = new URL(rawUrl, CANONICAL_ORIGIN);
  const routeParam = parsed.searchParams.get('route');
  const targetPath = routeParam
    ? routeParam.startsWith('/')
      ? routeParam
      : `/${routeParam}`
    : parsed.pathname;

  const products = await fetchLiveCatalogProducts();
  const seo = resolveSeoForRoute(targetPath, parsed.searchParams, products);
  const html = injectSeoIntoHtml(INDEX_HTML_SHELL, seo);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    seo.robots.includes('noindex')
      ? 'no-cache, no-store, must-revalidate'
      : 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600'
  );
  if (seo.robots.includes('noindex')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }

  res.status(seo.statusCode);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  res.send(html);
}
