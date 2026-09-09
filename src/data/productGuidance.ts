import { Product, ProductCategory, TroubleshootingTip } from '../types';

export interface CategoryGuidance {
  category: ProductCategory;
  categoryName: string;
  defaultUsage: string[];
  defaultTroubleshooting: TroubleshootingTip[];
  careInstructions: string[];
  faqSuggestions: string[];
}

export const CATEGORY_GUIDANCE: Record<ProductCategory, CategoryGuidance> = {
  'material-escolar': {
    category: 'material-escolar',
    categoryName: 'Material Escolar',
    defaultUsage: [
      'Organize o material por disciplinas ou rotina de estudo no início do trimestre.',
      'Ajuste as duas alças da mochila de forma simétrica para que fique junto às costas e não force a coluna.',
      'Guarde canetas e marcadores sempre com a tampa bem fechada na horizontal ou apontados para baixo.',
      'Para calculadoras científicas, consulte o modo correto (DEG para graus normais e RAD para radianos) antes de resolver testes.',
      'Utilize capas protetoras nos cadernos para evitar cantos dobrados durante o transporte na mochila.',
    ],
    defaultTroubleshooting: [
      {
        problem: 'Caneta esferográfica ou de gel falhando ou não escrevendo',
        solution: 'Aqueça suavemente a ponta esfregando sobre a palma da mão ou risque em círculos num papel áspero. Verifique se há bolha de ar soprando suavemente pela extremidade oposta.',
      },
      {
        problem: 'Calculadora científica apresentando "Syntax ERROR" ou "Math ERROR"',
        solution: 'Pressione a tecla [AC] para limpar a tela. Se o erro persistir, faça o reset de fábrica pressionando [SHIFT] + [9] (CLR) -> [3] (All) -> [=] (Yes). Verifique se a bateria não está fraca.',
      },
      {
        problem: 'Fecho éclair do estojo ou da mochila emperrado ou abrindo sozinho',
        solution: 'Passe a ponta de um lápis de grafite macio ou um pouco de sabão seco nos dentes do fecho e deslize suavemente para frente e para trás. Nunca force para não partir o cursor.',
      },
      {
        problem: 'Pontas de lápis de cor quebrando com facilidade ao afiar',
        solution: 'Use um afia/apontador de lâmina afiada de metal. Gire o afia em vez de girar o lápis e afie num ângulo reto constante.',
      },
    ],
    careInstructions: [
      'Evite deixar cadernos e mochilas expostos ao sol quente de Luanda para não desbotar as estampas.',
      'Limpe estojos e mochilas com pano húmido e sabão neutro, deixando secar à sombra em local ventilado.',
      'Retire as pilhas de calculadoras se for guardar durante as férias escolares.',
    ],
    faqSuggestions: [
      'Como resolver o erro Syntax ERROR na calculadora?',
      'Como destravar o fecho da mochila?',
      'Como afiar lápis de cor sem partir a mina?',
      'Qual a melhor forma de organizar o estojo escolar?',
    ],
  },
  'material-escritorio': {
    category: 'material-escritorio',
    categoryName: 'Material de Escritório',
    defaultUsage: [
      'Guarde as resmas de papel em local seco e plano, abrindo apenas a embalagem que estiver em uso imediato.',
      'Antes de colocar o papel na bandeja da impressora, folheie o bloco com os dedos para separar as folhas e evitar estática.',
      'Ao agrafar blocos espessos, alinhe bem os papéis e pressione o agrafador com firmeza contínua até o fundo.',
      'Para quadros brancos magnéticos, utilize exclusivamente marcadores específicos para lousa branca e apague periodicamente com pano levemente humedecido em álcool 70% para renovar o brilho.',
    ],
    defaultTroubleshooting: [
      {
        problem: 'Papel encravando frequentemente na impressora ou copiadora',
        solution: 'O papel pode ter absorvido a humidade do ar de Luanda. Retire as folhas da bandeja, folheie-as como um leque para retirar a eletricidade estática e recarregue apenas a quantidade necessária. Mantenha a resma no pacote original bem fechado.',
      },
      {
        problem: 'Agrafador travou com um agrafo dobrado dentro do bico',
        solution: 'Abra o compartimento de carga puxando a mola para trás. Com auxílio de um clipe desdobrado ou ponta de tesoura, remova o agrafo entalado. Verifique se o tamanho do agrafo (ex: 24/6 ou 26/6) é o correto para o modelo.',
      },
      {
        problem: 'Quadro branco com manchas ou marcas antigas que não saem com o apagador',
        solution: 'Não use esfregões abrasivos. Escreva por cima das manchas velhas com um marcador novo de quadro branco e apague imediatamente. Em seguida, passe um pano de microfibra com algumas gotas de álcool.',
      },
      {
        problem: 'Mecanismo de alavanca do dossier de arquivo solto ou desalinhado',
        solution: 'Certifique-se de que o fecho da alavanca encaixa no batente metálico central. Aperte suavemente os anéis para que se encaixem perfeitamente nas guias de perfuração.',
      },
    ],
    careInstructions: [
      'Guarde pastas e dossiers na vertical em prateleiras firmes para evitar empeno.',
      'Proteja organizadores metálicos de poeiras limpando-os quinzenalmente com pano macio e seco.',
      'Nunca use marcadores permanentes (tipo pilot/marcador de CD) no quadro branco magnético.',
    ],
    faqSuggestions: [
      'Por que a folha encrava na impressora e como evitar?',
      'Como limpar manchas difíceis do quadro branco?',
      'Como desentupir agrafos presos no agrafador?',
      'Quantas folhas cabem num dossier de alavanca 7.5cm?',
    ],
  },
  plasticos: {
    category: 'plasticos',
    categoryName: 'Plásticos e Utilidades',
    defaultUsage: [
      'Lave os potes e bacias plásticas com água e esponja macia antes do primeiro uso.',
      'Ao usar recipientes no micro-ondas, destrave ou retire completamente a tampa para liberar a pressão do vapor.',
      'Ao empilhar caixas organizadoras, posicione as caixas com itens mais pesados na base e as mais leves em cima.',
      'Distribua as roupas uniformemente nos cabides reforçados para manter o alinhamento das costuras.',
    ],
    defaultTroubleshooting: [
      {
        problem: 'Pote plástico com cheiro forte de alimentos ou manchas de molho',
        solution: 'Deixe de molho por 30 minutos numa solução de água morna com 2 colheres de bicarbonato de sódio ou algumas gotas de vinagre branco. Lave normalmente com detergente neutro e seque ao sol.',
      },
      {
        problem: 'Tampa plástica ou travas difíceis de fechar ou vedar',
        solution: 'Se a tampa estiver rígida pelo frio do frigorífico, deixe atingir a temperatura ambiente ou passe água morna por 10 segundos para restaurar a flexibilidade do polipropileno.',
      },
      {
        problem: 'Gaveteiro plástico com gavetas emperradas ou pesadas ao deslizar',
        solution: 'Retire a gaveta e limpe as calhas laterais de poeira e areia. Aplique uma leve camada de sabão em barra seco ou vaselina nas calhas plásticas para que corram suavemente.',
      },
      {
        problem: 'Caixa organizadora com tampa com racha ou pressão excessiva',
        solution: 'Nunca ultrapasse o limite de altura do conteúdo. O peso deve ser distribuído horizontalmente e não focado num só ponto da tampa.',
      },
    ],
    careInstructions: [
      'Nunca use esponjas de aço ou produtos abrasivos em plásticos translúcidos para não riscar nem tornar o plástico fosco.',
      'Evite deixar bacias e baldes debaixo de sol escaldante constante para não ressecar a resina plástica.',
      'Livre de BPA: os nossos potes podem ir com segurança ao congelador e ao micro-ondas sem libertar toxinas.',
    ],
    faqSuggestions: [
      'Os potes herméticos podem ir ao micro-ondas e congelador?',
      'Como tirar cheiro forte e gordura de potes plásticos?',
      'Como fazer as gavetas do gaveteiro correrem sem travar?',
      'Qual o peso suportado pela caixa organizadora de 50L?',
    ],
  },
  eletrodomesticos: {
    category: 'eletrodomesticos',
    categoryName: 'Eletrodomésticos',
    defaultUsage: [
      'Verifique sempre a voltagem da tomada antes de ligar o aparelho (tensão padrão em Angola é de 220V).',
      'Instale aparelhos térmicos (fogões, fornos, micro-ondas) em superfícies niveladas e com folga de pelo menos 10cm nas laterais para ventilação.',
      'Utilize preferencialmente um estabilizador de tensão ou protetor contra picos de energia para prolongar a vida útil dos motores e placas.',
    ],
    defaultTroubleshooting: [
      {
        problem: 'Aparelho não liga ou desliga repentinamente',
        solution: 'Verifique se o disjuntor do quadro elétrico disparou ou se a tomada tem corrente com outro aparelho. Em Luanda, quebras momentâneas de energia podem ativar o protetor térmico do motor; aguarde 20 minutos com o aparelho fora da tomada e religue.',
      },
      {
        problem: 'Micro-ondas liga o prato mas não aquece os alimentos',
        solution: 'Verifique se não está no modo de demonstração (Demo) ou se a tensão da rede elétrica caiu abaixo de 200V. Nunca use utensílios metálicos ou folhas de alumínio no interior.',
      },
      {
        problem: 'Chama do fogão saindo amarelada e sujando as panelas',
        solution: 'A chama amarela indica combustão incompleta por gordura ou sujidade no espalhador. Desligue o gás, aguarde arrefecer, retire os queimadores e desobstrua os furos com uma agulha fina.',
      },
    ],
    careInstructions: [
      'Desligue sempre o cabo da tomada antes de fazer a higienização.',
      'Limpe o inox apenas com sabão neutro e pano de microfibra, secando de imediato para evitar manchas de água.',
    ],
    faqSuggestions: [
      'Qual a voltagem correta para usar em Luanda?',
      'O que fazer se a chama do fogão estiver amarelada?',
      'Como limpar o interior do micro-ondas sem estragar?',
    ],
  },
  'utensilios-cozinha': {
    category: 'utensilios-cozinha',
    categoryName: 'Utensílios de Cozinha',
    defaultUsage: [
      'Antes do primeiro uso de panelas antiaderentes, faça a cura: unte com uma gota de óleo e aqueça em fogo brando por 2 minutos, lave com esponja macia.',
      'Utilize apenas colheres e espátulas de silicone, madeira ou nylon para não riscar o revestimento de teflon.',
      'Cozinhe sempre em fogo baixo a médio; o fogo alto queima o revestimento e reduz a vida útil da panela.',
    ],
    defaultTroubleshooting: [
      {
        problem: 'Comida grudando na panela antiaderente',
        solution: 'A panela pode ter acumulado micro-resíduos de gordura queimada. Ferva água com 1 colher de vinagre de maçã e 1 de bicarbonato de sódio na panela por 5 minutos. Lave com esponja macia e refaça a cura com um pingo de óleo.',
      },
      {
        problem: 'Facas de corte perdendo o fio rapidamente',
        solution: 'Nunca corte sobre pratos de louça, bancadas de granito ou vidro. Use sempre tábuas de corte de polietileno ou madeira, e afie com chaira ou afiador cerâmico mantendo um ângulo de 20 graus.',
      },
      {
        problem: 'Faqueiro ou panelas de inox ficando com manchas esbranquiçadas ou arco-íris',
        solution: 'Manchas minerais causadas pelo sal e cloro da água da torneira saem facilmente esfregando um pano embebido em sumo de limão ou vinagre branco.',
      },
    ],
    careInstructions: [
      'Nunca coloque uma panela quente diretamente em água fria (o choque térmico deforma o fundo e descasca o antiaderente).',
      'Lave e seque as facas imediatamente após o uso para evitar oxidação.',
    ],
    faqSuggestions: [
      'Como fazer a cura da panela antiaderente nova?',
      'Como tirar manchas de queimado sem estragar o teflon?',
      'Qual a tábua ideal para não cegar facas de chef?',
    ],
  },
  'pequenos-eletronicos': {
    category: 'pequenos-eletronicos',
    categoryName: 'Pequenos Eletrónicos',
    defaultUsage: [
      'Faça uma carga inicial completa de 3 a 4 horas em dispositivos de bateria recarregável antes do primeiro uso.',
      'Em colunas de som Bluetooth e fones TWS, certifique-se de que a distância para o telemóvel não ultrapassa 10 metros sem barreiras.',
      'No ferro a vapor, utilize água limpa filtrada para prevenir acúmulo de calcário nas saídas de vapor.',
    ],
    defaultTroubleshooting: [
      {
        problem: 'Fones de ouvido Bluetooth (TWS) não sincronizam entre si ou toca só um lado',
        solution: 'Coloque ambos os fones dentro da caixa de carga. Desative o Bluetooth do telemóvel e esqueça o dispositivo ("Esquecer este dispositivo"). Pressione o botão dos fones por 10 segundos até piscarem para reiniciar a sincronização.',
      },
      {
        problem: 'Ferro a vapor parou de soltar vapor ou está pingando água na roupa',
        solution: 'O ferro só gera vapor quando atinge a temperatura máxima indicada para algodão/linho. Se a temperatura estiver baixa, a água não evapora e goteja. Aumente o termostato e use a função autolimpeza com vinagre para desentupir as saídas.',
      },
      {
        problem: 'Coluna de som desliga sozinha ou falha o áudio',
        solution: 'Bateria fraca ou interferência de outros sinais Wi-Fi. Recarregue a bateria com um carregador de 5V/2A e aproxime a coluna do telemóvel.',
      },
    ],
    careInstructions: [
      'Guarde os fones na caixa de carregamento quando não estiver usando.',
      'Esvazie sempre o reservatório de água do ferro elétrico antes de guardá-lo.',
      'Evite utilizar carregadores ultra-rápidos não compatíveis que possam sobreaquecer baterias pequenas.',
    ],
    faqSuggestions: [
      'Como resetar e sincronizar os dois lados do fone Bluetooth?',
      'Por que o ferro a vapor está a pingar água na roupa?',
      'Como fazer a bateria da coluna Bluetooth durar mais?',
    ],
  },
  'malas-acessorios': {
    category: 'malas-acessorios',
    categoryName: 'Malas e Acessórios',
    defaultUsage: [
      'Distribua as peças mais pesadas no fundo da mala (próximo às rodas) para dar equilíbrio e estabilidade ao puxar.',
      'Defina o código de segurança do cadeado de 3 dígitos com a mala aberta e anote a combinação no telemóvel.',
      'Puxe a mala inclinada apenas em modelos de 2 rodas. Em modelos de 4 rodas 360°, role a mala na vertical para preservar as rodas.',
    ],
    defaultTroubleshooting: [
      {
        problem: 'Esqueci o código de 3 dígitos da mala ou o cadeado não abre',
        solution: 'Mantenha a calma: com uma boa iluminação ou lanterna do telemóvel, olhe para a lateral dos discos numéricos. Gire cada disco até ver uma pequena ranhura ou corte metálico por baixo de cada número. Quando alinhar as 3 ranhuras, gire todos os discos 2 posições para a direita para encontrar o código mestre.',
      },
      {
        problem: 'Rodízio 360° da mala emperrado ou fazendo barulho ao girar',
        solution: 'Fios, cabelos e poeira costumam prender no eixo das rodas. Remova detritos com uma pinça e aplique uma gota de lubrificante em spray (tipo silicone ou WD-40) no eixo central da roda.',
      },
      {
        problem: 'Puxador telescópico de alumínio travou no meio do caminho',
        solution: 'Pressione com firmeza o botão superior da pega enquanto empurra a haste totalmente para baixo e depois puxe para cima num movimento contínuo para rearmar o pino de mola.',
      },
    ],
    careInstructions: [
      'Limpe a carcaça de ABS ou policarbonato com pano macio e detergente neutro. Nunca use diluentes ou acetona.',
      'Guarde malas menores dentro das maiores para economizar espaço no quarto.',
    ],
    faqSuggestions: [
      'Como redefinir ou recuperar a senha do cadeado da mala?',
      'Como desobstruir e limpar rodinhas 360° travadas?',
      'Como destravar a alça telescópica da mala?',
    ],
  },
  'variedades-utilidades': {
    category: 'variedades-utilidades',
    categoryName: 'Variedades e Utilidades',
    defaultUsage: [
      'Para garrafas térmicas com isolamento a vácuo, faça o pré-aquecimento: escalde com água quente por 1 minuto antes de pôr o café, ou resfrie com água gelada antes de colocar sucos.',
      'Em lâmpadas recarregáveis de emergência, mantenha conectada à tomada para que acenda automaticamente em caso de corte de energia.',
      'Em balanças digitais de precisão, utilize a função TARA para zerar o peso do prato ou tigela antes de pesar os alimentos.',
    ],
    defaultTroubleshooting: [
      {
        problem: 'Garrafa térmica não segura o calor do café ou da água por muito tempo',
        solution: 'Certifique-se de que a borracha de vedação da tampa está bem assentada na ranhura. Encha sempre a garrafa até próximo ao gargalo; garrafas semipreenchidas perdem calor rapidamente pelo ar interno.',
      },
      {
        problem: 'Balança digital marcando pesos diferentes na mesma pesagem',
        solution: 'Coloque a balança sobre uma mesa perfeitamente rígida e nivelada (nunca sobre toalhas de mesa, plástico mole ou carpetes). Se aparecer a mensagem "Lo" ou "bAtt", substitua as pilhas.',
      },
      {
        problem: 'Lâmpada LED de emergência não carrega ou dura poucos minutos',
        solution: 'Certifique-se de que o interruptor está na posição "AC / Standby" durante o carregamento na tomada. As baterias de chumbo-ácido ou lítio precisam de 6 a 8 horas de recarga contínua para ciclo completo.',
      },
    ],
    careInstructions: [
      'Lave garrafas térmicas com escova de cerdas macias e detergente neutro; nunca utilize palha de aço.',
      'Guarde aparelhos a bateria recarregados pelo menos uma vez a cada 2 meses para não perder a capacidade da bateria.',
    ],
    faqSuggestions: [
      'Como fazer a garrafa térmica segurar o café quente por 12 horas?',
      'Como calibrar a balança digital e usar a função TARA?',
      'Como funciona a lâmpada de emergência no corte de energia?',
    ],
  },
};

/**
 * Gera esclarecimento institucional e comercial formal da Sem Saída Luanda,
 * pautado pelo mais elevado rigor protocolar em Língua Portuguesa (Estimado(a) Cliente, Vossa Senhoria),
 * estritamente isento de asteriscos, com esclarecimentos completos sobre artigos, logística em Luanda e pagamentos.
 */
export function generateLocalProductAdvice(
  product: Product,
  question: string
): { answer: string; relatedTips: string[]; source: 'offline-expert' | 'instant-guide' } {
  const q = question.toLowerCase().trim();
  const prodName = product.name && product.name !== 'Loja Sem Saída Luanda' ? product.name : '';

  // 1. Filtro de assuntos alheios à atividade corporativa
  const offTopicKeywords = [
    'programação', 'código', 'javascript', 'python', 'política', 'governo',
    'futebol', 'champions', 'barcelona', 'real madrid', 'poema', 'poesia',
    'piada', 'quem é você', 'quem te criou', 'openai', 'chatgpt', 'gpt',
    'redação', 'trabalho de faculdade', 'namoro', 'conselho amoroso', 'tempo em lisboa',
    'outra loja', 'kero', 'candando', 'angomart'
  ];

  const isOffTopic = offTopicKeywords.some((keyword) => q.includes(keyword));
  if (isOffTopic) {
    return {
      answer:
        'Estimado(a) Cliente,\n\n' +
        'Cumprimento respeitosamente Vossa Senhoria. Cumpre-me informar que a minha missão institucional circunscreve-se com exclusividade ao atendimento comercial da empresa Sem Saída em Luanda, prestando apoio sobre artigos do catálogo, expedição ao domicílio e condições de liquidação financeira.\n\n' +
        'Pelo exposto, não me é lícito pronunciar-me sobre temáticas alheias ao escopo corporativo. Permaneço à sua nobre disposição para qualquer esclarecimento relativo aos nossos artigos e serviços comerciais.',
      relatedTips: [
        'Localização das lojas em Luanda',
        'Prazos e modalidades de entrega',
        'Formas de pagamento aceites',
        'Contactar a Direção Comercial',
      ],
      source: 'offline-expert',
    };
  }

  // 2. Consulta de artigos específicos (Voltagem, especificações, garantia, modo de uso)
  if (
    prodName &&
    (q.includes('este produto') ||
      q.includes('este artigo') ||
      q.includes('voltagem') ||
      q.includes('volts') ||
      q.includes('220') ||
      q.includes('110') ||
      q.includes('garantia') ||
      q.includes('como funciona') ||
      q.includes('preço') ||
      q.includes('valor') ||
      q.includes('qualidade') ||
      q.includes('característica') ||
      q.includes('especificação'))
  ) {
    let electricalNote = '';
    if (
      q.includes('voltagem') ||
      q.includes('volts') ||
      q.includes('220') ||
      q.includes('110') ||
      q.includes('elétr') ||
      product.category === 'eletrodomesticos' ||
      product.category === 'variedades-utilidades' ||
      product.category === 'pequenos-eletronicos'
    ) {
      electricalNote =
        '\n\nConformidade Elétrica:\n' +
        'Todos os equipamentos eletrodomésticos e aparelhos eletrónicos comercializados pela Sem Saída são plenamente compatíveis com a tensão de 220V a 240V / 50Hz da rede de energia de Angola, garantindo funcionamento seguro e elevada longevidade.';
    }

    return {
      answer:
        `Estimado(a) Cliente,\n\n` +
        `Tenho a distinta honra de esclarecer a sua consulta sobre o artigo "${product.name}" (Ref. SKU: ${product.sku}).\n\n` +
        `Descrição do Artigo:\n${product.description}` +
        electricalNote +
        `\n\nGarantia e Conferência na Entrega:\n` +
        `O(A) Senhor(a) dispõe do direito de examinar o artigo no ato da receção pelo estafeta em Luanda antes de proceder à liquidação do montante apurado.\n\n` +
        `Para encomendas imediatas ou esclarecimentos complementares, poderá contactar a Direção Comercial:\n` +
        `- Sr. Ali Khatoun: +244 947 876 304\n` +
        `- Sr. Joselito Belo: +244 947 495 751\n\n` +
        `Apresento a Vossa Senhoria os meus mais distintos protestos de estima.`,
      relatedTips: [
        'Como funciona a entrega deste artigo?',
        'Pagamento por Multicaixa Express',
        'Garantia e conferência na receção',
        'Contactar via WhatsApp',
      ],
      source: 'instant-guide',
    };
  }

  // 3. Informações sobre Lojas, Entregas, Pagamentos e Encomendas
  if (
    q.includes('onde fica') ||
    q.includes('endereço') ||
    q.includes('localiza') ||
    q.includes('morro bento') ||
    q.includes('são paulo') ||
    q.includes('entrega') ||
    q.includes('pagamento') ||
    q.includes('pagar') ||
    q.includes('multicaixa') ||
    q.includes('tpa') ||
    q.includes('kwanza') ||
    q.includes('contacto') ||
    q.includes('telefone') ||
    q.includes('whatsapp') ||
    q.includes('horário') ||
    q.includes('funciona a loja') ||
    q.includes('como comprar') ||
    q.includes('encomendar') ||
    q.includes('pedido')
  ) {
    return {
      answer:
        'Estimado(a) Cliente,\n\n' +
        'Cumpre-me fornecer-lhe todos os esclarecimentos protocolares relativos ao funcionamento da empresa Sem Saída em Luanda:\n\n' +
        '1. Estabelecimentos Comerciais Físicos:\n' +
        '- Unidade Morro Bento: defronte ao Hotel Fleuma, Luanda (+244 947 876 304).\n' +
        '- Sede Bairro São Paulo: Rua Cônego Manuel das Neves, Luanda (+244 947 495 751).\n' +
        '- Horário de Expediente: Segunda a Sábado, das 08h00 às 17h30.\n\n' +
        '2. Logística de Expedição e Entrega:\n' +
        'Dispomos de estafetas motorizados credenciados para entregas ao domicílio em toda a província de Luanda (Morro Bento, Maianga, Talatona, Kilamba, Benfica, Viana, Cazenga, etc.), conferindo-se ao cliente a faculdade de inspecionar a encomenda antes da respetiva liquidação.\n\n' +
        '3. Modalidades de Liquidação:\n' +
        'Aceitamos Multicaixa Express (MCX), Terminal TPA móvel no ato da receção e numerário em Kwanzas (AOA).\n\n' +
        'Permanecemos ao seu nobre e inteiro dispor para formalização de encomendas imediatas.',
      relatedTips: [
        'Como solicitar entrega em Luanda?',
        'Pagamento no ato da entrega com TPA',
        'Localização exata no Morro Bento',
        'Falar com a Direção Comercial',
      ],
      source: 'instant-guide',
    };
  }

  // 4. Resposta padrão formal
  return {
    answer:
      'Estimado(a) Cliente,\n\n' +
      'Acuso com especial deferência a receção da sua consulta. Na qualidade de assessor de atendimento institucional da Sem Saída Luanda, encontro-me à sua distinta disposição para orientar Vossa Senhoria acerca do nosso catálogo de artigos, processos de encomenda, rotas de expedição e opções de pagamento.\n\n' +
      'Poderá navegar pelo nosso portal digital para aceder aos artigos em catálogo com fotografias e preços oficiais em Kwanzas, ou comunicar diretamente com a nossa Direção Comercial através dos números +244 947 876 304 (Sr. Ali Khatoun) ou +244 947 495 751 (Sr. Joselito Belo).\n\n' +
      'Com os meus melhores cumprimentos, subscrevo-me com estima.',
    relatedTips: [
      'Onde ficam as lojas físicas?',
      'Como funcionam as entregas rápidas?',
      'Formas de pagamento aceites',
      'Contactar a Direção Comercial',
    ],
    source: 'instant-guide',
  };
}
