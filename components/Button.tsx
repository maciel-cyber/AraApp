import React from 'react'

export default function Button({ children, onClick, disabled, className = '', variant = 'primary', isLoading = false }: any) {
  const variants = {
    primary: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800',
    ghost: 'hover:bg-gray-100 text-gray-700'
  }
  return (
    <button 
      onClick={onClick} 
      disabled={disabled || isLoading} 
      className={`px-4 py-2 rounded-lg font-medium transition ${variants[variant]} disabled:opacity-50 ${className}`}
    >
      {isLoading ? 'Carregando...' : children}
    </button>
  )
}
