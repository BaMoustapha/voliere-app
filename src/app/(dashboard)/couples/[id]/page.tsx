'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { getCouple, dissoudreCouple } from '@/lib/firestore/couples'
import { getPigeon } from '@/lib/firestore/pigeons'
import { getReproductionsParCouple, addReproduction } from '@/lib/firestore/reproductions'
import { Input } from '@/components/ui/Input'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import type { Couple, Pigeon, Reproduction } from '@/types'

export default function CoupleDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router  = useRouter()
  const [couple,   setCouple]   = useState<Couple | null>(null)
  const [male,     setMale]     = useState<Pigeon | null>(null)
  const [femelle,  setFemelle]  = useState<Pigeon | null>(null)
  const [repros,   setRepros]   = useState<Reproduction[]>([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving,   setSaving]   = useState(false)
  const [confirm,  setConfirm]  = useState<{ message: string; action: () => void } | null>(null)
  const [newRepro, setNewRepro] = useState({ datePonte: '', dateEclosion: '', nbJeunes: '' })

  const load = useCallback(async () => {
    const c = await getCouple(id)
    if (!c) { setLoading(false); return }
    setCouple(c)
    const [m, f, r] = await Promise.all([getPigeon(c.idMale), getPigeon(c.idFemelle), getReproductionsParCouple(id)])
    setMale(m); setFemelle(f); setRepros(r)
    setLoading(false)
  }, [id])

  useEffect(() => { load() }, [load])

  async function handleAddRepro(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await addReproduction({
        idCouple: id, datePonte: newRepro.datePonte,
        dateEclosion: newRepro.dateEclosion || undefined, nbJeunes: parseInt(newRepro.nbJeunes) || 0,
      })
      const updated = await getReproductionsParCouple(id)
      setRepros(updated)
      setShowForm(false)
      setNewRepro({ datePonte: '', dateEclosion: '', nbJeunes: '' })
      toast.success('Reproduction enregistrée !')
    } catch {
      toast.error('Erreur lors de l\'enregistrement de la reproduction.')
    } finally {
      setSaving(false)
    }
  }

  function handleDissoudre() {
    setConfirm({
      message: 'Dissoudre ce couple ?',
      action: async () => {
        try { await dissoudreCouple(id); router.push('/couples') }
        catch { toast.error('Erreur lors de la dissolution du couple.') }
      },
    })
  }

  if (loading) return <div className="text-gray-500 text-center py-20">Chargement…</div>
  if (!couple)  return <div className="text-red-400 text-center py-20">Couple introuvable.</div>

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {confirm && (
        <ConfirmModal
          message={confirm.message}
          onConfirm={() => { confirm.action(); setConfirm(null) }}
          onCancel={() => setConfirm(null)}
        />
      )}
      <button onClick={() => router.back()} className="text-gray-400 hover:text-white text-sm">← Retour</button>
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-white">{male?.nom} × {femelle?.nom}</h1>
          <span className={`px-2 py-0.5 rounded border text-xs ${couple.statut === 'actif' ? 'bg-green-900 text-green-300 border-green-700' : 'bg-gray-800 text-gray-400 border-gray-600'}`}>{couple.statut}</span>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          {([['♂ Mâle', male], ['♀ Femelle', femelle]] as [string, Pigeon | null][]).map(([label, p]) => (
            <div key={label} className="bg-gray-800 rounded-lg p-4">
              <div className="text-gray-500 text-xs mb-1">{label}</div>
              <div className="text-white font-medium">{p?.nom ?? '—'}</div>
              <div className="text-blue-400 font-mono text-xs mt-0.5">{p?.idBague}</div>
            </div>
          ))}
        </div>
        <div className="mt-4 text-sm text-gray-500">
          Formé le <span className="text-gray-300">{couple.dateFormation}</span>
          {couple.dateRupture && <> · Dissous le <span className="text-gray-300">{couple.dateRupture}</span></>}
        </div>
        {couple.statut === 'actif' && (
          <button onClick={handleDissoudre} className="mt-5 w-full bg-red-900 hover:bg-red-800 text-red-300 py-2.5 rounded-lg text-sm transition-colors">
            Dissoudre le couple
          </button>
        )}
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-semibold">Reproductions ({repros.length})</h2>
          {couple.statut === 'actif' && (
            <button onClick={() => setShowForm(!showForm)} className="text-sm text-blue-400 hover:text-blue-300 transition-colors">+ Ajouter</button>
          )}
        </div>
        {showForm && (
          <form onSubmit={handleAddRepro} className="bg-gray-800 rounded-lg p-4 mb-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-gray-400 block mb-1">Date de ponte *</label><Input type="date" required value={newRepro.datePonte} onChange={e => setNewRepro(r => ({ ...r, datePonte: e.target.value }))} /></div>
              <div><label className="text-xs text-gray-400 block mb-1">Date d'éclosion</label><Input type="date" value={newRepro.dateEclosion} onChange={e => setNewRepro(r => ({ ...r, dateEclosion: e.target.value }))} /></div>
            </div>
            <div><label className="text-xs text-gray-400 block mb-1">Nombre de jeunes</label><Input type="number" min="0" max="4" value={newRepro.nbJeunes} onChange={e => setNewRepro(r => ({ ...r, nbJeunes: e.target.value }))} placeholder="0" /></div>
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-700 text-gray-300 py-2 rounded-lg text-xs">Annuler</button>
              <button type="submit" disabled={saving} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2 rounded-lg text-xs disabled:opacity-50">{saving ? 'Enregistrement…' : 'Enregistrer'}</button>
            </div>
          </form>
        )}
        {repros.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-6">Aucune reproduction enregistrée.</p>
        ) : (
          <div className="space-y-2">
            {repros.map((r, i) => (
              <div key={r.id} className="flex items-center justify-between bg-gray-800 rounded-lg px-4 py-3 text-sm">
                <div>
                  <span className="text-gray-400 text-xs">Ponte #{i + 1}</span>
                  <div className="text-white mt-0.5">{r.datePonte}{r.dateEclosion && <span className="text-gray-400"> → {r.dateEclosion}</span>}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span><span className="text-green-400 font-medium">{r.nbJeunes}</span><span className="text-gray-500 text-xs ml-1">jeune(s)</span></span>
                  {r.nbJeunes > 0 && <button onClick={() => router.push(`/reproductions/${r.id}/enregistrer-jeunes`)} className="text-blue-400 hover:text-blue-300 text-xs transition-colors">Baguer →</button>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
