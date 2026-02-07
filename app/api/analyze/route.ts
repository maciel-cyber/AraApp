import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { createClient } from '@supabase/supabase-js'

const openai = new OpenAI({ apiKey: process.env.OPENAI_KEY })
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export async function POST(req: NextRequest) {
  try {
    const { data, question, userId } = await req.json()
    
    const { data: profile } = await supabase.from('profiles').select('credits').eq('id', userId).single()
    if (!profile || profile.credits < 20) {
      return NextResponse.json({ error: 'Créditos insuficientes' }, { status: 403 })
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{
        role: 'user',
        content: `Você é um analista de dados especializado. Analise estes dados e responda a pergunta.

DADOS:
${data}

${question ? `PERGUNTA: ${question}` : ''}

Forneça uma análise completa com:
1. Resumo executivo
2. Principais descobertas
3. Insights acionáveis
4. Recomendações práticas

Responda em português do Brasil, de forma profissional e objetiva.`
      }],
      temperature: 0.5,
      max_tokens: 2000,
    })

    const analysis = completion.choices[0].message.content
    const newCredits = profile.credits - 20
    await supabase.from('profiles').update({ credits: newCredits }).eq('id', userId)

    return NextResponse.json({ analysis, creditsRemaining: newCredits })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}