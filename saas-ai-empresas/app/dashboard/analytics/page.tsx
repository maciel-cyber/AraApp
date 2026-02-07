'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { User } from '@/types'
import Button from '@/components/Button'
import Card from '@/components/Card'

export default function AnalyticsPage() {
  const [user, setUser] = useState<User | null>(null)
  const [dataInput, setDataInput] = useState('')
  const [question, setQuestion] = useState('')
  const [analysis, setAnalysis] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadUser()
  }, [])

  async function loadUser() {
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) return

    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single()

    if (profile) setUser(profile as User)
  }

  async function analyzeData() {
    if ((!dataInput.trim() && !question.trim()) || loading) return

    setLoading(true)
    setAnalysis('')

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: dataInput,
          question,
          userId: user?.id
        })
      })

      const result = await res.json()

      if (result.error) {
        throw new Error(result.error)
      }

      setAnalysis(result.analysis)

      if (user) {
        setUser({ ...user, credits: result.creditsRemaining })
      }
    } catch (error: any) {
      alert('Erro: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const quickQuestions = [
    'Quais são as principais tendências nestes dados?',
    'Identifique oportunidades de melhoria',
    'Faça uma análise SWOT baseada nestes dados',
    'Sugira ações para aumentar os resultados',
    'Compare o desempenho entre os períodos'
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">📊 Análise de Dados</h1>
              <p className="text-sm text-gray-600">Transforme seus dados em insights</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">{user?.credits} créditos</p>
              <a href="/dashboard" className="text-xs text-indigo-600 hover:underline">
                ← Voltar ao Dashboard
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <Card title="Seus Dados">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    Cole seus dados (CSV, texto, tabelas, etc.)
                  </label>
                  <textarea
                    value={dataInput}
                    onChange={(e) => setDataInput(e.target.value)}
                    placeholder="Ex:
Mês, Vendas, Clientes
Janeiro, 45000, 120
Fevereiro, 52000, 145
Março, 48000, 135
..."
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                    rows={10}
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    O que você quer saber?
                  </label>
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ex: Qual foi o mês com melhor desempenho?"
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    disabled={loading}
                  />
                </div>

                <Button
                  onClick={analyzeData}
                  disabled={!dataInput.trim() || loading}
                  isLoading={loading}
                  className="w-full"
                >
                  {loading ? 'Analisando...' : 'Analisar Dados'}
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  Análise consome 20 créditos
                </p>
              </div>
            </Card>

            <Card title="💡 Perguntas Rápidas">
              <div className="space-y-2">
                {quickQuestions.map((q, index) => (
                  <button
                    key={index}
                    onClick={() => setQuestion(q)}
                    className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors text-sm"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Result Section */}
          <div>
            <Card title="Análise e Insights" className="h-full">
              {analysis ? (
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border border-indigo-200">
                    <pre className="whitespace-pre-wrap text-sm text-gray-900 font-sans leading-relaxed">
                      {analysis}
                    </pre>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => navigator.clipboard.writeText(analysis)}
                      variant="secondary"
                      className="flex-1"
                    >
                      📋 Copiar Análise
                    </Button>
                    <Button
                      onClick={() => setAnalysis('')}
                      variant="ghost"
                      className="flex-1"
                    >
                      🗑️ Limpar
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <div className="text-6xl mb-4">📊</div>
                  <p className="mb-4">Cole seus dados e faça uma pergunta</p>
                  <div className="text-sm text-gray-500 max-w-md mx-auto">
                    <p className="mb-2">A IA pode analisar:</p>
                    <ul className="text-left space-y-1">
                      <li>• Dados de vendas e faturamento</li>
                      <li>• Métricas de marketing</li>
                      <li>• Dados de clientes</li>
                      <li>• Indicadores financeiros</li>
                      <li>• Qualquer dado estruturado</li>
                    </ul>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <Card>
            <div className="text-center">
              <div className="text-3xl mb-2">🎯</div>
              <h4 className="font-semibold text-gray-900 mb-1">Insights Acionáveis</h4>
              <p className="text-sm text-gray-600">
                Receba recomendações práticas baseadas nos seus dados
              </p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-3xl mb-2">📈</div>
              <h4 className="font-semibold text-gray-900 mb-1">Tendências</h4>
              <p className="text-sm text-gray-600">
                Identifique padrões e tendências nos seus negócios
              </p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-3xl mb-2">💡</div>
              <h4 className="font-semibold text-gray-900 mb-1">Oportunidades</h4>
              <p className="text-sm text-gray-600">
                Descubra oportunidades de crescimento e melhoria
              </p>
            </div>
          </Card>
        </div>
      </main>
    </div>
  )
}
