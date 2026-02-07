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

const CREDITS_PER_ANALYSIS = 20

export async function POST(req: NextRequest) {
  try {
    const { data, question, userId } = await req.json()

    if (!userId || (!data && !question)) {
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

    if (profile.credits < CREDITS_PER_ANALYSIS) {
      return NextResponse.json(
        { error: 'Créditos insuficientes' },
        { status: 403 }
      )
    }

    // Construir prompt de análise
    const analysisPrompt = `Você é um analista de dados especializado em negócios. 

${data ? `DADOS:\n${data}\n\n` : ''}
${question ? `PERGUNTA: ${question}\n\n` : ''}

Forneça uma análise completa e profissional que inclua:

1. **Resumo Executivo**: Principais descobertas em 2-3 frases

2. **Análise Detalhada**: 
   - Interprete os dados fornecidos
   - Identifique padrões e tendências
   - Destaque pontos positivos e negativos

3. **Insights Acionáveis**:
   - Recomendações práticas e específicas
   - Próximos passos sugeridos
   - Oportunidades de melhoria

4. **Alertas** (se houver):
   - Riscos ou problemas identificados
   - Áreas que necessitam atenção

Use português do Brasil, seja objetivo e baseie-se apenas nos dados fornecidos.
Formate a resposta de forma clara e profissional.`

    // Gerar análise
    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'Você é um analista de dados sênior especializado em business intelligence e análise estratégica para empresas.'
        },
        {
          role: 'user',
          content: analysisPrompt
        }
      ],
      temperature: 0.5,
      max_tokens: 2000,
    })

    const analysis = completion.choices[0].message.content

    // Descontar créditos
    const newCredits = profile.credits - CREDITS_PER_ANALYSIS
    await supabase
      .from('profiles')
      .update({ credits: newCredits })
      .eq('id', userId)

    // Salvar análise
    await supabase.from('generations').insert({
      user_id: userId,
      type: 'analysis',
      input: `${question || 'Análise geral'}\n\nDados: ${data?.substring(0, 500)}`,
      output: analysis || '',
      tokens_used: completion.usage?.total_tokens || 0
    })

    return NextResponse.json({
      analysis,
      creditsRemaining: newCredits
    })

  } catch (error: any) {
    console.error('Erro ao analisar dados:', error)
    return NextResponse.json(
      { error: error.message || 'Erro ao analisar dados' },
      { status: 500 }
    )
  }
}
