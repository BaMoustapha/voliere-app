'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { register } from '@/lib/auth'
import { Input } from '@/components/ui/Input'

export default function InscriptionPage() {
  const router = useRouter()
  const [email,     setEmail]     = useState('')
  const [password,  setPassword]  = useState('')
  const [confirm,   setConfirm]   = useState('')
  const [error,     setError]     = useState('')
  const [loading,   setLoading]   = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError('Les mots de passe ne correspondent pas.'); return }
    if (password.length < 6)  { setError('Mot de passe trop court (6 caractères minimum).'); return }
    setLoading(true)
    try {
      await register(email, password)
      router.push('/')
    } catch (err: unknown) {
      const code = (err as { code?: string }).code
      if (code === 'auth/email-already-in-use') setError('Cet email est déjà utilisé.')
      else if (code === 'auth/invalid-email')   setError('Email invalide.')
      else setError("Erreur lors de l'inscription.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-gray-900 rounded-2xl p-8 border border-gray-800">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">🕊️</div>
          <h1 className="text-2xl font-bold text-white">Créer un compte</h1>
          <p className="text-gray-400 text-sm mt-1">Volière — Baay Pitàq</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-gray-400 block mb-1">Email</label>
            <Input type="email" value={email} onChange={e => setEmail(e.target.value)}
              required placeholder="email@exemple.com" />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Mot de passe</label>
            <Input type="password" value={password} onChange={e => setPassword(e.target.value)}
              required placeholder="••••••••" />
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1">Confirmer le mot de passe</label>
            <Input type="password" value={confirm} onChange={e => setConfirm(e.target.value)}
              required placeholder="••••••••" />
          </div>
          {error && (
            <p className="text-red-400 text-sm bg-red-950 border border-red-800 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
          <button type="submit" disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50
                       text-white font-medium py-3 rounded-lg transition-colors">
            {loading ? 'Création...' : "S'inscrire"}
          </button>
        </form>
        <p className="text-center text-gray-500 text-sm mt-6">
          Déjà un compte ?{' '}
          <Link href="/login" className="text-blue-400 hover:text-blue-300">Se connecter</Link>
        </p>
      </div>
    </div>
  )
}
