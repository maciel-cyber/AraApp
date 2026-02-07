import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { createClient } from '@supabase/supabase-js'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_KEY,
})

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

const CREDITS_PER_GENERATION = 15

const contentTypePrompts = {
  email: 'Crie um email marketing profissional e persuasivo',
  social: 'Crie um post para redes sociais engajador e criativo',
  blog: 'Escreva um artigo de blog informativo e bem estruturado',
  ad: 'Crie um texto de anúncio impactante e direto'
}

const toneInstructions = {
  professional: 'Mantenha um tom profissional e formal',
  casual: 'Use um tom casual e descontraído',
  enthusiastic: 'Seja entusiasmado e motivador',
  formal: 'Use linguagem formal e técnica',
  friendly: 'Seja amigável e próximo'
}

export async function POST(req: NextRequest) {
  try {
    const { contentType, prompt, tone, userId } = await req.json()

    if (!contentType || !prompt || !userId) {
      return NextResponse.json(
        { error: 'Dados incompletos' },
        { status: 400 }
      )
    }

    // Verificar créditos
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('credits')
      .eq('id', userId)
      .single()

    if (profileError || !profile) {
      return NextResponse.json(
        { error: 'Usuário não encontrado' },
        { status: 404 }
      )
    }

    if (profile.credits < CREDITS_PER_GENERATION) {
      return NextResponse.json(
        { error: 'Créditos insuficientes' },
        { status: 403 }
      )
    }

    // Construir prompt completo
    const fullPrompt = `${contentTypePrompts[contentType as keyof typeof contentTypePrompts]}.
${toneInstructions[tone as keyof typeof toneInstructions]}.

Requisição do usuário: ${prompt}

Instruções adicionais:
- Escreva em português do Brasil
- Seja específico e prático
- Adapte o comprimento ao tipo de conteúdo
- Para emails, inclua assunto e corpo
- Para posts sociais, inclua hashtags relevantes
- Para blogs, use estrutura com introdução, desenvolvimento e conclusão
- Para anúncios, seja direto e inclua call-to-action`

    // Gerar conteúdo
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'Você é um especialista em copywriting e marketing de conteúdo. Crie conteúdo de alta qualidade, persuasivo e adaptado ao público brasileiro.'
        },
        {
          role: 'user',
          content: fullPrompt
        }
      ],
      temperature: 0.8,
      max_tokens: 1500,
    })

    const content = completion.choices[0].message.content

    // Descontar créditos
    const newCredits = profile.credits - CREDITS_PER_GENERATION
    await supabase
      .from('profiles')
      .update({ credits: newCredits })
      .eq('id', userId)

    // Salvar geração
    await supabase.from('generations').insert({
      user_id: userId,
      type: 'content',
      input: prompt,
      output: content || '',
      tokens_used: completion.usage?.total_tokens || 0
    })

    return NextResponse.json({
      content,
      creditsRemaining: newCredits
    })

  } catch (error: any) {
    console.error('Erro ao gerar conteúdo:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao gerar conteúdo' },
      { status: 500 }
    )
  }
}
