import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { createClient } from '@supabase/supabase-js'

const openai = new OpenAI({ apiKey: process.env.OPENAI_KEY })
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export async function POST(req: NextRequest) {
  try {
    const { contentType, prompt, userId } = await req.json()
    
    const { data: profile } = await supabase.from('profiles').select('credits').eq('id', userId).single()
    if (!profile || profile.credits < 15) {
      return NextResponse.json({ error: 'Créditos insuficientes' }, { status: 403 })
    }

    const prompts: any = {
      email: 'Crie um email marketing profissional',
      social: 'Crie um post para redes sociais engajador',
      blog: 'Escreva um artigo de blog informativo',
      ad: 'Crie um anúncio persuasivo'
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{
        role: 'user',
        content: `${prompts[contentType]}. Requisição: ${prompt}. Responda em português do Brasil.`
      }],
      temperature: 0.8,
      max_tokens: 1500,
    })

    const content = completion.choices[0].message.content
    const newCredits = profile.credits - 15
    await supabase.from('profiles').update({ credits: newCredits }).eq('id', userId)

    return NextResponse.json({ content, creditsRemaining: newCredits })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}