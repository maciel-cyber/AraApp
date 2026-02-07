'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function AnalyticsPage() {
  const [user, setUser] = useState<any>(null)
  const [dataInput, setDataInput] = useState('')
  const [question, setQuestion] = useState('')
  const [analysis, setAnalysis] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    loadUser()
  }, [])

  async function loadUser() {
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) return router.push('/login')
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', authUser.id).single()
    if (profile) setUser(profile)
  }

  async function analyzeData() {
    if (!dataInput.trim() || loading) return
    setLoading(true)
    setAnalysis('')

    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: dataInput, question, userId: user?.id })
      })
      const result = await res.json()
      if (result.error) throw new Error(result.error)
      
      setAnalysis(result.analysis)
      if (user) setUser({ ...user, credits: result.creditsRemaining })
    } catch (error: any) {
      alert('Erro: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const quickQuestions = [
    'Quais são as principais tendências?',
    'Identifique oportunidades de melhoria',
    'Faça uma análise SWOT',
    'Sugira ações para aumentar resultados'
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">📊 Análise de Dados</h1>
            <p className="text-sm text-gray-600">Transforme dados em insights</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium">{user?.credits} créditos</p>
            <a href="/dashboard" className="text-xs text-indigo-600 hover:underline">← Dashboard</a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-semibold mb-4">Seus Dados</h3>
              <textarea
                value={dataInput}
                onChange={(e) => setDataInput(e.target.value)}
                placeholder="Cole seus dados aqui (CSV, tabelas, texto...)&#10;&#10;Exemplo:&#10;Mês, Vendas, Clientes&#10;Janeiro, 45000, 120&#10;Fevereiro, 52000, 145&#10;Março, 48000, 135"
                className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                rows={10}
              />
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-semibold mb-4">Pergunta</h3>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="O que você quer saber?"
                className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={analyzeData}
                disabled={!dataInput.trim() || loading}
                className="w-full mt-4 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'Analisando...' : 'Analisar Dados'}
              </button>
              <p className="text-xs text-gray-500 mt-2 text-center">20 créditos por análise</p>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-semibold mb-3">💡 Perguntas Rápidas</h3>
              <div className="space-y-2">
                {quickQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => setQuestion(q)}
                    className="w-full text-left p-3 border rounded hover:bg-gray-50 text-sm"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold mb-4">Análise e Insights</h3>
            {analysis ? (
              <div>
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border border-indigo-200 mb-4">
                  <pre className="whitespace-pre-wrap text-sm">{analysis}</pre>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => navigator.clipboard.writeText(analysis)}
                    className="flex-1 bg-gray-200 py-2 rounded hover:bg-gray-300"
                  >
                    📋 Copiar
                  </button>
                  <button
                    onClick={() => setAnalysis('')}
                    className="flex-1 bg-gray-200 py-2 rounded hover:bg-gray-300"
                  >
                    🗑️ Limpar
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <div className="text-6xl mb-4">📊</div>
                <p className="mb-4">Cole seus dados e faça uma pergunta</p>
                <div className="text-sm text-gray-500 max-w-md mx-auto text-left">
                  <p className="mb-2">A IA pode analisar:</p>
                  <ul className="space-y-1">
                    <li>• Dados de vendas e faturamento</li>
                    <li>• Métricas de marketing</li>
                    <li>• Dados de clientes</li>
                    <li>• Indicadores financeiros</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}