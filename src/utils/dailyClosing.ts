import type {
  AdminRole,
  DailyClosingPaymentBreakdown,
  DailyClosingPreview,
  DailyClosingPriorDayCollection,
  DailyClosingReconciliation,
  DailyClosingRecord,
  Order,
  PaymentMethod,
} from '../types';

const LUANDA_OFFSET_MS = 60 * 60 * 1000; // Africa/Luanda is UTC+1 year-round (no DST)

export const PAYMENT_METHOD_META: Array<{ method: PaymentMethod; label: string }> = [
  { method: 'DINHEIRO', label: 'Dinheiro na Entrega' },
  { method: 'TPA_ENTREGA', label: 'TPA na Entrega (Multicaixa)' },
  { method: 'TRANSFERENCIA_MCX', label: 'Transferência / MCX Express' },
];

export function isValidBusinessDate(dateStr: unknown): dateStr is string {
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

/**
 * Converts an ISO timestamp or Date into the deterministic Africa/Luanda (UTC+1) YYYY-MM-DD business date.
 */
export function getLuandaDateString(dateInput?: string | Date | number): string {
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

export function getTodayLuandaDate(): string {
  const shifted = new Date(Date.now() + LUANDA_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const day = String(shifted.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function normalizeOrderPaymentMethod(method?: string): PaymentMethod {
  if (method === 'TPA_ENTREGA') return 'TPA_ENTREGA';
  if (method === 'TRANSFERENCIA_MCX') return 'TRANSFERENCIA_MCX';
  return 'DINHEIRO';
}

export function getPaymentMethodLabel(method?: string): string {
  const norm = normalizeOrderPaymentMethod(method);
  const found = PAYMENT_METHOD_META.find((m) => m.method === norm);
  return found ? found.label : 'Dinheiro na Entrega';
}

export function filterOrdersByBusinessDate(orders: Order[], businessDate: string): Order[] {
  if (!isValidBusinessDate(businessDate)) return [];
  return orders
    .filter((o) => Boolean(o?.createdAt) && getLuandaDateString(o.createdAt) === businessDate)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function aggregateOrdersForDate(ordersForDate: Order[]) {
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

export function buildDailyClosingSnapshotPayload(
  allOrders: Order[],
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

export function computeDailyClosingReconciliation(
  allOrders: Order[],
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

/**
 * Finds orders created on earlier dates whose payment approval (`approvedAt`) occurred on `businessDate`.
 * Displayed for cash-flow transparency without altering or double-counting `businessDate` gross sales.
 */
export function computePriorDayCollectionsApprovedOnDate(
  allOrders: Order[],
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

export function computeDailyClosingPreview(
  allOrders: Order[],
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
