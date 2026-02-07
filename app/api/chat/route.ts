import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { createClient } from '@supabase/supabase-js'

const openai = new OpenAI({ apiKey: process.env.OPENAI_KEY })
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export async function POST(req: NextRequest) {
  try {
    const { messages, userId } = await req.json()
    
    const { data: profile } = await supabase.from('profiles').select('credits').eq('id', userId).single()
    
    if (!profile || profile.credits < 10) {
      return NextResponse.json({ error: 'Créditos insuficientes' }, { status: 403 })
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'Você é um assistente de IA especializado em ajudar empresas. Responda em português.' },
        ...messages
      ],
      temperature: 0.7,
      max_tokens: 1000,
    })

    const response = completion.choices[0].message.content
    const newCredits = profile.credits - 10
    await supabase.from('profiles').update({ credits: newCredits }).eq('id', userId)

    return NextResponse.json({ response, creditsRemaining: newCredits })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}