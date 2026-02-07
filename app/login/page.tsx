'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<any>(null)

  async function handleLogin() {
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      window.location.href = '/dashboard'
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setLoading(false)
    }
  }

  async function handleSignup() {
    if (!companyName.trim()) {
      setMessage({ type: 'error', text: 'Informe o nome da empresa' })
      return
    }
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) throw error
      if (data.user) {
        await supabase.from('profiles').insert({ 
          id: data.user.id, 
          email: data.user.email, 
          company_name: companyName, 
          plan: 'free', 
          credits: 100 
        })
        setMessage({ type: 'success', text: 'Conta criada!' })
        setTimeout(() => window.location.href = '/dashboard', 2000)
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
        <h1 className="text-3xl font-bold text-indigo-600 text-center mb-6">AraAI</h1>
        <div className="flex border-b mb-6">
          <button 
            onClick={() => setIsLogin(true)} 
            className={`flex-1 py-2 ${isLogin ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500'}`}
          >
            Entrar
          </button>
          <button 
            onClick={() => setIsLogin(false)} 
            className={`flex-1 py-2 ${!isLogin ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500'}`}
          >
            Cadastrar
          </button>
        </div>
        
        {message && (
          <div className={`mb-4 p-3 rounded ${message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
            {message.text}
          </div>
        )}
        
        {!isLogin && (
          <input 
            type="text" 
            value={companyName} 
            onChange={e => setCompanyName(e.target.value)} 
            placeholder="Nome da Empresa" 
            className="w-full border p-2 rounded mb-3" 
          />
        )}
        
        <input 
          type="email" 
          value={email} 
          onChange={e => setEmail(e.target.value)} 
          placeholder="Email" 
          className="w-full border p-2 rounded mb-3" 
        />
        
        <input 
          type="password" 
          value={password} 
          onChange={e => setPassword(e.target.value)} 
          placeholder="Senha" 
          className="w-full border p-2 rounded mb-4" 
        />
        
        <button 
          onClick={isLogin ? handleLogin : handleSignup} 
          disabled={loading} 
          className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? 'Aguarde...' : (isLogin ? 'Entrar' : 'Criar Conta')}
        </button>
      </div>
    </div>
  )
}