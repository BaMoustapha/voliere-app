'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { getPigeon, updatePigeon } from '@/lib/firestore/pigeons'
import { Input, Select, Field } from '@/components/ui/Input'
import type { Pigeon } from '@/types'

export default function ModifierPigeonPage() {
  const { id } = useParams<{ id: string }>()
  const router  = useRouter()
  const [form,    setForm]    = useState<Partial<Pigeon>>({})
  const [saving,  setSaving]  = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPigeon(id).then(p => { if (p) setForm(p); setLoading(false) })
  }, [id])

  const set = (k: keyof Pigeon) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(prev => ({ ...prev, [k]: e.target.value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await updatePigeon(id, form)
      toast.success('Pigeon modifié !')
      router.push(`/pigeons/${id}`)
    } catch {
      toast.error('Erreur lors de la modification.')
      setSaving(false)
    }
  }

  if (loading) return <div className="text-gray-500 text-center py-20">Chargement…</div>

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={() => router.back()} className="text-gray-400 hover:text-white text-sm mb-4">← Retour</button>
      <h1 className="text-2xl font-bold text-white mb-6">Modifier {form.nom}</h1>
      <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Numéro de bague *"><Input value={form.idBague ?? ''} onChange={set('idBague')} required /></Field>
          <Field label="Nom *"><Input value={form.nom ?? ''} onChange={set('nom')} required /></Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Sexe *">
            <Select value={form.sexe ?? 'M'} onChange={set('sexe')}>
              <option value="M">♂ Mâle</option><option value="F">♀ Femelle</option>
            </Select>
          </Field>
          <Field label="Race *"><Input value={form.race ?? ''} onChange={set('race')} required /></Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Couleur"><Input value={form.couleur ?? ''} onChange={set('couleur')} /></Field>
          <Field label="Date de naissance"><Input type="date" value={form.dateNaissance ?? ''} onChange={set('dateNaissance')} /></Field>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => router.back()} className="flex-1 bg-gray-800 text-gray-300 py-3 rounded-lg text-sm">Annuler</button>
          <button type="submit" disabled={saving} className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium py-3 rounded-lg text-sm">
            {saving ? 'Enregistrement…' : 'Sauvegarder'}
          </button>
        </div>
      </form>
    </div>
  )
}
