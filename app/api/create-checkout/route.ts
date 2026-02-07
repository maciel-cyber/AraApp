import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { PLANS } from '@/types'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-12-18.acacia' })
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export async function POST(req: NextRequest) {
  try {
    const { planId, userId } = await req.json()
    
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', userId).single()
    if (!profile) {
      return NextResponse.json({ error: 'Usuario nao encontrado' }, { status: 404 })
    }
    
    const plan = PLANS.find(p => p.id === planId)
    if (!plan || plan.id === 'free') {
      return NextResponse.json({ error: 'Plano invalido' }, { status: 400 })
    }

    let customerId = profile.stripe_customer_id
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: profile.email,
        metadata: { userId, company_name: profile.company_name || '' }
      })
      customerId = customer.id
      await supabase.from('profiles').update({ stripe_customer_id: customerId }).eq('id', userId)
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'brl',
          product_data: {
            name: `Plano ${plan.name}`,
            description: `${plan.credits} creditos/mes`
          },
          unit_amount: plan.price * 100,
          recurring: { interval: 'month' }
        },
        quantity: 1
      }],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/pricing?canceled=true`,
      metadata: { userId, planId }
    })

    return NextResponse.json({ url: session.url })
  } catch (error: any) {
    console.error('Erro checkout:', error)
    return NextResponse.json({ error: error.message || 'Erro ao processar' }, { status: 500 })
  }
}