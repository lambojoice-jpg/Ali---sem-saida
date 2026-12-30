import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  FileSpreadsheet,
  FileText,
  History,
  Lock,
  Printer,
  RefreshCw,
  ShieldCheck,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { formatKwanza } from '../../config/storeConfig';
import {
  confirmDailyClosingServer,
  DailyClosingWithReconciliation,
  deleteOrdersForDayServer,
  fetchDailyClosingPreview,
  fetchDailyClosingsHistory,
} from '../../lib/dailyClosingsApi';
import type { AdminUser, DailyClosingPreview, Order } from '../../types';
import {
  computeDailyClosingPreview,
  filterOrdersByBusinessDate,
  getPaymentMethodLabel,
  getTodayLuandaDate,
  normalizeOrderPaymentMethod,
} from '../../utils/dailyClosing';
import {
  exportDailyClosingExcel,
  exportDailyClosingPDF,
  printDailyClosingReport,
} from '../../utils/exportUtils';

interface DailyClosingPanelProps {
  orders: Order[];
  adminUser?: AdminUser | null;
  isMasterAdmin?: boolean;
  onRefreshOrders?: () => Promise<void> | void;
  showNotification: (msg: string, type?: 'success' | 'info' | 'warning') => void;
}

function shiftDateString(dateStr: string, deltaDays: number): string {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return getTodayLuandaDate();
  }
  const dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + deltaDays));
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DailyClosingPanel: React.FC<DailyClosingPanelProps> = ({
  orders,
  adminUser,
  isMasterAdmin = false,
  onRefreshOrders,
  showNotification,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayLuandaDate());
  const [todayLuanda, setTodayLuanda] = useState<string>(() => getTodayLuandaDate());
  const [preview, setPreview] = useState<DailyClosingPreview>(() =>
    computeDailyClosingPreview(orders, getTodayLuandaDate())
  );
  const [fromServer, setFromServer] = useState<boolean>(true);
  const [loadingPreview, setLoadingPreview] = useState<boolean>(true);

  const [history, setHistory] = useState<DailyClosingWithReconciliation[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(true);
  const [filterFrom, setFilterFrom] = useState<string>('');
  const [filterTo, setFilterTo] = useState<string>('');

  const [notes, setNotes] = useState<string>('');
  const [pendingConfirmStep, setPendingConfirmStep] = useState<boolean>(false);
  const [deleteOrdersOnClose, setDeleteOrdersOnClose] = useState<boolean>(false);
  const [pendingDeleteOrdersStep, setPendingDeleteOrdersStep] = useState<boolean>(false);
  const [deletingOrders, setDeletingOrders] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const resolvedMaster = isMasterAdmin || adminUser?.role === 'MASTER_ADMIN';

  const loadPreview = useCallback(
    async (dateStr: string) => {
      setLoadingPreview(true);
      setActionError(null);
      try {
        const res = await fetchDailyClosingPreview(dateStr, orders);
        setPreview(res.preview);
        setTodayLuanda(res.todayLuanda);
        setFromServer(res.fromServer);
      } finally {
        setLoadingPreview(false);
      }
    },
    [orders]
  );

  const loadHistory = useCallback(
    async (range?: { from?: string; to?: string }) => {
      setLoadingHistory(true);
      try {
        const res = await fetchDailyClosingsHistory(orders, range);
        setHistory(res.closings);
        setTodayLuanda(res.todayLuanda);
      } finally {
        setLoadingHistory(false);
      }
    },
    [orders]
  );

  useEffect(() => {
    setPendingConfirmStep(false);
    setDeleteOrdersOnClose(false);
    setPendingDeleteOrdersStep(false);
    setActionError(null);
    void loadPreview(selectedDate);
  }, [selectedDate, loadPreview]);

  useEffect(() => {
    void loadHistory({
      from: filterFrom || undefined,
      to: filterTo || undefined,
    });
  }, [filterFrom, filterTo, loadHistory]);

  const handleRefreshAll = async () => {
    setActionError(null);
    if (onRefreshOrders) {
      await onRefreshOrders();
    }
    await Promise.all([
      loadPreview(selectedDate),
      loadHistory({
        from: filterFrom || undefined,
        to: filterTo || undefined,
      }),
    ]);
    showNotification('Dados de Fecho do Dia atualizados.', 'info');
  };

  const ordersForSelectedDate = useMemo(
    () => filterOrdersByBusinessDate(orders, selectedDate),
    [orders, selectedDate]
  );

  const closing = preview.closing;
  const stats = closing || preview.liveConsolidation;
  const reconciliation = preview.reconciliation;

  const isFutureDate = selectedDate > todayLuanda;
  const isHistoricalBlockedForJunior = !resolvedMaster && selectedDate < todayLuanda;
  const canConfirmClosing =
    !preview.isClosed &&
    !isFutureDate &&
    !isHistoricalBlockedForJunior &&
    fromServer &&
    !submitting;

  const handleConfirmClosing = async () => {
    if (!canConfirmClosing) return;
    setSubmitting(true);
    setActionError(null);
    try {
      const result = await confirmDailyClosingServer({
        businessDate: selectedDate,
        notes,
      });
      if (!result.ok) {
        setActionError(result.error || 'Não foi possível confirmar o fecho do dia.');
        return;
      }
      setPendingConfirmStep(false);
      const shouldAlsoDeleteOrders = deleteOrdersOnClose;
      setDeleteOrdersOnClose(false);
      setNotes('');

      if (shouldAlsoDeleteOrders) {
        const delRes = await deleteOrdersForDayServer(selectedDate);
        if (delRes.ok) {
          removeOrdersFromLocalCache(selectedDate);
          if (onRefreshOrders) {
            await onRefreshOrders();
          }
          await loadPreview(selectedDate);
          await loadHistory({
            from: filterFrom || undefined,
            to: filterTo || undefined,
          });
          showNotification(
            `Fecho do dia ${selectedDate} selado e ${delRes.deletedCount || 0} pedido(s)/dados desse dia eliminados!`,
            'success'
          );
          return;
        }
        setActionError(
          `Fecho selado, mas não foi possível eliminar os pedidos: ${delRes.error || 'erro desconhecido'}.`
        );
      }

      if (result.preview) {
        setPreview(result.preview);
      } else {
        await loadPreview(selectedDate);
      }
      await loadHistory({
        from: filterFrom || undefined,
        to: filterTo || undefined,
      });
      showNotification(
        result.message || `Fecho do dia ${selectedDate} confirmado e selado com sucesso.`,
        'success'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const removeOrdersFromLocalCache = (businessDate: string) => {
    if (typeof window === 'undefined') return;
    try {
      const storageKey = 'semsaida_orders_client_v2';
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const toRemoveIds = new Set(
            filterOrdersByBusinessDate(parsed as Order[], businessDate).map((o) => o.id)
          );
          const filtered = parsed.filter((o: Order) => !toRemoveIds.has(o.id));
          window.localStorage.setItem(storageKey, JSON.stringify(filtered));
        }
      }
      window.dispatchEvent(new CustomEvent('semsaida:orders_updated'));
    } catch {
      // ignore local cache errors
    }
  };

  const handleDeleteDayOrders = async () => {
    if (deletingOrders || isFutureDate) return;
    setDeletingOrders(true);
    setActionError(null);
    try {
      const res = await deleteOrdersForDayServer(selectedDate);
      if (!res.ok) {
        setActionError(res.error || 'Não foi possível eliminar os pedidos e dados deste dia.');
        return;
      }
      setPendingDeleteOrdersStep(false);
      removeOrdersFromLocalCache(selectedDate);
      if (onRefreshOrders) {
        await onRefreshOrders();
      }
      await Promise.all([
        loadPreview(selectedDate),
        loadHistory({
          from: filterFrom || undefined,
          to: filterTo || undefined,
        }),
      ]);
      showNotification(
        res.message || `Pedidos e dados de ${selectedDate} eliminados com sucesso.`,
        'success'
      );
    } finally {
      setDeletingOrders(false);
    }
  };

  const buildHistoryPreview = (item: DailyClosingWithReconciliation): {
    itemPreview: DailyClosingPreview;
    itemOrders: Order[];
  } => {
    const { reconciliation: itemRecon, ...plainClosing } = item;
    const itemOrders = filterOrdersByBusinessDate(orders, item.businessDate);
    const computed = computeDailyClosingPreview(orders, item.businessDate, plainClosing, history);
    return {
      itemPreview: {
        ...computed,
        closing: plainClosing,
        reconciliation: itemRecon || computed.reconciliation,
      },
      itemOrders,
    };
  };

  const yesterdayLuanda = shiftDateString(todayLuanda, -1);

  return (
    <div className="space-y-5">
      {/* Cabeçalho & Seleção de Data */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#70375E]/10 text-[#70375E] flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-black text-gray-900">Fecho do Dia &amp; Conciliação</h2>
                {preview.isClosed && closing ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    <span>Fechado &amp; Selado</span>
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>Dia em Aberto</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-600 mt-0.5">
                Consolidação diária oficial de vendas e recebimentos em Luanda (UTC+1). Cada fecho é imutável e nunca bloqueia o dia seguinte.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedDate(todayLuanda)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                selectedDate === todayLuanda
                  ? 'bg-[#70375E] text-white border-[#70375E]'
                  : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
              }`}
            >
              Hoje ({todayLuanda})
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(yesterdayLuanda)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                selectedDate === yesterdayLuanda
                  ? 'bg-[#70375E] text-white border-[#70375E]'
                  : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
              }`}
            >
              Ontem
            </button>
            <input
              type="date"
              value={selectedDate}
              max={todayLuanda}
              onChange={(e) => {
                if (e.target.value) setSelectedDate(e.target.value);
              }}
              aria-label="Selecionar data do fecho"
              className="px-3 py-2 rounded-xl border border-gray-300 bg-white text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#70375E]"
            />
            <button
              type="button"
              onClick={handleRefreshAll}
              disabled={loadingPreview}
              className="px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold flex items-center gap-1.5 transition disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingPreview ? 'animate-spin' : ''}`} />
              <span>Atualizar</span>
            </button>
          </div>
        </div>

        {/* Estado de ligação e selo */}
        {!fromServer && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-2 text-xs text-amber-900">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Ligação ao servidor temporariamente indisponível — a mostrar pré-visualização local. A confirmação oficial do fecho requer ligação ativa ao servidor.
            </span>
          </div>
        )}

        {preview.isClosed && closing && (
          <div className="p-4 bg-emerald-50/80 border border-emerald-200 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                Responsável pelo Fecho
              </span>
              <strong className="text-gray-900">
                {closing.closedByName} ({closing.closedByRole === 'MASTER_ADMIN' ? 'Master Admin' : 'Gestor Júnior'})
              </strong>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                Data / Hora do Registo
              </span>
              <strong className="text-gray-900 tabular-nums">
                {new Date(closing.closedAt).toLocaleString('pt-AO')}
              </strong>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                Selo de Integridade
              </span>
              <code className="text-[11px] font-mono font-bold text-emerald-900">
                {closing.integrityHash}
              </code>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                Observações Guardadas
              </span>
              <span className="text-gray-800">{closing.notes || 'Sem observações'}</span>
            </div>
          </div>
        )}

        {/* Botões de Impressão e Exportação */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-gray-100">
          <span className="text-[11px] text-gray-500">
            Relatório referente a <strong className="text-gray-800">{selectedDate}</strong> ({ordersForSelectedDate.length} pedidos registados na data)
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                printDailyClosingReport(preview, ordersForSelectedDate);
              }}
              className="px-3.5 py-2 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir</span>
            </button>
            <button
              type="button"
              onClick={() => {
                exportDailyClosingPDF(preview, ordersForSelectedDate);
                showNotification(`PDF do fecho (${selectedDate}) descarregado!`, 'success');
              }}
              className="px-3.5 py-2 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Exportar PDF</span>
            </button>
            <button
              type="button"
              onClick={() => {
                exportDailyClosingExcel(preview, ordersForSelectedDate);
                showNotification(`Excel do fecho (${selectedDate}) descarregado!`, 'success');
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Exportar Excel</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPIs Financeiros do Dia */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase block">
            Total de Pedidos
          </span>
          <div className="text-2xl font-black text-gray-900 mt-1 tabular-nums">
            {stats.totalOrders}
          </div>
          <span className="text-[11px] text-gray-500">
            {stats.canceledOrders > 0
              ? `${stats.totalOrders - stats.canceledOrders} ativos • ${stats.canceledOrders} cancelados`
              : 'Todos os pedidos do dia'}
          </span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 uppercase block">
            Total de Vendas (Bruto Ativo)
          </span>
          <div className="text-2xl font-black text-[#70375E] mt-1 tabular-nums">
            {formatKwanza(stats.grossSalesTotal)}
          </div>
          <span className="text-[11px] text-gray-500">
            Exclui pedidos cancelados ({formatKwanza(stats.canceledSalesTotal)})
          </span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-xs">
          <span className="text-[11px] font-bold text-emerald-700 uppercase block">
            Efetivamente Recebido
          </span>
          <div className="text-2xl font-black text-emerald-700 mt-1 tabular-nums">
            {formatKwanza(stats.totalReceived)}
          </div>
          <span className="text-[11px] text-emerald-700/80">
            {stats.approvedOrdersCount} pedido(s) com pagamento aprovado
          </span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-amber-200 shadow-xs">
          <span className="text-[11px] font-bold text-amber-800 uppercase block">
            Pagamentos Pendentes
          </span>
          <div className="text-2xl font-black text-amber-700 mt-1 tabular-nums">
            {formatKwanza(stats.totalPendingPayment)}
          </div>
          <span className="text-[11px] text-amber-800/80">
            {stats.unapprovedActiveOrdersCount} pedido(s) por confirmar recebimento
          </span>
        </div>
      </div>

      {/* Estados dos Pedidos */}
      <div className="bg-white rounded-3xl p-5 border border-gray-200 shadow-xs">
        <h3 className="text-xs font-black uppercase tracking-wider text-gray-700 mb-3">
          Distribuição por Estado dos Pedidos {preview.isClosed ? '(Snapshot do Fecho)' : '(Tempo Real)'}
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-100">
            <span className="text-[11px] font-bold text-emerald-800 block">Concluídos (Entregues)</span>
            <span className="text-xl font-black text-emerald-900 tabular-nums">
              {stats.completedOrders}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-100">
            <span className="text-[11px] font-bold text-sky-800 block">Em Processamento</span>
            <span className="text-xl font-black text-sky-900 tabular-nums">
              {stats.processingOrders}
            </span>
            <span className="text-[10px] text-sky-700 block">Preparação / A caminho</span>
          </div>
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-100">
            <span className="text-[11px] font-bold text-amber-800 block">Pendentes</span>
            <span className="text-xl font-black text-amber-900 tabular-nums">
              {stats.pendingOrders}
            </span>
          </div>
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-100">
            <span className="text-[11px] font-bold text-rose-800 block">Cancelados</span>
            <span className="text-xl font-black text-rose-900 tabular-nums">
              {stats.canceledOrders}
            </span>
            <span className="text-[10px] text-rose-700 block tabular-nums">
              {formatKwanza(stats.canceledSalesTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Discriminação por Método de Pagamento */}
      <div className="bg-white rounded-3xl p-5 border border-gray-200 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#70375E]" />
          <h3 className="text-sm font-black text-gray-900">
            Discriminação por Método de Pagamento
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500 uppercase text-[10px]">
                <th className="py-2.5 px-3 font-black">Método</th>
                <th className="py-2.5 px-3 font-black text-right">Pedidos</th>
                <th className="py-2.5 px-3 font-black text-right">Vendas Ativas</th>
                <th className="py-2.5 px-3 font-black text-right text-emerald-700">Recebido</th>
                <th className="py-2.5 px-3 font-black text-right text-amber-700">Pendente</th>
                <th className="py-2.5 px-3 font-black text-right text-rose-700">Cancelado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats.paymentMethods.map((pm) => (
                <tr key={pm.method} className="hover:bg-gray-50">
                  <td className="py-3 px-3 font-bold text-gray-900">{pm.label}</td>
                  <td className="py-3 px-3 text-right tabular-nums font-semibold">
                    {pm.ordersCount}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums font-bold text-gray-900">
                    {formatKwanza(pm.totalAmount)}
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums font-bold text-emerald-700">
                    {formatKwanza(pm.receivedAmount)}{' '}
                    <span className="text-[10px] font-normal text-gray-500">
                      ({pm.receivedCount})
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums font-bold text-amber-700">
                    {formatKwanza(pm.pendingAmount)}{' '}
                    <span className="text-[10px] font-normal text-gray-500">
                      ({pm.pendingCount})
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right tabular-nums text-rose-700">
                    {formatKwanza(pm.canceledAmount)}{' '}
                    <span className="text-[10px] text-gray-500">({pm.canceledCount})</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reconciliação de Pagamentos Posteriores (quando já existe fecho e houve alterações posteriores) */}
      {preview.isClosed && reconciliation && reconciliation.hasSubsequentChanges && (
        <div className="bg-amber-50/70 rounded-3xl p-5 border border-amber-200 shadow-xs space-y-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-700" />
              <h3 className="text-sm font-black text-amber-950">
                Acompanhamento de Pagamentos &amp; Atualizações Posteriores ao Fecho
              </h3>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-white border border-amber-300 text-amber-900">
              Registo Original Selado Preservado
            </span>
          </div>
          <p className="text-xs text-amber-900">
            Pedidos que estavam pendentes aquando do fecho foram atualizados posteriormente sem alterar o snapshot histórico nem duplicar valores:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="bg-white rounded-2xl p-3 border border-amber-200">
              <span className="text-[10px] font-bold uppercase text-gray-500 block">
                Recebido Atual Total da Data
              </span>
              <strong className="text-base font-black text-emerald-700 tabular-nums">
                {formatKwanza(reconciliation.currentReceived)}
              </strong>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-amber-200">
              <span className="text-[10px] font-bold uppercase text-gray-500 block">
                Cobrado Após o Fecho
              </span>
              <strong className="text-base font-black text-amber-800 tabular-nums">
                +{formatKwanza(reconciliation.subsequentlyCollectedAmount)} (
                {reconciliation.subsequentlyPaidOrders.length})
              </strong>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-amber-200">
              <span className="text-[10px] font-bold uppercase text-gray-500 block">
                Pendente Atual Restante
              </span>
              <strong className="text-base font-black text-gray-900 tabular-nums">
                {formatKwanza(reconciliation.currentPendingPayment)}
              </strong>
            </div>
          </div>

          {reconciliation.subsequentlyPaidOrders.length > 0 && (
            <div className="bg-white rounded-2xl border border-amber-200 divide-y divide-amber-100 text-xs">
              {reconciliation.subsequentlyPaidOrders.map((sp) => (
                <div
                  key={sp.id}
                  className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <strong className="text-gray-900">{sp.orderNumber}</strong> •{' '}
                    <span className="text-gray-700">{sp.customerName}</span> •{' '}
                    <span className="text-gray-500">{getPaymentMethodLabel(sp.paymentMethod)}</span>
                    {sp.receiptNumber && (
                      <span className="ml-2 font-mono text-[10px] text-emerald-700">
                        ({sp.receiptNumber})
                      </span>
                    )}
                  </div>
                  <div className="font-black text-emerald-700 tabular-nums">
                    +{formatKwanza(sp.total)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Recebimentos Nesta Data de Pedidos de Dias Anteriores (Informativo sem Duplicação) */}
      {preview.priorDayCollectionsApprovedOnDate.length > 0 && (
        <div className="bg-sky-50/70 rounded-3xl p-5 border border-sky-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h3 className="text-sm font-black text-sky-950">
              Recebimentos Confirmados Nesta Data de Pedidos de Dias Anteriores
            </h3>
            <span className="text-xs font-black text-sky-900 tabular-nums">
              Total: {formatKwanza(preview.priorDayCollectionsTotal)} (sem duplicação nas vendas de {selectedDate})
            </span>
          </div>
          <div className="bg-white rounded-2xl border border-sky-200 divide-y divide-sky-100 text-xs">
            {preview.priorDayCollectionsApprovedOnDate.map((col) => (
              <div
                key={col.orderId}
                className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <strong className="text-gray-900">{col.orderNumber}</strong> ({col.customerName}) •
                  Pedido de <strong>{col.originalBusinessDate}</strong> •{' '}
                  <span>{getPaymentMethodLabel(col.paymentMethod)}</span>
                  {col.wasOriginalDayClosed && (
                    <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                      Dia original já fechado
                    </span>
                  )}
                </div>
                <strong className="text-sky-900 tabular-nums">{formatKwanza(col.total)}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Caixa de Observações & Confirmação do Fecho */}
      {!preview.isClosed && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#70375E]/25 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#70375E]" />
            <h3 className="text-sm sm:text-base font-black text-gray-900">
              Confirmar Encerramento do Dia ({selectedDate})
            </h3>
          </div>

          {actionError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-2 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{actionError}</span>
            </div>
          )}

          {isFutureDate && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 font-medium">
              Não é possível encerrar uma data futura ({selectedDate}).
            </div>
          )}

          {isHistoricalBlockedForJunior && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 font-medium">
              Apenas o <strong>Master Admin</strong> tem permissão para confirmar fechos retroativos de datas anteriores a hoje ({todayLuanda}).
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-gray-700">
              Observações do Fecho (opcional — caixa físico, ocorrências, entregas pendentes)
            </label>
            <textarea
              rows={3}
              maxLength={1200}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Caixa físico conferido com TPA Multicaixa. 2 pedidos aguardam confirmação de entrega amanhã."
              className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#70375E]"
            />
          </div>

          {!pendingConfirmStep ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] text-gray-500">
                Responsável a registar:{' '}
                <strong className="text-gray-800">
                  {adminUser?.name || (resolvedMaster ? 'Master Admin' : 'Gestor Júnior')}
                </strong>
              </span>
              <button
                type="button"
                disabled={!canConfirmClosing}
                onClick={() => setPendingConfirmStep(true)}
                className="px-5 py-2.5 rounded-xl bg-[#70375E] hover:bg-[#582749] text-white text-xs font-black flex items-center gap-2 transition disabled:opacity-40"
              >
                <Lock className="w-4 h-4 text-[#ECA172]" />
                <span>Confirmar Fecho do Dia</span>
              </button>
            </div>
          ) : (
            <div className="p-4 bg-[#FAF6F8] border border-[#70375E]/30 rounded-2xl space-y-3">
              <div className="text-xs text-gray-800 space-y-1">
                <p className="font-black text-[#70375E]">
                  Confirma o encerramento definitivo da data {selectedDate}?
                </p>
                <p>
                  Resumo a selar: <strong>{stats.totalOrders} pedidos</strong> • Vendas brutas{' '}
                  <strong>{formatKwanza(stats.grossSalesTotal)}</strong> • Recebido{' '}
                  <strong className="text-emerald-700">{formatKwanza(stats.totalReceived)}</strong>{' '}
                  • Pendente{' '}
                  <strong className="text-amber-700">
                    {formatKwanza(stats.totalPendingPayment)}
                  </strong>
                  . Após confirmação, o registo do fecho não poderá ser alterado ou apagado.
                </p>
              </div>
              {ordersForSelectedDate.length > 0 && (
                <label className="flex items-start gap-2.5 p-2.5 rounded-xl bg-rose-50 border border-rose-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={deleteOrdersOnClose}
                    onChange={(e) => setDeleteOrdersOnClose(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-rose-700 rounded shrink-0 cursor-pointer"
                  />
                  <span className="text-[11px] leading-snug text-rose-900">
                    <strong className="block">
                      Eliminar também os {ordersForSelectedDate.length} pedido(s) e dados de clientes de {selectedDate}
                    </strong>
                    O resumo contabilístico do fecho fica guardado no histórico, mas os pedidos individuais e dados pessoais desse dia são apagados permanentemente.
                  </span>
                </label>
              )}
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setPendingConfirmStep(false);
                    setDeleteOrdersOnClose(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={!canConfirmClosing}
                  onClick={handleConfirmClosing}
                  className={`px-5 py-2 rounded-xl text-white text-xs font-black flex items-center gap-1.5 disabled:opacity-50 ${
                    deleteOrdersOnClose
                      ? 'bg-rose-700 hover:bg-rose-800'
                      : 'bg-emerald-700 hover:bg-emerald-800'
                  }`}
                >
                  {deleteOrdersOnClose ? (
                    <Trash2 className="w-4 h-4" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>
                    {submitting
                      ? deleteOrdersOnClose
                        ? 'A selar fecho e eliminar pedidos...'
                        : 'A selar fecho...'
                      : deleteOrdersOnClose
                      ? 'Selar Fecho e Eliminar Pedidos do Dia'
                      : 'Selar e Guardar Permanentemente'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Listagem Consolidada dos Pedidos da Data Selecionada */}
      <div className="bg-white rounded-3xl p-5 border border-gray-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-sm font-black text-gray-900">
              Pedidos Consolidados de {selectedDate} ({ordersForSelectedDate.length})
            </h3>
            <span className="text-[11px] text-gray-500">
              Ordens criadas nesta data operacional (África/Luanda)
            </span>
          </div>
          {ordersForSelectedDate.length > 0 && !isFutureDate && !pendingDeleteOrdersStep && (
            <button
              type="button"
              onClick={() => {
                setActionError(null);
                setPendingDeleteOrdersStep(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Eliminar Pedidos e Dados do Dia</span>
            </button>
          )}
        </div>

        {pendingDeleteOrdersStep && ordersForSelectedDate.length > 0 && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-300 space-y-3">
            <div className="flex items-start gap-2.5 text-xs text-rose-900">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-black">
                  Confirma a eliminação permanente dos pedidos de {selectedDate}?
                </p>
                <p>
                  Serão removidos <strong>{ordersForSelectedDate.length} pedido(s)</strong> e respetivos dados de clientes desta data no servidor e neste painel. Esta ação fica registada na auditoria e não pode ser desfeita.
                  {preview.isClosed ? ' O resumo financeiro selado do fecho permanece guardado no histórico.' : ''}
                </p>
              </div>
            </div>
            {actionError && (
              <div className="text-xs font-bold text-rose-800 bg-white/80 px-3 py-2 rounded-xl border border-rose-200">
                {actionError}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                disabled={deletingOrders}
                onClick={() => setPendingDeleteOrdersStep(false)}
                className="px-4 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deletingOrders}
                onClick={handleDeleteDayOrders}
                className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-black flex items-center gap-1.5 disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>
                  {deletingOrders
                    ? 'A eliminar pedidos...'
                    : `Confirmar Eliminação (${ordersForSelectedDate.length})`}
                </span>
              </button>
            </div>
          </div>
        )}

        {ordersForSelectedDate.length === 0 ? (
          <p className="text-xs text-gray-500 py-6 text-center">
            Nenhum pedido registado na data {selectedDate}.
          </p>
        ) : (
          <div className="overflow-x-auto max-h-80 border border-gray-100 rounded-2xl">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-gray-50 sticky top-0">
                <tr className="border-b border-gray-200 text-gray-500 uppercase text-[10px]">
                  <th className="py-2.5 px-3 font-black">N.º Pedido</th>
                  <th className="py-2.5 px-3 font-black">Hora</th>
                  <th className="py-2.5 px-3 font-black">Cliente</th>
                  <th className="py-2.5 px-3 font-black">Estado</th>
                  <th className="py-2.5 px-3 font-black">Método</th>
                  <th className="py-2.5 px-3 font-black">Pagamento</th>
                  <th className="py-2.5 px-3 font-black text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {ordersForSelectedDate.map((o) => {
                  const methodLabel = getPaymentMethodLabel(
                    normalizeOrderPaymentMethod(o.paymentMethod)
                  );
                  return (
                    <tr key={o.id} className="hover:bg-gray-50">
                      <td className="py-2.5 px-3 font-mono font-bold text-gray-900">
                        {o.orderNumber}
                      </td>
                      <td className="py-2.5 px-3 text-gray-500 tabular-nums">
                        {new Date(o.createdAt).toLocaleTimeString('pt-AO', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-gray-800">
                        {o.customer?.name || 'Cliente'}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-800 text-[10px] font-bold">
                          {o.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-gray-700">{methodLabel}</td>
                      <td className="py-2.5 px-3">
                        {o.status === 'CANCELADO' ? (
                          <span className="text-rose-700 font-bold">Cancelado</span>
                        ) : o.approved ? (
                          <span className="text-emerald-700 font-bold">
                            Recebido {o.receiptNumber ? `(${o.receiptNumber})` : ''}
                          </span>
                        ) : (
                          <span className="text-amber-700 font-bold">Pendente</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-black text-gray-900 tabular-nums">
                        {formatKwanza(o.total || 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Histórico Permanente de Fechos do Dia */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#70375E]/10 text-[#70375E] flex items-center justify-center shrink-0">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900">
                Histórico de Fechos Confirmados ({history.length})
              </h3>
              <p className="text-xs text-gray-500">
                Consulte, filtre por intervalo de datas e exporte qualquer fecho guardado permanentemente.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="flex items-center gap-1.5 text-gray-600 font-bold">
              <span>De</span>
              <input
                type="date"
                value={filterFrom}
                onChange={(e) => setFilterFrom(e.target.value)}
                className="px-2.5 py-1.5 border border-gray-300 rounded-xl bg-white text-xs font-semibold"
              />
            </label>
            <label className="flex items-center gap-1.5 text-gray-600 font-bold">
              <span>Até</span>
              <input
                type="date"
                value={filterTo}
                onChange={(e) => setFilterTo(e.target.value)}
                className="px-2.5 py-1.5 border border-gray-300 rounded-xl bg-white text-xs font-semibold"
              />
            </label>
            {(filterFrom || filterTo) && (
              <button
                type="button"
                onClick={() => {
                  setFilterFrom('');
                  setFilterTo('');
                }}
                className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        {loadingHistory && history.length === 0 ? (
          <p className="text-xs text-gray-500 py-6 text-center">
            A carregar histórico de fechos...
          </p>
        ) : history.length === 0 ? (
          <p className="text-xs text-gray-500 py-6 text-center">
            Ainda não existem fechos registados para o filtro selecionado.
          </p>
        ) : (
          <div className="space-y-2.5">
            {history.map((item) => {
              const isSelected = item.businessDate === selectedDate;
              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border transition flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#FAF6F8] border-[#70375E]/40'
                      : 'bg-gray-50/70 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong className="text-sm font-black text-gray-900 tabular-nums">
                        {item.businessDate}
                      </strong>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                        Selado
                      </span>
                      {item.reconciliation?.subsequentlyCollectedAmount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold tabular-nums">
                          +{formatKwanza(item.reconciliation.subsequentlyCollectedAmount)} cobrado após fecho
                        </span>
                      )}
                      <span className="text-[11px] text-gray-500">
                        por <strong>{item.closedByName}</strong> em{' '}
                        {new Date(item.closedAt).toLocaleString('pt-AO')}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-700 tabular-nums">
                      <span>
                        Pedidos: <strong>{item.totalOrders}</strong>
                      </span>
                      <span>
                        Vendas Brutas: <strong>{formatKwanza(item.grossSalesTotal)}</strong>
                      </span>
                      <span className="text-emerald-700">
                        Recebido no Fecho: <strong>{formatKwanza(item.totalReceived)}</strong>
                      </span>
                      <span className="text-amber-700">
                        Pendente no Fecho: <strong>{formatKwanza(item.totalPendingPayment)}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedDate(item.businessDate)}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-[#70375E]"
                    >
                      Abrir
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const { itemPreview, itemOrders } = buildHistoryPreview(item);
                        printDailyClosingReport(itemPreview, itemOrders);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-700 flex items-center gap-1"
                      title="Imprimir relatório"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Imprimir</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const { itemPreview, itemOrders } = buildHistoryPreview(item);
                        exportDailyClosingPDF(itemPreview, itemOrders);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-[#70375E] flex items-center gap-1"
                      title="Exportar PDF"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const { itemPreview, itemOrders } = buildHistoryPreview(item);
                        exportDailyClosingExcel(itemPreview, itemOrders);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-emerald-700 flex items-center gap-1"
                      title="Exportar Excel"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Excel</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
