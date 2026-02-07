'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { User, PLANS } from '@/types'
import Button from '@/components/Button'
import Card from '@/components/Card'

export default function PricingPage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState<string | null>(null)
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly')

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

  async function handleSubscribe(planId: string) {
    if (!user) return

    setLoading(planId)

    try {
      const res = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId,
          userId: user.id,
          billingCycle
        })
      })

      const data = await res.json()

      if (data.error) {
        throw new Error(data.error)
      }

      // Redirecionar para o Stripe Checkout
      if (data.url) {
        window.location.href = data.url
      }
    } catch (error: any) {
      alert('Erro ao processar pagamento: ' + error.message)
      setLoading(null)
    }
  }

  const getPrice = (plan: typeof PLANS[0]) => {
    const price = billingCycle === 'annual' ? plan.price * 10 : plan.price
    return price
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">💎 Planos e Preços</h1>
              <p className="text-sm text-gray-600">Escolha o plano ideal para seu negócio</p>
            </div>
            <a href="/dashboard" className="text-sm text-indigo-600 hover:underline">
              ← Voltar ao Dashboard
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Billing Toggle */}
        <div className="flex justify-center mb-12">
          <div className="bg-white rounded-lg shadow-sm p-1 inline-flex border border-gray-200">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                billingCycle === 'monthly'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Mensal
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-6 py-2 rounded-md text-sm font-medium transition-all ${
                billingCycle === 'annual'
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Anual
              <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded">
                -17%
              </span>
            </button>
          </div>
        </div>

        {user && user.plan !== 'free' && (
          <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
            <p className="text-blue-900">
              Você está no plano <strong>{user.plan.charAt(0).toUpperCase() + user.plan.slice(1)}</strong>
            </p>
          </div>
        )}

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {PLANS.map((plan) => {
            const isCurrentPlan = user?.plan === plan.id
            const price = getPrice(plan)
            const discount = billingCycle === 'annual' ? ' (2 meses grátis)' : ''

            return (
              <Card
                key={plan.id}
                className={`relative ${
                  plan.id === 'pro'
                    ? 'ring-2 ring-indigo-600 shadow-xl'
                    : ''
                }`}
              >
                {plan.id === 'pro' && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-indigo-600 text-white text-xs font-bold px-4 py-1 rounded-full">
                      MAIS POPULAR
                    </span>
                  </div>
                )}

                <div className="text-center space-y-4">
                  <h3 className="text-2xl font-bold text-gray-900">{plan.name}</h3>
                  
                  <div>
                    <div className="text-4xl font-bold text-gray-900">
                      {price === 0 ? 'Grátis' : `R$ ${price}`}
                    </div>
                    {price > 0 && (
                      <p className="text-sm text-gray-600 mt-1">
                        /{billingCycle === 'monthly' ? 'mês' : 'ano'}
                        {discount}
                      </p>
                    )}
                  </div>

                  <div className="text-sm text-gray-600 font-medium">
                    {plan.credits.toLocaleString()} créditos
                  </div>

                  <Button
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={isCurrentPlan || loading !== null}
                    isLoading={loading === plan.id}
                    variant={plan.id === 'pro' ? 'primary' : 'secondary'}
                    className="w-full"
                  >
                    {isCurrentPlan ? 'Plano Atual' : 'Assinar'}
                  </Button>

                  <div className="pt-4 border-t border-gray-200">
                    <ul className="space-y-3 text-left text-sm">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-start">
                          <svg
                            className="w-5 h-5 text-green-500 mr-2 flex-shrink-0"
                            fill="none"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path d="M5 13l4 4L19 7"></path>
                          </svg>
                          <span className="text-gray-600">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>

        {/* FAQ */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
            Perguntas Frequentes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <Card>
              <h3 className="font-semibold text-gray-900 mb-2">Como funcionam os créditos?</h3>
              <p className="text-sm text-gray-600">
                Cada ação (chat, geração de conteúdo, análise) consome uma quantidade específica de créditos. Os créditos são renovados mensalmente.
              </p>
            </Card>
            <Card>
              <h3 className="font-semibold text-gray-900 mb-2">Posso cancelar a qualquer momento?</h3>
              <p className="text-sm text-gray-600">
                Sim! Você pode cancelar sua assinatura a qualquer momento sem taxas ou multas.
              </p>
            </Card>
            <Card>
              <h3 className="font-semibold text-gray-900 mb-2">Posso fazer upgrade do plano?</h3>
              <p className="text-sm text-gray-600">
                Sim, você pode fazer upgrade a qualquer momento e pagará apenas a diferença proporcional.
              </p>
            </Card>
            <Card>
              <h3 className="font-semibold text-gray-900 mb-2">Aceitam quais formas de pagamento?</h3>
              <p className="text-sm text-gray-600">
                Aceitamos cartão de crédito, débito e PIX através do Stripe.
              </p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
