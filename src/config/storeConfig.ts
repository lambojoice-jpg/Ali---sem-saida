import { DeliveryZone, StoreConfig } from '../types';

export const STORE_CONFIG: StoreConfig = {
  legalName: 'Azenide - Comércio e Serviços (SU), LDA',
  brandName: 'Sem Saída',
  brandSubname: 'Ali Sem Saída',
  logoUrl: 'https://www.image2url.com/r2/default/images/1788807750099-5840d2cc-6a5e-4fb6-aec5-d299a07fdcd1.jpg',
  nif: '5000481572',
  addressMain: 'Morro Bento, em frente ao Hotel Fleuma, Luanda, Angola',
  addressReference: 'Em frente ao Hotel Fleuma',
  addressBranch: 'Rua Cônego Manuel das Neves, Bairro São Paulo, Luanda, Angola',
  phonePrimary: '+244947876304',
  phoneSecondary: '+244947495751',
  tiktok: '@alikhatoun13',
  tiktokUrl: 'https://www.tiktok.com/@alikhatoun13',
  instagram: '@ali.semsaida',
  instagramUrl: 'https://www.instagram.com/ali.semsaida/',
  youtubeUrl: 'https://www.youtube.com/@AliKhatoun13',
  facebookUrl: 'https://www.facebook.com/Alisemsaida1?locale=pt_BR',
  currencySymbol: 'Kz',
  androidPackageId: 'ao.semsaida.app',
  bankDetails: [
    {
      bankName: 'Banco BAI',
      iban: 'AO06.0040.0000.4815.7201.1015.4',
      accountHolder: 'Azenide - Comércio e Serviços (SU), LDA',
      mcxPhone: '947 876 304',
    },
    {
      bankName: 'Banco BFA',
      iban: 'AO06.0006.0000.5840.1234.1018.9',
      accountHolder: 'Azenide - Comércio e Serviços (SU), LDA',
      mcxPhone: '947 495 751',
    },
  ],
};

export const OFFICIAL_COLORS = {
  pinkPrimary: '#E27B88',
  wineDark: '#70375E',
  peachOrange: '#ECA172',
  white: '#FFFFFF',
  anthraciteBlack: '#222222',
};

// Zonas de Entrega oficiais para Luanda com taxas reais e prazos
export const INITIAL_DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: 'morro-bento',
    name: 'Morro Bento (Sede)',
    fee: 2500,
    estimatedTime: '1 a 3 horas',
    status: 'ATIVO',
  },
  {
    id: 'sao-paulo',
    name: 'São Paulo (Loja)',
    fee: 3000,
    estimatedTime: '2 a 4 horas',
    status: 'ATIVO',
  },
  {
    id: 'talatona',
    name: 'Talatona',
    fee: 3500,
    estimatedTime: 'Mesmo dia (2 a 5h)',
    status: 'ATIVO',
  },
  {
    id: 'kilamba',
    name: 'Centralidade do Kilamba',
    fee: 4500,
    estimatedTime: 'Mesmo dia',
    status: 'ATIVO',
  },
  {
    id: 'benfica',
    name: 'Benfica',
    fee: 4000,
    estimatedTime: 'Mesmo dia',
    status: 'ATIVO',
  },
  {
    id: 'samba',
    name: 'Samba',
    fee: 3000,
    estimatedTime: '2 a 4 horas',
    status: 'ATIVO',
  },
  {
    id: 'palanca',
    name: 'Palanca',
    fee: 3000,
    estimatedTime: '2 a 4 horas',
    status: 'ATIVO',
  },
  {
    id: 'viana',
    name: 'Viana / Estalagem / Zango',
    fee: 5000,
    estimatedTime: '24 horas',
    status: 'ATIVO',
  },
  {
    id: 'maianga',
    name: 'Maianga / Alvalade',
    fee: 3000,
    estimatedTime: '2 a 4 horas',
    status: 'ATIVO',
  },
  {
    id: 'mutamba',
    name: 'Mutamba / Ingombota / Miramar',
    fee: 3000,
    estimatedTime: '2 a 4 horas',
    status: 'ATIVO',
  },
  {
    id: 'cacuaco',
    name: 'Cacuaco',
    fee: 6000,
    estimatedTime: '24 horas',
    status: 'ATIVO',
  },
];

// Utilitário para formatação padrão de Kwanza Angolano (ex: 79.900 Kz)
export function formatKwanza(amount: number): string {
  const formatted = new Intl.NumberFormat('pt-AO', {
    maximumFractionDigits: 0,
  }).format(amount).replace(/,/g, '.');
  return `${formatted} Kz`;
}

// Formatador de número de telefone limpo para links WhatsApp e chamada telefónica
export function cleanPhoneNumber(phone: string): string {
  return phone.replace(/[^0-9]/g, '');
}
