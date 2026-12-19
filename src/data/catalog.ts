import { CategoryInfo, Product } from '../types';

export const CATEGORIES: CategoryInfo[] = [
  {
    id: 'eletrodomesticos',
    name: 'Eletrodomésticos',
    description: 'Fogões, geleiras, micro-ondas, TVs, ar-condicionado e máquinas de lavar',
    iconName: 'Flame',
    itemCount: 6,
  },
  {
    id: 'utensilios-cozinha',
    name: 'Utensílios de Cozinha',
    description: 'Panelas de granito, facas chef, batedeiras, liquidificadores e taças',
    iconName: 'ChefHat',
    itemCount: 6,
  },
  {
    id: 'pequenos-eletronicos',
    name: 'Pequenos Eletrónicos',
    description: 'Colunas Bluetooth, fones ANC, smartwatches, ring lights e tosquiadeiras',
    iconName: 'Speaker',
    itemCount: 7,
  },
  {
    id: 'malas-acessorios',
    name: 'Malas, Pastas e Acessórios',
    description: 'Mochilas reforçadas, pastas de couro, malas de viagem rígidas e carteiras',
    iconName: 'Briefcase',
    itemCount: 4,
  },
  {
    id: 'variedades-utilidades',
    name: 'Variedades e Utilidades',
    description: 'Air fryers, garrafas térmicas LED, ferros a vapor e ventiladores',
    iconName: 'Sparkles',
    itemCount: 5,
  },
  {
    id: 'material-escolar',
    name: 'Material Escolar',
    description: 'Mochilas escolares, kits de cadernos, lápis de cor, calculadoras e estojos',
    iconName: 'BookOpen',
    itemCount: 5,
  },
  {
    id: 'material-escritorio',
    name: 'Material de Escritório',
    description: 'Resmas de papel A4, organizadores de mesa, agrafadores, dossiers e quadros',
    iconName: 'FileText',
    itemCount: 5,
  },
  {
    id: 'plasticos',
    name: 'Plásticos e Utilidades',
    description: 'Caixas organizadoras, potes herméticos, gaveteiros, bacias e baldes',
    iconName: 'Package',
    itemCount: 5,
  },
];

export const PRODUCTS_CATALOG: Product[] = [];
