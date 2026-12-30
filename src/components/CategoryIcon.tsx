import React from 'react';
import {
  BookOpen,
  Briefcase,
  ChefHat,
  FileText,
  Flame,
  Gift,
  Heart,
  Home,
  Layers,
  Package,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Speaker,
  Star,
  Tag,
  Wrench,
} from 'lucide-react';

export interface CategoryIconOption {
  name: string;
  label: string;
}

export const CATEGORY_ICON_OPTIONS: CategoryIconOption[] = [
  { name: 'Package', label: 'Caixa / Geral' },
  { name: 'Flame', label: 'Eletrodomésticos' },
  { name: 'ChefHat', label: 'Cozinha' },
  { name: 'Speaker', label: 'Áudio / Som' },
  { name: 'Smartphone', label: 'Eletrónicos' },
  { name: 'Briefcase', label: 'Malas / Pastas' },
  { name: 'Sparkles', label: 'Novidades / Beleza' },
  { name: 'BookOpen', label: 'Escolar / Livros' },
  { name: 'FileText', label: 'Escritório' },
  { name: 'ShoppingBag', label: 'Compras / Moda' },
  { name: 'Shirt', label: 'Vestuário' },
  { name: 'Home', label: 'Casa / Decor' },
  { name: 'Heart', label: 'Cuidados / Saúde' },
  { name: 'Wrench', label: 'Ferramentas' },
  { name: 'Gift', label: 'Presentes' },
  { name: 'Tag', label: 'Promoções' },
  { name: 'Star', label: 'Destaques' },
  { name: 'Layers', label: 'Variedades' },
];

export const ALLOWED_CATEGORY_ICON_NAMES = new Set(CATEGORY_ICON_OPTIONS.map((i) => i.name));

export function getCategoryIconComponent(iconName?: string) {
  switch (iconName) {
    case 'Flame':
      return Flame;
    case 'ChefHat':
      return ChefHat;
    case 'Speaker':
      return Speaker;
    case 'Smartphone':
      return Smartphone;
    case 'Briefcase':
      return Briefcase;
    case 'Sparkles':
      return Sparkles;
    case 'BookOpen':
      return BookOpen;
    case 'FileText':
      return FileText;
    case 'Package':
      return Package;
    case 'ShoppingBag':
      return ShoppingBag;
    case 'Shirt':
      return Shirt;
    case 'Home':
      return Home;
    case 'Heart':
      return Heart;
    case 'Wrench':
      return Wrench;
    case 'Gift':
      return Gift;
    case 'Tag':
      return Tag;
    case 'Star':
      return Star;
    default:
      return Layers;
  }
}

export function slugifyCategoryId(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

interface CategoryIconProps {
  name?: string;
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({ name, className = 'w-5 h-5' }) => {
  const Icon = getCategoryIconComponent(name);
  return <Icon className={className} />;
};
