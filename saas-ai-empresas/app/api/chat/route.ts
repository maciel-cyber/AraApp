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

const CREDITS_PER_MESSAGE = 10

export async function POST(req: NextRequest) {
  try {
    const { messages, userId } = await req.json()

    if (!messages || !userId) {
      return NextResponse.json(
        { error: 'Mensagens e userId são obrigatórios' },
        { status: 400 }
      )
    }

    // Verificar créditos do usuário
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

    if (profile.credits < CREDITS_PER_MESSAGE) {
      return NextResponse.json(
        { error: 'Créditos insuficientes. Faça upgrade do seu plano.' },
        { status: 403 }
      )
    }

    // Criar system prompt focado em negócios
    const systemPrompt = `Você é um assistente de IA especializado em ajudar empresas e negócios a crescerem. 
    
Suas especialidades incluem:
- Estratégia de negócios e crescimento
- Marketing e vendas
- Análise financeira e planejamento
- Gestão de equipes e processos
- Atendimento ao cliente
- Análise de mercado e concorrência

Você deve:
- Ser prático e objetivo nas respostas
- Fornecer insights acionáveis
- Usar exemplos quando apropriado
- Ser profissional mas acessível
- Fazer perguntas quando precisar de mais contexto

Responda sempre em português do Brasil.`

    // Chamar OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map((msg: any) => ({
          role: msg.role,
          content: msg.content
        }))
      ],
      temperature: 0.7,
      max_tokens: 1000,
    })

    const response = completion.choices[0].message.content

    // Descontar créditos
    const newCredits = profile.credits - CREDITS_PER_MESSAGE
    await supabase
      .from('profiles')
      .update({ credits: newCredits })
      .eq('id', userId)

    // Salvar a conversa (opcional)
    await supabase.from('generations').insert({
      user_id: userId,
      type: 'content',
      input: messages[messages.length - 1].content,
      output: response || '',
      tokens_used: completion.usage?.total_tokens || 0
    })

    return NextResponse.json({
      response,
      creditsRemaining: newCredits
    })

  } catch (error: any) {
    console.error('Erro na API de chat:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao processar a mensagem' },
      { status: 500 }
    )
  }
}
