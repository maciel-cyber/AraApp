'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { User } from '@/types'
import Card from '@/components/Card'
import Button from '@/components/Button'
import { useRouter } from 'next/navigation'

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    loadUser()
  }, [])

  async function loadUser() {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      
      if (!authUser) {
        router.push('/login')
        return
      }

      // Buscar perfil do usuário
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single()

      if (profile) {
        setUser(profile as User)
      }
    } catch (error) {
      console.error('Erro ao carregar usuário:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!user) return null

  const modules = [
    {
      title: '🤖 Assistente de IA',
      description: 'Converse com seu assistente inteligente para obter insights',
      href: '/dashboard/chat',
      color: 'bg-blue-50 border-blue-200'
    },
    {
      title: '📊 Análise de Dados',
      description: 'Analise métricas e dados do seu negócio',
      href: '/dashboard/analytics',
      color: 'bg-green-50 border-green-200'
    },
    {
      title: '✍️ Geração de Conteúdo',
      description: 'Crie conteúdo de marketing, emails e posts',
      href: '/dashboard/content',
      color: 'bg-purple-50 border-purple-200'
    },
    {
      title: '⚡ Automações',
      description: 'Configure automações para seu negócio',
      href: '/dashboard/automations',
      color: 'bg-orange-50 border-orange-200'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">AraAI</h1>
              <p className="text-sm text-gray-600">
                {user.company_name || user.email}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">
                  Plano: {user.plan.charAt(0).toUpperCase() + user.plan.slice(1)}
                </p>
                <p className="text-xs text-gray-600">
                  {user.credits} créditos restantes
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Bem-vindo */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Bem-vindo de volta! 👋
          </h2>
          <p className="text-gray-600">
            Escolha um módulo para começar a trabalhar
          </p>
        </div>

        {/* Módulos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {modules.map((module) => (
            <Card
              key={module.href}
              className={`${module.color} cursor-pointer hover:shadow-lg transition-all duration-200`}
              onClick={() => router.push(module.href)}
            >
              <div className="space-y-3">
                <h3 className="text-xl font-semibold text-gray-900">
                  {module.title}
                </h3>
                <p className="text-gray-600 text-sm">
                  {module.description}
                </p>
                <Button variant="primary" size="sm">
                  Acessar →
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Estatísticas rápidas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-indigo-600">{user.credits}</p>
              <p className="text-sm text-gray-600 mt-1">Créditos disponíveis</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-green-600">0</p>
              <p className="text-sm text-gray-600 mt-1">Conversas este mês</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-3xl font-bold text-purple-600">0</p>
              <p className="text-sm text-gray-600 mt-1">Conteúdos gerados</p>
            </div>
          </Card>
        </div>

        {/* CTA Upgrade */}
        {user.plan === 'free' && (
          <Card className="mt-8 bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
            <div className="text-center py-4">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Desbloqueie todo o potencial da IA 🚀
              </h3>
              <p className="text-gray-600 mb-4">
                Faça upgrade para um plano pago e tenha acesso a recursos avançados
              </p>
              <Button onClick={() => router.push('/dashboard/pricing')}>
                Ver Planos
              </Button>
            </div>
          </Card>
        )}
      </main>
    </div>
  )
}
