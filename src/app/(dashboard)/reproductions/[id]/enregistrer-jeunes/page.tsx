'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { getReproduction } from '@/lib/firestore/reproductions'
import { addPigeon } from '@/lib/firestore/pigeons'
import { Input, Select } from '@/components/ui/Input'
import type { Reproduction } from '@/types'

const emptyJeune = () => ({ nom: '', sexe: 'M', idBague: '', couleur: '', race: '' })

export default function EnregistrerJeunesPage() {
  const { id } = useParams<{ id: string }>()
  const router  = useRouter()
  const [repro,   setRepro]   = useState<Reproduction | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState(false)
  const [jeunes,  setJeunes]  = useState([emptyJeune(), emptyJeune()])

  const load = useCallback(() => {
    getReproduction(id).then(r => { if (r) setRepro(r) }).catch(() => {}).finally(() => setLoading(false))
  }, [id])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (!repro) return
    const count = Math.max(repro.nbJeunes, 1)
    setJeunes(Array.from({ length: count }, emptyJeune))
  }, [repro?.id])

  function updateJeune(i: number, k: string, v: string) {
    setJeunes(prev => prev.map((j, idx) => idx === i ? { ...j, [k]: v } : j))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!repro) return
    const valides = jeunes.filter(j => j.nom.trim() && j.idBague.trim())
    if (valides.length === 0) {
      toast.error('Remplissez au moins le nom et le numéro de bague d\'un pigeonneau.')
      return
    }
    setSaving(true)
    try {
      await Promise.all(valides.map(j => addPigeon({
        nom: j.nom.trim(), idBague: j.idBague.trim(), sexe: j.sexe as 'M' | 'F',
        race: j.race.trim(), couleur: j.couleur.trim(),
        dateNaissance: repro.dateEclosion || repro.datePonte,
        statut: 'actif', idReproNaissance: repro.id,
      })))
      router.push(`/couples/${repro.idCouple}`)
    } catch {
      toast.error('Erreur lors de l\'enregistrement des pigeonneaux.')
      setSaving(false)
    }
  }

  if (loading) return <div className="text-gray-500 text-center py-20">Chargement…</div>
  if (!repro)  return <div className="text-red-400 text-center py-20">Reproduction introuvable.</div>

  return (
    <div className="max-w-2xl mx-auto">
      <button onClick={() => router.back()} className="text-gray-400 hover:text-white text-sm mb-4">← Retour</button>
      <h1 className="text-2xl font-bold text-white mb-1">Enregistrer les jeunes</h1>
      <p className="text-gray-400 text-sm mb-6">Reproduction du {repro.datePonte} · {repro.nbJeunes} jeune(s) attendu(s)</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        {jeunes.map((j, i) => (
          <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="text-gray-400 text-sm font-medium mb-4">Pigeonneau #{i + 1}</div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-gray-400 block mb-1.5">Numéro de bague *</label><Input value={j.idBague} onChange={e => updateJeune(i, 'idBague', e.target.value)} placeholder="SN-2025-001" /></div>
              <div><label className="text-xs text-gray-400 block mb-1.5">Nom *</label><Input value={j.nom} onChange={e => updateJeune(i, 'nom', e.target.value)} placeholder="Junior" /></div>
              <div><label className="text-xs text-gray-400 block mb-1.5">Sexe</label><Select value={j.sexe} onChange={e => updateJeune(i, 'sexe', e.target.value)}><option value="M">♂ Mâle</option><option value="F">♀ Femelle</option></Select></div>
              <div><label className="text-xs text-gray-400 block mb-1.5">Race</label><Input value={j.race} onChange={e => updateJeune(i, 'race', e.target.value)} placeholder="Homing…" /></div>
              <div className="col-span-2"><label className="text-xs text-gray-400 block mb-1.5">Couleur</label><Input value={j.couleur} onChange={e => updateJeune(i, 'couleur', e.target.value)} placeholder="Blanc barré…" /></div>
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setJeunes(prev => [...prev, { nom: '', sexe: 'M', idBague: '', couleur: '', race: '' }])}
          className="w-full border border-dashed border-gray-700 text-gray-500 hover:text-gray-300 hover:border-gray-500 rounded-xl py-3 text-sm transition-colors">
          + Ajouter un pigeonneau
        </button>
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={() => router.back()} className="flex-1 bg-gray-800 text-gray-300 py-3 rounded-lg text-sm">Annuler</button>
          <button type="submit" disabled={saving} className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium py-3 rounded-lg text-sm">
            {saving ? 'Enregistrement…' : 'Enregistrer les jeunes'}
          </button>
        </div>
      </form>
    </div>
  )
}
