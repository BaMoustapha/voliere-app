'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { addCage } from '@/lib/firestore/cages'
import { Input, Field } from '@/components/ui/Input'

export default function NouvelleCagePage() {
  const router = useRouter()
  const [form,   setForm]   = useState({ numero: '', superficie: '' })
  const [saving, setSaving] = useState(false)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const superficieRaw = form.superficie.trim()
      await addCage({ numero: form.numero, superficie: superficieRaw !== '' ? parseFloat(superficieRaw) : undefined, statut: 'libre' })
      toast.success('Case créée !')
      router.push('/cages')
    } catch {
      toast.error('Erreur lors de l\'enregistrement.')
      setSaving(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <button onClick={() => router.back()} className="text-gray-400 hover:text-white text-sm mb-4">← Retour</button>
      <h1 className="text-2xl font-bold text-white mb-6">Nouvelle case</h1>
      <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-5">
        <Field label="Numéro *"><Input value={form.numero} onChange={set('numero')} required placeholder="A-01" /></Field>
        <Field label="Superficie m² (optionnel)"><Input type="number" step="0.1" min="0" value={form.superficie} onChange={set('superficie')} placeholder="2.5" /></Field>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => router.back()} className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-3 rounded-lg text-sm">Annuler</button>
          <button type="submit" disabled={saving} className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium py-3 rounded-lg text-sm">
            {saving ? 'Enregistrement…' : 'Créer la case'}
          </button>
        </div>
      </form>
    </div>
  )
}
