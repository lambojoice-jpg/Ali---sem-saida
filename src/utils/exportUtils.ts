import { Order, Product, AdminAuditEvent, JuniorManagerRecord } from '../types';
import { STORE_CONFIG } from '../config/storeConfig';

/**
 * Utilitário profissional de exportação de dados para Excel e ferramentas contábeis.
 * Inclui o Byte Order Mark (BOM) UTF-8 (\uFEFF) para garantir abertura imediata e perfeita
 * no Microsoft Excel no Windows e Mac sem distorção de caracteres acentuados ou moeda.
 * Utiliza o ponto e vírgula (;) como delimitador padrão adotado no Excel em Angola e Portugal.
 */

function escapeCSV(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '""';
  const str = String(value).trim();
  // Se contém ponto e vírgula, aspas ou quebra de linha, envolve em aspas e duplica aspas internas
  if (str.includes(';') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
}

function downloadFile(filename: string, content: string, mimeType: string = 'text/csv;charset=utf-8;'): void {
  // Prepend \uFEFF for Excel UTF-8 recognition
  const blob = new Blob(['\uFEFF' + content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exporta o Relatório Contábil Consolidado de Vendas e Encomendas para Excel (.csv)
 */
export function exportOrdersAccountingCSV(orders: Order[]): void {
  const now = new Date();
  const dateFormatted = now.toLocaleDateString('pt-AO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalMerchandise = orders.reduce((sum, o) => sum + (o.subtotal || 0), 0);
  const totalDeliveryFees = orders.reduce((sum, o) => sum + (o.deliveryFee || 0), 0);
  const averageTicket = orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;
  const deliveredOrders = orders.filter((o) => o.status === 'ENTREGUE').length;
  const pendingOrders = orders.filter((o) => o.status === 'PENDENTE').length;

  const lines: string[] = [];

  // Cabeçalho de Identificação Empresarial e Resumo Contábil
  lines.push(`${escapeCSV('RELATÓRIO CONTÁBIL DE VENDAS E EXPEDIÇÃO')};${escapeCSV(STORE_CONFIG.brandName + ' - ' + STORE_CONFIG.brandSubname)}`);
  lines.push(`${escapeCSV('Razão Social')};${escapeCSV(STORE_CONFIG.legalName)};${escapeCSV('NIF')};${escapeCSV(STORE_CONFIG.nif)}`);
  lines.push(`${escapeCSV('Data de Extração')};${escapeCSV(dateFormatted)};${escapeCSV('Moeda')};${escapeCSV('Kwanza Angolano (Kz)')}`);
  lines.push('');
  lines.push(`${escapeCSV('--- RESUMO FINANCEIRO CONSOLIDADO ---')}`);
  lines.push(`${escapeCSV('Total de Encomendas Registadas')};${escapeCSV(orders.length)}`);
  lines.push(`${escapeCSV('Encomendas Entregues')};${escapeCSV(deliveredOrders)};${escapeCSV('Encomendas Pendentes')};${escapeCSV(pendingOrders)}`);
  lines.push(`${escapeCSV('Faturamento Bruto Total (Kz)')};${escapeCSV(totalRevenue.toLocaleString('pt-AO') + ' Kz')}`);
  lines.push(`${escapeCSV('Subtotal Mercadorias (Kz)')};${escapeCSV(totalMerchandise.toLocaleString('pt-AO') + ' Kz')}`);
  lines.push(`${escapeCSV('Taxas de Entrega Cobradas (Kz)')};${escapeCSV(totalDeliveryFees.toLocaleString('pt-AO') + ' Kz')}`);
  lines.push(`${escapeCSV('Ticket Médio por Encomenda (Kz)')};${escapeCSV(averageTicket.toLocaleString('pt-AO') + ' Kz')}`);
  lines.push('');

  // Tabela Detalhada das Encomendas
  const headers = [
    'N.º Encomenda',
    'Data/Hora',
    'Estado',
    'Nome do Cliente',
    'Telefone / WhatsApp',
    'Zona de Luanda',
    'Endereço Completo',
    'Ponto de Referência',
    'Artigos e Quantidades (Resumo)',
    'Total Peças',
    'Subtotal Mercadoria (Kz)',
    'Taxa de Entrega (Kz)',
    'Valor Total a Cobrar (Kz)',
    'Observações do Cliente',
  ];
  lines.push(headers.map(escapeCSV).join(';'));

  orders.forEach((order) => {
    const orderDate = new Date(order.createdAt).toLocaleDateString('pt-AO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const itemsSummary = (order.items || [])
      .map((item) => `${item.quantity}x ${item.name} (${item.sku || 'N/A'})`)
      .join(' | ');

    const totalPieces = (order.items || []).reduce((sum, i) => sum + (i.quantity || 0), 0);

    const row = [
      order.orderNumber,
      orderDate,
      order.status,
      order.customer?.name || 'Cliente Sem Nome',
      order.customer?.phone || '',
      order.customer?.zoneName || '',
      order.customer?.address || '',
      order.customer?.reference || '',
      itemsSummary,
      totalPieces,
      order.subtotal || 0,
      order.deliveryFee || 0,
      order.total || 0,
      order.customer?.notes || '',
    ];

    lines.push(row.map(escapeCSV).join(';'));
  });

  const filename = `SemSaida_Relatorio_Contabil_Vendas_${now.toISOString().slice(0, 10)}.csv`;
  downloadFile(filename, lines.join('\r\n'));
}

/**
 * Exporta o Catálogo Completo e Inventário de Stock para Excel (.csv)
 * Identifica rupturas e artigos críticos.
 */
export function exportCatalogInventoryCSV(products: Product[]): void {
  const now = new Date();
  const dateFormatted = now.toLocaleDateString('pt-AO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const totalStockUnits = products.reduce((sum, p) => sum + (p.stock || 0), 0);
  const totalStockValue = products.reduce((sum, p) => sum + ((p.currentPrice || 0) * (p.stock || 0)), 0);
  const criticalStockItems = products.filter((p) => (p.stock || 0) > 0 && (p.stock || 0) <= 3).length;
  const outOfStockItems = products.filter((p) => (p.stock || 0) === 0 || p.status === 'ESGOTADO').length;

  const lines: string[] = [];

  // Cabeçalho
  lines.push(`${escapeCSV('INVENTÁRIO E CATÁLOGO DE PRODUTOS')};${escapeCSV(STORE_CONFIG.brandName + ' - ' + STORE_CONFIG.brandSubname)}`);
  lines.push(`${escapeCSV('Razão Social')};${escapeCSV(STORE_CONFIG.legalName)};${escapeCSV('NIF')};${escapeCSV(STORE_CONFIG.nif)}`);
  lines.push(`${escapeCSV('Data do Inventário')};${escapeCSV(dateFormatted)}`);
  lines.push('');
  lines.push(`${escapeCSV('--- RESUMO DO INVENTÁRIO ---')}`);
  lines.push(`${escapeCSV('Total de Referências Cadastradas')};${escapeCSV(products.length)}`);
  lines.push(`${escapeCSV('Unidades Físicas em Stock')};${escapeCSV(totalStockUnits)}`);
  lines.push(`${escapeCSV('Valor Total do Stock a Preço Atual')};${escapeCSV(totalStockValue.toLocaleString('pt-AO') + ' Kz')}`);
  lines.push(`${escapeCSV('Artigos com Stock Crítico (<= 3 un.)')};${escapeCSV(criticalStockItems)}`);
  lines.push(`${escapeCSV('Artigos Esgotados')};${escapeCSV(outOfStockItems)}`);
  lines.push('');

  // Tabela
  const headers = [
    'SKU',
    'Nome do Artigo',
    'Categoria',
    'Preço Normal (Kz)',
    'Preço Promocional / Atual (Kz)',
    'Desconto (%)',
    'Unidades em Stock',
    'Valor Total em Stock (Kz)',
    'Estado',
    'Alerta de Stock',
    'Tem Vídeo de Demonstração',
    'Última Atualização',
  ];
  lines.push(headers.map(escapeCSV).join(';'));

  products.forEach((p) => {
    let stockAlert = 'NORMAL';
    if (p.stock === 0 || p.status === 'ESGOTADO') {
      stockAlert = 'ESGOTADO';
    } else if (p.stock <= 3) {
      stockAlert = 'CRÍTICO (<= 3 un)';
    } else if (p.stock <= 5) {
      stockAlert = 'BAIXO (<= 5 un)';
    }

    const row = [
      p.sku,
      p.name,
      p.category,
      p.originalPrice,
      p.currentPrice,
      p.discountPercentage ? `${p.discountPercentage}%` : '0%',
      p.stock,
      (p.currentPrice || 0) * (p.stock || 0),
      p.status,
      stockAlert,
      p.videoUrl ? 'SIM' : 'NÃO',
      p.updatedAt || p.createdAt || '',
    ];

    lines.push(row.map(escapeCSV).join(';'));
  });

  const filename = `SemSaida_Inventario_Stock_${now.toISOString().slice(0, 10)}.csv`;
  downloadFile(filename, lines.join('\r\n'));
}

/**
 * Exporta Ranking de Artigos Mais Vendidos a partir do histórico de encomendas
 */
export function exportTopSellingProductsCSV(orders: Order[], products: Product[]): void {
  const now = new Date();
  const salesMap = new Map<string, { name: string; sku: string; unitsSold: number; totalRevenue: number }>();

  // Inicializa com os produtos conhecidos
  products.forEach((p) => {
    salesMap.set(p.sku, {
      name: p.name,
      sku: p.sku,
      unitsSold: 0,
      totalRevenue: 0,
    });
  });

  // Agrega as encomendas
  orders.forEach((o) => {
    (o.items || []).forEach((item) => {
      const existing = salesMap.get(item.sku) || {
        name: item.name,
        sku: item.sku,
        unitsSold: 0,
        totalRevenue: 0,
      };
      existing.unitsSold += item.quantity || 0;
      existing.totalRevenue += (item.unitPrice || 0) * (item.quantity || 0);
      salesMap.set(item.sku, existing);
    });
  });

  const sortedList = Array.from(salesMap.values()).sort((a, b) => b.totalRevenue - a.totalRevenue);

  const lines: string[] = [];
  lines.push(`${escapeCSV('RANKING DE PRODUTOS MAIS VENDIDOS')};${escapeCSV(STORE_CONFIG.brandName)}`);
  lines.push(`${escapeCSV('Data de Geração')};${escapeCSV(now.toLocaleDateString('pt-AO'))}`);
  lines.push('');

  const headers = ['Posição', 'SKU', 'Artigo', 'Unidades Vendidas', 'Receita Gerada (Kz)'];
  lines.push(headers.map(escapeCSV).join(';'));

  sortedList.forEach((item, index) => {
    lines.push([
      `#${index + 1}`,
      item.sku,
      item.name,
      item.unitsSold,
      item.totalRevenue,
    ].map(escapeCSV).join(';'));
  });

  const filename = `SemSaida_Produtos_Mais_Vendidos_${now.toISOString().slice(0, 10)}.csv`;
  downloadFile(filename, lines.join('\r\n'));
}

/**
 * Exporta o relatório de Gestores Juniores, estados e histórico de atividade (Auditoria) para Excel (.csv)
 */
export function exportAuditLogCSV(
  auditLogs: AdminAuditEvent[],
  managers: JuniorManagerRecord[]
): void {
  const now = new Date();
  const dateFormatted = now.toLocaleDateString('pt-AO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const lines: string[] = [];
  lines.push(`${escapeCSV('RELATÓRIO DE GESTORES E AUDITORIA DE ATIVIDADE')};${escapeCSV(STORE_CONFIG.brandName)}`);
  lines.push(`${escapeCSV('Data de Extração')};${escapeCSV(dateFormatted)}`);
  lines.push('');

  lines.push(`${escapeCSV('--- GESTORES JUNIORES REGISTADOS ---')}`);
  lines.push(
    ['Nome do Gestor', 'Estado da Conta', 'Online Agora', 'Último Login', 'Atualizado Em', 'Criado Em']
      .map(escapeCSV)
      .join(';')
  );
  managers.forEach((m) => {
    lines.push(
      [
        m.name,
        m.active ? 'ATIVO' : 'DESATIVADO',
        m.isOnline ? 'SIM' : 'NÃO',
        m.lastLoginAt ? new Date(m.lastLoginAt).toLocaleString('pt-AO') : 'Nunca',
        m.updatedAt ? new Date(m.updatedAt).toLocaleString('pt-AO') : '',
        m.createdAt ? new Date(m.createdAt).toLocaleString('pt-AO') : '',
      ]
        .map(escapeCSV)
        .join(';')
    );
  });

  lines.push('');
  lines.push(`${escapeCSV('--- HISTÓRICO DE ATIVIDADE E ACESSOS ---')}`);
  lines.push(['Data/Hora', 'Utilizador', 'Perfil', 'Ação', 'Detalhes'].map(escapeCSV).join(';'));

  auditLogs.forEach((log) => {
    lines.push(
      [
        new Date(log.timestamp).toLocaleString('pt-AO'),
        log.managerName,
        log.role === 'MASTER_ADMIN' ? 'MASTER ADMIN' : 'GESTOR JÚNIOR',
        log.action,
        log.details || '',
      ]
        .map(escapeCSV)
        .join(';')
    );
  });

  const filename = `SemSaida_Auditoria_Gestores_${now.toISOString().slice(0, 10)}.csv`;
  downloadFile(filename, lines.join('\r\n'));
}

