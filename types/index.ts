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

export const PLANS = [
  {
    id: 'free',
    name: 'Gratuito',
    price: 0,
    credits: 100,
    features: [
      '100 creditos por mes',
      'Assistente basico',
      'Geracao de conteudo limitada',
      'Suporte por email'
    ]
  },
  {
    id: 'basic',
    name: 'Basico',
    price: 49,
    credits: 1000,
    features: [
      '1.000 creditos por mes',
      'Assistente completo',
      'Geracao de conteudo ilimitada',
      'Analise de dados basica',
      'Suporte prioritario'
    ]
  },
  {
    id: 'pro',
    name: 'Profissional',
    price: 149,
    credits: 5000,
    features: [
      '5.000 creditos por mes',
      'Todos recursos do Basico',
      'Automacoes avancadas',
      'Analise completa',
      'Integracoes API',
      'Suporte 24/7'
    ]
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 499,
    credits: 50000,
    features: [
      '50.000 creditos por mes',
      'Todos recursos do Pro',
      'Personalizacao completa',
      'Equipe dedicada',
      'SLA garantido',
      'Onboarding personalizado'
    ]
  }
]