export interface User {
  id: string
  email: string
  company_name?: string
  plan: 'free' | 'basic' | 'pro' | 'enterprise'
  credits: number
  stripe_customer_id?: string
}

export interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  created_at: Date
  updated_at: Date
}

export interface Generation {
  id: string
  type: 'content' | 'analysis' | 'automation'
  input: string
  output: string
  tokens_used: number
  created_at: Date
}

export interface Plan {
  id: 'free' | 'basic' | 'pro' | 'enterprise'
  name: string
  price: number
  credits: number
  features: string[]
  stripePriceId?: string
}

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Gratuito',
    price: 0,
    credits: 100,
    features: [
      '100 créditos por mês',
      'Assistente básico',
      'Geração de conteúdo limitada',
      'Suporte por email'
    ]
  },
  {
    id: 'basic',
    name: 'Básico',
    price: 49,
    credits: 1000,
    features: [
      '1.000 créditos por mês',
      'Assistente conversacional completo',
      'Geração de conteúdo ilimitada',
      'Análise de dados básica',
      'Suporte prioritário'
    ],
    stripePriceId: process.env.STRIPE_PRICE_BASIC
  },
  {
    id: 'pro',
    name: 'Profissional',
    price: 149,
    credits: 5000,
    features: [
      '5.000 créditos por mês',
      'Todos recursos do Básico',
      'Automações avançadas',
      'Análise de dados completa',
      'Integrações API',
      'Suporte 24/7'
    ],
    stripePriceId: process.env.STRIPE_PRICE_PRO
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 499,
    credits: 50000,
    features: [
      '50.000 créditos por mês',
      'Todos recursos do Pro',
      'Personalização completa',
      'Equipe dedicada',
      'SLA garantido',
      'Onboarding personalizado'
    ],
    stripePriceId: process.env.STRIPE_PRICE_ENTERPRISE
  }
]
