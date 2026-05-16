'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { addCouple, pigeonDejaDansCouple } from '@/lib/firestore/couples'
import { getPigeonActifs } from '@/lib/firestore/pigeons'
import { Input, Select, Field } from '@/components/ui/Input'
import type { Pigeon } from '@/types'

export default function NouveauCouplePage() {
  const router = useRouter()
  const [males,     setMales]     = useState<Pigeon[]>([])
  const [femelles,  setFemelles]  = useState<Pigeon[]>([])
  const [idMale,    setIdMale]    = useState('')
  const [idFemelle, setIdFemelle] = useState('')
  const [dateFormation, setDateFormation] = useState('')
  const [error,  setError]  = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getPigeonActifs()
      .then(p => { setMales(p.filter(x => x.sexe === 'M')); setFemelles(p.filter(x => x.sexe === 'F')) })
      .catch(() => {})
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const [maleOccupe, femelleOccupee] = await Promise.all([
        pigeonDejaDansCouple(idMale), pigeonDejaDansCouple(idFemelle),
      ])
      if (maleOccupe)     { setError('Ce mâle est déjà dans un couple actif.');     setSaving(false); return }
      if (femelleOccupee) { setError('Cette femelle est déjà dans un couple actif.'); setSaving(false); return }
      await addCouple({ idMale, idFemelle, dateFormation, statut: 'actif' })
      toast.success('Couple formé !')
      router.push('/couples')
    } catch {
      toast.error('Erreur lors de l\'enregistrement.')
      setSaving(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <button onClick={() => router.back()} className="text-gray-400 hover:text-white text-sm mb-4">← Retour</button>
      <h1 className="text-2xl font-bold text-white mb-6">Nouveau couple</h1>
      <form onSubmit={handleSubmit} className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-5">
        <Field label="♂ Mâle *">
          <Select value={idMale} onChange={e => setIdMale(e.target.value)} required>
            <option value="">Sélectionner un mâle…</option>
            {males.map(p => <option key={p.id} value={p.id}>{p.nom} — {p.idBague}</option>)}
          </Select>
        </Field>
        <Field label="♀ Femelle *">
          <Select value={idFemelle} onChange={e => setIdFemelle(e.target.value)} required>
            <option value="">Sélectionner une femelle…</option>
            {femelles.map(p => <option key={p.id} value={p.id}>{p.nom} — {p.idBague}</option>)}
          </Select>
        </Field>
        <Field label="Date de formation *">
          <Input type="date" value={dateFormation} onChange={e => setDateFormation(e.target.value)} required />
        </Field>
        {error && <p className="text-red-400 text-sm bg-red-950 border border-red-800 rounded-lg px-3 py-2">{error}</p>}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => router.back()} className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-3 rounded-lg text-sm">Annuler</button>
          <button type="submit" disabled={saving} className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium py-3 rounded-lg text-sm">
            {saving ? 'Vérification…' : 'Former le couple'}
          </button>
        </div>
      </form>
    </div>
  )
}
