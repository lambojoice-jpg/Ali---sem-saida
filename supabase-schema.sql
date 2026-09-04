-- ============================================================
-- BANCO DE DADOS SUPABASE — SEM SAÍDA (AZENIDE LDA)
-- Versão: 1.0.0 (Produção E-commerce Android & Web)
-- Tabelas, Relacionamentos, Políticas RLS e Índices de Alta Performance
-- ============================================================

-- 1. EXTENSÕES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. TABELA DE CATEGORIAS
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon_name TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TABELA DE PRODUTOS
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY DEFAULT uuid_generate_v4()::TEXT,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  category_id TEXT REFERENCES categories(id) ON DELETE SET NULL,
  original_price NUMERIC(12, 2) NOT NULL,
  current_price NUMERIC(12, 2) NOT NULL,
  discount_percentage INT DEFAULT 0,
  stock INT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'ATIVO' CHECK (status IN ('ATIVO', 'INATIVO', 'ESGOTADO', 'RASCUNHO')),
  main_image TEXT NOT NULL,
  gallery JSONB DEFAULT '[]'::JSONB,
  features JSONB DEFAULT '[]'::JSONB,
  is_featured BOOLEAN DEFAULT FALSE,
  is_promo BOOLEAN DEFAULT FALSE,
  is_popular BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TABELA DE ZONAS DE ENTREGA
CREATE TABLE IF NOT EXISTS delivery_zones (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  fee NUMERIC(10, 2) NOT NULL,
  estimated_time TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ATIVO' CHECK (status IN ('ATIVO', 'INATIVO')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TABELA DE PEDIDOS
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  delivery_zone TEXT NOT NULL,
  address TEXT NOT NULL,
  reference_point TEXT,
  notes TEXT,
  subtotal NUMERIC(12, 2) NOT NULL,
  delivery_fee NUMERIC(10, 2) NOT NULL,
  total NUMERIC(12, 2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDENTE' CHECK (status IN ('PENDENTE', 'EM_PREPARACAO', 'A_CAMINHO', 'ENTREGUE', 'CANCELADO')),
  items JSONB NOT NULL DEFAULT '[]'::JSONB,
  whatsapp_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. TABELA DE CONFIGURAÇÕES DA LOJA
CREATE TABLE IF NOT EXISTS store_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- POLÍTICAS DE SEGURANÇA ROW LEVEL SECURITY (RLS)
-- Princípio de Menor Privilégio (Least Privilege)
-- ============================================================

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;

-- Categorias: Qualquer usuário público pode consultar
CREATE POLICY "Leitura pública de categorias"
  ON categories FOR SELECT
  USING (true);

-- Produtos: Usuários públicos só podem ver produtos ATIVOS ou ESGOTADOS (não RASCUNHOS ou INATIVOS)
CREATE POLICY "Leitura pública de produtos ativos"
  ON products FOR SELECT
  USING (status IN ('ATIVO', 'ESGOTADO'));

-- Zonas de Entrega: Leitura pública das zonas ativas
CREATE POLICY "Leitura pública de zonas de entrega"
  ON delivery_zones FOR SELECT
  USING (status = 'ATIVO');

-- Pedidos: Clientes anônimos podem CRIAR novos pedidos (INSERT)
CREATE POLICY "Inserção pública de novos pedidos"
  ON orders FOR INSERT
  WITH CHECK (true);

-- Pedidos: Bloqueio de leitura irrestrita pública de pedidos de terceiros (somente administradores autenticados)
CREATE POLICY "Acesso a pedidos por administradores"
  ON orders FOR SELECT
  USING (auth.role() = 'authenticated');

-- Configurações da loja: Leitura pública de metadados
CREATE POLICY "Leitura pública de configurações gerais"
  ON store_settings FOR SELECT
  USING (true);

-- ============================================================
-- ÍNDICES DE ALTA PERFORMANCE
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_promo ON products(is_promo);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);
