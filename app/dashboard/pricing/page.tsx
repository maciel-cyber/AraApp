'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { PLANS } from '@/types'

export default function PricingPage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState<string | null>(null)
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

  async function handleSubscribe(planId: string) {
    if (!user) return
    setLoading(planId)

    try {
      const res = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, userId: user.id })
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      if (data.url) window.location.href = data.url
    } catch (error: any) {
      alert('Erro: ' + error.message)
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">💎 Planos e Preços</h1>
            <p className="text-sm text-gray-600">Escolha o plano ideal</p>
          </div>
          <a href="/dashboard" className="text-sm text-indigo-600 hover:underline">← Dashboard</a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-12">
        {user && user.plan !== 'free' && (
          <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
            <p>Você está no plano <strong>{user.plan.toUpperCase()}</strong></p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {PLANS.map(plan => {
            const isCurrentPlan = user?.plan === plan.id
            return (
              <div
                key={plan.id}
                className={`bg-white rounded-lg shadow-lg p-6 ${plan.id === 'pro' ? 'ring-2 ring-indigo-600' : ''}`}
              >
                {plan.id === 'pro' && (
                  <div className="text-center mb-4">
                    <span className="bg-indigo-600 text-white text-xs font-bold px-4 py-1 rounded-full">
                      MAIS POPULAR
                    </span>
                  </div>
                )}
                
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <div className="text-4xl font-bold text-gray-900 mb-1">
                    {plan.price === 0 ? 'Grátis' : `R$ ${plan.price}`}
                  </div>
                  {plan.price > 0 && <p className="text-sm text-gray-600">/mês</p>}
                  <p className="text-sm text-gray-600 mt-2">{plan.credits.toLocaleString()} créditos</p>
                </div>

                <button
                  onClick={() => handleSubscribe(plan.id)}
                  disabled={isCurrentPlan || loading !== null}
                  className={`w-full py-3 rounded-lg font-medium mb-6 ${
                    plan.id === 'pro' 
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  } disabled:opacity-50`}
                >
                  {isCurrentPlan ? 'Plano Atual' : (loading === plan.id ? 'Processando...' : 'Assinar')}
                </button>

                <div className="space-y-3">
                  {plan.features.map((feature, i) => (
                    <div key={i} className="flex items-start">
                      <svg className="w-5 h-5 text-green-500 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span className="text-sm text-gray-600">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold mb-2">Como funcionam os créditos?</h3>
            <p className="text-sm text-gray-600">
              Cada ação consome créditos. Créditos são renovados mensalmente.
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="font-semibold mb-2">Posso cancelar?</h3>
            <p className="text-sm text-gray-600">
              Sim! Cancele a qualquer momento sem taxas.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}