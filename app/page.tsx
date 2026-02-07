'use client'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-5xl font-bold text-indigo-600 mb-4">AraAI</h1>
        <p className="text-xl text-gray-600 mb-8">Inteligência Artificial para seu negócio</p>
        <a href="/login" className="bg-indigo-600 text-white px-8 py-3 rounded-lg text-lg hover:bg-indigo-700 inline-block">
          Começar Agora
        </a>
      </div>
    </div>
  )
}