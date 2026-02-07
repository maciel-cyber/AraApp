# 🚀 AraAI - SaaS de IA para Empresas

Um SaaS completo de Inteligência Artificial focado em ajudar empresas a crescerem através de:
- 🤖 Assistente conversacional inteligente
- 📊 Análise de dados e métricas
- ✍️ Geração de conteúdo de marketing
- ⚡ Automações personalizadas

## 🛠️ Tecnologias

- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Banco de Dados**: Supabase (PostgreSQL)
- **Autenticação**: Supabase Auth
- **IA**: OpenAI GPT-4
- **Pagamentos**: Stripe
- **Hospedagem**: Vercel (recomendado)

## 📋 Pré-requisitos

- Node.js 20+
- Conta no Supabase
- Chave API da OpenAI
- Conta no Stripe (modo teste para desenvolvimento)

## 🚀 Instalação

### 1. Clone o repositório e instale dependências

\`\`\`bash
git clone <seu-repo>
cd meu-ai-saas
npm install
\`\`\`

### 2. Configure as variáveis de ambiente

Copie o arquivo \`.env.example\` para \`.env.local\`:

\`\`\`bash
cp .env.example .env.local
\`\`\`

Edite o \`.env.local\` com suas credenciais.

### 3. Configure o Supabase

#### 3.1. Crie um projeto no Supabase

Vá para [supabase.com](https://supabase.com) e crie um novo projeto.

#### 3.2. Execute as queries SQL para criar as tabelas

No Supabase SQL Editor, execute:

\`\`\`sql
-- Criar tabela de perfis
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  company_name TEXT,
  plan TEXT NOT NULL DEFAULT 'free',
  credits INTEGER NOT NULL DEFAULT 100,
  stripe_customer_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela de conversas
CREATE TABLE conversations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  title TEXT NOT NULL,
  messages JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela de gerações
CREATE TABLE generations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  type TEXT NOT NULL,
  input TEXT NOT NULL,
  output TEXT NOT NULL,
  tokens_used INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar RLS (Row Level Security)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE generations ENABLE ROW LEVEL SECURITY;

-- Políticas de acesso
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view own conversations" ON conversations
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own generations" ON generations
  FOR ALL USING (auth.uid() = user_id);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at BEFORE UPDATE ON conversations
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
\`\`\`

### 4. Configure a OpenAI

1. Vá para [platform.openai.com](https://platform.openai.com)
2. Crie uma API key
3. Adicione ao \`.env.local\`

### 5. Configure o Stripe

#### 5.1. Configure o Stripe CLI (para webhooks locais)

\`\`\`bash
# Instale o Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Escute webhooks localmente
stripe listen --forward-to localhost:3000/api/webhooks/stripe
\`\`\`

#### 5.2. Crie os produtos no Stripe Dashboard

1. Vá para [dashboard.stripe.com/products](https://dashboard.stripe.com/products)
2. Crie 3 produtos:
   - **Básico**: R$ 49/mês
   - **Profissional**: R$ 149/mês
   - **Enterprise**: R$ 499/mês
3. Copie os Price IDs e adicione ao \`.env.local\`

### 6. Execute o projeto

\`\`\`bash
npm run dev
\`\`\`

Acesse: [http://localhost:3000](http://localhost:3000)

## 📁 Estrutura do Projeto

\`\`\`
meu-ai-saas/
├── app/
│   ├── api/                    # API Routes
│   │   ├── chat/              # Chat com IA
│   │   ├── generate-content/  # Geração de conteúdo
│   │   ├── analyze/           # Análise de dados
│   │   ├── create-checkout/   # Checkout Stripe
│   │   └── webhooks/          # Webhooks Stripe
│   ├── dashboard/             # Páginas do dashboard
│   │   ├── page.tsx          # Dashboard principal
│   │   ├── chat/             # Módulo de chat
│   │   ├── content/          # Geração de conteúdo
│   │   ├── analytics/        # Análise de dados
│   │   └── pricing/          # Planos e preços
│   ├── login/                # Página de login
│   ├── layout.tsx            # Layout raiz
│   └── globals.css           # Estilos globais
├── components/               # Componentes reutilizáveis
│   ├── Button.tsx
│   └── Card.tsx
├── lib/                      # Utilitários
│   └── supabase.ts          # Cliente Supabase
├── types/                    # Tipos TypeScript
│   └── index.ts
└── package.json
\`\`\`

## 🎯 Funcionalidades

### ✅ Implementadas

- ✅ Autenticação completa (login, cadastro)
- ✅ Dashboard interativo
- ✅ Assistente de IA conversacional
- ✅ Geração de conteúdo (emails, posts, blogs, anúncios)
- ✅ Análise de dados com IA
- ✅ Sistema de créditos
- ✅ 4 planos de assinatura
- ✅ Integração com Stripe
- ✅ Interface profissional com Tailwind CSS

### 🚧 Para Implementar

- [ ] Módulo de Automações
- [ ] Histórico de conversas
- [ ] Exportação de conteúdo (PDF, DOCX)
- [ ] Integrações (Google Analytics, CRM)
- [ ] Dashboard de administrador
- [ ] Testes automatizados
- [ ] Métricas de uso

## 🔐 Segurança

- ✅ Row Level Security (RLS) no Supabase
- ✅ Validação de créditos antes de cada operação
- ✅ Webhooks seguros do Stripe
- ✅ Variáveis de ambiente protegidas
- ✅ HTTPS obrigatório em produção

## 📊 Consumo de Créditos

| Ação | Créditos |
|------|----------|
| Mensagem no chat | 10 |
| Geração de conteúdo | 15 |
| Análise de dados | 20 |
| Automação | 25 |

## 🚀 Deploy

### Vercel (Recomendado)

1. Push para GitHub
2. Conecte no [vercel.com](https://vercel.com)
3. Configure as variáveis de ambiente
4. Deploy automático!

### Configurações importantes:

- Configure o webhook do Stripe para produção
- Atualize \`NEXT_PUBLIC_APP_URL\` para seu domínio
- Use chaves de produção (Stripe, OpenAI)

## 💰 Modelo de Negócio

### Planos:

- **Gratuito**: 100 créditos/mês - R$ 0
- **Básico**: 1.000 créditos/mês - R$ 49
- **Profissional**: 5.000 créditos/mês - R$ 149
- **Enterprise**: 50.000 créditos/mês - R$ 499

### Receita Projetada (100 clientes):

- 50 Free = R$ 0
- 30 Básico = R$ 1.470
- 15 Pro = R$ 2.235
- 5 Enterprise = R$ 2.495

**Total: R$ 6.200/mês**

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📝 Licença

MIT License - veja o arquivo LICENSE para detalhes

## 📧 Suporte

Para dúvidas ou suporte:
- Email: suporte@araai.com
- Discord: [link]
- Documentação: [link]

---

Desenvolvido com ❤️ usando Next.js e OpenAI
\`\`\`
