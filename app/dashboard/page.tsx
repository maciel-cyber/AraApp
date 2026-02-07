'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function Dashboard() {
  const [user, setUser] = useState<any>(null)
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

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single()

      if (profile) {
        setUser(profile)
      }
    } catch (error) {
      console.error('Erro:', error)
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
    { title: '🤖 Assistente de IA', description: 'Converse com seu assistente inteligente', href: '/dashboard/chat', color: 'bg-blue-50 border-blue-200' },
    { title: '📊 Análise de Dados', description: 'Analise métricas do seu negócio', href: '/dashboard/analytics', color: 'bg-green-50 border-green-200' },
    { title: '✍️ Geração de Conteúdo', description: 'Crie conteúdo de marketing', href: '/dashboard/content', color: 'bg-purple-50 border-purple-200' },
    { title: '💎 Planos', description: 'Gerencie sua assinatura', href: '/dashboard/pricing', color: 'bg-orange-50 border-orange-200' }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">AraAI</h1>
              <p className="text-sm text-gray-600">{user.company_name || user.email}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium">Plano: {user.plan}</p>
                <p className="text-xs text-gray-600">{user.credits} créditos</p>
              </div>
              <button onClick={handleLogout} className="text-sm text-gray-600 hover:text-gray-900">
                Sair
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Bem-vindo! 👋</h2>
          <p className="text-gray-600">Escolha um módulo para começar</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {modules.map((module) => (
            <div
              key={module.href}
              onClick={() => router.push(module.href)}
              className={`${module.color} border-2 rounded-lg p-6 cursor-pointer hover:shadow-lg transition`}
            >
              <h3 className="text-xl font-semibold mb-2">{module.title}</h3>
              <p className="text-gray-600 text-sm mb-4">{module.description}</p>
              <button className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">
                Acessar →
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <p className="text-3xl font-bold text-indigo-600">{user.credits}</p>
            <p className="text-sm text-gray-600 mt-1">Créditos disponíveis</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <p className="text-3xl font-bold text-green-600">0</p>
            <p className="text-sm text-gray-600 mt-1">Conversas este mês</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <p className="text-3xl font-bold text-purple-600">0</p>
            <p className="text-sm text-gray-600 mt-1">Conteúdos gerados</p>
          </div>
        </div>
      </main>
    </div>
  )
}