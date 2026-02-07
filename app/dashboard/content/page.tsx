'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function ContentPage() {
  const [user, setUser] = useState<any>(null)
  const [contentType, setContentType] = useState('email')
  const [prompt, setPrompt] = useState('')
  const [result, setResult] = useState('')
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

  async function generateContent() {
    if (!prompt.trim() || loading) return
    setLoading(true)
    setResult('')

    try {
      const res = await fetch('/api/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType, prompt, userId: user?.id })
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      
      setResult(data.content)
      if (user) setUser({ ...user, credits: data.creditsRemaining })
    } catch (error: any) {
      alert('Erro: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const types = [
    { id: 'email', name: '📧 Email', desc: 'Emails e newsletters' },
    { id: 'social', name: '📱 Redes Sociais', desc: 'Posts para Instagram, Facebook' },
    { id: 'blog', name: '📝 Blog', desc: 'Artigos e posts' },
    { id: 'ad', name: '🎯 Anúncios', desc: 'Google Ads, Facebook Ads' }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">✍️ Geração de Conteúdo</h1>
            <p className="text-sm text-gray-600">Crie conteúdo de marketing com IA</p>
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
              <h3 className="font-semibold mb-4">Tipo de Conteúdo</h3>
              <div className="grid grid-cols-2 gap-3">
                {types.map(type => (
                  <button
                    key={type.id}
                    onClick={() => setContentType(type.id)}
                    className={`p-4 border-2 rounded-lg text-left transition ${contentType === type.id ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}
                  >
                    <p className="font-semibold">{type.name}</p>
                    <p className="text-sm text-gray-600">{type.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-semibold mb-4">Descreva o que você quer</h3>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ex: Email de boas-vindas para novos clientes..."
                className="w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                rows={6}
              />
              <button
                onClick={generateContent}
                disabled={!prompt.trim() || loading}
                className="w-full mt-4 bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'Gerando...' : 'Gerar Conteúdo'}
              </button>
              <p className="text-xs text-gray-500 mt-2 text-center">15 créditos por geração</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold mb-4">Resultado</h3>
            {result ? (
              <div>
                <div className="bg-gray-50 rounded-lg p-4 border mb-4">
                  <pre className="whitespace-pre-wrap text-sm">{result}</pre>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => navigator.clipboard.writeText(result)}
                    className="flex-1 bg-gray-200 py-2 rounded hover:bg-gray-300"
                  >
                    📋 Copiar
                  </button>
                  <button
                    onClick={() => setResult('')}
                    className="flex-1 bg-gray-200 py-2 rounded hover:bg-gray-300"
                  >
                    🗑️ Limpar
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <div className="text-6xl mb-4">✍️</div>
                <p>O conteúdo gerado aparecerá aqui</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}