import crypto from 'crypto';
import fs from 'fs';
import QRCode from 'qrcode';

const FIREBASE_PROJECT_ID = 'uplifted-reducer-9pthm';
const FIRESTORE_DATABASE_ID = 'ai-studio-semsadalojaonlin-8c509a8b-4546-45ea-9579-d6f5c7845e02';
const TMP_DB_FILE = '/tmp/semsaida-store-v1.json';
const KV_KEY = 'semsaida:store_state:v1';
const SUPABASE_TABLE = 'store_state';
const SUPABASE_ROW_ID = 'main';

const DEFAULT_LAYER_HASHES = {
  layer1:
    'c03b85b519aedca612d04be884e2d491:d22cfe1042f6564578cc6b840d709685a87f2060ac7c45921ea6832d5093cd2bccfaa609f3ec664ab2e2b3365e654b285ab683ad293bf91c1b7cc83a44af39b7',
  layer2:
    'f971602cc56fd53b96b305734d170dab:998cfae0f2a7f3b18b3c015448daffd852ccbcd67fa41aa2388060609ec6fe42b8c52266ce588c7d6bef94c65f2dedf8f421d95e70d0c05757172aadd9267048',
  layer3:
    '0ef80bb411e5df867d5c76151b34d28e:aa9d05b27a6f5362a7706a7c2543249e4fa4ec89c9289f1da0b4bdce8910669a2862df781bf49ea8a4c55f52cc58a4d85e361fd040525abe46598efc4e330966',
};

const INITIAL_AD_BANNERS: any[] = [
  {
    id: 'banner-super-saldo',
    title: 'Super Saldo Sem Saída: Eletrodomésticos & Utensílios',
    subtitle: 'Fogões, geleiras, air fryers e faqueiros com até 30% de desconto em Luanda',
    badgeText: 'OFERTAS DA SEMANA',
    buttonText: 'Ver Ofertas',
    imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1200&q=80',
    categoryTarget: 'eletrodomesticos',
    bgGradient: 'from-[#70375E] via-[#5D2C4E] to-[#451B38]',
    isActive: true,
    order: 1,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'banner-volta-aulas',
    title: 'Volta às Aulas & Escritório Completo',
    subtitle: 'Mochilas ortopédicas, cadernos A4, calculadoras e arquivo para empresas',
    badgeText: 'ESPECIAL ESTUDANTE',
    buttonText: 'Explorar Materiais',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1200&q=80',
    categoryTarget: 'material-escolar',
    bgGradient: 'from-[#1E3A8A] via-[#1E40AF] to-[#3B82F6]',
    isActive: true,
    order: 2,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'banner-organizacao',
    title: 'Casa Organizada: Plásticos & Variedades',
    subtitle: 'Caixas com travas herméticas, gaveteiros e cestos reforçados para o dia a dia',
    badgeText: 'ORGANIZAÇÃO & CASA',
    buttonText: 'Conferir Linha',
    imageUrl: 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=1200&q=80',
    categoryTarget: 'plasticos',
    bgGradient: 'from-[#065F46] via-[#047857] to-[#10B981]',
    isActive: true,
    order: 3,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

const INITIAL_PROMO_VIDEOS: any[] = [
  {
    id: 'video-feedback-clientes-1',
    title: 'Feedback dos Clientes • Compras & Satisfação na Sem Saída',
    description:
      'Depoimentos reais de clientes que compram na Sem Saída, destacando o atendimento atencioso, pontualidade nas entregas e a confiança dos nossos produtos em Luanda.',
    videoUrl: 'https://www.youtube.com/watch?v=Q_irRX-r_7I&t=104s',
    thumbnailUrl: 'https://img.youtube.com/vi/Q_irRX-r_7I/hqdefault.jpg',
    badge: 'Feedback dos Clientes',
    isActive: true,
    createdAt: '2026-03-01T10:00:00.000Z',
  },
  {
    id: 'video-ali-massa-ginga',
    title: 'Ali Sem Saída • Embaixador Oficial da Massa Ginga',
    description:
      'Vídeo oficial com Ali Khatoun (Sem Saída), embaixador oficial da conceituada marca Massa Ginga, celebrando o sabor, a cozinha familiar e a tradição culinária angolana.',
    videoUrl: 'https://www.youtube.com/watch?v=U7aGAZ5QsB4',
    thumbnailUrl: 'https://img.youtube.com/vi/U7aGAZ5QsB4/hqdefault.jpg',
    badge: 'Ali • Embaixador Massa Ginga',
    category: 'utensilios-cozinha',
    isActive: true,
    createdAt: '2026-03-02T10:00:00.000Z',
  },
  {
    id: 'video-loja-novidades-promocoes',
    title: 'Apresentação, Novidades & Melhores Ofertas da Sem Saída',
    description:
      'Ali Sem Saída apresenta em primeira mão as promoções exclusivas, eletrodomésticos, utilidades e novidades disponíveis nas lojas do Morro Bento e São Paulo.',
    videoUrl: 'https://www.youtube.com/watch?v=DbbajRl0rfc&t=8s',
    thumbnailUrl: 'https://img.youtube.com/vi/DbbajRl0rfc/hqdefault.jpg',
    badge: 'Novidades da Loja',
    category: 'eletrodomesticos',
    isActive: true,
    createdAt: '2026-03-03T10:00:00.000Z',
  },
  {
    id: 'video-cliente-experiencia',
    title: 'Experiência & Compra do Cliente na Loja Sem Saída',
    description:
      'Cliente partilha a sua experiência real de compra em loja, destacando a simpatia da equipa, a qualidade comprovada dos materiais e a satisfação total.',
    videoUrl: 'https://www.youtube.com/watch?v=xiwnHJHNhlY',
    thumbnailUrl: 'https://img.youtube.com/vi/xiwnHJHNhlY/hqdefault.jpg',
    badge: 'Cliente Satisfeito',
    isActive: true,
    createdAt: '2026-03-04T10:00:00.000Z',
  },
];

const INITIAL_CAMPAIGNS: any[] = [
  {
    id: 'campaign-black-friday',
    title: 'Black Friday Sem Saída',
    marqueeText:
      'BLACK FRIDAY SEM SAÍDA: Descontos imperdíveis em eletrodomésticos, cozinha e utilidades em Luanda! Aproveite já no Morro Bento e São Paulo.',
    season: 'BLACK_FRIDAY',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1607083206968-13611e3d76db?w=1200&q=80',
    bgColor: '#111827',
    textColor: '#FBBF24',
    isActive: false,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'campaign-natal',
    title: 'Especial de Natal Sem Saída',
    marqueeText:
      'FELIZ NATAL COM A SEM SAÍDA: Ofertas festivas para a sua casa, presentes e eletrodomésticos com entrega rápida em toda Luanda!',
    season: 'NATAL',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=1200&q=80',
    bgColor: '#991B1B',
    textColor: '#FEF3C7',
    isActive: false,
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

// @STORE_SEED_START
const SEED_PRODUCTS: any[] = [{"id":"prod-fogao-4bocas-inox","sku":"SS-ELET-001","name":"Fogão 4 Bocas Inox com Forno Grill","slug":"fogao-4-bocas-inox-grill","description":"Fogão a gás robusto em aço inoxidável com 4 queimadores de alta potência, forno esmaltado autolimpante com iluminação interna e acendimento automático.","category":"eletrodomesticos","originalPrice":195000,"currentPrice":159000,"discountPercentage":18,"stock":6,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1588854337236-6889d631faa8?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1588854337236-6889d631faa8?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800&q=80&auto=format&fit=crop"],"features":["4 Queimadores selados de alta eficiência","Forno amplo com porta de vidro duplo","Mesa em aço inox escovado resistente","Garantia oficial e assistência técnica em Luanda"],"isFeatured":true,"isPromo":true,"isPopular":true,"createdAt":"2026-01-15","updatedAt":"2026-02-28"},{"id":"prod-microondas-digital-25l","sku":"SS-ELET-002","name":"Micro-ondas Digital 25L Espelhado","slug":"micro-ondas-digital-25l-espelhado","description":"Micro-ondas com design moderno, porta espelhada, menu com receitas rápidas pré-programadas, função desodorizador e descongelamento inteligente por peso.","category":"eletrodomesticos","originalPrice":85000,"currentPrice":69900,"discountPercentage":18,"stock":12,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade de 25 Litros","Potência 900W com 10 níveis de aquecimento","Painel digital tátil intuitivo","Trava de segurança para crianças"],"isFeatured":true,"isPromo":true,"createdAt":"2026-01-18","updatedAt":"2026-02-20"},{"id":"prod-geleira-duplex-frostfree","sku":"SS-ELET-003","name":"Geleira Duplex Frost Free 380L Inox","slug":"geleira-duplex-frost-free-380l-inox","description":"Frigorífico espaçoso e com baixo consumo energético A++. Sistema Frost Free sem necessidade de descongelar manualmente e prateleiras reguláveis em vidro temperado.","category":"eletrodomesticos","originalPrice":380000,"currentPrice":325000,"discountPercentage":14,"stock":4,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556912173-3bb406ef7e77?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade líquida total 380L","Tecnologia Inverter de poupança elétrica","Controle externo de temperatura","Gaveta com controle de humidade para vegetais"],"isFeatured":false,"isPopular":true,"createdAt":"2026-02-01","updatedAt":"2026-03-01"},{"id":"prod-maquina-lavar-8kg","sku":"SS-ELET-004","name":"Máquina de Lavar Automática 8kg Rápida","slug":"maquina-lavar-automatica-8kg","description":"Lavadora inteligente com motor silencioso, 12 programas de lavagem, centrifugação rápida de 1200 RPM e ciclo rápido de 15 minutos.","category":"eletrodomesticos","originalPrice":240000,"currentPrice":210000,"discountPercentage":12,"stock":5,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade de 8kg de roupa seca","Lavagem económica com dosagem automática","Painel digital LED","Tambor em inox antidesgaste"],"isFeatured":false,"createdAt":"2026-01-10","updatedAt":"2026-02-15"},{"id":"prod-smart-tv-43-4k-uhd","sku":"SS-ELET-005","name":"Smart TV LED 43\" 4K UHD Wi-Fi Bluetooth","slug":"smart-tv-led-43-4k-uhd-wifi","description":"Televisor inteligente com resolução 4K Ultra HD impressionante, bordas ultrafinas, compatível com YouTube, Netflix, Prime Video e espelhamento de tela do smartphone.","category":"eletrodomesticos","originalPrice":260000,"currentPrice":219000,"discountPercentage":16,"stock":8,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1593784991095-a205069470b6?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1461151304267-38535e780c79?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=800&q=80&auto=format&fit=crop"],"features":["Ecrã 43 polegadas 4K HDR10","Áudio Dolby Digital Plus imersivo","3 Entradas HDMI + 2 USB","Wi-Fi integrado e comando com atalhos rápidos"],"isFeatured":true,"isPopular":true,"createdAt":"2026-02-05","updatedAt":"2026-03-01"},{"id":"prod-ar-condicionado-12000-inverter","sku":"SS-ELET-006","name":"Ar-Condicionado Split 12.000 BTUs Inverter","slug":"ar-condicionado-split-12000-btus-inverter","description":"Climatizador silencioso com tecnologia Inverter que arrefece rapidamente e economiza até 60% de energia elétrica. Filtro antibacteriano lavável e display digital no painel.","category":"eletrodomesticos","originalPrice":310000,"currentPrice":269000,"discountPercentage":13,"stock":5,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade 12.000 BTUs Frio","Gás ecológico R410A de alto rendimento","Operação ultrassilenciosa (Modo Sono)","Controlo remoto com visor luminoso"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-15","updatedAt":"2026-03-02"},{"id":"prod-jogo-panelas-granito-7pcs","sku":"SS-COZ-001","name":"Jogo de Panelas Granito Antiaderente 7 Peças","slug":"jogo-panelas-granito-antiaderente-7-pecas","description":"Conjunto premium de panelas em alumínio forjado com revestimento em mármore granito suíço. Não pega, fácil de limpar, tampas em vidro temperado com saída de vapor.","category":"utensilios-cozinha","originalPrice":89000,"currentPrice":69900,"discountPercentage":21,"stock":15,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584990347449-39908cfd5a7d?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1584990347449-39908cfd5a7d?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&q=80&auto=format&fit=crop"],"features":["Conjunto completo com 3 caçarolas, 1 panela e 1 frigideira","Cabos de silicone com toque suave que não aquecem","Compatível com fogão a gás, elétrico e indução","Livre de PFOA e metais tóxicos"],"isFeatured":true,"isPromo":true,"isPopular":true,"createdAt":"2026-01-20","updatedAt":"2026-03-02"},{"id":"prod-liquidificador-inox-potente","sku":"SS-COZ-002","name":"Liquidificador Turbo Inox 1200W Copo Vidro","slug":"liquidificador-turbo-inox-1200w-vidro","description":"Liquidificador de alta rotação com lâminas sextavadas em titânio que trituram gelo em segundos. Copo em vidro grosso resistente a choques térmicos com capacidade de 1.75L.","category":"utensilios-cozinha","originalPrice":38000,"currentPrice":29500,"discountPercentage":22,"stock":24,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1578643463396-0997cb5328c1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&q=80&auto=format&fit=crop"],"features":["Potência real de 1200W","6 Lâminas serrilhadas de titânio","5 Velocidades + Função Pulsar/Gelo","Copo de vidro fácil de lavar e higienizar"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-05","updatedAt":"2026-03-01"},{"id":"prod-jogo-tacas-cristal-6pcs","sku":"SS-COZ-003","name":"Jogo de Taças em Cristal Borda Dourada 6 Peças","slug":"jogo-tacas-cristal-borda-dourada-6-pecas","description":"Conjunto requintado com 6 taças lapidadas com acabamento de luxo na borda dourada, ideais para mesas de festas, reuniões e ocasiões especiais.","category":"utensilios-cozinha","originalPrice":28000,"currentPrice":22000,"discountPercentage":21,"stock":18,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1544145945-f90425340c7e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade 350ml por taça","Cristal ecológico de alta transparência","Acabamento artesanal dourado elegante","Embalagem reforçada de presente"],"isFeatured":false,"isPopular":true,"createdAt":"2026-02-12","updatedAt":"2026-02-28"},{"id":"prod-conjunto-facas-chef-6pcs","sku":"SS-COZ-004","name":"Conjunto de Facas Chef 6 Peças Aço Preto Antiaderente","slug":"conjunto-facas-chef-6-pecas-aco-preto","description":"Jogo completo com faca de corte, faca de pão, faca santoku, faca para legumes, tesoura multiuso e descascador cerâmico com lâminas afiadas a laser.","category":"utensilios-cozinha","originalPrice":24000,"currentPrice":17500,"discountPercentage":27,"stock":22,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1614332284683-51bbe9033d9f?w=800&q=80&auto=format&fit=crop"],"features":["Aço inox de alta dureza com revestimento cerâmico preto","Cabos ergonómicos antiderrapantes","Fácil higienização e afiação duradoura","Caixa estojo para presente inclusa"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-18","updatedAt":"2026-03-02"},{"id":"prod-batedeira-planetaria-5l","sku":"SS-COZ-005","name":"Batedeira Planetária Profissional 5 Litros 1000W","slug":"batedeira-planetaria-profissional-5l","description":"Batedeira de alto desempenho com taça em aço inoxidável de 5 litros, 6 velocidades + pulsar e 3 batedores para massas leves, médias e pesadas.","category":"utensilios-cozinha","originalPrice":68000,"currentPrice":54900,"discountPercentage":19,"stock":9,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1594385208974-2e75f8d7bb48?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1594385208974-2e75f8d7bb48?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1584990347449-39908cfd5a7d?w=800&q=80&auto=format&fit=crop"],"features":["Taça em aço inox de 5 litros com tampa antirrespingos","Movimento planetário para mistura homogénea","Inclui fouet, gancho de massa e pá misturadora","Pés com ventosas que fixam com firmeza na bancada"],"isFeatured":false,"isPopular":true,"createdAt":"2026-02-10","updatedAt":"2026-03-01"},{"id":"prod-chaleira-eletrica-inox-2l","sku":"SS-COZ-006","name":"Chaleira Elétrica Rápida 2L Aço Inox 1500W","slug":"chaleira-eletrica-rapida-2l-inox","description":"Chaleira elétrica veloz que ferve água em menos de 3 minutos para chás, cafés e papas. Desligamento automático de segurança e base giratória 360° sem fios.","category":"utensilios-cozinha","originalPrice":16000,"currentPrice":11900,"discountPercentage":25,"stock":30,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade de 2.0 Litros","Corpo em aço inoxidável escovado","Proteção contra fervura a seco","Luz piloto indicadora de funcionamento"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-22","updatedAt":"2026-03-02"},{"id":"prod-coluna-bluetooth-potente-bass","sku":"SS-ELET-005","name":"Coluna Bluetooth Portátil Alta Potência Bass","slug":"coluna-bluetooth-portatil-alta-potencia-bass","description":"Coluna sem fio resistente a salpicos de água (IPX7), com graves profundos, luzes LED sincronizadas com o ritmo da música e autonomia de até 15 horas contínuas.","category":"pequenos-eletronicos","originalPrice":45000,"currentPrice":34900,"discountPercentage":22,"stock":20,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&q=80&auto=format&fit=crop"],"features":["Potência 40W RMS com radiadores passivos","Bateria de 5000mAh recarregável por USB-C","Conexão Bluetooth 5.3 estável até 15 metros","Entrada USB, Cartão TF e Cabo Auxiliar"],"isFeatured":true,"isPromo":true,"isPopular":true,"createdAt":"2026-02-10","updatedAt":"2026-03-02"},{"id":"prod-fones-sem-fio-anc-bluetooth","sku":"SS-ELET-006","name":"Fones de Ouvido Sem Fio TWS com Cancelamento de Ruído","slug":"fones-ouvido-sem-fio-tws-anc","description":"Auriculares ergonómicos com cancelamento ativo de ruído ambiente (ANC), microfone duplo para chamadas limpas no WhatsApp e estojo com display digital de bateria.","category":"pequenos-eletronicos","originalPrice":25000,"currentPrice":18500,"discountPercentage":26,"stock":35,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&q=80&auto=format&fit=crop"],"features":["Autonomia de até 28h com estojo de carregamento","Sensor touch para controle de músicas e chamadas","Baixa latência para vídeos e jogos","Compatível com Android e iPhone"],"isFeatured":true,"isPromo":true,"isPopular":true,"createdAt":"2026-01-25","updatedAt":"2026-03-01"},{"id":"prod-ringlight-12pol-tripe-profissional","sku":"SS-ELET-007","name":"Ring Light 12 Polegadas com Tripé de 2.1m e Suporte","slug":"ring-light-12-polegadas-tripe-profissional","description":"Iluminador circular LED para criadores de conteúdo no TikTok, Instagram e lives. Possui 3 temperaturas de cor (quente, neutra e fria) e 10 níveis de brilho.","category":"pequenos-eletronicos","originalPrice":22000,"currentPrice":16500,"discountPercentage":25,"stock":14,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&q=80&auto=format&fit=crop"],"features":["Diâmetro de 30cm (12 polegadas)","Tripé de alumínio reforçado ajustável até 2.10 metros","Suporte flexível 360° para telemóveis","Alimentação USB universal com comando integrado"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-08","updatedAt":"2026-03-01"},{"id":"prod-powerbank-30000mah-fastcharge","sku":"SS-ELET-008","name":"Power Bank 30.000mAh Carregamento Rápido 22.5W","slug":"power-bank-30000mah-carregamento-rapido","description":"Bateria externa de altíssima capacidade que carrega até 3 dispositivos simultaneamente. Display digital percentual em tempo real e lanterna LED integrada para cortes de energia.","category":"pequenos-eletronicos","originalPrice":32000,"currentPrice":24900,"discountPercentage":22,"stock":22,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1609592424369-0268ecf91a5e?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1609592424369-0268ecf91a5e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade real de 30.000mAh","Portas Type-C PD 20W e 2x USB Quick Charge 3.0","Carrega um telemóvel padrão entre 6 a 8 vezes","Proteção contra sobreaquecimento e curto-circuito"],"isFeatured":true,"isPopular":true,"createdAt":"2026-01-30","updatedAt":"2026-03-02"},{"id":"prod-maquina-cortar-cabelo-vintage-t9","sku":"SS-ELET-009","name":"Máquina de Cortar Cabelo e Barba Vintage T9 Dragão","slug":"maquina-cortar-cabelo-barba-vintage-t9","description":"Tosquiadeira e aparador profissional recarregável com lâmina de aço carbono que corta rente sem ferir a pele. Corpo metálico entalhado com estilo clássico.","category":"pequenos-eletronicos","originalPrice":15000,"currentPrice":9900,"discountPercentage":34,"stock":40,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1621607512214-68297480165e?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1621607512214-68297480165e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=800&q=80&auto=format&fit=crop"],"features":["Bateria de lítio com duração de 120 minutos","Inclui 4 pentes guias (1.5mm, 2mm, 3mm, 4mm)","Cabo de carregamento USB e óleo lubrificante inclusos","Motor silencioso de alta potência"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-14","updatedAt":"2026-03-02"},{"id":"prod-smartwatch-sport-waterproof","sku":"SS-ELET-010","name":"Smartwatch Fitness com Monitor Cardíaco e Chamadas Bluetooth","slug":"smartwatch-fitness-monitor-cardiaco-chamadas","description":"Relógio inteligente com tela HD sensível ao toque, medição de frequência cardíaca, oxigénio no sangue (SpO2), rastreamento de sono e notificações das redes sociais.","category":"pequenos-eletronicos","originalPrice":28000,"currentPrice":19900,"discountPercentage":29,"stock":25,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1510017803434-a899398421b3?w=800&q=80&auto=format&fit=crop"],"features":["Atende e faz chamadas diretamente pelo relógio","Resistente a água e poeira certificação IP68","Mais de 50 modalidades desportivas","Bateria duradoura de 5 a 7 dias de uso contínuo"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-20","updatedAt":"2026-03-02"},{"id":"prod-headset-gamer-rgb-surround","sku":"SS-ELET-011","name":"Headset Gamer Surround 7.1 com Microfone e LED RGB","slug":"headset-gamer-surround-7-1-rgb","description":"Auscultador gamer circumaural confortável com almofadas de couro respiráveis, microfone com cancelamento de ruído e iluminação RGB dinâmica nas conchas.","category":"pequenos-eletronicos","originalPrice":26000,"currentPrice":19500,"discountPercentage":25,"stock":16,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&q=80&auto=format&fit=crop"],"features":["Som surround 7.1 para localização exata de passos nos jogos","Drivers de áudio potentes de 50mm","Microfone ajustável e flexível","Compatível com Computador, PlayStation, Xbox e Telemóvel"],"isFeatured":false,"isPopular":true,"createdAt":"2026-02-17","updatedAt":"2026-03-01"},{"id":"prod-mochila-executiva-impermeavel-usb","sku":"SS-MAL-001","name":"Mochila Executiva Impermeável Antifurto com USB","slug":"mochila-executiva-impermeavel-antifurto-usb","description":"Mochila reforçada para computadores portáteis até 15.6 polegadas, com tecido oxford à prova de chuva, zíper oculto antifurto e porta externa de carregamento USB.","category":"malas-acessorios","originalPrice":35000,"currentPrice":27500,"discountPercentage":21,"stock":16,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1622560480605-d83c853bc5c3?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1546938576-6e6a64f317cc?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=800&q=80&auto=format&fit=crop"],"features":["Compartimento almofadado para notebook de até 15.6\"","Costas acolchoadas respiráveis em malha","Bolso traseiro secreto para telemóvel e passaporte","Alça superior reforçada com cabo de aço"],"isFeatured":true,"isPopular":true,"createdAt":"2026-01-22","updatedAt":"2026-03-01"},{"id":"prod-mala-viagem-fibra-rodas-360","sku":"SS-MAL-002","name":"Mala de Viagem Rígida em ABS com Rodas 360° Média","slug":"mala-viagem-rigida-abs-rodas-360-media","description":"Mala de bordo resistente a impactos, com 4 rodas duplas multidirecionais super silenciosas, cadeado de segredo embutido e puxador telescópico ajustável em alumínio.","category":"malas-acessorios","originalPrice":65000,"currentPrice":49900,"discountPercentage":23,"stock":9,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1581553680321-4fffae59fccd?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80&auto=format&fit=crop"],"features":["Material ABS virgem leve e ultrarresistente","Rodas com rotação 360 graus suaves","Divisória interna com zíper e tiras elásticas","Tamanho ideal para viagens aéreas e terrestres"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-04","updatedAt":"2026-03-02"},{"id":"prod-pasta-executiva-couro-premium","sku":"SS-MAL-003","name":"Pasta Executiva Masculina em Couro PU para Escritório","slug":"pasta-executiva-masculina-couro-pu","description":"Pasta elegante para documentos de negócios, processos, tablet e laptop de 14 polegadas. Conta com alça de ombro removível e fechos metálicos dourados reforçados.","category":"malas-acessorios","originalPrice":38000,"currentPrice":29900,"discountPercentage":21,"stock":12,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop"],"features":["Couro ecológico resistente à água e riscos","Divisórias internas inteligentes para canetas e cartões","Alça tiracolo regulável com protetor de ombro","Acabamento executivo premium"],"isFeatured":false,"isPopular":true,"createdAt":"2026-02-11","updatedAt":"2026-03-01"},{"id":"prod-bolsa-carteira-feminina-elegance","sku":"SS-MAL-004","name":"Bolsa Carteira Feminina Elegante com Alça Transversal","slug":"bolsa-carteira-feminina-elegante-alca","description":"Bolsa compacta e sofisticada com textura suave, detalhes dourados, fecho magnético e espaço sob medida para telemóvel, maquilhagem, cartões e chaves.","category":"malas-acessorios","originalPrice":20000,"currentPrice":14900,"discountPercentage":25,"stock":20,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80&auto=format&fit=crop"],"features":["Material sintético de alta textura luxuosa","Compartimento central com zíper de segurança","Alça de corrente dourada entrelaçada com couro","Design versátil para dia a dia ou festas"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-24","updatedAt":"2026-03-02"},{"id":"prod-air-fryer-digital-5l-inox","sku":"SS-VAR-001","name":"Fritadeira Elétrica sem Óleo Air Fryer 5.5L Inox","slug":"fritadeira-eletrica-sem-oleo-air-fryer-5l","description":"Fritadeira a ar quente com cesto antiaderente de grande capacidade para toda a família. Frita batatas, carnes e frango crocantes com 85% menos gordura.","category":"variedades-utilidades","originalPrice":75000,"currentPrice":59000,"discountPercentage":21,"stock":11,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1562967914-608f82629710?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade generosa de 5.5 Litros","Timer até 60 minutos com desligamento automático","Temperatura ajustável de 80°C a 200°C","Cesto removível que pode ir à máquina de lavar"],"isFeatured":true,"isPromo":true,"isPopular":true,"createdAt":"2026-01-28","updatedAt":"2026-03-02"},{"id":"prod-garrafa-termica-digital-inox-500ml","sku":"SS-VAR-002","name":"Garrafa Térmica com Display LED de Temperatura 500ml","slug":"garrafa-termica-digital-led-500ml","description":"Garrafa inteligente em aço inoxidável com sensor touch que mostra a temperatura do líquido no topo da tampa. Mantém bebidas quentes ou geladas por até 12 horas.","category":"variedades-utilidades","originalPrice":12000,"currentPrice":7500,"discountPercentage":37,"stock":50,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1570831739435-6601aa3fa4fb?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=800&q=80&auto=format&fit=crop"],"features":["Tampa com tela LED tátil embutida","Aço inox 304 de grau alimentar sem gosto","Infusor de chá em inox incluso","Design compacto para bolsa, carro ou mochila"],"isFeatured":false,"isPromo":true,"isPopular":true,"createdAt":"2026-02-16","updatedAt":"2026-03-01"},{"id":"prod-ferro-vapor-ceramica-antiaderente","sku":"SS-VAR-003","name":"Ferro de Engomar a Vapor Base Cerâmica 2200W","slug":"ferro-engomar-vapor-base-ceramica-2200w","description":"Ferro de passar roupas rápido com vapor vertical e horizontal potente para desamassar tecidos difíceis. Base de cerâmica que desliza suavemente sem grudar.","category":"variedades-utilidades","originalPrice":22000,"currentPrice":16900,"discountPercentage":23,"stock":19,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1489274495757-95c7c837b101?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=800&q=80&auto=format&fit=crop"],"features":["Potência 2200W para aquecimento veloz","Função vapor extra e spray borrifador","Sistema autolimpante e anticalcário","Cabo com rotação livre 360 graus"],"isFeatured":false,"createdAt":"2026-02-18","updatedAt":"2026-03-01"},{"id":"prod-ventilador-coluna-silencioso-remote","sku":"SS-VAR-004","name":"Ventilador de Coluna Silencioso com Comando e Timer 40cm","slug":"ventilador-coluna-silencioso-comando-40cm","description":"Ventilador potente de 5 pás translúcidas de alta vazão de ar, 3 velocidades, oscilação automática de 90° e altura regulável. Perfeito para o clima quente de Luanda.","category":"variedades-utilidades","originalPrice":35000,"currentPrice":27900,"discountPercentage":20,"stock":25,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1618941716939-553df3c6c278?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1618941716939-553df3c6c278?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop"],"features":["Controlo remoto com alcance de até 5 metros","Grade de proteção reforçada segura para crianças","Timer programável de desligamento até 7 horas","Motor eficiente de baixo consumo elétrico"],"isFeatured":true,"isPopular":true,"createdAt":"2026-02-12","updatedAt":"2026-03-02"},{"id":"prod-dispensador-agua-recipiente-eletrico","sku":"SS-VAR-005","name":"Bomba Elétrica para Garrafão de Água Recarregável USB","slug":"bomba-eletrica-garrafao-agua-usb","description":"Dispensador automático para garrafões de água mineral de 5L a 20L. Acionamento por um toque, bateria de lítio recarregável via USB e mangueira de silicone atóxica.","category":"variedades-utilidades","originalPrice":12000,"currentPrice":7900,"discountPercentage":34,"stock":45,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=800&q=80&auto=format&fit=crop"],"features":["Compatível com todos os garrafões padrão de Angola","Carregamento USB prático","Autonomia para esvaziar até 6 garrafões com uma carga","Bico em aço inoxidável e silicone alimentar"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-25","updatedAt":"2026-03-02"},{"id":"prod-kit-escolar-completo-12pcs","sku":"SS-ESC-001","name":"Kit Escolar Completo com Mochila Reforçada e Acessórios 12 Peças","slug":"kit-escolar-completo-mochila-acessorios","description":"Conjunto escolar indispensável com mochila ergonómica resistente à chuva, estojo com compartimento duplo, 4 cadernos pautados, kit de canetas azuis/pretas/vermelhas, lápis de grafite, régua de 30cm e borracha.","category":"material-escolar","originalPrice":25000,"currentPrice":19500,"discountPercentage":22,"stock":35,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1588072432836-e10032774350?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=800&q=80&auto=format&fit=crop"],"features":["Mochila ergonómica com alças acolchoadas respiráveis","Inclui 4 cadernos capa dura pautados de 100 folhas","Estojo multifunções com fecho reforçado","Conjunto completo pronto para o início do ano letivo"],"isFeatured":true,"isPromo":true,"isPopular":true,"createdAt":"2026-02-15","updatedAt":"2026-03-02"},{"id":"prod-cadernos-universitarios-pack10","sku":"SS-ESC-002","name":"Caixa de Cadernos Universitários Capa Dura A4 (Pack 10 Unidades)","slug":"caixa-cadernos-universitarios-capa-dura-pack10","description":"Pacote económico com 10 cadernos espirais de formato universitário A4, capa dura plastificada com estampas modernas e papel alvura 75g/m² que não transfere tinta de caneta.","category":"material-escolar","originalPrice":18000,"currentPrice":13900,"discountPercentage":23,"stock":40,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1517842645767-c639042777db?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=800&q=80&auto=format&fit=crop"],"features":["Pack com 10 cadernos universitários A4","100 Folhas pautadas por caderno","Espiral metálica antidesfiamento","Excelente custo-benefício para estudantes e famílias"],"isFeatured":false,"isPromo":true,"isPopular":true,"createdAt":"2026-02-18","updatedAt":"2026-03-02"},{"id":"prod-lapis-cor-48cores-lata","sku":"SS-ESC-003","name":"Conjunto de Lápis de Cor Artístico 48 Cores Estojo Metálico","slug":"lapis-de-cor-artistico-48-cores-lata","description":"Estojo profissional de lápis de cor de alta pigmentação com 48 tons vibrantes, mina macia e resistente a quebras, perfeito para desenhos artísticos e trabalhos escolares.","category":"material-escolar","originalPrice":12000,"currentPrice":8900,"discountPercentage":26,"stock":28,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=800&q=80&auto=format&fit=crop"],"features":["48 Cores com excelente cobertura e fácil mistura","Estojo de lata resistente que protege e organiza","Madeira reflorestada de corte macio","Material 100% não tóxico e seguro"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-20","updatedAt":"2026-03-01"},{"id":"prod-calculadora-cientifica-240f","sku":"SS-ESC-004","name":"Calculadora Científica 240 Funções com Ecrã de 2 Linhas","slug":"calculadora-cientifica-240-funcoes-duas-linhas","description":"Calculadora de alta precisão para estudantes do ensino secundário, técnico e universitário. Suporta frações, estatística, trigonometria e cálculo algébrico com tampa protetora rígida.","category":"material-escolar","originalPrice":11000,"currentPrice":7900,"discountPercentage":28,"stock":30,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80&auto=format&fit=crop"],"features":["240 Funções científicas pré-programadas","Ecrã LCD de 2 linhas com visualização simultânea de fórmula e resultado","Capa protetora de deslize antichoque","Desligamento automático inteligente para poupança de bateria"],"isFeatured":false,"isPopular":true,"createdAt":"2026-02-12","updatedAt":"2026-03-01"},{"id":"prod-estojo-triplo-capacidade","sku":"SS-ESC-005","name":"Estojo Escolar Triplo de Grande Capacidade em Oxford","slug":"estojo-escolar-triplo-capacidade-oxford","description":"Estojo organizador espaçoso com 3 fechos e múltiplos compartimentos internos elásticos. Comporta facilmente até 60 canetas, réguas, tesouras e corretores.","category":"material-escolar","originalPrice":7500,"currentPrice":4900,"discountPercentage":35,"stock":50,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1568667256549-094345857637?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80&auto=format&fit=crop"],"features":["3 Divisórias independentes com fechos de zíper reforçados","Tecido Oxford impermeável e lavável","Separadores internos de canetas e bolso de rede","Compacto por fora e surpreendentemente espaçoso por dentro"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-22","updatedAt":"2026-03-02"},{"id":"prod-papel-a4-caixa-5resmas","sku":"SS-ECR-001","name":"Caixa de Papel A4 Report / Chamex 80g (5 Resmas de 500 Folhas)","slug":"caixa-papel-a4-80g-5-resmas-2500fls","description":"Caixa fechada contendo 5 resmas de papel A4 branco de alta brancura (80g/m²). Papel premium sem atolamento, perfeito para impressoras laser, fotocopiadoras e jato de tinta em escritórios e empresas.","category":"material-escritorio","originalPrice":31000,"currentPrice":24900,"discountPercentage":20,"stock":60,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&q=80&auto=format&fit=crop"],"features":["Caixa com 2.500 folhas no total (5 embalagens de 500 folhas)","Gramagem encorpada de 80g/m²","Alto índice de brancura para impressões nítidas","Produzido com celulose sustentável de alta durabilidade"],"isFeatured":true,"isPromo":true,"isPopular":true,"createdAt":"2026-02-01","updatedAt":"2026-03-02"},{"id":"prod-organizador-secretaria-metal","sku":"SS-ECR-002","name":"Organizador de Secretária em Malha de Aço Preto com Gaveta","slug":"organizador-secretaria-malha-aco-preto","description":"Suporte organizador de escritório com 6 compartimentos e gaveta deslizante para notas adesivas, canetas, clips, cartões de visita e pequenos acessórios de trabalho.","category":"material-escritorio","originalPrice":15500,"currentPrice":11900,"discountPercentage":23,"stock":22,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&q=80&auto=format&fit=crop"],"features":["Estrutura em malha de metal eletrostático anticorrosão","Base com 4 pés emborrachados que não riscam a mesa","Gavetinha extra para itens miúdos","Mantém a secretária sempre limpa e organizada"],"isFeatured":true,"isPopular":true,"createdAt":"2026-02-14","updatedAt":"2026-03-01"},{"id":"prod-agrafador-pesado-metalico-agrafos","sku":"SS-ECR-003","name":"Agrafador Metálico de Mesa para até 50 Folhas + 1000 Agrafos","slug":"agrafador-metalico-mesa-50-folhas-agrafos","description":"Agrafador de alto rendimento com corpo em aço cromado, braço articulado anatómico que reduz o esforço e base giratória para grampeamento aberto ou fechado.","category":"material-escritorio","originalPrice":9500,"currentPrice":6900,"discountPercentage":27,"stock":25,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800&q=80&auto=format&fit=crop"],"features":["Agrafa com firmeza até 50 folhas de papel de uma só vez","Acompanha caixa com 1.000 agrafos galvanizados 24/6","Compartimento com mola rápida de recarga fácil","Construção totalmente metálica super resistente"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-19","updatedAt":"2026-03-02"},{"id":"prod-dossier-arquivo-alavanca-kit5","sku":"SS-ECR-004","name":"Dossier de Arquivo de Alavanca A4 Lombada 7.5cm (Kit 5 Unidades)","slug":"dossier-arquivo-alavanca-a4-lombada-75mm-kit5","description":"Conjunto com 5 pastas arquivo de alavanca para documentos contábeis, contratos e processos fiscais. Cantos metálicos de proteção contra desgaste e etiqueta de lombada substituível.","category":"material-escritorio","originalPrice":16000,"currentPrice":12500,"discountPercentage":22,"stock":35,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1450133064473-71024230f91b?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&q=80&auto=format&fit=crop"],"features":["Kit completo com 5 pastas para arquivo morto ou ativo","Lombada larga de 75mm (capacidade para até 500 folhas cada)","Mecanismo de alavanca com pressão de travamento seguro","Orifício com anel de metal para puxar facilmente da estante"],"isFeatured":false,"isPopular":true,"createdAt":"2026-02-08","updatedAt":"2026-03-01"},{"id":"prod-quadro-branco-magnetico-90x60","sku":"SS-ECR-005","name":"Quadro Branco Magnético 90x60cm com Moldura de Alumínio e Kit","slug":"quadro-branco-magnetico-90x60-kit-marcadores","description":"Lousa branca magnética para salas de reuniões, escritórios, consultórios ou estudo em casa. Inclui 4 marcadores apagáveis de cores diferentes, apagador magnético e 6 ímanes.","category":"material-escritorio","originalPrice":24000,"currentPrice":18500,"discountPercentage":23,"stock":14,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80&auto=format&fit=crop"],"features":["Dimensão ampla de 90cm x 60cm","Superfície de esmalte cerâmico que apaga sem deixar manchas","Moldura elegante em alumínio anodizado com cantos arredondados","Inclui kit com marcadores, apagador e parafusos para fixação"],"isFeatured":true,"isPromo":true,"createdAt":"2026-02-16","updatedAt":"2026-03-02"},{"id":"prod-caixa-organizadora-plastica-50l","sku":"SS-PLA-001","name":"Caixa Organizadora Plástica Transparente 50L com Travas e Rodízios","slug":"caixa-organizadora-plastica-50l-travas-rodinhas","description":"Caixa multiuso em polipropileno de alta transparência com tampa de travas laterais seguras e 4 rodinhas inferiores para arrastar com facilidade. Ideal para roupas de cama, calçados, ferramentas e brinquedos.","category":"plasticos","originalPrice":21000,"currentPrice":16500,"discountPercentage":21,"stock":35,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1584990347449-39908cfd5a7d?w=800&q=80&auto=format&fit=crop"],"features":["Capacidade de 50 Litros","Travas de clique laterais que vedam contra poeira e humidade","4 Rodinhas que facilitam o deslizamento sem esforço","Corpo transparente para identificar o conteúdo instantaneamente"],"isFeatured":true,"isPromo":true,"isPopular":true,"createdAt":"2026-02-10","updatedAt":"2026-03-02"},{"id":"prod-conjunto-potes-hermeticos-7pcs","sku":"SS-PLA-002","name":"Conjunto de Potes Herméticos Tupperware 7 Peças com Travas nos 4 Lados","slug":"conjunto-potes-hermeticos-tupperware-7-pecas","description":"Set com 7 recipientes de tamanhos variados para conservação de alimentos, carnes, massas, frutas e grãos. Tampa com vedação hermética em silicone à prova de fugas de líquidos.","category":"plasticos","originalPrice":18500,"currentPrice":13900,"discountPercentage":25,"stock":45,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1584990347449-39908cfd5a7d?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80&auto=format&fit=crop"],"features":["Livre de BPA (BPA Free) - 100% seguro para alimentos","Apropriado para micro-ondas, frigorífico e congelador","Tampa com 4 travas laterais e borracha de silicone anti-derrame","Empilháveis para economizar espaço nos armários da cozinha"],"isFeatured":true,"isPromo":true,"isPopular":true,"createdAt":"2026-02-12","updatedAt":"2026-03-02"},{"id":"prod-gaveteiro-plastico-4gavetas-rodizios","sku":"SS-PLA-003","name":"Gaveteiro Plástico Organizador 4 Gavetas com Rodízios Deslizantes","slug":"gaveteiro-plastico-organizador-4-gavetas","description":"Armário organizador vertical compacto em plástico rígido de alta durabilidade com 4 gavetões translúcidos e puxadores anatómicos. Ótimo para quartos, escritórios e casas de banho.","category":"plasticos","originalPrice":32000,"currentPrice":25900,"discountPercentage":19,"stock":15,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1513694203232-719a280e022f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=800&q=80&auto=format&fit=crop"],"features":["4 Gavetas fundas com batente antiqueda","Equipado com rodízios giratórios para deslocação prática","Estrutura em plástico grosso reforçado que suporta peso","Fácil de higienizar e resistente à humidade"],"isFeatured":true,"isPopular":true,"createdAt":"2026-02-18","updatedAt":"2026-03-01"},{"id":"prod-balde-bacia-plasticos-reforcados","sku":"SS-PLA-004","name":"Conjunto Balde Reforçado 20L + Bacia Grande 30L com Pegas","slug":"conjunto-balde-20l-bacia-30l-reforcados","description":"Par de utilidades indispensáveis para lavandaria e limpeza doméstica. Balde com bico direcionador e alça metálica com pega plástica, e bacia larga com pegas anatómicas laterais.","category":"plasticos","originalPrice":11500,"currentPrice":8500,"discountPercentage":26,"stock":40,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1585421514738-01798e348b17?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1563453392212-326f5e854473?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&q=80&auto=format&fit=crop"],"features":["Balde graduado de 20 litros com bico corta-pingos","Bacia grande de 30 litros com bordas arredondadas confortáveis","Plástico virgem ultrarresistente que não resseca ao sol","Ideal para tarefas diárias de limpeza e lavagem de roupas"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-23","updatedAt":"2026-03-02"},{"id":"prod-kit-20-cabides-plasticos-reforcados","sku":"SS-PLA-005","name":"Kit com 20 Cabides Plásticos Reforçados Antideslizantes com Cavas","slug":"kit-20-cabides-plasticos-reforcados-antideslizantes","description":"Conjunto de 20 cabides elegantes em plástico resistente que mantém as peças no formato correto sem deformar ombros. Conta com cavas para vestidos de alça e gancho central para gravatas.","category":"plasticos","originalPrice":8900,"currentPrice":6500,"discountPercentage":27,"stock":55,"status":"ATIVO","mainImage":"https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800&q=80&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80&auto=format&fit=crop"],"features":["Pack com 20 cabides padronizados","Design slim que economiza até 50% de espaço no guarda-roupa","Cavas duplas especiais para saias e blusas de alcinha","Material plástico flexível e inquebrável para casacos pesados"],"isFeatured":false,"isPromo":true,"createdAt":"2026-02-25","updatedAt":"2026-03-02"}];
const SEED_DELIVERY_ZONES: any[] = [{"id":"morro-bento","name":"Morro Bento (Sede)","fee":2500,"estimatedTime":"1 a 3 horas","status":"ATIVO"},{"id":"sao-paulo","name":"São Paulo (Loja)","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"talatona","name":"Talatona","fee":3500,"estimatedTime":"Mesmo dia (2 a 5h)","status":"ATIVO"},{"id":"kilamba","name":"Centralidade do Kilamba","fee":4500,"estimatedTime":"Mesmo dia","status":"ATIVO"},{"id":"benfica","name":"Benfica","fee":4000,"estimatedTime":"Mesmo dia","status":"ATIVO"},{"id":"samba","name":"Samba","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"palanca","name":"Palanca","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"viana","name":"Viana / Estalagem / Zango","fee":5000,"estimatedTime":"24 horas","status":"ATIVO"},{"id":"maianga","name":"Maianga / Alvalade","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"mutamba","name":"Mutamba / Ingombota / Miramar","fee":3000,"estimatedTime":"2 a 4 horas","status":"ATIVO"},{"id":"cacuaco","name":"Cacuaco","fee":6000,"estimatedTime":"24 horas","status":"ATIVO"}];
// @STORE_SEED_END

const DEFAULT_BANK_DETAILS = [
  {
    bankName: 'Banco BAI',
    iban: 'AO06.0040.0000.4815.7201.1015.4',
    accountHolder: 'Azenide - Comércio e Serviços (SU), LDA',
    mcxPhone: '951 000 202',
  },
  {
    bankName: 'Banco BFA',
    iban: 'AO06.0006.0000.5840.1234.1018.9',
    accountHolder: 'Azenide - Comércio e Serviços (SU), LDA',
    mcxPhone: '951 000 202',
  },
];

type PaymentMethod = 'DINHEIRO' | 'TPA_ENTREGA' | 'TRANSFERENCIA_MCX';
type AdminRole = 'MASTER_ADMIN' | 'GESTOR_JUNIOR';

interface DailyClosingPaymentBreakdown {
  method: PaymentMethod;
  label: string;
  ordersCount: number;
  totalAmount: number;
  receivedCount: number;
  receivedAmount: number;
  pendingCount: number;
  pendingAmount: number;
  canceledCount: number;
  canceledAmount: number;
}

interface DailyClosingRecord {
  id: string;
  businessDate: string;
  status: 'CLOSED';
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  processingOrders: number;
  canceledOrders: number;
  grossSalesTotal: number;
  canceledSalesTotal: number;
  totalReceived: number;
  totalPendingPayment: number;
  approvedOrdersCount: number;
  unapprovedActiveOrdersCount: number;
  paymentMethods: DailyClosingPaymentBreakdown[];
  orderIds: string[];
  orderNumbers: string[];
  pendingOrderIdsAtClose: string[];
  notes?: string;
  closedAt: string;
  closedByManagerId: string;
  closedByName: string;
  closedByRole: AdminRole;
  integrityHash: string;
  locked: true;
}

interface DailyClosingReconciliation {
  businessDate: string;
  currentTotalOrders: number;
  currentGrossSalesTotal: number;
  currentReceived: number;
  currentPendingPayment: number;
  subsequentlyPaidOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    total: number;
    paymentMethod: PaymentMethod;
    approvedAt?: string;
    receiptNumber?: string;
  }>;
  subsequentlyCollectedAmount: number;
  subsequentlyCanceledOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    total: number;
  }>;
  subsequentlyCanceledAmount: number;
  newOrdersAddedAfterClose: number;
  newOrdersAddedAfterCloseAmount: number;
  hasSubsequentChanges: boolean;
}

interface DailyClosingPriorDayCollection {
  orderId: string;
  orderNumber: string;
  customerName: string;
  originalBusinessDate: string;
  approvedAt: string;
  receiptNumber?: string;
  paymentMethod: PaymentMethod;
  total: number;
  wasOriginalDayClosed: boolean;
}

interface DailyClosingPreview {
  businessDate: string;
  isClosed: boolean;
  closing: DailyClosingRecord | null;
  liveConsolidation: {
    totalOrders: number;
    completedOrders: number;
    pendingOrders: number;
    processingOrders: number;
    canceledOrders: number;
    grossSalesTotal: number;
    canceledSalesTotal: number;
    totalReceived: number;
    totalPendingPayment: number;
    approvedOrdersCount: number;
    unapprovedActiveOrdersCount: number;
    paymentMethods: DailyClosingPaymentBreakdown[];
    orderIds: string[];
    orderNumbers: string[];
    pendingOrderIds: string[];
  };
  reconciliation: DailyClosingReconciliation | null;
  priorDayCollectionsApprovedOnDate: DailyClosingPriorDayCollection[];
  priorDayCollectionsTotal: number;
}

const LUANDA_OFFSET_MS = 60 * 60 * 1000;
const PAYMENT_METHOD_META: Array<{ method: PaymentMethod; label: string }> = [
  { method: 'DINHEIRO', label: 'Dinheiro na Entrega' },
  { method: 'TPA_ENTREGA', label: 'TPA na Entrega (Multicaixa)' },
  { method: 'TRANSFERENCIA_MCX', label: 'Transferência / MCX Express' },
];

function isValidBusinessDate(dateStr: unknown): dateStr is string {
  if (typeof dateStr !== 'string') return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

function getTodayLuandaDate(): string {
  const shifted = new Date(Date.now() + LUANDA_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shifted.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getLuandaDateString(dateInput?: string | Date | number): string {
  const date =
    dateInput === undefined
      ? new Date()
      : dateInput instanceof Date
      ? dateInput
      : new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return getTodayLuandaDate();
  }
  const shifted = new Date(date.getTime() + LUANDA_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shifted.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function normalizeOrderPaymentMethod(method?: string): PaymentMethod {
  if (method === 'TPA_ENTREGA') return 'TPA_ENTREGA';
  if (method === 'TRANSFERENCIA_MCX') return 'TRANSFERENCIA_MCX';
  return 'DINHEIRO';
}

function filterOrdersByBusinessDate(orders: any[], businessDate: string): any[] {
  if (!isValidBusinessDate(businessDate)) return [];
  return orders
    .filter((o) => Boolean(o?.createdAt) && getLuandaDateString(o.createdAt) === businessDate)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

function aggregateOrdersForDate(ordersForDate: any[]) {
  const breakdownMap = new Map<PaymentMethod, DailyClosingPaymentBreakdown>();
  for (const meta of PAYMENT_METHOD_META) {
    breakdownMap.set(meta.method, {
      method: meta.method,
      label: meta.label,
      ordersCount: 0,
      totalAmount: 0,
      receivedCount: 0,
      receivedAmount: 0,
      pendingCount: 0,
      pendingAmount: 0,
      canceledCount: 0,
      canceledAmount: 0,
    });
  }

  let completedOrders = 0;
  let pendingOrders = 0;
  let processingOrders = 0;
  let canceledOrders = 0;
  let grossSalesTotal = 0;
  let canceledSalesTotal = 0;
  let totalReceived = 0;
  let totalPendingPayment = 0;
  let approvedOrdersCount = 0;
  let unapprovedActiveOrdersCount = 0;

  const orderIds: string[] = [];
  const orderNumbers: string[] = [];
  const pendingOrderIds: string[] = [];

  for (const order of ordersForDate) {
    const amount = Math.max(0, Number(order.total) || 0);
    const method = normalizeOrderPaymentMethod(order.paymentMethod);
    const bucket = breakdownMap.get(method)!;

    orderIds.push(order.id);
    orderNumbers.push(order.orderNumber);

    bucket.ordersCount += 1;

    if (order.status === 'CANCELADO') {
      canceledOrders += 1;
      canceledSalesTotal += amount;
      bucket.canceledCount += 1;
      bucket.canceledAmount += amount;
      continue;
    }

    grossSalesTotal += amount;
    bucket.totalAmount += amount;

    if (order.status === 'ENTREGUE') {
      completedOrders += 1;
    } else if (order.status === 'PENDENTE') {
      pendingOrders += 1;
    } else if (order.status === 'EM_PREPARACAO' || order.status === 'A_CAMINHO') {
      processingOrders += 1;
    }

    if (order.approved) {
      approvedOrdersCount += 1;
      totalReceived += amount;
      bucket.receivedCount += 1;
      bucket.receivedAmount += amount;
    } else {
      unapprovedActiveOrdersCount += 1;
      totalPendingPayment += amount;
      pendingOrderIds.push(order.id);
      bucket.pendingCount += 1;
      bucket.pendingAmount += amount;
    }
  }

  return {
    totalOrders: ordersForDate.length,
    completedOrders,
    pendingOrders,
    processingOrders,
    canceledOrders,
    grossSalesTotal,
    canceledSalesTotal,
    totalReceived,
    totalPendingPayment,
    approvedOrdersCount,
    unapprovedActiveOrdersCount,
    paymentMethods: Array.from(breakdownMap.values()),
    orderIds,
    orderNumbers,
    pendingOrderIds,
  };
}

function buildDailyClosingSnapshotPayload(
  allOrders: any[],
  businessDate: string,
  actor: { managerId: string; name: string; role: AdminRole },
  notes?: string
): Omit<DailyClosingRecord, 'id' | 'closedAt' | 'integrityHash' | 'locked'> {
  const ordersForDate = filterOrdersByBusinessDate(allOrders, businessDate);
  const agg = aggregateOrdersForDate(ordersForDate);
  const cleanNotes = typeof notes === 'string' && notes.trim() ? notes.trim().slice(0, 1200) : undefined;

  return {
    businessDate,
    status: 'CLOSED',
    totalOrders: agg.totalOrders,
    completedOrders: agg.completedOrders,
    pendingOrders: agg.pendingOrders,
    processingOrders: agg.processingOrders,
    canceledOrders: agg.canceledOrders,
    grossSalesTotal: agg.grossSalesTotal,
    canceledSalesTotal: agg.canceledSalesTotal,
    totalReceived: agg.totalReceived,
    totalPendingPayment: agg.totalPendingPayment,
    approvedOrdersCount: agg.approvedOrdersCount,
    unapprovedActiveOrdersCount: agg.unapprovedActiveOrdersCount,
    paymentMethods: agg.paymentMethods,
    orderIds: agg.orderIds,
    orderNumbers: agg.orderNumbers,
    pendingOrderIdsAtClose: agg.pendingOrderIds,
    notes: cleanNotes,
    closedByManagerId: actor.managerId,
    closedByName: actor.name,
    closedByRole: actor.role,
  };
}

function computeDailyClosingReconciliation(
  allOrders: any[],
  closing: DailyClosingRecord
): DailyClosingReconciliation {
  const ordersForDate = filterOrdersByBusinessDate(allOrders, closing.businessDate);
  const liveAgg = aggregateOrdersForDate(ordersForDate);
  const pendingAtCloseSet = new Set(closing.pendingOrderIdsAtClose || []);
  const orderIdsAtCloseSet = new Set(closing.orderIds || []);

  const subsequentlyPaidOrders: DailyClosingReconciliation['subsequentlyPaidOrders'] = [];
  let subsequentlyCollectedAmount = 0;

  const subsequentlyCanceledOrders: DailyClosingReconciliation['subsequentlyCanceledOrders'] = [];
  let subsequentlyCanceledAmount = 0;

  let newOrdersAddedAfterClose = 0;
  let newOrdersAddedAfterCloseAmount = 0;

  for (const order of ordersForDate) {
    const amount = Math.max(0, Number(order.total) || 0);
    const wasInClosing = orderIdsAtCloseSet.has(order.id);
    const wasPendingAtClose = pendingAtCloseSet.has(order.id);

    if (!wasInClosing) {
      newOrdersAddedAfterClose += 1;
      if (order.status !== 'CANCELADO') {
        newOrdersAddedAfterCloseAmount += amount;
      }
    }

    if (wasPendingAtClose && order.approved && order.status !== 'CANCELADO') {
      subsequentlyCollectedAmount += amount;
      subsequentlyPaidOrders.push({
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customer?.name || 'Cliente',
        total: amount,
        paymentMethod: normalizeOrderPaymentMethod(order.paymentMethod),
        approvedAt: order.approvedAt,
        receiptNumber: order.receiptNumber,
      });
    } else if (wasPendingAtClose && order.status === 'CANCELADO') {
      subsequentlyCanceledAmount += amount;
      subsequentlyCanceledOrders.push({
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customer?.name || 'Cliente',
        total: amount,
      });
    }
  }

  const hasSubsequentChanges =
    subsequentlyPaidOrders.length > 0 ||
    subsequentlyCanceledOrders.length > 0 ||
    newOrdersAddedAfterClose > 0 ||
    liveAgg.totalReceived !== closing.totalReceived ||
    liveAgg.totalPendingPayment !== closing.totalPendingPayment;

  return {
    businessDate: closing.businessDate,
    currentTotalOrders: liveAgg.totalOrders,
    currentGrossSalesTotal: liveAgg.grossSalesTotal,
    currentReceived: liveAgg.totalReceived,
    currentPendingPayment: liveAgg.totalPendingPayment,
    subsequentlyPaidOrders,
    subsequentlyCollectedAmount,
    subsequentlyCanceledOrders,
    subsequentlyCanceledAmount,
    newOrdersAddedAfterClose,
    newOrdersAddedAfterCloseAmount,
    hasSubsequentChanges,
  };
}

function computePriorDayCollectionsApprovedOnDate(
  allOrders: any[],
  businessDate: string,
  closedDates?: Set<string>
): DailyClosingPriorDayCollection[] {
  if (!isValidBusinessDate(businessDate)) return [];
  const results: DailyClosingPriorDayCollection[] = [];

  for (const order of allOrders) {
    if (!order.approved || !order.approvedAt || order.status === 'CANCELADO') continue;
    const orderDay = getLuandaDateString(order.createdAt);
    const approvedDay = getLuandaDateString(order.approvedAt);
    if (orderDay < businessDate && approvedDay === businessDate) {
      results.push({
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customer?.name || 'Cliente',
        originalBusinessDate: orderDay,
        approvedAt: order.approvedAt,
        receiptNumber: order.receiptNumber,
        paymentMethod: normalizeOrderPaymentMethod(order.paymentMethod),
        total: Math.max(0, Number(order.total) || 0),
        wasOriginalDayClosed: closedDates ? closedDates.has(orderDay) : false,
      });
    }
  }

  return results.sort((a, b) => new Date(b.approvedAt).getTime() - new Date(a.approvedAt).getTime());
}

function computeDailyClosingPreview(
  allOrders: any[],
  businessDate: string,
  existingClosing?: DailyClosingRecord | null,
  allClosings: DailyClosingRecord[] = []
): DailyClosingPreview {
  const ordersForDate = filterOrdersByBusinessDate(allOrders, businessDate);
  const liveConsolidation = aggregateOrdersForDate(ordersForDate);
  const closedDateSet = new Set(allClosings.map((c) => c.businessDate));
  if (existingClosing) {
    closedDateSet.add(existingClosing.businessDate);
  }

  const reconciliation = existingClosing
    ? computeDailyClosingReconciliation(allOrders, existingClosing)
    : null;

  const priorDayCollectionsApprovedOnDate = computePriorDayCollectionsApprovedOnDate(
    allOrders,
    businessDate,
    closedDateSet
  );
  const priorDayCollectionsTotal = priorDayCollectionsApprovedOnDate.reduce(
    (sum, item) => sum + item.total,
    0
  );

  return {
    businessDate,
    isClosed: Boolean(existingClosing),
    closing: existingClosing || null,
    liveConsolidation,
    reconciliation,
    priorDayCollectionsApprovedOnDate,
    priorDayCollectionsTotal,
  };
}

interface TotpConfigState {
  enabled: boolean;
  secret: string | null;
  pendingSecret: string | null;
  enabledAt: string | null;
}

interface StoredJuniorManager {
  id: string;
  name: string;
  active: boolean;
  layer1Hash: string;
  layer2Hash: string;
  layer3Hash: string;
  isDefault?: boolean;
  tokenVersion?: number;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string | null;
}

interface StoreState {
  version: number;
  updatedAt: string;
  products: any[];
  banners: any[];
  videos: any[];
  campaigns: any[];
  deliveryZones: any[];
  customLogo: string | null;
  bankDetails: any[];
  orders: any[];
  orderSequence: number;
  invoiceSequence: number;
  totp: TotpConfigState;
  juniorManagers: StoredJuniorManager[];
  masterTokenVersion?: number;
  auditLogs: any[];
  dailyClosings: DailyClosingRecord[];
}

interface AdminSession {
  token: string;
  managerId: string;
  name: string;
  role: 'MASTER_ADMIN' | 'GESTOR_JUNIOR';
  createdAt: number;
  lastSeenAt: number;
  expiresAt: number;
  totpVerified: boolean;
  tokenVersion?: number;
  rememberedDevice?: boolean;
}

const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const DEVICE_REMEMBER_TTL_MS = 365 * 24 * 60 * 60 * 1000;
const DEVICE_COOKIE_NAME = 'semsaida_admin_device';
const CHALLENGE_TTL_MS = 10 * 60 * 1000;
const TOTP_SETUP_TTL_MS = 10 * 60 * 1000;
const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

function resolveRememberTtlMs(rememberDays?: unknown): { days: number; ttlMs: number } {
  const num = Number(rememberDays);
  const days = Number.isFinite(num) && num > 0 ? Math.min(365, Math.max(30, Math.round(num))) : 365;
  return { days, ttlMs: days * 24 * 60 * 60 * 1000 };
}

let cachedState: StoreState | null = null;
let lastExternalLoadAt = 0;
const revokedTokens = new Set<string>();
const orderIdempotencyMap = new Map<string, any>();

/* =====================================================================
   Cryptographic Helpers (Identical to server/security.ts)
   ===================================================================== */

function timingSafeStringEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyScryptHash(password: string, storedHash: string): boolean {
  if (!password || !storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derived = crypto.scryptSync(password, salt, keyBuf.length);
    if (keyBuf.length !== derived.length) return false;
    return crypto.timingSafeEqual(keyBuf, derived);
  } catch {
    return false;
  }
}

function verifyLayerHashSet(
  layer1: string,
  layer2: string,
  layer3: string,
  hashes: { layer1Hash: string; layer2Hash: string; layer3Hash: string },
  allowEnvOverride = false
): boolean {
  const checkLayer = (input: string, envVarName: string, storedHash: string): boolean => {
    if (typeof input !== 'string' || input.length === 0) return false;
    if (allowEnvOverride) {
      const envVal = process.env[envVarName];
      if (envVal && envVal.length > 0) {
        return timingSafeStringEqual(input, envVal);
      }
    }
    return verifyScryptHash(input, storedHash);
  };

  return (
    checkLayer(layer1, 'ADMIN_LAYER1_PASSWORD', hashes.layer1Hash) &&
    checkLayer(layer2, 'ADMIN_LAYER2_PASSWORD', hashes.layer2Hash) &&
    checkLayer(layer3, 'ADMIN_LAYER3_PASSWORD', hashes.layer3Hash)
  );
}

function getTokenSigningSecret(): string {
  return (
    process.env.INVOICE_SIGNING_SECRET ||
    process.env.ADMIN_LAYER3_PASSWORD ||
    crypto.createHash('sha256').update(DEFAULT_LAYER_HASHES.layer3).digest('hex')
  );
}

function getTotpSetupAesKey(): Buffer {
  return crypto.createHash('sha256').update(`totp-setup:${getTokenSigningSecret()}`).digest();
}

function createTotpSetupToken(managerId: string, secret: string): string {
  const now = Date.now();
  const payload = JSON.stringify({
    t: 'totp_init',
    managerId,
    secret,
    iat: now,
    exp: now + TOTP_SETUP_TTL_MS,
    jti: crypto.randomBytes(6).toString('hex'),
  });
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getTotpSetupAesKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(payload, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `ts1.${iv.toString('base64url')}.${tag.toString('base64url')}.${ciphertext.toString('base64url')}`;
}

function verifyTotpSetupToken(token: string | undefined, expectedManagerId: string): string | null {
  if (!token || typeof token !== 'string' || !token.startsWith('ts1.') || revokedTokens.has(token)) {
    return null;
  }
  const parts = token.split('.');
  if (parts.length !== 4) return null;
  const [, ivB64, tagB64, dataB64] = parts;
  if (!ivB64 || !tagB64 || !dataB64) return null;
  try {
    const iv = Buffer.from(ivB64, 'base64url');
    const tag = Buffer.from(tagB64, 'base64url');
    const ciphertext = Buffer.from(dataB64, 'base64url');
    if (iv.length !== 12 || tag.length !== 16) return null;
    const decipher = crypto.createDecipheriv('aes-256-gcm', getTotpSetupAesKey(), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
    const parsed = JSON.parse(decrypted) as {
      t?: string;
      managerId?: string;
      secret?: string;
      exp?: number;
    };
    if (
      parsed.t !== 'totp_init' ||
      parsed.managerId !== expectedManagerId ||
      typeof parsed.secret !== 'string' ||
      !parsed.secret ||
      typeof parsed.exp !== 'number' ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return parsed.secret;
  } catch {
    return null;
  }
}

function signStatelessPayload(payload: Record<string, unknown>): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getTokenSigningSecret())
    .update(encoded)
    .digest('base64url');
  return `v1.${encoded}.${sig}`;
}

function verifyStatelessPayload<T extends Record<string, unknown>>(token: string): T | null {
  if (!token || !token.startsWith('v1.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', getTokenSigningSecret())
    .update(encoded)
    .digest('base64url');
  if (!timingSafeStringEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as T;
    if (typeof parsed.exp === 'number' && Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function createChallengeToken(managerId: string, managerName: string): string {
  const now = Date.now();
  return signStatelessPayload({
    t: 'chl',
    managerId,
    managerName,
    iat: now,
    exp: now + CHALLENGE_TTL_MS,
    jti: crypto.randomBytes(6).toString('hex'),
  });
}

function verifyChallengeToken(
  token: string | undefined
): { managerId: string; managerName: string } | null {
  if (!token || revokedTokens.has(token)) return null;
  const decoded = verifyStatelessPayload<{
    t?: string;
    managerId?: string;
    managerName?: string;
  }>(token);
  if (!decoded || decoded.t !== 'chl' || !decoded.managerId || !decoded.managerName) {
    return null;
  }
  return {
    managerId: decoded.managerId,
    managerName: decoded.managerName,
  };
}

function createSessionToken(options: {
  role: 'MASTER_ADMIN' | 'GESTOR_JUNIOR';
  managerId: string;
  name: string;
  totpVerified: boolean;
  tokenVersion?: number;
  rememberedDevice?: boolean;
  ttlMs?: number;
}): AdminSession {
  const now = Date.now();
  const ttl = options.rememberedDevice ? (options.ttlMs || DEVICE_REMEMBER_TTL_MS) : SESSION_TTL_MS;
  const expiresAt = now + ttl;
  const ver = options.tokenVersion || 1;
  const token = signStatelessPayload({
    t: options.rememberedDevice ? 'dev' : 'adm',
    id: options.managerId,
    name: options.name,
    role: options.role,
    totp: options.totpVerified,
    ver,
    iat: now,
    exp: expiresAt,
    jti: crypto.randomBytes(8).toString('hex'),
  });
  return {
    token,
    managerId: options.managerId,
    name: options.name,
    role: options.role,
    createdAt: now,
    lastSeenAt: now,
    expiresAt,
    totpVerified: options.totpVerified,
    tokenVersion: ver,
    rememberedDevice: Boolean(options.rememberedDevice),
  };
}

function verifyRawAdminToken(token: string | undefined, state: StoreState): AdminSession | null {
  if (!token || revokedTokens.has(token)) return null;

  const decoded = verifyStatelessPayload<{
    t?: string;
    id?: string;
    name?: string;
    role?: 'MASTER_ADMIN' | 'GESTOR_JUNIOR';
    totp?: boolean;
    ver?: number;
    iat?: number;
    exp?: number;
  }>(token);

  if (
    !decoded ||
    (decoded.t !== 'adm' && decoded.t !== 'dev') ||
    !decoded.id ||
    !decoded.name ||
    !decoded.role
  ) {
    return null;
  }

  const tokenVer = typeof decoded.ver === 'number' ? decoded.ver : 1;

  if (decoded.role === 'GESTOR_JUNIOR') {
    const match = state.juniorManagers.find((m) => m.id === decoded.id);
    if (!match || !match.active) return null;
    if ((match.tokenVersion || 1) !== tokenVer) return null;
  } else {
    if ((state.masterTokenVersion || 1) !== tokenVer) return null;
    if (state.totp.enabled && !decoded.totp) return null;
  }

  return {
    token,
    managerId: decoded.id,
    name: decoded.name,
    role: decoded.role,
    createdAt: decoded.iat || Date.now(),
    lastSeenAt: Date.now(),
    expiresAt: decoded.exp || Date.now() + SESSION_TTL_MS,
    totpVerified: Boolean(decoded.totp),
    tokenVersion: tokenVer,
    rememberedDevice: decoded.t === 'dev',
  };
}

function verifySessionToken(req: any, state: StoreState): AdminSession | null {
  const auth = String(req.headers?.authorization || '');
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return verifyRawAdminToken(token, state);
}

function extractDeviceCookieToken(req: any): string | undefined {
  const raw = String(req.headers?.cookie || '');
  if (!raw) return undefined;
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    if (key !== DEVICE_COOKIE_NAME) continue;
    const val = part.slice(idx + 1).trim();
    if (!val) return undefined;
    try {
      return decodeURIComponent(val);
    } catch {
      return val;
    }
  }
  return undefined;
}

function isHttpsReq(req: any): boolean {
  const proto = String(req.headers?.['x-forwarded-proto'] || '').toLowerCase();
  return Boolean(req.secure || proto.includes('https') || process.env.VERCEL === '1');
}

function setDeviceRememberCookie(
  req: any,
  res: any,
  token: string,
  ttlMs = DEVICE_REMEMBER_TTL_MS
): void {
  const maxAgeSec = Math.floor(ttlMs / 1000);
  const encoded = encodeURIComponent(token);
  const attrs = isHttpsReq(req)
    ? `Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
    : `Path=/; Max-Age=${maxAgeSec}; HttpOnly; SameSite=Lax`;
  res.setHeader('Set-Cookie', `${DEVICE_COOKIE_NAME}=${encoded}; ${attrs}`);
}

function clearDeviceRememberCookie(req: any, res: any): void {
  const attrs = isHttpsReq(req)
    ? 'Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned'
    : 'Path=/; Max-Age=0; HttpOnly; SameSite=Lax';
  res.setHeader('Set-Cookie', `${DEVICE_COOKIE_NAME}=; ${attrs}`);
}

function isSameOriginOrSafeCookieRequest(req: any): boolean {
  const origin = req.headers?.origin;
  if (!origin) return true;
  const host = String(req.headers?.['x-forwarded-host'] || req.headers?.host || '')
    .split(',')[0]
    .trim();
  if (!host) return false;
  try {
    return new URL(String(origin)).host === host;
  } catch {
    return false;
  }
}

function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = '';
  for (let i = 0; i < buffer.length; i++) {
    value = (value << 8) | buffer[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

function base32Decode(encoded: string): Buffer {
  const clean = encoded.replace(/=+$/, '').replace(/\s+/g, '').toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (let i = 0; i < clean.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(clean[i]);
    if (idx === -1) throw new Error('Invalid base32');
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function generateTotpSecret(byteLength = 20): string {
  return base32Encode(crypto.randomBytes(byteLength));
}

function computeTotpCode(secret: string, counter: number, digits = 6): string {
  const key = base32Decode(secret);
  const buf = Buffer.alloc(8);
  let temp = counter;
  for (let i = 7; i >= 0; i--) {
    buf[i] = temp & 0xff;
    temp = Math.floor(temp / 256);
  }
  const hmac = crypto.createHmac('sha1', key).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return (binary % Math.pow(10, digits)).toString().padStart(digits, '0');
}

function verifyTotpToken(secret: string, code: string, window = 2): boolean {
  if (!secret || !code) return false;
  const cleanCode = code.replace(/\s+/g, '').trim();
  if (!/^\d{6}$/.test(cleanCode)) return false;
  const currentCounter = Math.floor(Date.now() / 1000 / 30);
  for (let delta = -window; delta <= window; delta++) {
    if (timingSafeStringEqual(cleanCode, computeTotpCode(secret, currentCounter + delta, 6))) {
      return true;
    }
  }
  return false;
}

function buildOtpAuthUri(
  secret: string,
  accountName = 'Master Admin Sem Saida',
  issuer = 'Sem Saida Luanda'
): string {
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(accountName)}`;
  const params = new URLSearchParams({
    secret,
    issuer,
    algorithm: 'SHA1',
    digits: '6',
    period: '30',
  });
  return `otpauth://totp/${label}?${params.toString().replace(/\+/g, '%20')}`;
}

const EPHEMERAL_INTEGRITY_SECRET = crypto.randomBytes(32).toString('hex');

function generateDocumentVerificationHash(
  orderNumber: string,
  invoiceNumber: string,
  receiptNumber: string,
  total: number
): string {
  const secret = process.env.INVOICE_SIGNING_SECRET || EPHEMERAL_INTEGRITY_SECRET;
  return crypto
    .createHmac('sha256', secret)
    .update(`${orderNumber}|${invoiceNumber}|${receiptNumber}|${total}`)
    .digest('hex')
    .slice(0, 12)
    .toUpperCase();
}

function generateDailyClosingIntegrityHash(payload: {
  id: string;
  businessDate: string;
  totalOrders: number;
  grossSalesTotal: number;
  totalReceived: number;
  totalPendingPayment: number;
  closedAt: string;
  closedByManagerId: string;
}): string {
  const secret = process.env.INVOICE_SIGNING_SECRET || EPHEMERAL_INTEGRITY_SECRET;
  return crypto
    .createHmac('sha256', secret)
    .update(
      `${payload.id}|${payload.businessDate}|${payload.totalOrders}|${payload.grossSalesTotal}|${payload.totalReceived}|${payload.totalPendingPayment}|${payload.closedAt}|${payload.closedByManagerId}`
    )
    .digest('hex')
    .slice(0, 16)
    .toUpperCase();
}

function isSafeImageUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) return true;
  if (/^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 5_600_000;
  }
  if (trimmed.startsWith('data:')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeLinkUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !url.trim()) return true;
  const trimmed = url.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizePhoneDigits(phone: unknown): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('244') && digits.length === 12) return digits.slice(3);
  return digits.length > 9 ? digits.slice(-9) : digits;
}

const rateLimitBuckets = new Map<string, number[]>();

function getClientIp(req: any): string {
  const fwd = req.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return String(req.socket?.remoteAddress || 'unknown');
}

function checkRateLimit(bucketKey: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const prev = rateLimitBuckets.get(bucketKey) || [];
  const active = prev.filter((ts) => now - ts < windowMs);
  if (active.length >= limit) {
    rateLimitBuckets.set(bucketKey, active);
    return false;
  }
  active.push(now);
  if (rateLimitBuckets.size > 4000) {
    const oldest = rateLimitBuckets.keys().next().value;
    if (oldest !== undefined) rateLimitBuckets.delete(oldest);
  }
  rateLimitBuckets.set(bucketKey, active);
  return true;
}

/* =====================================================================
   Store Initialization & Multi-Backend Persistence (KV / Supabase / Firestore / /tmp)
   ===================================================================== */

function createDefaultJuniorManager(): StoredJuniorManager {
  const now = new Date().toISOString();
  return {
    id: 'mgr-default-junior',
    name: 'Gestor Júnior Principal',
    active: true,
    layer1Hash: DEFAULT_LAYER_HASHES.layer1,
    layer2Hash: DEFAULT_LAYER_HASHES.layer2,
    layer3Hash: DEFAULT_LAYER_HASHES.layer3,
    isDefault: true,
    tokenVersion: 1,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
  };
}

function createInitialState(): StoreState {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    products: [],
    banners: JSON.parse(JSON.stringify(INITIAL_AD_BANNERS)),
    videos: JSON.parse(JSON.stringify(INITIAL_PROMO_VIDEOS)),
    campaigns: JSON.parse(JSON.stringify(INITIAL_CAMPAIGNS)),
    deliveryZones: JSON.parse(JSON.stringify(SEED_DELIVERY_ZONES)),
    customLogo: null,
    bankDetails: JSON.parse(JSON.stringify(DEFAULT_BANK_DETAILS)),
    orders: [],
    orderSequence: 123,
    invoiceSequence: 1000,
    totp: {
      enabled: false,
      secret: null,
      pendingSecret: null,
      enabledAt: null,
    },
    juniorManagers: [createDefaultJuniorManager()],
    masterTokenVersion: 1,
    auditLogs: [],
    dailyClosings: [],
  };
}

function normalizeState(parsed: Partial<StoreState> | null | undefined): StoreState {
  const base = createInitialState();
  if (!parsed || typeof parsed !== 'object') return base;
  return {
    ...base,
    ...parsed,
    version: typeof parsed.version === 'number' ? parsed.version : base.version,
    products: Array.isArray(parsed.products) ? parsed.products : [],
    banners: Array.isArray(parsed.banners) ? parsed.banners : base.banners,
    videos: Array.isArray(parsed.videos) ? parsed.videos : base.videos,
    campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : base.campaigns,
    deliveryZones:
      Array.isArray(parsed.deliveryZones) && parsed.deliveryZones.length > 0
        ? parsed.deliveryZones
        : base.deliveryZones,
    bankDetails:
      Array.isArray(parsed.bankDetails) && parsed.bankDetails.length > 0
        ? parsed.bankDetails
        : base.bankDetails,
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    totp: (() => {
      const envSecret = (process.env.ADMIN_TOTP_SECRET || '').replace(/\s+/g, '').toUpperCase();
      if (parsed.totp && parsed.totp.enabled && parsed.totp.secret) {
        return {
          enabled: true,
          secret: parsed.totp.secret,
          pendingSecret: parsed.totp.pendingSecret || null,
          enabledAt: parsed.totp.enabledAt || null,
        };
      }
      if (envSecret && /^[A-Z2-7]{16,}$/.test(envSecret)) {
        return {
          enabled: true,
          secret: envSecret,
          pendingSecret: null,
          enabledAt: parsed.totp?.enabledAt || new Date().toISOString(),
        };
      }
      return parsed.totp
        ? {
            enabled: Boolean(parsed.totp.enabled),
            secret: parsed.totp.secret || null,
            pendingSecret: parsed.totp.pendingSecret || null,
            enabledAt: parsed.totp.enabledAt || null,
          }
        : base.totp;
    })(),
    juniorManagers:
      Array.isArray(parsed.juniorManagers) && parsed.juniorManagers.length > 0
        ? parsed.juniorManagers
        : base.juniorManagers,
    masterTokenVersion:
      typeof parsed.masterTokenVersion === 'number' ? parsed.masterTokenVersion : 1,
    auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
    dailyClosings: Array.isArray(parsed.dailyClosings) ? parsed.dailyClosings : [],
  };
}

function getExternalBackendConfig(): {
  kind: 'kv' | 'supabase' | 'none';
  url: string;
  token: string;
} {
  const kvUrl = (process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim();
  const kvToken = (process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (kvUrl && kvToken) {
    return { kind: 'kv', url: kvUrl.replace(/\/+$/, ''), token: kvToken };
  }
  const supaUrl = (process.env.SUPABASE_URL || '').trim();
  const supaKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (supaUrl && supaKey) {
    return { kind: 'supabase', url: supaUrl.replace(/\/+$/, ''), token: supaKey };
  }
  return { kind: 'none', url: '', token: '' };
}

async function loadFromExternalBackend(): Promise<Partial<StoreState> | null> {
  const cfg = getExternalBackendConfig();
  if (cfg.kind === 'none') return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    if (cfg.kind === 'kv') {
      const res = await fetch(`${cfg.url}/get/${encodeURIComponent(KV_KEY)}`, {
        headers: { Authorization: `Bearer ${cfg.token}` },
        signal: controller.signal,
      });
      if (!res.ok) return null;
      const json: any = await res.json();
      if (typeof json?.result === 'string' && json.result) {
        return JSON.parse(json.result) as Partial<StoreState>;
      }
      if (json?.result && typeof json.result === 'object') {
        return json.result as Partial<StoreState>;
      }
      return null;
    }

    if (cfg.kind === 'supabase') {
      const res = await fetch(
        `${cfg.url}/rest/v1/${SUPABASE_TABLE}?id=eq.${encodeURIComponent(SUPABASE_ROW_ID)}&select=payload`,
        {
          headers: {
            apikey: cfg.token,
            Authorization: `Bearer ${cfg.token}`,
          },
          signal: controller.signal,
        }
      );
      if (!res.ok) return null;
      const rows: any = await res.json();
      if (Array.isArray(rows) && rows[0]?.payload) {
        return rows[0].payload as Partial<StoreState>;
      }
      return null;
    }
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
  return null;
}

async function saveToExternalBackend(state: StoreState): Promise<{ ok: boolean; error?: string }> {
  const cfg = getExternalBackendConfig();
  if (cfg.kind === 'none') return { ok: true };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    if (cfg.kind === 'kv') {
      const serialized = JSON.stringify(state);
      const res = await fetch(`${cfg.url}/set/${encodeURIComponent(KV_KEY)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          'Content-Type': 'application/json',
        },
        body: serialized,
        signal: controller.signal,
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        return { ok: false, error: `KV/Redis HTTP ${res.status}: ${text.slice(0, 140)}` };
      }
      return { ok: true };
    }
    if (cfg.kind === 'supabase') {
      const res = await fetch(`${cfg.url}/rest/v1/${SUPABASE_TABLE}`, {
        method: 'POST',
        headers: {
          apikey: cfg.token,
          Authorization: `Bearer ${cfg.token}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates',
        },
        body: JSON.stringify({
          id: SUPABASE_ROW_ID,
          payload: state,
          updated_at: state.updatedAt,
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        return { ok: false, error: `Supabase HTTP ${res.status}: ${text.slice(0, 140)}` };
      }
      return { ok: true };
    }
  } catch (err: any) {
    return { ok: false, error: err?.message || 'Falha ao gravar na base de dados externa.' };
  } finally {
    clearTimeout(timer);
  }
  return { ok: false, error: 'Backend externo inválido.' };
}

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

async function fetchFirestorePublicCollection(colName: string, pageSize = 250): Promise<any[] | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);
  try {
    const endpoint = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      FIREBASE_PROJECT_ID
    )}/databases/${encodeURIComponent(FIRESTORE_DATABASE_ID)}/documents:runQuery`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: colName }],
          limit: pageSize,
        },
      }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const rows: any = await res.json();
    const docs = Array.isArray(rows)
      ? rows.map((r: any) => r?.document).filter(Boolean)
      : [];
    if (docs.length === 0) return null;
    return docs.map((d: any) => {
      const decoded = decodeFirestoreValue({ mapValue: { fields: d?.fields || {} } }) || {};
      const docId = decoded.id || String(d.name || '').split('/').pop() || '';
      return { ...decoded, id: docId };
    });
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function loadState(forceExternalRefresh = false): Promise<StoreState> {
  const cfg = getExternalBackendConfig();
  const now = Date.now();
  const ttl = forceExternalRefresh ? 0 : 1500;

  if (cfg.kind !== 'none') {
    if (cachedState && now - lastExternalLoadAt < ttl) {
      return cachedState;
    }
    const external = await loadFromExternalBackend();
    lastExternalLoadAt = now;
    if (external) {
      cachedState = normalizeState(external);
      return cachedState;
    }
    if (cachedState) {
      return cachedState;
    }
  } else {
    // When running without KV/Supabase, always check /tmp for a newer version across warm invocations
    try {
      if (fs.existsSync(TMP_DB_FILE)) {
        const raw = fs.readFileSync(TMP_DB_FILE, 'utf8');
        const tmpState = normalizeState(JSON.parse(raw));
        if (!cachedState || (tmpState.version || 0) >= (cachedState.version || 0)) {
          cachedState = tmpState;
          return cachedState;
        }
      }
    } catch {
      // ignore corrupted tmp cache
    }
    if (cachedState) {
      return cachedState;
    }
  }

  const fresh = createInitialState();

  // Opportunistically hydrate published catalog from Firestore if populated
  const [fsProducts, fsBanners, fsVideos, fsCampaigns, fsZones, fsMeta] = await Promise.all([
    fetchFirestorePublicCollection('products', 250),
    fetchFirestorePublicCollection('banners', 40),
    fetchFirestorePublicCollection('videos', 40),
    fetchFirestorePublicCollection('campaigns', 40),
    fetchFirestorePublicCollection('deliveryZones', 80),
    fetchFirestorePublicCollection('storeMeta', 5),
  ]);
  if (fsProducts && fsProducts.length > 0) fresh.products = fsProducts;
  if (fsBanners && fsBanners.length > 0) fresh.banners = fsBanners;
  if (fsVideos && fsVideos.length > 0) fresh.videos = fsVideos;
  if (fsCampaigns && fsCampaigns.length > 0) fresh.campaigns = fsCampaigns;
  if (fsZones && fsZones.length > 0) fresh.deliveryZones = fsZones;
  if (fsMeta && fsMeta.length > 0) {
    const settingsDoc = fsMeta.find((d: any) => d.id === 'settings') || fsMeta[0];
    if (settingsDoc && settingsDoc.customLogo !== undefined) {
      fresh.customLogo = settingsDoc.customLogo;
    }
    if (settingsDoc && Array.isArray(settingsDoc.bankDetails) && settingsDoc.bankDetails.length > 0) {
      fresh.bankDetails = settingsDoc.bankDetails;
    }
  }

  cachedState = fresh;
  return cachedState;
}

async function persistState(state: StoreState, actionLabel = 'MUTATION'): Promise<{ prevVersion: number; version: number; updatedAt: string }> {
  const prevVersion = state.version || 0;
  const prevUpdatedAt = state.updatedAt;
  const nextVersion = prevVersion + 1;
  const nextUpdatedAt = new Date().toISOString();
  state.version = nextVersion;
  state.updatedAt = nextUpdatedAt;

  const cfg = getExternalBackendConfig();
  if (cfg.kind !== 'none') {
    const externalRes = await saveToExternalBackend(state);
    if (!externalRes.ok) {
      // Roll back metadata and invalidate in-memory cache so dirty unpersisted state is never served
      state.version = prevVersion;
      state.updatedAt = prevUpdatedAt;
      cachedState = null;
      lastExternalLoadAt = 0;
      console.error(
        `[CATALOG_SYNC] action=${actionLabel} persisted=false source=${cfg.kind} prevVersion=${prevVersion} attemptedVersion=${nextVersion} error=${externalRes.error || 'unknown'}`
      );
      throw new Error(externalRes.error || 'Falha ao persistir alterações na base de dados na nuvem.');
    }
  }

  cachedState = state;
  lastExternalLoadAt = Date.now();
  try {
    fs.writeFileSync(TMP_DB_FILE, JSON.stringify(state), 'utf8');
  } catch {
    // ignore read-only fs errors
  }

  console.info(
    `[CATALOG_SYNC] action=${actionLabel} persisted=true source=${cfg.kind} prevVersion=${prevVersion} newVersion=${nextVersion} updatedAt=${nextUpdatedAt}`
  );
  return { prevVersion, version: nextVersion, updatedAt: nextUpdatedAt };
}

function addAuditLog(
  state: StoreState,
  entry: {
    managerId: string;
    managerName: string;
    role: 'MASTER_ADMIN' | 'GESTOR_JUNIOR';
    action: string;
    details?: string;
  }
) {
  state.auditLogs.unshift({
    id: `aud_${crypto.randomBytes(6).toString('hex')}`,
    managerId: entry.managerId,
    managerName: entry.managerName,
    role: entry.role,
    action: entry.action,
    details: entry.details ? entry.details.slice(0, 260) : undefined,
    timestamp: new Date().toISOString(),
  });
  if (state.auditLogs.length > 500) {
    state.auditLogs = state.auditLogs.slice(0, 500);
  }
}

function getPublicManagers(state: StoreState) {
  return state.juniorManagers.map((m) => ({
    id: m.id,
    name: m.name,
    active: m.active,
    createdAt: m.createdAt,
    updatedAt: m.updatedAt,
    lastLoginAt: m.lastLoginAt || null,
    isOnline: false,
  }));
}

function sanitizeParsedObject(value: any, depth = 0): any {
  if (depth > 12 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => sanitizeParsedObject(item, depth + 1));
  const clean: Record<string, any> = {};
  for (const [k, v] of Object.entries(value)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    clean[k] = sanitizeParsedObject(v, depth + 1);
  }
  return clean;
}

function parseJsonBody(req: any): any {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      const parsed = JSON.parse(req.body);
      return parsed && typeof parsed === 'object' ? sanitizeParsedObject(parsed) : {};
    } catch {
      return {};
    }
  }
  return typeof req.body === 'object' ? sanitizeParsedObject(req.body) : {};
}

function getNormalizedPath(req: any): string {
  const queryPath = req.query?.path;
  const rawQueryPath = Array.isArray(queryPath) ? queryPath[0] : queryPath;
  if (typeof rawQueryPath === 'string' && rawQueryPath.trim()) {
    const clean = rawQueryPath.split('?')[0].replace(/\/+$/, '');
    return clean.startsWith('/') ? clean : `/${clean}`;
  }
  try {
    const u = new URL(req.url || '/', 'https://alisemsaida.com');
    return u.pathname.replace(/\/+$/, '') || '/';
  } catch {
    return '/';
  }
}

function safeDecodeParam(raw: string): string {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function recordOrderIdempotency(key: string, order: any) {
  if (!key) return;
  if (orderIdempotencyMap.size > 2000) {
    const oldestKey = orderIdempotencyMap.keys().next().value;
    if (oldestKey !== undefined) {
      orderIdempotencyMap.delete(oldestKey);
    }
  }
  orderIdempotencyMap.set(key, order);
}

export default async function handler(req: any, res: any) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Idempotency-Key');
    res.status(204).end();
    return;
  }

  const reqPath = getNormalizedPath(req);
  const method = String(req.method || 'GET').toUpperCase();
  const isAdminRoute = reqPath.startsWith('/api/admin');
  const shouldForceFreshLoad =
    isAdminRoute ||
    reqPath === '/api/catalog' ||
    reqPath === '/api/products' ||
    reqPath === '/api/store-status' ||
    reqPath === '/api/health' ||
    reqPath === '/api/orders' ||
    method !== 'GET';
  const cfg = getExternalBackendConfig();
  const isPersistent = cfg.kind !== 'none';

  const setNoStoreHeaders = () => {
    res.setHeader('Cache-Control', 'private, no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    res.setHeader('CDN-Cache-Control', 'no-store');
    res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
  };

  if (isAdminRoute) {
    setNoStoreHeaders();
  }

  try {
    const state = await loadState(shouldForceFreshLoad);

    /* ---------- PUBLIC HEALTH, STATUS & CATALOG ---------- */
    if (method === 'GET' && (reqPath === '/api/health' || reqPath === '/api/store-status')) {
      setNoStoreHeaders();
      const dbStatus = {
        engine:
          cfg.kind === 'kv'
            ? 'vercel+kv-cloud'
            : cfg.kind === 'supabase'
            ? 'vercel+supabase-cloud'
            : 'vercel-serverless-cache',
        dataSource: cfg.kind !== 'none' ? cfg.kind : 'ephemeral-fallback',
        connected: true,
        persistent: isPersistent,
        catalogVersion: state.version,
        updatedAt: state.updatedAt,
        totalProducts: state.products.length,
        totalOrders: state.orders.length,
        externalDbConfigured: isPersistent,
      };
      if (reqPath === '/api/health') {
        res.status(200).json({
          status: 'ok',
          store: 'Sem Saída - Loja Online Angola',
          runtime: 'vercel-serverless',
          geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
          db: dbStatus,
          timestamp: new Date().toISOString(),
        });
        return;
      }
      res.status(200).json({ online: true, ...dbStatus });
      return;
    }

    if (method === 'GET' && reqPath === '/api/catalog') {
      const etag = `"cat-v${state.version}"`;
      res.setHeader('ETag', etag);
      setNoStoreHeaders();
      if (req.headers?.['if-none-match'] === etag) {
        res.status(304).end();
        return;
      }
      res.status(200).json({
        version: state.version,
        updatedAt: state.updatedAt,
        persistent: isPersistent,
        dataSource: cfg.kind !== 'none' ? cfg.kind : 'ephemeral-fallback',
        products: state.products,
        banners: state.banners,
        videos: state.videos,
        campaigns: state.campaigns,
        deliveryZones: state.deliveryZones,
        customLogo: state.customLogo,
        bankDetails: state.bankDetails,
      });
      return;
    }

    if (method === 'GET' && reqPath === '/api/products') {
      const etag = `"prod-v${state.version}"`;
      res.setHeader('ETag', etag);
      setNoStoreHeaders();
      if (req.headers?.['if-none-match'] === etag) {
        res.status(304).end();
        return;
      }
      res.status(200).json({
        version: state.version,
        updatedAt: state.updatedAt,
        persistent: isPersistent,
        dataSource: cfg.kind !== 'none' ? cfg.kind : 'ephemeral-fallback',
        products: state.products,
      });
      return;
    }

    /* ---------- PUBLIC CUSTOMER ORDERS ---------- */
    if (method === 'POST' && reqPath === '/api/orders') {
      if (!checkRateLimit(`orders:${getClientIp(req)}`, 20, 60_000)) {
        res.status(429).json({ error: 'Muitos pedidos num curto espaço de tempo. Tente novamente em 1 minuto.' });
        return;
      }
      const body = parseJsonBody(req);
      if (
        !body?.customer?.name ||
        !body?.customer?.phone ||
        !Array.isArray(body?.items) ||
        body.items.length === 0
      ) {
        res.status(400).json({ error: 'Dados do pedido incompletos.' });
        return;
      }
      if (body.paymentReceiptUrl !== undefined && body.paymentReceiptUrl !== null && body.paymentReceiptUrl !== '') {
        if (!isSafeImageUrl(body.paymentReceiptUrl) || String(body.paymentReceiptUrl).length > 2_500_000) {
          res.status(400).json({ error: 'Comprovativo de pagamento inválido ou demasiado grande.' });
          return;
        }
      }

      const headerKey = req.headers?.['x-idempotency-key'];
      const rawKey =
        (typeof headerKey === 'string' && headerKey.trim()) ||
        (typeof body?.idempotencyKey === 'string' && body.idempotencyKey.trim()) ||
        '';
      const idempotencyKey = rawKey ? `${rawKey}:${body?.whatsappSent ? 'sent' : 'draft'}` : '';

      if (idempotencyKey && orderIdempotencyMap.has(idempotencyKey)) {
        res.status(200).json({
          success: true,
          deduplicated: true,
          order: orderIdempotencyMap.get(idempotencyKey),
        });
        return;
      }

      const authoritativeItems = body.items.slice(0, 100).map((item: any) => {
        const prod = state.products.find((p) => p.id === item.productId);
        const rawClientPrice = Number(item.unitPrice);
        const safeClientPrice = Number.isFinite(rawClientPrice) ? Math.max(0, rawClientPrice) : 0;
        const unitPrice = prod ? prod.currentPrice : safeClientPrice;
        const qty = Math.max(1, Math.min(999, Math.floor(Number(item.quantity) || 1)));
        return {
          productId: String(item.productId || ''),
          name: prod ? prod.name : String(item.name || 'Artigo').slice(0, 160),
          sku: prod ? prod.sku : String(item.sku || 'SS').slice(0, 60),
          quantity: qty,
          unitPrice,
          subtotal: unitPrice * qty,
        };
      });
      const subtotal = authoritativeItems.reduce((sum: number, i: any) => sum + i.subtotal, 0);
      const matchedZone = state.deliveryZones.find((z) => z.id === body.customer?.zoneId);
      const rawClientFee = Number(body.deliveryFee);
      const safeClientFee = Number.isFinite(rawClientFee) ? Math.max(0, rawClientFee) : 0;
      const deliveryFee = matchedZone ? matchedZone.fee : safeClientFee;

      const customerInfo = {
        name: String(body.customer?.name || '').slice(0, 120),
        phone: String(body.customer?.phone || '').slice(0, 40),
        zoneId: String(body.customer?.zoneId || ''),
        zoneName: matchedZone ? matchedZone.name : String(body.customer?.zoneName || 'Luanda'),
        address: String(body.customer?.address || '').slice(0, 260),
        reference: String(body.customer?.reference || '').slice(0, 200),
        notes: body.customer?.notes ? String(body.customer.notes).slice(0, 400) : undefined,
      };

      const existingIdx = body.id ? state.orders.findIndex((o) => o.id === body.id) : -1;
      if (existingIdx !== -1) {
        const existing = state.orders[existingIdx];
        const reqPhone = normalizePhoneDigits(customerInfo.phone);
        const existingPhone = normalizePhoneDigits(existing.customer?.phone);
        const phoneMatches = reqPhone.length >= 9 && existingPhone === reqPhone;
        if (!phoneMatches) {
          res.status(403).json({ error: 'Não autorizado a alterar este pedido.' });
          return;
        }
        if (!existing.approved && existing.status === 'PENDENTE') {
          const isSent = Boolean(existing.whatsappSent || body.whatsappSent);
          const updatedOrder = {
            ...existing,
            customer: customerInfo,
            items: authoritativeItems,
            subtotal,
            deliveryFee,
            total: subtotal + deliveryFee,
            paymentMethod: body.paymentMethod ?? existing.paymentMethod,
            cashChangeFor: body.cashChangeFor ?? existing.cashChangeFor,
            paymentReceiptUrl: body.paymentReceiptUrl ?? existing.paymentReceiptUrl,
            whatsappSent: isSent,
            whatsappSentAt: isSent
              ? existing.whatsappSentAt || body.whatsappSentAt || new Date().toISOString()
              : undefined,
          };
          state.orders[existingIdx] = updatedOrder;
          await persistState(state);
          if (idempotencyKey) {
            recordOrderIdempotency(idempotencyKey, updatedOrder);
          }
          res.status(200).json({ success: true, order: updatedOrder });
          return;
        }
        res.status(200).json({ success: true, order: existing });
        return;
      }

      state.orderSequence += 1;
      const orderNumber = `#LS-${String(state.orderSequence).padStart(6, '0')}`;
      const isSent = Boolean(body.whatsappSent);

      const newOrder = {
        id: body.id || `ord_${crypto.randomBytes(8).toString('hex')}`,
        orderNumber,
        customer: customerInfo,
        items: authoritativeItems,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        status: 'PENDENTE',
        paymentMethod: body.paymentMethod,
        cashChangeFor: body.cashChangeFor,
        paymentReceiptUrl: body.paymentReceiptUrl,
        whatsappSent: isSent,
        whatsappSentAt: isSent ? body.whatsappSentAt || new Date().toISOString() : undefined,
        approved: false,
        createdAt: new Date().toISOString(),
      };

      state.orders.unshift(newOrder);
      if (state.orders.length > 5000) state.orders = state.orders.slice(0, 5000);
      await persistState(state);

      if (idempotencyKey) {
        recordOrderIdempotency(idempotencyKey, newOrder);
      }
      res.status(201).json({ success: true, order: newOrder });
      return;
    }

    if (method === 'GET' && reqPath.startsWith('/api/orders/track/')) {
      setNoStoreHeaders();
      if (!checkRateLimit(`track:${getClientIp(req)}`, 40, 60_000)) {
        res.status(429).json({ error: 'Muitas consultas de rastreio. Aguarde um momento.' });
        return;
      }
      const target = safeDecodeParam(reqPath.slice('/api/orders/track/'.length)).trim().toUpperCase();
      const normalized = target.startsWith('#') ? target : `#${target}`;
      const digits = target.replace(/\D/g, '');
      const found = state.orders.find(
        (o) =>
          o.id?.toUpperCase() === target ||
          o.orderNumber?.toUpperCase() === normalized ||
          (digits.length >= 4 && String(o.orderNumber || '').replace(/\D/g, '') === digits)
      );
      if (!found) {
        res.status(404).json({ error: 'Pedido não encontrado.' });
        return;
      }
      res.status(200).json({
        order: {
          id: found.id,
          orderNumber: found.orderNumber,
          status: found.status,
          zoneName: found.customer?.zoneName,
          total: found.total,
          subtotal: found.subtotal,
          deliveryFee: found.deliveryFee,
          items: found.items,
          approved: Boolean(found.approved),
          invoiceNumber: found.approved ? found.invoiceNumber : undefined,
          receiptNumber: found.approved ? found.receiptNumber : undefined,
          approvedAt: found.approved ? found.approvedAt : undefined,
          verificationHash: found.approved ? found.verificationHash : undefined,
          createdAt: found.createdAt,
          customer: {
            name: found.customer?.name || '',
            phone: '',
            zoneId: found.customer?.zoneId || '',
            zoneName: found.customer?.zoneName || '',
            address: '',
            reference: found.customer?.reference || '',
          },
        },
      });
      return;
    }

    /* ---------- ADMIN AUTH (3 LAYERS + TOTP LAYER 4) ---------- */
    if (method === 'POST' && reqPath === '/api/admin/auth/login') {
      if (!checkRateLimit(`login:${getClientIp(req)}`, 15, 5 * 60_000)) {
        res.status(429).json({
          success: false,
          error: 'Demasiadas tentativas de acesso. Aguarde alguns minutos e tente novamente.',
        });
        return;
      }
      const { layer1 = '', layer2 = '', layer3 = '' } = parseJsonBody(req);
      if (typeof layer1 !== 'string' || typeof layer2 !== 'string' || typeof layer3 !== 'string') {
        res.status(400).json({ error: 'Introduza as 3 camadas de senha obrigatórias.' });
        return;
      }

      let matchedManager: StoredJuniorManager | null = null;
      for (const m of state.juniorManagers) {
        if (!m.active) continue;
        if (
          verifyLayerHashSet(
            layer1,
            layer2,
            layer3,
            { layer1Hash: m.layer1Hash, layer2Hash: m.layer2Hash, layer3Hash: m.layer3Hash },
            Boolean(m.isDefault)
          )
        ) {
          matchedManager = m;
          break;
        }
      }

      if (!matchedManager) {
        res.status(401).json({
          success: false,
          error: 'Uma ou mais das 3 camadas de senha estão incorretas ou a conta está desativada.',
        });
        return;
      }

      const challengeToken = createChallengeToken(matchedManager.id, matchedManager.name);
      res.status(200).json({
        success: true,
        chooseRole: true,
        challengeToken,
        managerName: matchedManager.name,
        totpEnabled: Boolean(state.totp.enabled && state.totp.secret),
        message:
          '3 camadas confirmadas! Escolha entrar como Gestor Júnior ou avance com a 4ª camada para Master Admin.',
      });
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/enter-junior') {
      const { challengeToken, rememberDevice = false, rememberDays = 365 } = parseJsonBody(req);
      const challenge = verifyChallengeToken(challengeToken);
      if (!challenge) {
        res.status(401).json({
          success: false,
          error: 'Sessão de validação expirada. Introduza novamente as 3 camadas de senha.',
        });
        return;
      }

      revokedTokens.add(challengeToken);
      const mgr = state.juniorManagers.find((m) => m.id === challenge.managerId);
      if (mgr) mgr.lastLoginAt = new Date().toISOString();
      const tokenVersion = mgr?.tokenVersion || 1;

      const session = createSessionToken({
        role: 'GESTOR_JUNIOR',
        managerId: challenge.managerId,
        name: challenge.managerName,
        totpVerified: false,
        tokenVersion,
      });

      const resolvedRemember = resolveRememberTtlMs(rememberDays);
      if (rememberDevice === true) {
        const deviceSession = createSessionToken({
          role: 'GESTOR_JUNIOR',
          managerId: challenge.managerId,
          name: challenge.managerName,
          totpVerified: false,
          tokenVersion,
          rememberedDevice: true,
          ttlMs: resolvedRemember.ttlMs,
        });
        setDeviceRememberCookie(req, res, deviceSession.token, resolvedRemember.ttlMs);
      }

      addAuditLog(state, {
        managerId: challenge.managerId,
        managerName: challenge.managerName,
        role: 'GESTOR_JUNIOR',
        action: 'LOGIN_JUNIOR',
        details:
          rememberDevice === true
            ? `Entrou como Gestor Júnior (3 camadas + dispositivo reconhecido ${resolvedRemember.days} dias)`
            : 'Entrou no painel como Gestor Júnior (3 camadas)',
      });
      await persistState(state);

      res.status(200).json({
        success: true,
        token: session.token,
        admin: {
          id: session.managerId,
          name: session.name,
          role: session.role,
          loginAt: new Date(session.createdAt).toISOString(),
          totpEnabled: state.totp.enabled,
          rememberedDevice: rememberDevice === true,
        },
        message: `Bem-vindo(a), ${session.name}! Sessão iniciada como Gestor Júnior.`,
      });
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/verify-totp') {
      const { challengeToken, code, rememberDevice = false, rememberDays = 365 } = parseJsonBody(req);
      const challenge = verifyChallengeToken(challengeToken);
      if (!challenge) {
        res.status(401).json({
          success: false,
          error: 'Sessão de verificação expirada. Introduza novamente as 3 camadas de senha.',
        });
        return;
      }

      if (!state.totp.enabled || !state.totp.secret) {
        res.status(400).json({
          success: false,
          totpNotEnabled: true,
          error:
            'A 4ª camada (Google Authenticator) ainda não está vinculada. Configure-a abaixo para ativar o Master Admin.',
        });
        return;
      }

      if (!verifyTotpToken(state.totp.secret, String(code || ''))) {
        res.status(401).json({
          success: false,
          error:
            'Código do Google Authenticator inválido ou expirado. Tente o código atual de 6 dígitos.',
        });
        return;
      }

      revokedTokens.add(challengeToken);
      const mgr = state.juniorManagers.find((m) => m.id === challenge.managerId);
      if (mgr) mgr.lastLoginAt = new Date().toISOString();
      const masterVer = state.masterTokenVersion || 1;

      const session = createSessionToken({
        role: 'MASTER_ADMIN',
        managerId: 'master-admin',
        name: 'Master Admin',
        totpVerified: true,
        tokenVersion: masterVer,
      });

      const resolvedRemember = resolveRememberTtlMs(rememberDays);
      if (rememberDevice === true) {
        const deviceSession = createSessionToken({
          role: 'MASTER_ADMIN',
          managerId: 'master-admin',
          name: 'Master Admin',
          totpVerified: true,
          tokenVersion: masterVer,
          rememberedDevice: true,
          ttlMs: resolvedRemember.ttlMs,
        });
        setDeviceRememberCookie(req, res, deviceSession.token, resolvedRemember.ttlMs);
      }

      addAuditLog(state, {
        managerId: session.managerId,
        managerName: session.name,
        role: 'MASTER_ADMIN',
        action: 'LOGIN_MASTER',
        details:
          rememberDevice === true
            ? `Acedeu como Master Admin (3 camadas + Authenticator + dispositivo reconhecido ${resolvedRemember.days} dias)`
            : 'Acedeu como Master Admin (3 camadas + Google Authenticator)',
      });
      await persistState(state);

      res.status(200).json({
        success: true,
        token: session.token,
        admin: {
          id: session.managerId,
          name: session.name,
          role: session.role,
          loginAt: new Date(session.createdAt).toISOString(),
          totpEnabled: true,
          rememberedDevice: rememberDevice === true,
        },
        message: '4ª camada validada! Bem-vindo(a), Master Admin.',
      });
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/setup-totp-initial') {
      const { challengeToken } = parseJsonBody(req);
      const challenge = verifyChallengeToken(challengeToken);
      if (!challenge) {
        res.status(401).json({ error: 'Sessão expirada. Introduza novamente as 3 camadas.' });
        return;
      }
      if (state.totp.enabled && state.totp.secret) {
        res.status(403).json({
          totpAlreadyEnabled: true,
          error: 'Google Authenticator já está vinculado. Introduza o código de 6 dígitos.',
        });
        return;
      }
      const secret = generateTotpSecret(20);
      state.totp.pendingSecret = secret;
      await persistState(state);
      const setupToken = createTotpSetupToken(challenge.managerId, secret);
      const otpauthUri = buildOtpAuthUri(secret, 'Master Admin Sem Saida', 'Sem Saida Luanda');
      const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
        width: 240,
        margin: 2,
        color: { dark: '#451B38', light: '#FFFFFF' },
      });
      res.status(200).json({ success: true, secret, setupToken, qrDataUrl });
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/confirm-totp-initial') {
      const { challengeToken, code, setupToken, rememberDevice = false, rememberDays = 365 } = parseJsonBody(req);
      const challenge = verifyChallengeToken(challengeToken);
      if (!challenge) {
        res.status(401).json({ error: 'Sessão expirada. Introduza novamente as 3 camadas.' });
        return;
      }

      const setupTokenSecret = verifyTotpSetupToken(setupToken, challenge.managerId);

      if (state.totp.enabled && state.totp.secret) {
        const matchesSameSetupRetry =
          Boolean(setupTokenSecret && timingSafeStringEqual(state.totp.secret, setupTokenSecret)) &&
          verifyTotpToken(state.totp.secret, String(code || ''));
        if (!matchesSameSetupRetry) {
          res.status(403).json({
            totpAlreadyEnabled: true,
            error: 'Google Authenticator já se encontra ativo. Introduza o código atual de 6 dígitos.',
          });
          return;
        }
      } else {
        const resolvedSecret = setupTokenSecret || state.totp.pendingSecret;
        if (!resolvedSecret) {
          res
            .status(400)
            .json({ error: 'Gere primeiro o QR Code para vincular o Google Authenticator.' });
          return;
        }
        if (!verifyTotpToken(resolvedSecret, String(code || ''))) {
          res.status(400).json({
            error: 'Código incorreto. Verifique a hora do telemóvel e tente o código atual.',
          });
          return;
        }
        state.totp.secret = resolvedSecret;
        state.totp.pendingSecret = null;
        state.totp.enabled = true;
        state.totp.enabledAt = new Date().toISOString();
      }

      if (setupToken) revokedTokens.add(setupToken);
      revokedTokens.add(challengeToken);
      const masterVer = state.masterTokenVersion || 1;

      const session = createSessionToken({
        role: 'MASTER_ADMIN',
        managerId: 'master-admin',
        name: 'Master Admin',
        totpVerified: true,
        tokenVersion: masterVer,
      });

      const resolvedRemember = resolveRememberTtlMs(rememberDays);
      if (rememberDevice === true) {
        const deviceSession = createSessionToken({
          role: 'MASTER_ADMIN',
          managerId: 'master-admin',
          name: 'Master Admin',
          totpVerified: true,
          tokenVersion: masterVer,
          rememberedDevice: true,
          ttlMs: resolvedRemember.ttlMs,
        });
        setDeviceRememberCookie(req, res, deviceSession.token, resolvedRemember.ttlMs);
      }

      addAuditLog(state, {
        managerId: session.managerId,
        managerName: session.name,
        role: 'MASTER_ADMIN',
        action: 'TOTP_ACTIVATED',
        details: '4ª camada (Google Authenticator) vinculada e Master Admin ativado',
      });
      await persistState(state);

      res.status(200).json({
        success: true,
        token: session.token,
        admin: {
          id: session.managerId,
          name: session.name,
          role: session.role,
          loginAt: new Date(session.createdAt).toISOString(),
          totpEnabled: true,
          rememberedDevice: rememberDevice === true,
        },
        message: 'Google Authenticator vinculado! Acesso Master Admin ativado com sucesso.',
      });
      return;
    }

    if (method === 'GET' && reqPath === '/api/admin/auth/session') {
      const bearerSession = verifySessionToken(req, state);
      const deviceCookie = extractDeviceCookieToken(req);
      if (bearerSession) {
        res.status(200).json({
          authenticated: true,
          rememberedDevice: Boolean(deviceCookie),
          token: bearerSession.token,
          admin: {
            id: bearerSession.managerId,
            name: bearerSession.name,
            role: bearerSession.role,
            loginAt: new Date(bearerSession.createdAt).toISOString(),
            totpEnabled: state.totp.enabled,
            rememberedDevice: Boolean(deviceCookie),
          },
        });
        return;
      }

      const deviceSession = verifyRawAdminToken(deviceCookie, state);
      if (!deviceSession) {
        if (deviceCookie) {
          clearDeviceRememberCookie(req, res);
        }
        res.status(401).json({ authenticated: false });
        return;
      }

      const freshBearer = createSessionToken({
        role: deviceSession.role,
        managerId: deviceSession.managerId,
        name: deviceSession.name,
        totpVerified: deviceSession.totpVerified,
        tokenVersion: deviceSession.tokenVersion || 1,
      });

      res.status(200).json({
        authenticated: true,
        rememberedDevice: true,
        token: freshBearer.token,
        admin: {
          id: freshBearer.managerId,
          name: freshBearer.name,
          role: freshBearer.role,
          loginAt: new Date(deviceSession.createdAt).toISOString(),
          totpEnabled: state.totp.enabled,
          rememberedDevice: true,
        },
      });
      return;
    }

    if (method === 'POST' && reqPath === '/api/admin/auth/logout') {
      if (!isSameOriginOrSafeCookieRequest(req)) {
        res.status(403).json({ error: 'Origem inválida para terminar sessão.' });
        return;
      }
      const bearerSession = verifySessionToken(req, state);
      const deviceCookie = extractDeviceCookieToken(req);
      const deviceSession = deviceCookie ? verifyRawAdminToken(deviceCookie, state) : null;
      const session = bearerSession || deviceSession;
      if (bearerSession) revokedTokens.add(bearerSession.token);
      if (deviceCookie) {
        revokedTokens.add(deviceCookie);
      }
      clearDeviceRememberCookie(req, res);
      if (session) {
        addAuditLog(state, {
          managerId: session.managerId,
          managerName: session.name,
          role: session.role,
          action: 'LOGOUT',
          details: 'Terminou sessão e desligou este dispositivo',
        });
        await persistState(state);
      }
      res.status(200).json({ success: true });
      return;
    }

    /* ---------- PROTECTED ADMIN ROUTES ---------- */
    const adminSession = verifySessionToken(req, state);
    if (!adminSession) {
      res.status(401).json({
        error: 'Sessão administrativa inválida ou expirada. Autentique-se novamente.',
      });
      return;
    }

    const requireMaster = (): boolean => {
      if (adminSession.role !== 'MASTER_ADMIN') {
        res.status(403).json({
          error: 'Acesso exclusivo ao Master Admin (4ª camada Google Authenticator).',
        });
        return false;
      }
      return true;
    };

    /* ---------- MASTER ADMIN: MANAGERS & TOTP ---------- */
    if (reqPath === '/api/admin/managers' && method === 'GET') {
      if (!requireMaster()) return;
      res.status(200).json({
        managers: getPublicManagers(state),
        activeSessions: [],
        auditLogs: state.auditLogs,
      });
      return;
    }

    if (reqPath === '/api/admin/managers' && method === 'POST') {
      if (!requireMaster()) return;
      const { name, layer1, layer2, layer3 } = parseJsonBody(req);
      if (!name || typeof name !== 'string' || !name.trim()) {
        res.status(400).json({ error: 'Informe o nome do Gestor Júnior.' });
        return;
      }
      if (
        !layer1 ||
        !layer2 ||
        !layer3 ||
        String(layer1).length < 4 ||
        String(layer2).length < 4 ||
        String(layer3).length < 4
      ) {
        res.status(400).json({ error: 'Defina as 3 camadas de senha (mínimo 4 caracteres cada).' });
        return;
      }
      const now = new Date().toISOString();
      const record: StoredJuniorManager = {
        id: `mgr_${crypto.randomBytes(6).toString('hex')}`,
        name: name.trim().slice(0, 80),
        active: true,
        layer1Hash: hashPassword(String(layer1)),
        layer2Hash: hashPassword(String(layer2)),
        layer3Hash: hashPassword(String(layer3)),
        isDefault: false,
        createdAt: now,
        updatedAt: now,
        lastLoginAt: null,
      };
      state.juniorManagers.push(record);
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: 'MASTER_ADMIN',
        action: 'CREATE_MANAGER',
        details: `Criou Gestor Júnior: ${record.name}`,
      });
      await persistState(state);
      res.status(201).json({
        success: true,
        manager: {
          id: record.id,
          name: record.name,
          active: record.active,
          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
          lastLoginAt: null,
          isOnline: false,
        },
        managers: getPublicManagers(state),
      });
      return;
    }

    if (reqPath === '/api/admin/auth/revoke-all-devices' && method === 'POST') {
      if (!requireMaster()) return;
      state.masterTokenVersion = (state.masterTokenVersion || 1) + 1;
      for (const m of state.juniorManagers) {
        m.tokenVersion = (m.tokenVersion || 1) + 1;
      }
      clearDeviceRememberCookie(req, res);
      const freshSession = createSessionToken({
        role: 'MASTER_ADMIN',
        managerId: adminSession.managerId,
        name: adminSession.name,
        totpVerified: true,
        tokenVersion: state.masterTokenVersion,
      });
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: 'MASTER_ADMIN',
        action: 'REVOKE_ALL_DEVICES',
        details: 'Desligou todos os dispositivos reconhecidos de toda a gerência',
      });
      await persistState(state);
      res.status(200).json({
        success: true,
        token: freshSession.token,
        managers: getPublicManagers(state),
        message: 'Todos os dispositivos reconhecidos foram desligados.',
      });
      return;
    }

    if (reqPath.startsWith('/api/admin/managers/')) {
      if (!requireMaster()) return;
      const rest = reqPath.slice('/api/admin/managers/'.length);
      if (rest.endsWith('/revoke-devices') && method === 'POST') {
        const id = safeDecodeParam(rest.slice(0, -'/revoke-devices'.length));
        const mgr = state.juniorManagers.find((m) => m.id === id);
        if (!mgr) {
          res.status(404).json({ error: 'Gestor não encontrado.' });
          return;
        }
        mgr.tokenVersion = (mgr.tokenVersion || 1) + 1;
        mgr.updatedAt = new Date().toISOString();
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'REVOKE_DEVICES',
          details: `Desligou todos os dispositivos reconhecidos de ${mgr.name}`,
        });
        await persistState(state);
        res.status(200).json({
          success: true,
          managers: getPublicManagers(state),
          message: `Dispositivos de "${mgr.name}" desligados. Será pedida a senha novamente.`,
        });
        return;
      }
      if (rest.endsWith('/passwords') && method === 'PATCH') {
        const id = safeDecodeParam(rest.slice(0, -'/passwords'.length));
        const { layer1, layer2, layer3 } = parseJsonBody(req);
        if (
          !layer1 ||
          !layer2 ||
          !layer3 ||
          String(layer1).length < 4 ||
          String(layer2).length < 4 ||
          String(layer3).length < 4
        ) {
          res.status(400).json({ error: 'As 3 novas senhas são obrigatórias (mínimo 4 caracteres cada).' });
          return;
        }
        const mgr = state.juniorManagers.find((m) => m.id === id);
        if (!mgr) {
          res.status(404).json({ error: 'Gestor não encontrado.' });
          return;
        }
        mgr.layer1Hash = hashPassword(String(layer1));
        mgr.layer2Hash = hashPassword(String(layer2));
        mgr.layer3Hash = hashPassword(String(layer3));
        mgr.isDefault = false;
        mgr.tokenVersion = (mgr.tokenVersion || 1) + 1;
        mgr.updatedAt = new Date().toISOString();
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'ROTATE_PASSWORDS',
          details: `Alterou as 3 camadas de senha de ${mgr.name}`,
        });
        await persistState(state);
        res.status(200).json({
          success: true,
          managers: getPublicManagers(state),
          message: `Senhas de "${mgr.name}" atualizadas com sucesso!`,
        });
        return;
      }

      const id = safeDecodeParam(rest);
      if (method === 'PATCH') {
        const { name, active } = parseJsonBody(req);
        const mgr = state.juniorManagers.find((m) => m.id === id);
        if (!mgr) {
          res.status(404).json({ error: 'Gestor não encontrado.' });
          return;
        }
        if (typeof name === 'string' && name.trim()) mgr.name = name.trim().slice(0, 80);
        if (typeof active === 'boolean') {
          mgr.active = active;
          if (!active) {
            mgr.tokenVersion = (mgr.tokenVersion || 1) + 1;
          }
        }
        mgr.updatedAt = new Date().toISOString();
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'UPDATE_MANAGER',
          details: `${mgr.name} — ${mgr.active ? 'Ativado' : 'Desativado'}`,
        });
        await persistState(state);
        res.status(200).json({ success: true, managers: getPublicManagers(state) });
        return;
      }

      if (method === 'DELETE') {
        if (state.juniorManagers.length <= 1) {
          res.status(400).json({ error: 'Não é possível eliminar o único gestor registado.' });
          return;
        }
        const prev = state.juniorManagers.length;
        state.juniorManagers = state.juniorManagers.filter((m) => m.id !== id);
        if (state.juniorManagers.length === prev) {
          res.status(404).json({ error: 'Gestor não encontrado.' });
          return;
        }
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: 'MASTER_ADMIN',
          action: 'DELETE_MANAGER',
          details: `Removeu gestor (${id})`,
        });
        await persistState(state);
        res.status(200).json({ success: true, managers: getPublicManagers(state) });
        return;
      }
    }

    if (reqPath === '/api/admin/totp/status' && method === 'GET') {
      if (!requireMaster()) return;
      res.status(200).json({
        enabled: state.totp.enabled,
        enabledAt: state.totp.enabledAt,
        hasPendingSetup: Boolean(state.totp.pendingSecret),
      });
      return;
    }

    if (reqPath === '/api/admin/totp/setup' && method === 'POST') {
      if (!requireMaster()) return;
      const secret = generateTotpSecret(20);
      state.totp.pendingSecret = secret;
      await persistState(state);
      const setupToken = createTotpSetupToken(adminSession!.managerId, secret);
      const otpauthUri = buildOtpAuthUri(secret, 'Master Admin Sem Saida', 'Sem Saida Luanda');
      const qrDataUrl = await QRCode.toDataURL(otpauthUri, {
        width: 240,
        margin: 2,
        color: { dark: '#451B38', light: '#FFFFFF' },
      });
      res.status(200).json({ success: true, secret, setupToken, otpauthUri, qrDataUrl });
      return;
    }

    if (reqPath === '/api/admin/totp/confirm' && method === 'POST') {
      if (!requireMaster()) return;
      const { code, setupToken } = parseJsonBody(req);
      const setupTokenSecret = verifyTotpSetupToken(setupToken, adminSession!.managerId);
      const resolvedSecret = setupTokenSecret || state.totp.pendingSecret;
      if (!resolvedSecret) {
        res.status(400).json({ error: 'Nenhuma vinculação pendente. Gere primeiro o QR Code.' });
        return;
      }
      if (!verifyTotpToken(resolvedSecret, String(code || ''))) {
        res.status(400).json({
          error:
            'Código incorreto. Verifique a hora do telemóvel e introduza o código de 6 dígitos atual do Google Authenticator.',
        });
        return;
      }
      if (setupToken) revokedTokens.add(setupToken);
      state.totp.secret = resolvedSecret;
      state.totp.pendingSecret = null;
      state.totp.enabled = true;
      state.totp.enabledAt = new Date().toISOString();
      await persistState(state);
      res.status(200).json({
        success: true,
        enabled: true,
        message: '4ª camada ativada com sucesso para o Master Admin!',
      });
      return;
    }

    if (reqPath === '/api/admin/totp/disable' && method === 'POST') {
      if (!requireMaster()) return;
      const { code } = parseJsonBody(req);
      if (state.totp.enabled && state.totp.secret) {
        if (!verifyTotpToken(state.totp.secret, String(code || ''))) {
          res.status(400).json({
            error:
              'Para desativar a 4ª camada, introduza o código atual de 6 dígitos do Google Authenticator.',
          });
          return;
        }
      }
      state.totp = { enabled: false, secret: null, pendingSecret: null, enabledAt: null };
      await persistState(state);
      res.status(200).json({
        success: true,
        enabled: false,
        message: '4ª camada (Google Authenticator) desativada.',
      });
      return;
    }

    /* ---------- PROTECTED CATALOG MUTATIONS & IMAGE VALIDATION ---------- */
    if (reqPath === '/api/admin/upload-image' && method === 'POST') {
      const { dataUrl } = parseJsonBody(req);
      if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
        res.status(400).json({ error: 'Formato de imagem inválido.' });
        return;
      }
      const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
      if (!match) {
        res.status(400).json({ error: 'Apenas imagens PNG, JPG, WEBP ou GIF são permitidas.' });
        return;
      }
      const byteLen = Math.floor((match[2].length * 3) / 4);
      if (byteLen > 4 * 1024 * 1024) {
        res.status(400).json({ error: 'A imagem excede o limite máximo permitido.' });
        return;
      }
      res.status(200).json({ success: true, url: dataUrl });
      return;
    }

    if (reqPath === '/api/admin/products' && method === 'POST') {
      const product = parseJsonBody(req);
      if (!product?.id || !product?.name) {
        res.status(400).json({ error: 'Dados do produto inválidos.' });
        return;
      }
      if (product.mainImage && !isSafeImageUrl(product.mainImage)) {
        res.status(400).json({ error: 'URL da imagem principal inválida.' });
        return;
      }
      if (Array.isArray(product.gallery) && product.gallery.some((img: unknown) => img && !isSafeImageUrl(img))) {
        res.status(400).json({ error: 'Uma ou mais imagens da galeria são inválidas.' });
        return;
      }
      const now = new Date().toISOString();
      const baseSlug =
        String(product.slug || product.name || '')
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '') || 'produto';
      const slugConflict = state.products.some(
        (p) => p.id !== product.id && String(p.slug || '').toLowerCase() === baseSlug
      );
      const uniqueSlug = slugConflict
        ? `${baseSlug}-${String(product.id).replace(/[^a-z0-9]/gi, '').slice(-4).toLowerCase() || Date.now().toString().slice(-4)}`
        : baseSlug;
      const original = Number(product.originalPrice) || Number(product.currentPrice) || 0;
      const current = Number(product.currentPrice) || 0;
      const discount = original > current ? Math.round(((original - current) / original) * 100) : 0;
      const cleanGallery = Array.isArray(product.gallery)
        ? product.gallery.filter((img: unknown): img is string => typeof img === 'string' && img.trim().length > 0)
        : [];
      const cleanProduct = {
        ...product,
        slug: uniqueSlug,
        sku: String(product.sku || '').trim(),
        description: String(product.description || product.name || '').trim(),
        gallery: cleanGallery.length > 0 ? cleanGallery : product.mainImage ? [product.mainImage] : [],
        currentPrice: Math.max(0, current),
        originalPrice: Math.max(0, original),
        discountPercentage: discount > 0 ? discount : undefined,
        isPromo: Boolean(product.isPromo) || discount > 0,
        updatedAt: now,
        createdAt: product.createdAt || now,
      };
      const idx = state.products.findIndex((p) => p.id === cleanProduct.id);
      if (idx >= 0) state.products[idx] = cleanProduct;
      else state.products.unshift(cleanProduct);
      await persistState(state, `PRODUCT_UPSERT:${cleanProduct.id}`);
      res.status(200).json({ success: true, products: state.products, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath === '/api/admin/products/reset' && method === 'POST') {
      state.products = JSON.parse(JSON.stringify(SEED_PRODUCTS));
      await persistState(state, 'PRODUCT_RESET');
      res.status(200).json({ success: true, products: state.products, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath.startsWith('/api/admin/products/')) {
      const rest = reqPath.slice('/api/admin/products/'.length);
      if (rest.endsWith('/price') && method === 'PATCH') {
        const id = safeDecodeParam(rest.slice(0, -'/price'.length));
        const { currentPrice, originalPrice } = parseJsonBody(req);
        const idx = state.products.findIndex((p) => p.id === id);
        if (idx >= 0) {
          const p = state.products[idx];
          const current = Math.max(0, Number(currentPrice));
          const original =
            originalPrice !== undefined ? Math.max(0, Number(originalPrice)) : p.originalPrice;
          const discount =
            original > current ? Math.round(((original - current) / original) * 100) : 0;
          state.products[idx] = {
            ...p,
            currentPrice: current,
            originalPrice: original,
            discountPercentage: discount > 0 ? discount : undefined,
            isPromo: discount > 0,
            updatedAt: new Date().toISOString(),
          };
          await persistState(state, `PRODUCT_PRICE:${id}`);
        }
        res.status(200).json({ success: true, products: state.products, version: state.version, updatedAt: state.updatedAt });
        return;
      }

      if (method === 'DELETE') {
        const id = safeDecodeParam(rest);
        state.products = state.products.filter((p) => p.id !== id);
        await persistState(state, `PRODUCT_DELETE:${id}`);
        res.status(200).json({ success: true, products: state.products, version: state.version, updatedAt: state.updatedAt });
        return;
      }
    }

    if (reqPath === '/api/admin/banners' && method === 'POST') {
      const banner = parseJsonBody(req);
      if (!banner?.id || !banner?.title) {
        res.status(400).json({ error: 'Dados do banner inválidos.' });
        return;
      }
      if (banner.imageUrl && !isSafeImageUrl(banner.imageUrl)) {
        res.status(400).json({ error: 'URL da imagem do banner inválido.' });
        return;
      }
      if (banner.linkUrl && !isSafeLinkUrl(banner.linkUrl)) {
        res.status(400).json({ error: 'Link do banner inválido.' });
        return;
      }
      const idx = state.banners.findIndex((b) => b.id === banner.id);
      if (idx >= 0) state.banners[idx] = banner;
      else state.banners.unshift(banner);
      await persistState(state, `BANNER_UPSERT:${banner.id}`);
      res.status(200).json({ success: true, banners: state.banners, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath.startsWith('/api/admin/banners/') && method === 'DELETE') {
      const id = safeDecodeParam(reqPath.slice('/api/admin/banners/'.length));
      state.banners = state.banners.filter((b) => b.id !== id);
      await persistState(state, `BANNER_DELETE:${id}`);
      res.status(200).json({ success: true, banners: state.banners, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath === '/api/admin/videos' && method === 'POST') {
      const video = parseJsonBody(req);
      if (!video?.id || !video?.title || !video?.videoUrl) {
        res.status(400).json({ error: 'Dados do vídeo inválidos (título e link obrigatórios).' });
        return;
      }
      const rawUrl = String(video.videoUrl).trim();
      const isHttpUrl = /^https?:\/\//i.test(rawUrl);
      const isLocalPath = rawUrl.startsWith('/uploads/');
      const isDataVideo = rawUrl.startsWith('data:video/');
      if (!isHttpUrl && !isLocalPath && !isDataVideo) {
        res.status(400).json({ error: 'Link de vídeo inválido. Use YouTube, TikTok, Instagram, Facebook, Vimeo ou MP4.' });
        return;
      }
      if (isDataVideo && rawUrl.length > 2_800_000) {
        res.status(400).json({ error: 'Vídeo demasiado grande para base web. Use link do YouTube, TikTok, Instagram ou Facebook.' });
        return;
      }
      const cleanVideo = {
        ...video,
        title: String(video.title).trim().slice(0, 200),
        videoUrl: rawUrl,
        updatedAt: new Date().toISOString(),
        createdAt: video.createdAt || new Date().toISOString(),
      };
      const idx = state.videos.findIndex((v) => v.id === cleanVideo.id);
      if (idx >= 0) state.videos[idx] = cleanVideo;
      else state.videos.unshift(cleanVideo);
      await persistState(state, `VIDEO_UPSERT:${cleanVideo.id}`);
      res.status(200).json({ success: true, videos: state.videos, version: state.version, updatedAt: state.updatedAt, persistent: isPersistent });
      return;
    }

    if (reqPath === '/api/admin/push-catalog' && method === 'POST') {
      const payload = parseJsonBody(req);
      if (Array.isArray(payload.products) && payload.products.length > 0) {
        state.products = payload.products;
      }
      if (Array.isArray(payload.banners)) {
        state.banners = payload.banners;
      }
      if (Array.isArray(payload.videos)) {
        state.videos = payload.videos;
      }
      if (Array.isArray(payload.campaigns)) {
        state.campaigns = payload.campaigns;
      }
      if (Array.isArray(payload.deliveryZones) && payload.deliveryZones.length > 0) {
        state.deliveryZones = payload.deliveryZones;
      }
      if (payload.customLogo !== undefined) {
        state.customLogo = payload.customLogo || null;
      }
      if (Array.isArray(payload.bankDetails)) {
        state.bankDetails = payload.bankDetails;
      }
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: adminSession.role,
        action: 'PUSH_FULL_CATALOG',
        details: `Sincronizou catálogo completo (${state.products.length} produtos, ${state.videos.length} vídeos)`,
      });
      await persistState(state, 'PUSH_FULL_CATALOG');
      res.status(200).json({
        success: true,
        persistent: isPersistent,
        engine: cfg.kind,
        version: state.version,
        updatedAt: state.updatedAt,
        counts: {
          products: state.products.length,
          banners: state.banners.length,
          videos: state.videos.length,
          campaigns: state.campaigns.length,
          deliveryZones: state.deliveryZones.length,
        },
      });
      return;
    }

    if (reqPath.startsWith('/api/admin/videos/') && method === 'DELETE') {
      const id = safeDecodeParam(reqPath.slice('/api/admin/videos/'.length));
      state.videos = state.videos.filter((v) => v.id !== id);
      await persistState(state, `VIDEO_DELETE:${id}`);
      res.status(200).json({ success: true, videos: state.videos, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath === '/api/admin/campaigns' && method === 'POST') {
      const campaign = parseJsonBody(req);
      if (!campaign?.id || !campaign?.title || !campaign?.marqueeText) {
        res.status(400).json({ error: 'Título e texto animado da campanha são obrigatórios.' });
        return;
      }
      if (campaign.mediaType === 'image' && campaign.mediaUrl && !isSafeImageUrl(campaign.mediaUrl)) {
        res.status(400).json({ error: 'URL da imagem da campanha inválida.' });
        return;
      }
      if (campaign.linkUrl && !isSafeLinkUrl(campaign.linkUrl)) {
        res.status(400).json({ error: 'Link da campanha inválido.' });
        return;
      }
      const now = new Date().toISOString();
      const clean = {
        ...campaign,
        title: String(campaign.title || '').trim().slice(0, 120),
        marqueeText: String(campaign.marqueeText || '').trim().slice(0, 500),
        updatedAt: now,
        createdAt: campaign.createdAt || now,
      };
      const idx = state.campaigns.findIndex((c) => c.id === clean.id);
      if (idx >= 0) state.campaigns[idx] = clean;
      else state.campaigns.unshift(clean);
      await persistState(state, `CAMPAIGN_UPSERT:${clean.id}`);
      res.status(200).json({ success: true, campaigns: state.campaigns, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath.startsWith('/api/admin/campaigns/') && method === 'DELETE') {
      const id = safeDecodeParam(reqPath.slice('/api/admin/campaigns/'.length));
      state.campaigns = state.campaigns.filter((c) => c.id !== id);
      await persistState(state, `CAMPAIGN_DELETE:${id}`);
      res.status(200).json({ success: true, campaigns: state.campaigns, version: state.version, updatedAt: state.updatedAt });
      return;
    }

    if (reqPath === '/api/admin/delivery-zones' && method === 'POST') {
      const zone = parseJsonBody(req);
      if (!zone?.id || !zone?.name) {
        res.status(400).json({ error: 'Dados da zona de entrega inválidos.' });
        return;
      }
      const idx = state.deliveryZones.findIndex((z) => z.id === zone.id);
      if (idx >= 0) state.deliveryZones[idx] = zone;
      else state.deliveryZones.push(zone);
      await persistState(state, `DELIVERY_ZONE_UPSERT:${zone.id}`);
      res.status(200).json({
        success: true,
        deliveryZones: state.deliveryZones,
        version: state.version,
        updatedAt: state.updatedAt,
      });
      return;
    }

    if (reqPath === '/api/admin/delivery-zones/reset' && method === 'POST') {
      state.deliveryZones = JSON.parse(JSON.stringify(SEED_DELIVERY_ZONES));
      await persistState(state, 'DELIVERY_ZONE_RESET');
      res.status(200).json({
        success: true,
        deliveryZones: state.deliveryZones,
        version: state.version,
        updatedAt: state.updatedAt,
      });
      return;
    }

    if (reqPath.startsWith('/api/admin/delivery-zones/') && method === 'DELETE') {
      const id = safeDecodeParam(reqPath.slice('/api/admin/delivery-zones/'.length));
      state.deliveryZones = state.deliveryZones.filter((z) => z.id !== id);
      await persistState(state, `DELIVERY_ZONE_DELETE:${id}`);
      res.status(200).json({
        success: true,
        deliveryZones: state.deliveryZones,
        version: state.version,
        updatedAt: state.updatedAt,
      });
      return;
    }

    if (reqPath === '/api/admin/logo' && method === 'POST') {
      const { logoUrl } = parseJsonBody(req);
      if (logoUrl !== null && !isSafeImageUrl(logoUrl)) {
        res.status(400).json({ error: 'URL de logotipo inválido.' });
        return;
      }
      state.customLogo = logoUrl || null;
      await persistState(state, 'LOGO_UPDATE');
      res.status(200).json({
        success: true,
        customLogo: state.customLogo,
        version: state.version,
        updatedAt: state.updatedAt,
      });
      return;
    }

    if (reqPath === '/api/admin/bank-details' && method === 'POST') {
      const { bankDetails } = parseJsonBody(req);
      if (!Array.isArray(bankDetails)) {
        res.status(400).json({ error: 'Lista de contas bancárias inválida.' });
        return;
      }
      state.bankDetails = bankDetails;
      await persistState(state, 'BANK_DETAILS_UPDATE');
      res.status(200).json({
        success: true,
        bankDetails: state.bankDetails,
        version: state.version,
        updatedAt: state.updatedAt,
      });
      return;
    }

    /* ---------- PROTECTED ADMIN ORDERS ---------- */
    if (reqPath === '/api/admin/orders' && method === 'GET') {
      res.status(200).json({ orders: state.orders });
      return;
    }

    if (reqPath.startsWith('/api/admin/orders/')) {
      const rest = reqPath.slice('/api/admin/orders/'.length);
      if (rest.endsWith('/approve') && method === 'POST') {
        const orderId = safeDecodeParam(rest.slice(0, -'/approve'.length));
        const idx = state.orders.findIndex((o) => o.id === orderId || o.orderNumber === orderId);
        if (idx < 0) {
          res.status(404).json({ error: 'Encomenda não encontrada.' });
          return;
        }
        const order = state.orders[idx];
        if (!order.approved) {
          state.invoiceSequence += 1;
          const year = new Date().getFullYear();
          const seq = String(state.invoiceSequence).padStart(5, '0');
          const invoiceNumber = `FT-${year}-${seq}`;
          const receiptNumber = `RC-${year}-${seq}`;
          order.approved = true;
          order.invoiceNumber = invoiceNumber;
          order.receiptNumber = receiptNumber;
          order.approvedAt = new Date().toISOString();
          order.approvedBy = adminSession.name || 'Gerência Sem Saída';
          order.verificationHash = generateDocumentVerificationHash(
            order.orderNumber,
            invoiceNumber,
            receiptNumber,
            order.total
          );
          if (order.status === 'PENDENTE' || order.status === 'CANCELADO') {
            order.status = 'EM_PREPARACAO';
          }
          state.orders[idx] = order;
          await persistState(state, `ORDER_APPROVE:${order.orderNumber}`);
        }
        res.status(200).json({
          success: true,
          order,
          message: `Venda aprovada! Fatura ${order.invoiceNumber} e Recibo ${order.receiptNumber} emitidos.`,
        });
        return;
      }

      if (rest.endsWith('/status') && method === 'PATCH') {
        const orderId = safeDecodeParam(rest.slice(0, -'/status'.length));
        const { status } = parseJsonBody(req);
        const allowed = ['PENDENTE', 'EM_PREPARACAO', 'A_CAMINHO', 'ENTREGUE', 'CANCELADO'];
        if (!allowed.includes(status)) {
          res.status(400).json({ error: 'Estado de pedido inválido.' });
          return;
        }
        const idx = state.orders.findIndex((o) => o.id === orderId || o.orderNumber === orderId);
        if (idx < 0) {
          res.status(404).json({ error: 'Encomenda não encontrada.' });
          return;
        }
        state.orders[idx].status = status;
        await persistState(state, `ORDER_STATUS:${state.orders[idx].orderNumber}`);
        res.status(200).json({ success: true, order: state.orders[idx] });
        return;
      }

      if (method === 'DELETE') {
        const orderId = safeDecodeParam(rest);
        const prevLen = state.orders.length;
        state.orders = state.orders.filter((o) => o.id !== orderId && o.orderNumber !== orderId);
        if (state.orders.length === prevLen) {
          res.status(404).json({ error: 'Encomenda não encontrada.' });
          return;
        }
        await persistState(state, `ORDER_DELETE:${orderId}`);
        res.status(200).json({ success: true });
        return;
      }
    }

    /* ---------- PROTECTED ADMIN: FECHO DO DIA (DAILY CLOSING & RECONCILIATION) ---------- */
    if (reqPath === '/api/admin/daily-closings/preview' && method === 'GET') {
      const rawDate =
        typeof req.query?.date === 'string' ? req.query.date.trim() : '';
      const targetDate = rawDate || getTodayLuandaDate();
      if (!isValidBusinessDate(targetDate)) {
        res.status(400).json({ error: 'Formato de data inválido. Utilize AAAA-MM-DD.' });
        return;
      }
      const existing = state.dailyClosings.find((c) => c.businessDate === targetDate) || null;
      const preview = computeDailyClosingPreview(
        state.orders,
        targetDate,
        existing,
        state.dailyClosings
      );
      res.status(200).json({ success: true, todayLuanda: getTodayLuandaDate(), preview });
      return;
    }

    if (reqPath === '/api/admin/daily-closings' && method === 'GET') {
      const fromDate = typeof req.query?.from === 'string' ? req.query.from.trim() : undefined;
      const toDate = typeof req.query?.to === 'string' ? req.query.to.trim() : undefined;
      const filtered = [...state.dailyClosings]
        .filter((c) => {
          if (fromDate && isValidBusinessDate(fromDate) && c.businessDate < fromDate) return false;
          if (toDate && isValidBusinessDate(toDate) && c.businessDate > toDate) return false;
          return true;
        })
        .sort((a, b) => b.businessDate.localeCompare(a.businessDate))
        .map((closing) => ({
          ...closing,
          reconciliation: computeDailyClosingReconciliation(state.orders, closing),
        }));
      res.status(200).json({
        success: true,
        todayLuanda: getTodayLuandaDate(),
        closings: filtered,
      });
      return;
    }

    if (reqPath === '/api/admin/daily-closings' && method === 'POST') {
      const body = parseJsonBody(req);
      const businessDate = String(body?.businessDate || '').trim();
      const notes = typeof body?.notes === 'string' ? body.notes : undefined;
      if (!isValidBusinessDate(businessDate)) {
        res.status(400).json({ error: 'Data de fecho inválida. Utilize o formato AAAA-MM-DD.' });
        return;
      }
      const today = getTodayLuandaDate();
      if (businessDate > today) {
        res.status(400).json({
          error: `Não é possível confirmar o fecho de uma data futura (${businessDate}).`,
        });
        return;
      }
      if (state.dailyClosings.some((c) => c.businessDate === businessDate)) {
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: adminSession.role,
          action: 'DAILY_CLOSING_DUPLICATE_BLOCKED',
          details: `Tentativa bloqueada de fecho duplicado para ${businessDate}`,
        });
        await persistState(state);
        res.status(409).json({
          error: `O dia ${businessDate} já foi encerrado e selado. Não são permitidos fechos duplicados.`,
        });
        return;
      }
      if (adminSession.role !== 'MASTER_ADMIN' && businessDate !== today) {
        addAuditLog(state, {
          managerId: adminSession.managerId,
          managerName: adminSession.name,
          role: adminSession.role,
          action: 'DAILY_CLOSING_PERMISSION_DENIED',
          details: `Gestor Júnior tentou fechar data retroativa (${businessDate}) sem autorização Master Admin`,
        });
        await persistState(state);
        res.status(403).json({
          error: 'Apenas o Master Admin pode confirmar o fecho retroativo de dias anteriores.',
        });
        return;
      }

      const actor = {
        managerId: adminSession.managerId,
        name: adminSession.name,
        role: adminSession.role,
      };
      const snapshot = buildDailyClosingSnapshotPayload(state.orders, businessDate, actor, notes);
      const id = `close_${businessDate}`;
      const closedAt = new Date().toISOString();
      const integrityHash = generateDailyClosingIntegrityHash({
        id,
        businessDate,
        totalOrders: snapshot.totalOrders,
        grossSalesTotal: snapshot.grossSalesTotal,
        totalReceived: snapshot.totalReceived,
        totalPendingPayment: snapshot.totalPendingPayment,
        closedAt,
        closedByManagerId: actor.managerId,
      });

      const record: DailyClosingRecord = {
        ...snapshot,
        id,
        closedAt,
        integrityHash,
        locked: true,
      };

      state.dailyClosings.unshift(record);
      state.dailyClosings.sort((a, b) => b.businessDate.localeCompare(a.businessDate));
      addAuditLog(state, {
        managerId: actor.managerId,
        managerName: actor.name,
        role: actor.role,
        action: 'DAILY_CLOSING_CONFIRMED',
        details: `Fecho confirmado para ${businessDate} (${record.totalOrders} pedidos | Bruto: ${record.grossSalesTotal} Kz | Recebido: ${record.totalReceived} Kz | Pendente: ${record.totalPendingPayment} Kz)`,
      });
      await persistState(state);

      const preview = computeDailyClosingPreview(
        state.orders,
        businessDate,
        record,
        state.dailyClosings
      );
      res.status(201).json({
        success: true,
        closing: record,
        preview,
        message: `Fecho do dia ${record.businessDate} confirmado e selado com sucesso!`,
      });
      return;
    }

    if (
      (reqPath === '/api/admin/daily-closings' || reqPath.startsWith('/api/admin/daily-closings/')) &&
      method !== 'GET' &&
      method !== 'POST'
    ) {
      addAuditLog(state, {
        managerId: adminSession.managerId,
        managerName: adminSession.name,
        role: adminSession.role,
        action: 'DAILY_CLOSING_TAMPER_BLOCKED',
        details: `Tentativa bloqueada (${method}) de alteração/eliminação retroativa no fecho "${reqPath}"`,
      });
      await persistState(state);
      res.status(403).json({
        error:
          'Fechos do dia confirmados são imutáveis para proteção contabilística contra alterações ou eliminações retroativas.',
      });
      return;
    }

    res.status(404).json({ error: `Endpoint não encontrado: ${method} ${reqPath}` });
  } catch (err: any) {
    console.error('[Vercel Store API] Error:', err?.message || err);
    res.status(500).json({ error: 'Erro interno ao processar operação no servidor.' });
  }
}
