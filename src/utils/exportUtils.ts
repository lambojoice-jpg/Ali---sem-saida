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

/* =====================================================================
   FECHO DO DIA (DAILY CLOSING) — EXCEL (.XLS), PDF (.PDF) & IMPRESSÃO
   ===================================================================== */

import type { DailyClosingPreview } from '../types';
import { getPaymentMethodLabel, normalizeOrderPaymentMethod } from './dailyClosing';

function escapeXmlCell(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeHtmlReport(value: unknown): string {
  return escapeXmlCell(value);
}

function formatKzPlain(amount: number): string {
  const safe = Math.round(Number(amount) || 0);
  return `${safe.toLocaleString('pt-AO')} Kz`;
}

function sanitizeXmlStringCell(value: unknown): string {
  const raw = String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ' ');
  return raw;
}

export function buildDailyClosingExcelXml(
  preview: DailyClosingPreview,
  ordersForDate: Order[]
): string {
  const closing = preview.closing;
  const stats = closing || preview.liveConsolidation;
  const recon = preview.reconciliation;
  const isClosed = Boolean(closing);

  const strCell = (val: unknown, styleId = 'Default') =>
    `<Cell ss:StyleID="${styleId}"><Data ss:Type="String">${escapeXmlCell(
      sanitizeXmlStringCell(val)
    )}</Data></Cell>`;
  const numCell = (val: number, styleId = 'NumberCell') =>
    `<Cell ss:StyleID="${styleId}"><Data ss:Type="Number">${
      Number.isFinite(Number(val)) ? Number(val) : 0
    }</Data></Cell>`;
  const rowXml = (cells: string[]) => `<Row>${cells.join('')}</Row>`;

  const summaryRows: string[] = [
    rowXml([strCell(`FECHO DO DIA — ${STORE_CONFIG.brandName.toUpperCase()}`, 'Title')]),
    rowXml([strCell('Razão Social', 'Label'), strCell(STORE_CONFIG.legalName), strCell('NIF', 'Label'), strCell(STORE_CONFIG.nif)]),
    rowXml([strCell('Data de Referência (Luanda)', 'Label'), strCell(preview.businessDate), strCell('Estado do Fecho', 'Label'), strCell(isClosed ? 'FECHADO E SELADO' : 'EM ABERTO (PRÉ-VISUALIZAÇÃO)')]),
    rowXml([
      strCell('Administrador Responsável', 'Label'),
      strCell(closing ? `${closing.closedByName} (${closing.closedByRole})` : 'Ainda não encerrado'),
      strCell('Data/Hora do Encerramento', 'Label'),
      strCell(closing ? new Date(closing.closedAt).toLocaleString('pt-AO') : '-'),
    ]),
    rowXml([
      strCell('Código de Integridade', 'Label'),
      strCell(closing?.integrityHash || '-'),
      strCell('Observações', 'Label'),
      strCell(closing?.notes || 'Sem observações'),
    ]),
    rowXml([]),
    rowXml([strCell('CONSOLIDAÇÃO DE PEDIDOS E VENDAS (NO MOMENTO DO FECHO)', 'Section')]),
    rowXml([strCell('Indicador', 'Header'), strCell('Quantidade / Valor', 'Header')]),
    rowXml([strCell('Total de Pedidos do Dia'), numCell(stats.totalOrders, 'IntCell')]),
    rowXml([strCell('Pedidos Concluídos (Entregues)'), numCell(stats.completedOrders, 'IntCell')]),
    rowXml([strCell('Pedidos Em Processamento (Preparação / A Caminho)'), numCell(stats.processingOrders, 'IntCell')]),
    rowXml([strCell('Pedidos Pendentes'), numCell(stats.pendingOrders, 'IntCell')]),
    rowXml([strCell('Pedidos Cancelados'), numCell(stats.canceledOrders, 'IntCell')]),
    rowXml([strCell('Total de Vendas Brutas (Ativas - Kz)'), numCell(stats.grossSalesTotal)]),
    rowXml([strCell('Valores Efetivamente Recebidos / Aprovados (Kz)'), numCell(stats.totalReceived)]),
    rowXml([strCell('Pagamentos Pendentes de Confirmação (Kz)'), numCell(stats.totalPendingPayment)]),
    rowXml([strCell('Total Cancelado (Kz)'), numCell(stats.canceledSalesTotal)]),
  ];

  if (recon && recon.hasSubsequentChanges) {
    summaryRows.push(
      rowXml([]),
      rowXml([strCell('ACOMPANHAMENTO DE PAGAMENTOS POSTERIORES (RECONCILIAÇÃO ATUAL)', 'Section')]),
      rowXml([strCell('Recebido Atual (incluindo cobranças posteriores - Kz)'), numCell(recon.currentReceived)]),
      rowXml([strCell('Pendente Atual Restante (Kz)'), numCell(recon.currentPendingPayment)]),
      rowXml([strCell('Valor Cobrado Após o Fecho (Kz)'), numCell(recon.subsequentlyCollectedAmount)]),
      rowXml([strCell('Cancelado Após o Fecho (Kz)'), numCell(recon.subsequentlyCanceledAmount)])
    );
  }

  if (preview.priorDayCollectionsApprovedOnDate.length > 0) {
    summaryRows.push(
      rowXml([]),
      rowXml([strCell('RECEBIMENTOS NESTA DATA DE PEDIDOS DE DIAS ANTERIORES (INFORMATIVO — SEM DUPLICAÇÃO)', 'Section')]),
      rowXml([strCell('N.º Pedidos Anteriores Recebidos Nesta Data'), numCell(preview.priorDayCollectionsApprovedOnDate.length, 'IntCell')]),
      rowXml([strCell('Total Recebido de Dias Anteriores (Kz)'), numCell(preview.priorDayCollectionsTotal)])
    );
  }

  const paymentRows: string[] = [
    rowXml([strCell(`DISCRIMINAÇÃO POR MÉTODO DE PAGAMENTO (${preview.businessDate})`, 'Title')]),
    rowXml([
      strCell('Método de Pagamento', 'Header'),
      strCell('Total Pedidos', 'Header'),
      strCell('Vendas Ativas (Kz)', 'Header'),
      strCell('Qtd Recebidos', 'Header'),
      strCell('Efetivamente Recebido (Kz)', 'Header'),
      strCell('Qtd Pendentes', 'Header'),
      strCell('Pagamento Pendente (Kz)', 'Header'),
      strCell('Qtd Cancelados', 'Header'),
      strCell('Total Cancelado (Kz)', 'Header'),
    ]),
    ...stats.paymentMethods.map((pm) =>
      rowXml([
        strCell(pm.label),
        numCell(pm.ordersCount, 'IntCell'),
        numCell(pm.totalAmount),
        numCell(pm.receivedCount, 'IntCell'),
        numCell(pm.receivedAmount),
        numCell(pm.pendingCount, 'IntCell'),
        numCell(pm.pendingAmount),
        numCell(pm.canceledCount, 'IntCell'),
        numCell(pm.canceledAmount),
      ])
    ),
  ];

  const orderRows: string[] = [
    rowXml([strCell(`PEDIDOS CONSOLIDADOS DO DIA (${preview.businessDate})`, 'Title')]),
    rowXml([
      strCell('N.º Encomenda', 'Header'),
      strCell('Data/Hora', 'Header'),
      strCell('Cliente', 'Header'),
      strCell('Telefone', 'Header'),
      strCell('Zona', 'Header'),
      strCell('Estado', 'Header'),
      strCell('Método Pagamento', 'Header'),
      strCell('Pagamento Confirmado', 'Header'),
      strCell('Recibo / Fatura', 'Header'),
      strCell('Subtotal (Kz)', 'Header'),
      strCell('Entrega (Kz)', 'Header'),
      strCell('Total (Kz)', 'Header'),
    ]),
    ...ordersForDate.map((o) =>
      rowXml([
        strCell(o.orderNumber),
        strCell(new Date(o.createdAt).toLocaleString('pt-AO')),
        strCell(o.customer?.name || ''),
        strCell(o.customer?.phone || ''),
        strCell(o.customer?.zoneName || ''),
        strCell(o.status),
        strCell(getPaymentMethodLabel(normalizeOrderPaymentMethod(o.paymentMethod))),
        strCell(o.status === 'CANCELADO' ? 'CANCELADO' : o.approved ? 'SIM (RECEBIDO)' : 'PENDENTE'),
        strCell(o.approved ? `${o.receiptNumber || ''} / ${o.invoiceNumber || ''}` : '-'),
        numCell(o.subtotal || 0),
        numCell(o.deliveryFee || 0),
        numCell(o.total || 0),
      ])
    ),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal"><Font ss:FontName="Calibri" ss:Size="10"/></Style>
  <Style ss:ID="Title"><Font ss:FontName="Calibri" ss:Size="13" ss:Bold="1" ss:Color="#70375E"/></Style>
  <Style ss:ID="Section"><Font ss:FontName="Calibri" ss:Size="11" ss:Bold="1" ss:Color="#451B38"/></Style>
  <Style ss:ID="Label"><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1"/><Interior ss:Color="#F3F4F6" ss:Pattern="Solid"/></Style>
  <Style ss:ID="Header"><Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#70375E" ss:Pattern="Solid"/></Style>
  <Style ss:ID="NumberCell"><NumberFormat ss:Format="#,##0"/></Style>
  <Style ss:ID="IntCell"><NumberFormat ss:Format="0"/></Style>
 </Styles>
 <Worksheet ss:Name="Resumo Fecho"><Table>${summaryRows.join('')}</Table></Worksheet>
 <Worksheet ss:Name="Metodos Pagamento"><Table>${paymentRows.join('')}</Table></Worksheet>
 <Worksheet ss:Name="Pedidos do Dia"><Table>${orderRows.join('')}</Table></Worksheet>
</Workbook>`;
}

export function exportDailyClosingExcel(
  preview: DailyClosingPreview,
  ordersForDate: Order[]
): void {
  const xml = buildDailyClosingExcelXml(preview, ordersForDate);
  const blob = new Blob(['\uFEFF' + xml], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `SemSaida_Fecho_Dia_${preview.businessDate}.xls`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates a pure, valid multi-page binary PDF (PDF 1.4, Type1 Helvetica WinAnsiEncoding)
 * without requiring third-party PDF bundles or popup windows.
 */
function toWinAnsiSafeString(text: string): string {
  const normalized = String(text ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '*')
    .replace(/\u00A0/g, ' ');
  let out = '';
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i);
    const safeChar = code >= 32 && code <= 255 ? normalized[i] : ' ';
    if (safeChar === '\\' || safeChar === '(' || safeChar === ')') {
      out += `\\${safeChar}`;
    } else {
      out += safeChar;
    }
  }
  return out;
}

function encodeWinAnsiBytes(str: string): Uint8Array {
  const arr = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) {
    arr[i] = str.charCodeAt(i) & 0xff;
  }
  return arr;
}

export function buildDailyClosingPdfBytes(
  preview: DailyClosingPreview,
  ordersForDate: Order[]
): Uint8Array {
  const closing = preview.closing;
  const stats = closing || preview.liveConsolidation;
  const recon = preview.reconciliation;

  interface PdfLine {
    text: string;
    size: number;
    bold?: boolean;
  }

  const lines: PdfLine[] = [];
  const push = (text: string, size = 9.5, bold = false) => {
    lines.push({ text, size, bold });
  };

  push(`RELATORIO OFICIAL DE FECHO DO DIA - ${STORE_CONFIG.brandName.toUpperCase()}`, 14, true);
  push(`${STORE_CONFIG.legalName} | NIF: ${STORE_CONFIG.nif}`, 9.5, false);
  push(`Data de Negocio (Luanda UTC+1): ${preview.businessDate} | Estado: ${closing ? 'FECHADO E SELADO' : 'PRE-VISUALIZACAO EM ABERTO'}`, 10, true);
  if (closing) {
    push(
      `Encerrado em: ${new Date(closing.closedAt).toLocaleString('pt-AO')} | Responsavel: ${closing.closedByName} (${closing.closedByRole})`,
      9,
      false
    );
    push(`Selo de Integridade: ${closing.integrityHash}`, 9, false);
    if (closing.notes) {
      push(`Observacoes: ${closing.notes.slice(0, 140)}`, 9, false);
    }
  }
  push('---------------------------------------------------------------------------------------------', 9, false);
  push('1. CONSOLIDACAO DE PEDIDOS E VENDAS (NO FECHO)', 11, true);
  push(
    `Total Pedidos: ${stats.totalOrders}  |  Concluidos (Entregues): ${stats.completedOrders}  |  Em Processamento: ${stats.processingOrders}  |  Pendentes: ${stats.pendingOrders}  |  Cancelados: ${stats.canceledOrders}`,
    9.5,
    false
  );
  push(
    `Vendas Brutas Ativas: ${formatKzPlain(stats.grossSalesTotal)}  |  Efetivamente Recebido: ${formatKzPlain(stats.totalReceived)}  |  Pagamentos Pendentes: ${formatKzPlain(stats.totalPendingPayment)}`,
    10,
    true
  );
  push(`Total de Pedidos Cancelados: ${formatKzPlain(stats.canceledSalesTotal)}`, 9, false);

  if (recon && recon.hasSubsequentChanges) {
    push('', 8, false);
    push('2. RECONCILIACAO ATUAL (PAGAMENTOS/ALTERACOES POSTERIORES AO FECHO)', 10.5, true);
    push(
      `Recebido Atual: ${formatKzPlain(recon.currentReceived)}  |  Pendente Atual: ${formatKzPlain(recon.currentPendingPayment)}  |  Cobrado Apos Fecho: ${formatKzPlain(recon.subsequentlyCollectedAmount)}`,
      9.5,
      false
    );
    for (const sp of recon.subsequentlyPaidOrders.slice(0, 12)) {
      push(
        `  + Cobranca Posterior: ${sp.orderNumber} (${sp.customerName}) - ${formatKzPlain(sp.total)} (${getPaymentMethodLabel(sp.paymentMethod)})`,
        8.5,
        false
      );
    }
  }

  push('', 8, false);
  push('3. DISCRIMINACAO POR METODO DE PAGAMENTO', 11, true);
  for (const pm of stats.paymentMethods) {
    push(
      `- ${pm.label}: ${pm.ordersCount} ped. | Bruto: ${formatKzPlain(pm.totalAmount)} | Recebido: ${formatKzPlain(pm.receivedAmount)} (${pm.receivedCount}) | Pendente: ${formatKzPlain(pm.pendingAmount)} (${pm.pendingCount})`,
      9,
      false
    );
  }

  if (preview.priorDayCollectionsApprovedOnDate.length > 0) {
    push('', 8, false);
    push('4. RECEBIMENTOS NESTA DATA DE PEDIDOS ANTERIORES (INFORMATIVO)', 10.5, true);
    push(
      `Total Recebido de Dias Anteriores: ${formatKzPlain(preview.priorDayCollectionsTotal)} (${preview.priorDayCollectionsApprovedOnDate.length} pedidos)`,
      9,
      false
    );
  }

  push('', 8, false);
  push(`5. LISTAGEM DE PEDIDOS DO DIA (${ordersForDate.length} REGISTOS)`, 11, true);
  for (const o of ordersForDate) {
    const methodShort =
      o.paymentMethod === 'TRANSFERENCIA_MCX'
        ? 'MCX/Transf'
        : o.paymentMethod === 'TPA_ENTREGA'
        ? 'TPA'
        : 'Dinheiro';
    const payState = o.status === 'CANCELADO' ? 'CANCELADO' : o.approved ? 'PAGO' : 'PENDENTE';
    push(
      `${o.orderNumber} | ${(o.customer?.name || 'Cliente').slice(0, 22)} | ${o.status} | ${methodShort} | ${payState} | ${formatKzPlain(o.total || 0)}`,
      8.5,
      false
    );
  }

  // Paginate lines cleanly onto A4 (595 x 842 pt)
  const pages: PdfLine[][] = [];
  let currentPage: PdfLine[] = [];
  let yCursor = 800;
  for (const line of lines) {
    const step = line.size + 5.5;
    if (yCursor - step < 48 && currentPage.length > 0) {
      pages.push(currentPage);
      currentPage = [];
      yCursor = 800;
    }
    currentPage.push(line);
    yCursor -= step;
  }
  if (currentPage.length > 0) {
    pages.push(currentPage);
  }

  // Assemble PDF objects with exact WinAnsi byte offsets
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let byteLength = 0;

  const appendBytes = (bytes: Uint8Array) => {
    chunks.push(bytes);
    byteLength += bytes.length;
  };
  const appendAscii = (str: string) => {
    appendBytes(encodeWinAnsiBytes(str));
  };

  appendAscii('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  // Object 1: Catalog, Object 2: Pages, Object 3: Helvetica Regular, Object 4: Helvetica Bold
  // Then for each page i: Page object (5 + i*2) and Content stream object (6 + i*2)
  const pageCount = pages.length;
  const pageObjIds: number[] = [];
  for (let i = 0; i < pageCount; i++) {
    pageObjIds.push(5 + i * 2);
  }

  const startObj = (id: number) => {
    offsets[id] = byteLength;
    appendAscii(`${id} 0 obj\n`);
  };
  const endObj = () => {
    appendAscii('\nendobj\n');
  };

  startObj(1);
  appendAscii('<< /Type /Catalog /Pages 2 0 R >>');
  endObj();

  startObj(2);
  appendAscii(`<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>`);
  endObj();

  startObj(3);
  appendAscii('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  endObj();

  startObj(4);
  appendAscii('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  endObj();

  for (let i = 0; i < pageCount; i++) {
    const pageObjId = 5 + i * 2;
    const contentObjId = pageObjId + 1;
    const pageLines = pages[i];

    let streamStr = 'BT\n';
    let y = 800;
    for (const line of pageLines) {
      const fontRef = line.bold ? '/F2' : '/F1';
      streamStr += `${fontRef} ${line.size} Tf\n1 0 0 1 40 ${y.toFixed(1)} Tm\n(${toWinAnsiSafeString(line.text)}) Tj\n`;
      y -= line.size + 5.5;
    }
    streamStr += `/F1 8 Tf\n1 0 0 1 40 26 Tm\n(${toWinAnsiSafeString(
      `Ali Sem Saida | Documento gerado em ${new Date().toLocaleString('pt-AO')} | Pagina ${i + 1}/${pageCount}`
    )}) Tj\nET`;

    const streamBytes = encodeWinAnsiBytes(streamStr);

    startObj(pageObjId);
    appendAscii(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>`
    );
    endObj();

    startObj(contentObjId);
    appendAscii(`<< /Length ${streamBytes.length} >>\nstream\n`);
    appendBytes(streamBytes);
    appendAscii('\nendstream');
    endObj();
  }

  const totalObjs = 4 + pageCount * 2;
  const xrefOffset = byteLength;
  appendAscii(`xref\n0 ${totalObjs + 1}\n0000000000 65535 f \n`);
  for (let id = 1; id <= totalObjs; id++) {
    appendAscii(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  }
  appendAscii(
    `trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  );

  const output = new Uint8Array(byteLength);
  let cursor = 0;
  for (const chunk of chunks) {
    output.set(chunk, cursor);
    cursor += chunk.length;
  }
  return output;
}

export function exportDailyClosingPDF(
  preview: DailyClosingPreview,
  ordersForDate: Order[]
): void {
  const bytes = buildDailyClosingPdfBytes(preview, ordersForDate);
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `SemSaida_Fecho_Dia_${preview.businessDate}.pdf`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Opens browser print dialog for the Daily Closing report using a hidden same-origin iframe
 * (never triggers popup blockers or window.open).
 */
export function printDailyClosingReport(
  preview: DailyClosingPreview,
  ordersForDate: Order[]
): void {
  const closing = preview.closing;
  const stats = closing || preview.liveConsolidation;
  const recon = preview.reconciliation;

  const paymentRowsHtml = stats.paymentMethods
    .map(
      (pm) => `
      <tr>
        <td>${escapeHtmlReport(pm.label)}</td>
        <td class="num">${pm.ordersCount}</td>
        <td class="num">${escapeHtmlReport(formatKzPlain(pm.totalAmount))}</td>
        <td class="num ok">${escapeHtmlReport(formatKzPlain(pm.receivedAmount))} (${pm.receivedCount})</td>
        <td class="num warn">${escapeHtmlReport(formatKzPlain(pm.pendingAmount))} (${pm.pendingCount})</td>
      </tr>`
    )
    .join('');

  const orderRowsHtml = ordersForDate
    .map(
      (o) => `
      <tr>
        <td><strong>${escapeHtmlReport(o.orderNumber)}</strong></td>
        <td>${escapeHtmlReport(o.customer?.name || 'Cliente')}</td>
        <td>${escapeHtmlReport(o.status)}</td>
        <td>${escapeHtmlReport(getPaymentMethodLabel(normalizeOrderPaymentMethod(o.paymentMethod)))}</td>
        <td>${o.status === 'CANCELADO' ? 'Cancelado' : o.approved ? 'Recebido' : 'Pendente'}</td>
        <td class="num">${escapeHtmlReport(formatKzPlain(o.total || 0))}</td>
      </tr>`
    )
    .join('');

  const html = `<!doctype html>
<html lang="pt-AO">
<head>
<meta charset="utf-8" />
<title>Fecho do Dia ${escapeHtmlReport(preview.businessDate)} — ${escapeHtmlReport(STORE_CONFIG.brandName)}</title>
<style>
  body { font-family: Arial, sans-serif; color: #111827; padding: 24px; font-size: 12px; line-height: 1.45; }
  h1 { color: #70375E; margin: 0 0 4px 0; font-size: 18px; }
  h2 { color: #451B38; margin: 18px 0 8px 0; font-size: 13px; border-bottom: 1px solid #E5E7EB; padding-bottom: 4px; }
  .meta { background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 6px; padding: 10px 12px; margin-top: 10px; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 12px; }
  .kpi { border: 1px solid #E5E7EB; border-radius: 6px; padding: 8px 10px; }
  .kpi span { display: block; font-size: 10px; color: #6B7280; text-transform: uppercase; font-weight: bold; }
  .kpi strong { display: block; font-size: 14px; color: #111827; margin-top: 2px; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 11px; }
  th, td { border: 1px solid #E5E7EB; padding: 6px 8px; text-align: left; }
  th { background: #70375E; color: #FFFFFF; font-weight: bold; }
  .num { text-align: right; font-variant-numeric: tabular-nums; }
  .ok { color: #047857; font-weight: bold; }
  .warn { color: #B45309; font-weight: bold; }
</style>
</head>
<body>
  <h1>Relatório de Fecho do Dia — ${escapeHtmlReport(STORE_CONFIG.brandName)}</h1>
  <div>${escapeHtmlReport(STORE_CONFIG.legalName)} • NIF: ${escapeHtmlReport(STORE_CONFIG.nif)}</div>
  <div class="meta">
    <strong>Data de Negócio (Luanda):</strong> ${escapeHtmlReport(preview.businessDate)} &nbsp;|&nbsp;
    <strong>Estado:</strong> ${closing ? 'FECHADO E SELADO' : 'EM ABERTO (PRÉ-VISUALIZAÇÃO)'}<br/>
    <strong>Responsável:</strong> ${escapeHtmlReport(closing ? `${closing.closedByName} (${closing.closedByRole})` : 'Por confirmar')} &nbsp;|&nbsp;
    <strong>Registado em:</strong> ${escapeHtmlReport(closing ? new Date(closing.closedAt).toLocaleString('pt-AO') : '-')}<br/>
    ${closing ? `<strong>Código Integridade:</strong> ${escapeHtmlReport(closing.integrityHash)}<br/>` : ''}
    <strong>Observações:</strong> ${escapeHtmlReport(closing?.notes || 'Sem observações')}
  </div>

  <div class="kpis">
    <div class="kpi"><span>Total Pedidos</span><strong>${stats.totalOrders}</strong></div>
    <div class="kpi"><span>Vendas Brutas</span><strong>${escapeHtmlReport(formatKzPlain(stats.grossSalesTotal))}</strong></div>
    <div class="kpi"><span>Efetivamente Recebido</span><strong class="ok">${escapeHtmlReport(formatKzPlain(stats.totalReceived))}</strong></div>
    <div class="kpi"><span>Pagamentos Pendentes</span><strong class="warn">${escapeHtmlReport(formatKzPlain(stats.totalPendingPayment))}</strong></div>
  </div>
  <div style="margin-top:8px; font-size:11px; color:#374151;">
    Concluídos (Entregues): <strong>${stats.completedOrders}</strong> &nbsp;|&nbsp;
    Em Processamento: <strong>${stats.processingOrders}</strong> &nbsp;|&nbsp;
    Pendentes: <strong>${stats.pendingOrders}</strong> &nbsp;|&nbsp;
    Cancelados: <strong>${stats.canceledOrders}</strong> (${escapeHtmlReport(formatKzPlain(stats.canceledSalesTotal))})
  </div>

  ${
    recon && recon.hasSubsequentChanges
      ? `<div class="meta" style="border-color:#FCD34D;background:#FFFBEB;">
          <strong>Reconciliação Atual (Cobranças/Alterações Posteriores ao Fecho):</strong>
          Recebido Atual: ${escapeHtmlReport(formatKzPlain(recon.currentReceived))} |
          Pendente Atual: ${escapeHtmlReport(formatKzPlain(recon.currentPendingPayment))} |
          Cobrado Após Fecho: ${escapeHtmlReport(formatKzPlain(recon.subsequentlyCollectedAmount))}
         </div>`
      : ''
  }

  <h2>Discriminação por Método de Pagamento</h2>
  <table>
    <thead>
      <tr><th>Método</th><th class="num">Pedidos</th><th class="num">Vendas Ativas</th><th class="num">Recebido</th><th class="num">Pendente</th></tr>
    </thead>
    <tbody>${paymentRowsHtml}</tbody>
  </table>

  <h2>Pedidos do Dia (${ordersForDate.length})</h2>
  <table>
    <thead>
      <tr><th>N.º</th><th>Cliente</th><th>Estado</th><th>Método</th><th>Pagamento</th><th class="num">Total</th></tr>
    </thead>
    <tbody>${orderRowsHtml || '<tr><td colspan="6">Sem pedidos nesta data.</td></tr>'}</tbody>
  </table>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    }, 1000);
  };

  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  };
  iframe.srcdoc = html;
}


