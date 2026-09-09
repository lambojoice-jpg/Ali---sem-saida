export interface AssistantContext {
  productName?: string;
  sku?: string;
  category?: string;
  currentPrice?: number;
  originalPrice?: number;
  stock?: number;
  description?: string;
  features?: string[];
  usageGuide?: string[];
  troubleshootingTips?: Array<{ problem: string; solution: string }>;
  question: string;
  chatHistory?: Array<{ role: string; text?: string; parts?: Array<{ text: string }> }>;
}

/**
 * Remove qualquer caractere asterisco (*) e normaliza o espaçamento
 */
export function sanitizeFormalText(text: string): string {
  if (!text) return '';
  return text
    .replace(/\*/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

/**
 * Motor de Conhecimento Formal Institucional da Sem Saída Luanda.
 * Fornece respostas com o mais elevado padrão de formalidade protocolar em Língua Portuguesa
 * (tratamento por Estimado(a) Cliente, O(A) Senhor(a), Vossa Senhoria), sem asteriscos,
 * com precisão e riqueza de dados sobre produtos, logística em Luanda, pagamentos e lojas.
 */
export function generateFormalKnowledgeResponse(ctx: AssistantContext): string {
  const q = ctx.question.toLowerCase().trim();
  const prodName = ctx.productName && ctx.productName !== 'Loja Sem Saída Luanda' ? ctx.productName : '';

  // 1. Assuntos alheios à atividade da loja
  const offTopicTerms = [
    'politica', 'governo', 'eleiç', 'futebol', 'champions', 'barcelona', 'real madrid',
    'petro de luanda', '1 de agosto', 'poema', 'poesia', 'piada', 'quem é você',
    'quem te criou', 'openai', 'chatgpt', 'gpt', 'deepseek', 'namoro', 'conselho amoroso',
    'tempo em lisboa', 'programação', 'javascript', 'python', 'código'
  ];
  if (offTopicTerms.some((t) => q.includes(t))) {
    return sanitizeFormalText(
      `Estimado(a) Cliente,\n\n` +
      `Cumprimento respeitosamente Vossa Senhoria. Cumpre-me informar que, na qualidade de assessor institucional da empresa Sem Saída em Luanda, a minha competência funcional circunscreve-se com exclusividade ao atendimento comercial, apresentação dos artigos do nosso catálogo, modalidades de expedição e entrega na província de Luanda e esclarecimento sobre condições de pagamento.\n\n` +
      `Pelo exposto, não me é lícito pronunciar-me sobre matérias alheias ao escopo corporativo da nossa organização.\n\n` +
      `Coloco-me à sua distinta disposição para fornecer qualquer esclarecimento referente aos nossos produtos e serviços comerciais.`
    );
  }

  // 2. Consulta específica sobre o produto em visualização
  if (prodName) {
    const isAskingAboutProduct =
      q.includes('este produto') ||
      q.includes('este artigo') ||
      q.includes('voltagem') ||
      q.includes('volts') ||
      q.includes('220') ||
      q.includes('110') ||
      q.includes('garantia') ||
      q.includes('como funciona') ||
      q.includes('modo de uso') ||
      q.includes('especifica') ||
      q.includes('característica') ||
      q.includes('preço') ||
      q.includes('valor') ||
      q.includes('custa') ||
      q.includes('stock') ||
      q.includes('disponível') ||
      q.includes('original') ||
      q.includes('defeito') ||
      q.includes('avaria') ||
      q.includes('qualidade');

    if (isAskingAboutProduct) {
      let priceInfo = '';
      if (ctx.currentPrice) {
        priceInfo = `\n\nCondições Comerciais:\n- Preço Atual: ${ctx.currentPrice.toLocaleString('pt-AO')} Kz`;
        if (ctx.originalPrice && ctx.originalPrice > ctx.currentPrice) {
          priceInfo += ` (Valor anterior: ${ctx.originalPrice.toLocaleString('pt-AO')} Kz)`;
        }
        if (ctx.stock !== undefined) {
          priceInfo += `\n- Disponibilidade: ${ctx.stock} unidades em armazém.`;
        }
      }

      let descInfo = ctx.description ? `\n\nDescrição Técnica do Artigo:\n${ctx.description}` : '';
      let featuresList = '';
      if (ctx.features && ctx.features.length > 0) {
        featuresList = `\n\nPrincipais Atributos e Especificações:\n` + ctx.features.slice(0, 4).map((f) => `- ${f}`).join('\n');
      }

      let electricalClarification = '';
      if (
        q.includes('voltagem') ||
        q.includes('volts') ||
        q.includes('220') ||
        q.includes('110') ||
        q.includes('elétr') ||
        q.includes('tomada') ||
        ctx.category === 'eletrodomesticos' ||
        ctx.category === 'variedades-utilidades' ||
        ctx.category === 'pequenos-eletronicos'
      ) {
        electricalClarification =
          `\n\nNo tocante aos requisitos de conformidade elétrica, informo respeitosamente que todos os equipamentos eletrodomésticos e eletrónicos comercializados pela Sem Saída são plenamente compatíveis com a rede elétrica padrão da República de Angola (tensão de 220V a 240V / 50Hz), assegurando máxima segurança operacional e durabilidade do equipamento.`;
      }

      return sanitizeFormalText(
        `Estimado(a) Cliente,\n\n` +
        `Tenho a honra de acusar a receção da sua consulta concernente ao artigo "${prodName}" (Ref. SKU: ${ctx.sku || 'SEM-SAIDA'}).${priceInfo}${descInfo}${featuresList}${electricalClarification}\n\n` +
        `Garantia e Procedência:\n` +
        `Todos os nossos artigos são submetidos a rigoroso controlo de conformidade antes da sua expedição. O(A) Senhor(a) dispõe da prerrogativa de examinar minuciosamente o artigo no ato da receção pelo estafeta em Luanda antes de efetuar a respetiva liquidação financeira.\n\n` +
        `Para formalizar a aquisição deste artigo com entrega ao domicílio, poderá proceder à inclusão na sacola digital neste portal ou contactar diretamente a nossa Direção Comercial através dos terminais telefónicos / WhatsApp:\n` +
        `- Sr. Ali Khatoun: +244 947 876 304\n` +
        `- Sr. Joselito Belo: +244 947 495 751\n\n` +
        `Permaneço ao seu inteiro e respeitoso dispor.`
      );
    }
  }

  // 3. Informações sobre Entregas e Logística em Luanda
  if (
    q.includes('entrega') ||
    q.includes('entregar') ||
    q.includes('motoboy') ||
    q.includes('estafeta') ||
    q.includes('frete') ||
    q.includes('prazo') ||
    q.includes('envio') ||
    q.includes('receber') ||
    q.includes('talatona') ||
    q.includes('kilamba') ||
    q.includes('maianga') ||
    q.includes('viana') ||
    q.includes('cazenga') ||
    q.includes('morro bento') ||
    q.includes('são paulo')
  ) {
    return sanitizeFormalText(
      `Estimado(a) Cliente,\n\n` +
      `Cumpre-me prestar-lhe todos os esclarecimentos relativos ao nosso protocolo de expedição e distribuição na província de Luanda:\n\n` +
      `1. Abrangência e Pontualidade da Expedição:\n` +
      `A empresa Sem Saída dispõe de um corpo próprio de estafetas motorizados devidamente credenciados, operando em todos os municípios e distritos urbanos de Luanda, designadamente Morro Bento, Maianga, Ingombota, Talatona, Cidade do Kilamba, Benfica, Viana, Cazenga, Sambizanga e adjacências. O prazo médio de entrega para pedidos formalizados no período diurno é de 2 a 5 horas, ou conforme agendamento em horário conveniente ao cliente.\n\n` +
      `2. Protocolo de Conferência Prévia:\n` +
      `Em conformidade com as nossas diretrizes de transparência comercial, o(a) Estimado(a) Cliente usufrui do direito inalienável de inspecionar a encomenda no ato da entrega e verificar a conformidade dos artigos antes de liquidar o pagamento.\n\n` +
      `3. Formalização da Entrega:\n` +
      `Poderá indicar a morada exata de receção diretamente no fecho da encomenda neste portal ou transmiti-la aos nossos coordenadores comerciais pelos contactos:\n` +
      `- Sr. Ali Khatoun: +244 947 876 304\n` +
      `- Sr. Joselito Belo: +244 947 495 751\n\n` +
      `Encontro-me à sua nobre disposição para os devidos efeitos.`
    );
  }

  // 4. Modalidades de Pagamento e Faturação
  if (
    q.includes('pagamento') ||
    q.includes('pagar') ||
    q.includes('multicaixa') ||
    q.includes('express') ||
    q.includes('tpa') ||
    q.includes('dinheiro') ||
    q.includes('kwanza') ||
    q.includes('factura') ||
    q.includes('fatura') ||
    q.includes('proforma') ||
    q.includes('pró-forma') ||
    q.includes('nif') ||
    q.includes('recibo')
  ) {
    return sanitizeFormalText(
      `Estimado(a) Cliente,\n\n` +
      `No que concerne às modalidades de liquidação financeira e procedimentos de faturação em vigor na Sem Saída, cumpre-me informar com o devido rigor:\n\n` +
      `1. Multicaixa Express (MCX):\n` +
      `Disponibilizamos o pagamento instantâneo por referência bancária ou transferência direta através do aplicativo Multicaixa Express, processado com total segurança e confirmação imediata.\n\n` +
      `2. Terminal de Pagamento Automático (TPA Móvel):\n` +
      `O nosso estafeta faz-se acompanhar de terminal TPA móvel no momento da entrega, possibilitando o pagamento com qualquer cartão de débito Multicaixa nacional.\n\n` +
      `3. Numerário em Moeda Corrente Nacional:\n` +
      `Aceitamos pagamento em dinheiro físico (Kwanzas / AOA), solicitando-se que seja informado previamente caso haja necessidade de troco para notas de valor superior.\n\n` +
      `4. Emissão de Fatura Comercial e Proforma:\n` +
      `Para empresas, colégios e entidades públicas ou privadas, emitimos faturas proforma e comerciais em conformidade legal com os requisitos da Administração Geral Tributária (AGT), bastando disponibilizar o respetivo NIF institucional.\n\n` +
      `Permanecemos com elevada consideração ao seu inteiro dispor.`
    );
  }

  // 5. Localização das Lojas Físicas e Horário de Funcionamento
  if (
    q.includes('onde fica') ||
    q.includes('localiza') ||
    q.includes('endereço') ||
    q.includes('loja física') ||
    q.includes('lojas físicas') ||
    q.includes('morro bento') ||
    q.includes('são paulo') ||
    q.includes('horário') ||
    q.includes('abrem') ||
    q.includes('fecham') ||
    q.includes('visitar')
  ) {
    return sanitizeFormalText(
      `Estimado(a) Cliente,\n\n` +
      `Com os nossos mais respeitosos cumprimentos, temos a honra de informar a localização e o horário de expediente das nossas unidades comerciais físicas na província de Luanda:\n\n` +
      `1. Unidade Comercial Morro Bento:\n` +
      `- Localização: Província de Luanda, Município de Talatona, Bairro Morro Bento, estrategicamente situada defronte ao Hotel Fleuma.\n` +
      `- Telefone de Apoio Local: +244 947 876 304.\n\n` +
      `2. Sede e Armazém Central - Bairro São Paulo:\n` +
      `- Localização: Província de Luanda, Distrito Urbano do Rangel, Bairro São Paulo, Rua Cônego Manuel das Neves.\n` +
      `- Telefone de Apoio Local: +244 947 495 751.\n\n` +
      `3. Período de Atendimento ao Público:\n` +
      `- De Segunda-feira a Sábado: Das 08h00 às 17h30 (atendimento contínuo).\n` +
      `- Domingos e Feriados Nacionais: O portal digital mantém-se operacional 24 horas por dia para registo de encomendas com expedição programada para o primeiro dia útil subsequente.\n\n` +
      `Teremos a mais distinta honra em acolher Vossa Senhoria em qualquer uma das nossas dependências físicas.`
    );
  }

  // 6. Contactos Institucionais e Suporte Personalizado
  if (
    q.includes('contacto') ||
    q.includes('telefone') ||
    q.includes('whatsapp') ||
    q.includes('falar com') ||
    q.includes('atendente') ||
    q.includes('gerente') ||
    q.includes('responsável') ||
    q.includes('diretor')
  ) {
    return sanitizeFormalText(
      `Estimado(a) Cliente,\n\n` +
      `Informo que a equipa de coordenação comercial da Sem Saída encontra-se ao seu dispor para atendimento personalizado através das seguintes linhas oficiais de comunicação:\n\n` +
      `- Direção Comercial e Atendimento Geral: Sr. Ali Khatoun\n` +
      `  Terminal / WhatsApp: +244 947 876 304\n\n` +
      `- Gestão de Logística e Apoio ao Cliente: Sr. Joselito Belo\n` +
      `  Terminal / WhatsApp: +244 947 495 751\n\n` +
      `- Correio Eletrónico Institucional:\n` +
      `  contacto@semsaida.ao\n\n` +
      `Os nossos consultores comerciais possuem competência para acolher pedidos em grande escala, elaborar cotações formais para empresas e coordenar entregas com caráter de urgência.\n\n` +
      `Apresento a Vossa Senhoria os meus mais distintos protestos de estima.`
    );
  }

  // 7. Instruções sobre como comprar / fazer pedidos
  if (
    q.includes('como comprar') ||
    q.includes('como fazer') ||
    q.includes('encomenda') ||
    q.includes('pedido') ||
    q.includes('solicitar') ||
    q.includes('adicionar à sacola')
  ) {
    return sanitizeFormalText(
      `Estimado(a) Cliente,\n\n` +
      `Para a concretização formal de uma encomenda através da plataforma digital da Sem Saída, dignifique-se a observar as seguintes etapas simplificadas:\n\n` +
      `1. Seleção dos Artigos:\n` +
      `Navegue pelo nosso catálogo oficial e clique no comando "Adicionar" sobre os artigos da sua preferência.\n\n` +
      `2. Acesso à Sacola de Compras:\n` +
      `Clique no ícone da sacola, localizado no cabeçalho superior do portal, para rever as quantidades e o montante total apurado em Kwanzas.\n\n` +
      `3. Dados de Expedição e Liquidação:\n` +
      `Indique o seu nome, contacto telefónico e morada precisa de entrega em Luanda. Selecione a forma de liquidação preferencial (Multicaixa Express, TPA móvel no ato da receção ou numerário).\n\n` +
      `4. Confirmação e Envio:\n` +
      `Após o envio, a nossa equipa operacional entrará prontamente em comunicação consigo para confirmar a saída do estafeta.\n\n` +
      `Se preferir, poderá outrossim transmitir a sua lista de artigos diretamente pelo WhatsApp (+244 947 876 304).\n\n` +
      `Com os melhores cumprimentos, subscrevo-me com estima.`
    );
  }

  // 8. Resposta Geral Formal Padrão
  return sanitizeFormalText(
    `Estimado(a) Cliente,\n\n` +
    `Acuso com elevada consideração a receção da sua prezada mensagem. É com particular honra que o(a) acolho no canal institucional da Sem Saída Luanda.\n\n` +
    `No intuito de prestar-lhe o mais eficiente apoio, recordo que os nossos serviços congregam:\n\n` +
    `- Um catálogo abrangente com artigos escolares, de escritório, utilidades domésticas, eletrodomésticos com padrão elétrico 220V e eletrónicos de alta qualidade;\n` +
    `- Entregas ao domicílio em toda a extensão da província de Luanda, operadas por estafetas motorizados credenciados, com possibilidade de conferência prévia da mercadoria;\n` +
    `- Modalidades de pagamento convenientes: Multicaixa Express, TPA móvel na entrega e numerário em Kwanzas;\n` +
    `- Duas unidades comerciais físicas abertas ao público: Morro Bento (defronte ao Hotel Fleuma) e Sede no Bairro São Paulo (Rua Cônego Manuel das Neves).\n\n` +
    `Caso pretenda esclarecimentos técnicos específicos sobre algum artigo ou deseje formalizar uma encomenda imediata, poderá contactar diretamente a Direção Comercial pelos terminais +244 947 876 304 (Sr. Ali Khatoun) ou +244 947 495 751 (Sr. Joselito Belo).\n\n` +
    `Permanecemos com total deferência à sua nobre disposição.`
  );
}
