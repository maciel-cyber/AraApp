'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { User } from '@/types'
import Button from '@/components/Button'
import Card from '@/components/Card'

type ContentType = 'email' | 'social' | 'blog' | 'ad'

export default function ContentPage() {
  const [user, setUser] = useState<User | null>(null)
  const [contentType, setContentType] = useState<ContentType>('email')
  const [prompt, setPrompt] = useState('')
  const [tone, setTone] = useState('professional')
  const [result, setResult] = useState('')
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

  async function generateContent() {
    if (!prompt.trim() || loading) return

    setLoading(true)
    setResult('')

    try {
      const res = await fetch('/api/generate-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentType,
          prompt,
          tone,
          userId: user?.id
        })
      })

      const data = await res.json()

      if (data.error) {
        throw new Error(data.error)
      }

      setResult(data.content)

      if (user) {
        setUser({ ...user, credits: data.creditsRemaining })
      }
    } catch (error: any) {
      alert('Erro: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const contentTypes = [
    { id: 'email', name: '📧 Email Marketing', description: 'Emails para campanhas e newsletters' },
    { id: 'social', name: '📱 Posts para Redes Sociais', description: 'Instagram, Facebook, LinkedIn' },
    { id: 'blog', name: '📝 Artigos de Blog', description: 'Conteúdo para blog e SEO' },
    { id: 'ad', name: '🎯 Anúncios', description: 'Textos para Google Ads e Facebook Ads' }
  ]

  const tones = [
    { id: 'professional', name: 'Profissional' },
    { id: 'casual', name: 'Casual' },
    { id: 'enthusiastic', name: 'Entusiasmado' },
    { id: 'formal', name: 'Formal' },
    { id: 'friendly', name: 'Amigável' }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">✍️ Geração de Conteúdo</h1>
              <p className="text-sm text-gray-600">Crie conteúdo de marketing com IA</p>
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
            <Card title="Configuração do Conteúdo">
              {/* Tipo de Conteúdo */}
              <div className="space-y-3 mb-6">
                <label className="block text-sm font-medium text-gray-900">
                  Tipo de Conteúdo
                </label>
                <div className="grid grid-cols-1 gap-3">
                  {contentTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setContentType(type.id as ContentType)}
                      className={`text-left p-4 rounded-lg border-2 transition-all ${
                        contentType === type.id
                          ? 'border-indigo-600 bg-indigo-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <p className="font-semibold text-gray-900">{type.name}</p>
                      <p className="text-sm text-gray-600">{type.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Tom de Voz */}
              <div className="space-y-3 mb-6">
                <label className="block text-sm font-medium text-gray-900">
                  Tom de Voz
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {tones.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Prompt */}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-900">
                  Descreva o que você quer
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ex: Email de lançamento de produto para clientes VIP..."
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  rows={6}
                  disabled={loading}
                />
              </div>

              <Button
                onClick={generateContent}
                disabled={!prompt.trim() || loading}
                isLoading={loading}
                className="w-full mt-4"
              >
                {loading ? 'Gerando...' : 'Gerar Conteúdo'}
              </Button>

              <p className="text-xs text-gray-500 mt-2 text-center">
                Geração consome 15 créditos
              </p>
            </Card>
          </div>

          {/* Result Section */}
          <div>
            <Card title="Resultado" className="h-full">
              {result ? (
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <pre className="whitespace-pre-wrap text-sm text-gray-900 font-sans">
                      {result}
                    </pre>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => navigator.clipboard.writeText(result)}
                      variant="secondary"
                      className="flex-1"
                    >
                      📋 Copiar
                    </Button>
                    <Button
                      onClick={() => setResult('')}
                      variant="ghost"
                      className="flex-1"
                    >
                      🗑️ Limpar
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <div className="text-6xl mb-4">✍️</div>
                  <p>O conteúdo gerado aparecerá aqui</p>
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* Exemplos */}
        <Card className="mt-8" title="💡 Exemplos de Prompts">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              'Email de boas-vindas para novos clientes da minha loja de roupas',
              'Post para Instagram sobre o lançamento do nosso novo produto',
              'Artigo de blog sobre as tendências do mercado em 2026',
              'Anúncio do Google Ads para vender cursos online'
            ].map((example, index) => (
              <button
                key={index}
                onClick={() => setPrompt(example)}
                className="text-left p-3 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors text-sm"
              >
                {example}
              </button>
            ))}
          </div>
        </Card>
      </main>
    </div>
  )
}
