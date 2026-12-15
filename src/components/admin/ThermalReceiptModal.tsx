import React, { useState } from 'react';
import {
  Printer,
  X,
  FileText,
  Truck,
  CheckCircle2,
  Copy,
  Receipt,
  Download,
  Share2,
} from 'lucide-react';
import { Order } from '../../types';
import { STORE_CONFIG } from '../../config/storeConfig';

interface ThermalReceiptModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
}

type ReceiptFormat = '80mm' | '58mm' | 'a4';

export const ThermalReceiptModal: React.FC<ThermalReceiptModalProps> = ({
  order,
  isOpen,
  onClose,
}) => {
  const [format, setFormat] = useState<ReceiptFormat>('80mm');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleCopySummary = () => {
    const text = `*GUIA DE EXPEDIÇÃO - SEM SAÍDA LUANDA*
Pedido: ${order.orderNumber}
Data: ${new Date(order.createdAt).toLocaleString('pt-AO')}
Cliente: ${order.customer.name}
Telefone: ${order.customer.phone}
Zona: ${order.customer.zoneName}
Endereço: ${order.customer.address}
Ref: ${order.customer.reference}
Itens:
${order.items.map((i) => ` - ${i.quantity}x ${i.name} (${i.unitPrice.toLocaleString('pt-AO')} Kz)`).join('\n')}
Subtotal: ${order.subtotal.toLocaleString('pt-AO')} Kz
Taxa Entrega: ${order.deliveryFee.toLocaleString('pt-AO')} Kz
*TOTAL A COBRAR: ${order.total.toLocaleString('pt-AO')} Kz*
Notas: ${order.customer.notes || 'Sem observações'}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const formattedDate = new Date(order.createdAt).toLocaleDateString('pt-AO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/65 backdrop-blur-xs overflow-y-auto">
      {/* Container Principal */}
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-gray-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Cabeçalho do Modal (não impresso) */}
        <div className="p-4 sm:px-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/70 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-[#70375E]/10 text-[#70375E] flex items-center justify-center">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-gray-900 text-base leading-tight">
                Impressão de Guia de Entrega &amp; Recibo
              </h3>
              <p className="text-xs text-gray-500 font-mono">
                {order.orderNumber} • {order.customer.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Barra de Formato (80mm / 58mm / A4) */}
        <div className="px-4 sm:px-6 py-3 bg-gray-100/60 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-gray-200 shadow-2xs">
            <button
              type="button"
              onClick={() => setFormat('80mm')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                format === '80mm'
                  ? 'bg-[#70375E] text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Térmica 80mm
            </button>
            <button
              type="button"
              onClick={() => setFormat('58mm')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                format === '58mm'
                  ? 'bg-[#70375E] text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Térmica 58mm (Portátil)
            </button>
            <button
              type="button"
              onClick={() => setFormat('a4')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                format === 'a4'
                  ? 'bg-[#70375E] text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Recibo A4 (PDF)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="px-3 py-1.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-2xs"
              title="Copiar texto formatado para envio no WhatsApp"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-gray-500" />
                  <span>Copiar Texto</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-1.5 bg-[#70375E] hover:bg-[#582749] active:scale-95 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-xs cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Imprimir / PDF</span>
            </button>
          </div>
        </div>

        {/* Visualizador do Talão (Área de Rolagem) */}
        <div className="p-4 sm:p-6 overflow-y-auto bg-gray-200 flex justify-center flex-1">
          <div
            id="thermal-printable-receipt"
            className={`bg-white shadow-lg text-black font-mono leading-tight p-4 border border-dashed border-gray-300 transition-all ${
              format === '80mm'
                ? 'w-[320px] text-[12px]'
                : format === '58mm'
                ? 'w-[230px] text-[10.5px] p-2.5'
                : 'w-[480px] text-[13px] p-8 border-solid rounded-xl'
            }`}
          >
            {/* CABEÇALHO */}
            <div className="text-center pb-3 border-b border-black space-y-1">
              <div className="font-black text-base uppercase tracking-wider">
                {STORE_CONFIG.brandName}
              </div>
              <div className="text-[10px] uppercase font-bold text-gray-800">
                {STORE_CONFIG.legalName}
              </div>
              <div className="text-[10px]">NIF: {STORE_CONFIG.nif}</div>
              <div className="text-[10px]">Morro Bento • São Paulo | Luanda</div>
              <div className="text-[10px]">Tel: {STORE_CONFIG.phonePrimary}</div>
            </div>

            {/* TÍTULO DA GUIA / FATURA */}
            <div className="py-2.5 text-center border-b border-black">
              {order.approved ? (
                <>
                  <div className="font-black text-sm uppercase">
                    {format === 'a4' ? 'FATURA / RECIBO OFICIAL' : 'FATURA-RECIBO OFICIAL'}
                  </div>
                  <div className="text-[11px] font-bold mt-0.5">
                    FATURA: {order.invoiceNumber}
                  </div>
                  <div className="text-[11px] font-bold">
                    RECIBO: {order.receiptNumber}
                  </div>
                  <div className="text-[9.5px] text-gray-700">
                    ENCOMENDA: {order.orderNumber}
                  </div>
                  <div className="text-[9.5px] text-gray-700">
                    Aprovado em: {order.approvedAt ? new Date(order.approvedAt).toLocaleString('pt-AO') : formattedDate}
                  </div>
                  {order.verificationHash && (
                    <div className="text-[9px] text-gray-600 mt-0.5">
                      Cód. Verificação: {order.verificationHash}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="font-black text-xs uppercase text-amber-800">
                    PEDIDO PENDENTE DE APROVAÇÃO
                  </div>
                  <div className="text-[11px] font-bold mt-0.5">
                    ENCOMENDA: {order.orderNumber}
                  </div>
                  <div className="text-[9px] text-gray-700 mt-1 border border-dashed border-gray-500 p-1">
                    A Fatura e o Recibo de Pagamento só serão emitidos após aprovação da venda pelo Administrador.
                  </div>
                </>
              )}
            </div>

            {/* DADOS DO CLIENTE E ENTREGA */}
            <div className="py-2.5 border-b border-black space-y-1">
              <div className="font-bold uppercase text-[11px] underline">
                DESTINATÁRIO:
              </div>
              <div>
                <strong>Cliente:</strong> {order.customer.name}
              </div>
              <div>
                <strong>Telefone:</strong> {order.customer.phone}
              </div>
              <div>
                <strong>Zona:</strong> {order.customer.zoneName}
              </div>
              <div>
                <strong>Endereço:</strong> {order.customer.address}
              </div>
              {order.customer.reference && (
                <div>
                  <strong>Ref:</strong> {order.customer.reference}
                </div>
              )}
              {order.customer.notes && (
                <div className="p-1 bg-gray-100 rounded text-[10px] mt-1 border border-gray-300">
                  <strong>Obs:</strong> {order.customer.notes}
                </div>
              )}
            </div>

            {/* ITENS DA ENCOMENDA */}
            <div className="py-2.5 border-b border-black">
              <div className="font-bold uppercase text-[11px] mb-1.5 flex justify-between">
                <span>ARTIGO</span>
                <span>TOTAL</span>
              </div>
              <div className="space-y-1.5">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start gap-1">
                    <div className="flex-1">
                      <div>
                        {item.quantity}x {item.name}
                      </div>
                      <div className="text-[9.5px] text-gray-600">
                        SKU: {item.sku} • {item.unitPrice.toLocaleString('pt-AO')} Kz/un
                      </div>
                    </div>
                    <div className="font-bold text-right shrink-0">
                      {item.subtotal.toLocaleString('pt-AO')} Kz
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* TOTAIS E PAGAMENTO */}
            <div className="py-2.5 border-b border-black space-y-1">
              <div className="flex justify-between">
                <span>Subtotal Mercadoria:</span>
                <span>{order.subtotal.toLocaleString('pt-AO')} Kz</span>
              </div>
              <div className="flex justify-between">
                <span>Taxa de Entrega ({order.customer.zoneName}):</span>
                <span>{order.deliveryFee.toLocaleString('pt-AO')} Kz</span>
              </div>
              <div className="flex justify-between items-center text-sm font-black pt-1 border-t border-dotted border-black">
                <span>A COBRAR NO DESTINO:</span>
                <span className="text-base">{order.total.toLocaleString('pt-AO')} Kz</span>
              </div>
            </div>

            {/* INSTRUÇÕES DO ESTAFETA E ASSINATURA */}
            <div className="pt-3 space-y-3 text-[10px]">
              <div className="border border-black p-1.5 rounded text-center font-bold">
                ESTADO: {order.status} • CONFERIR MERCADORIA NO ATO DA ENTREGA
              </div>

              <div className="space-y-1">
                <div>Troco solicitado para: ____________________</div>
                <div>Forma: [ ] Dinheiro  [ ] TPA / Multicaixa  [ ] Pago</div>
              </div>

              <div className="pt-4 border-t border-black space-y-2">
                <div className="text-center text-[9px] uppercase text-gray-700">
                  Assinatura de Recepção do Cliente
                </div>
                <div className="border-b border-black h-6 w-3/4 mx-auto" />
                <div className="text-center text-[9px] text-gray-600">
                  Nome legível &amp; Data: ____/____/2026
                </div>
              </div>

              {/* RODAPÉ TÉRMICO */}
              <div className="text-center pt-2 text-[9px] text-gray-700">
                Obrigado pela preferência!
                <br />
                {STORE_CONFIG.tiktok} • {STORE_CONFIG.instagram}
                <br />
                *** SEM SAÍDA LUANDA ***
              </div>
            </div>
          </div>
        </div>

        {/* Barra de Ações Inferior (não impressa) */}
        <div className="p-3 sm:px-6 bg-gray-50 border-t border-gray-100 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-gray-500 hidden sm:inline">
            Dica: No diálogo de impressão, selecione a sua impressora térmica de bobina ou &quot;Salvar como PDF&quot;.
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-200 rounded-xl transition"
            >
              Fechar
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-5 py-2 bg-[#70375E] hover:bg-[#582749] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition shadow-md"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Talão</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
