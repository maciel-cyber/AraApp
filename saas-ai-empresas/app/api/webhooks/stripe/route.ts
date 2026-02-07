import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { PLANS } from '@/types'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-12-18.acacia',
})

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!

export async function POST(req: NextRequest) {
  const body = await req.text()
  const signature = req.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.userId
        const planId = session.metadata?.planId

        if (!userId || !planId) break

        const plan = PLANS.find(p => p.id === planId)
        if (!plan) break

        // Atualizar usuário com novo plano
        await supabase
          .from('profiles')
          .update({
            plan: planId,
            credits: plan.credits,
            stripe_customer_id: session.customer as string
          })
          .eq('id', userId)

        console.log(`✅ Assinatura criada para usuário ${userId}: Plano ${planId}`)
        break
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        const customerId = invoice.customer as string

        // Buscar usuário pelo customer ID
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('stripe_customer_id', customerId)
          .single()

        if (!profile) break

        const plan = PLANS.find(p => p.id === profile.plan)
        if (!plan) break

        // Renovar créditos
        await supabase
          .from('profiles')
          .update({ credits: plan.credits })
          .eq('id', profile.id)

        console.log(`✅ Créditos renovados para usuário ${profile.id}`)
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        // Downgrade para plano free
        await supabase
          .from('profiles')
          .update({
            plan: 'free',
            credits: 100
          })
          .eq('stripe_customer_id', customerId)

        console.log(`✅ Assinatura cancelada, downgrade para free`)
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        // Verificar se foi cancelada
        if (subscription.cancel_at_period_end) {
          console.log(`⚠️ Assinatura será cancelada no final do período`)
        }
        break
      }

      default:
        console.log(`Unhandled event type: ${event.type}`)
    }

    return NextResponse.json({ received: true })

  } catch (error: any) {
    console.error('Erro ao processar webhook:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}
