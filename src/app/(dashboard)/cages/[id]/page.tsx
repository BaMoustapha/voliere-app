'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { getCage, getAffectationActive, affecterCage, libererCage, updateCage, supprimerCage, getAffectationsParCage } from '@/lib/firestore/cages'
import { getPigeons } from '@/lib/firestore/pigeons'
import { getCouplesActifs } from '@/lib/firestore/couples'
import { Input, Select } from '@/components/ui/Input'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import type { Cage, Affectation, Pigeon, Couple } from '@/types'

export default function CageDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router  = useRouter()
  const [cage,          setCage]          = useState<Cage | null>(null)
  const [aff,           setAff]           = useState<Affectation | null>(null)
  const [pigeonsActifs, setPigeonsActifs] = useState<Pigeon[]>([])
  const [couples,       setCouples]       = useState<Couple[]>([])
  const [pigMap,        setPigMap]        = useState<Record<string, Pigeon>>({})
  const [loading,       setLoading]       = useState(true)
  const [showForm,      setShowForm]      = useState(false)
  const [showEdit,      setShowEdit]      = useState(false)
  const [typeAff,       setTypeAff]       = useState<'pigeon' | 'couple'>('pigeon')
  const [selected,      setSelected]      = useState('')
  const [dateDebut,     setDateDebut]     = useState('')
  const [saving,        setSaving]        = useState(false)
  const [confirm,       setConfirm]       = useState<{ message: string; action: () => void } | null>(null)
  const [historique,    setHistorique]    = useState<Affectation[]>([])

  const load = useCallback(async () => {
    const [c, a, tousLesPigeons, cp, hist] = await Promise.all([
      getCage(id), getAffectationActive(id), getPigeons(), getCouplesActifs(), getAffectationsParCage(id),
    ])
    setCage(c); setAff(a)
    setPigeonsActifs(tousLesPigeons.filter(p => p.statut === 'actif'))
    setCouples(cp)
    const pm: Record<string, Pigeon> = {}; tousLesPigeons.forEach(p => { if (p.id) pm[p.id] = p }); setPigMap(pm)
    setHistorique(hist.filter(h => h.dateFin))
    setLoading(false)
  }, [id])

  useEffect(() => { load() }, [load])

  async function handleAffecter(e: React.FormEvent) {
    e.preventDefault(); setSaving(true)
    try {
      await affecterCage({ idCage: id, type: typeAff, idPigeon: typeAff === 'pigeon' ? selected : undefined, idCouple: typeAff === 'couple' ? selected : undefined, dateDebut })
      toast.success('Case affectée !')
      await load(); setShowForm(false); setSelected(''); setDateDebut('')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de l\'affectation.')
    } finally { setSaving(false) }
  }

  function handleLiberer() {
    if (!aff?.id) return
    setConfirm({
      message: 'Libérer cette case ?',
      action: async () => { await libererCage(id, aff.id!); toast.success('Case libérée !'); await load() },
    })
  }

  async function handleModifier(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const superficieRaw = (fd.get('superficie') as string).trim()
    await updateCage(id, { numero: fd.get('numero') as string, superficie: superficieRaw !== '' ? parseFloat(superficieRaw) : undefined })
    toast.success('Case modifiée !'); await load(); setShowEdit(false)
  }

  function handleSupprimer() {
    setConfirm({
      message: 'Supprimer définitivement cette case ?',
      action: async () => {
        try { await supprimerCage(id); router.push('/cages') }
        catch (err: unknown) { toast.error(err instanceof Error ? err.message : 'Erreur lors de la suppression.') }
      },
    })
  }

  if (loading) return <div className="text-gray-500 text-center py-20">Chargement…</div>
  if (!cage)   return <div className="text-red-400 text-center py-20">Case introuvable.</div>

  const libre = !aff

  return (
    <div className="max-w-lg mx-auto space-y-4">
      {confirm && (
        <ConfirmModal
          message={confirm.message}
          onConfirm={() => { confirm.action(); setConfirm(null) }}
          onCancel={() => setConfirm(null)}
        />
      )}
      <button onClick={() => router.back()} className="text-gray-400 hover:text-white text-sm">← Retour</button>
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-start justify-between mb-4">
          <div><h1 className="text-2xl font-bold text-white">Case {cage.numero}</h1></div>
          <span className={`px-3 py-1 rounded-full text-xs border ${libre ? 'bg-green-900 text-green-300 border-green-700' : 'bg-yellow-900 text-yellow-300 border-yellow-700'}`}>{libre ? 'Libre' : 'Occupée'}</span>
        </div>
        {cage.superficie && <p className="text-gray-500 text-sm">{cage.superficie} m²</p>}
        {!libre && aff && (
          <div className="mt-4 bg-gray-800 rounded-lg p-4">
            <div className="text-gray-400 text-xs mb-1">Occupant depuis le {aff.dateDebut}</div>
            <div className="text-white font-medium">
              {(() => {
                if (aff.type === 'pigeon' && aff.idPigeon) return `🕊️ ${pigMap[aff.idPigeon]?.nom ?? 'Pigeon'}`
                if (aff.type === 'couple' && aff.idCouple) {
                  const c = couples.find(cp => cp.id === aff.idCouple)
                  if (c) return `💑 ${pigMap[c.idMale]?.nom ?? '?'} × ${pigMap[c.idFemelle]?.nom ?? '?'}`
                }
                return '—'
              })()}
            </div>
          </div>
        )}
        <div className="mt-5 space-y-2">
          {libre ? (
            <button onClick={() => setShowForm(true)} className="w-full bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg text-sm transition-colors">Affecter un occupant</button>
          ) : (
            <button onClick={handleLiberer} className="w-full bg-red-900 hover:bg-red-800 text-red-300 py-2.5 rounded-lg text-sm transition-colors">Libérer la case</button>
          )}
          <button onClick={() => setShowEdit(!showEdit)} className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-lg text-sm transition-colors">Modifier la case</button>
          {libre && <button onClick={handleSupprimer} className="w-full bg-transparent hover:bg-red-950 text-red-600 hover:text-red-400 border border-red-900 py-2.5 rounded-lg text-sm transition-colors">Supprimer la case</button>}
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleAffecter} className="bg-gray-900 border border-blue-800 rounded-xl p-6 space-y-4">
          <h2 className="text-white font-semibold">Affecter un occupant</h2>
          <div className="flex gap-2">
            {(['pigeon', 'couple'] as const).map(t => (
              <button key={t} type="button" onClick={() => { setTypeAff(t); setSelected('') }}
                className={`flex-1 py-2 rounded-lg text-sm transition-colors ${typeAff === t ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 border border-gray-700'}`}>
                {t === 'pigeon' ? '🕊️ Pigeon' : '💑 Couple'}
              </button>
            ))}
          </div>
          <div>
            <label className="text-sm text-gray-400 block mb-1.5">{typeAff === 'pigeon' ? 'Pigeon *' : 'Couple *'}</label>
            <Select value={selected} onChange={e => setSelected(e.target.value)} required>
              <option value="">Sélectionner…</option>
              {typeAff === 'pigeon'
                ? pigeonsActifs.map(p => <option key={p.id} value={p.id}>{p.nom} — {p.idBague}</option>)
                : couples.map(c => <option key={c.id} value={c.id}>{pigMap[c.idMale]?.nom ?? '?'} × {pigMap[c.idFemelle]?.nom ?? '?'}</option>)
              }
            </Select>
          </div>
          <div><label className="text-sm text-gray-400 block mb-1.5">Date d'entrée *</label><Input type="date" required value={dateDebut} onChange={e => setDateDebut(e.target.value)} /></div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-800 text-gray-300 py-2.5 rounded-lg text-sm">Annuler</button>
            <button type="submit" disabled={saving} className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg text-sm disabled:opacity-50">{saving ? 'Enregistrement…' : 'Confirmer'}</button>
          </div>
        </form>
      )}

      {showEdit && (
        <form onSubmit={handleModifier} className="bg-gray-900 border border-gray-700 rounded-xl p-6 space-y-4">
          <h2 className="text-white font-semibold">Modifier la case</h2>
          <div><label className="text-sm text-gray-400 block mb-1.5">Numéro *</label><Input name="numero" defaultValue={cage.numero} required /></div>
          <div><label className="text-sm text-gray-400 block mb-1.5">Superficie (m²)</label><Input name="superficie" type="number" step="0.1" defaultValue={cage.superficie ?? ''} /></div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowEdit(false)} className="flex-1 bg-gray-800 text-gray-300 py-2.5 rounded-lg text-sm">Annuler</button>
            <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg text-sm">Sauvegarder</button>
          </div>
        </form>
      )}

      {historique.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">Historique des occupants</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-left border-b border-gray-800">
                  <th className="pb-2 font-medium">Occupant</th>
                  <th className="pb-2 font-medium">Entrée</th>
                  <th className="pb-2 font-medium">Sortie</th>
                </tr>
              </thead>
              <tbody>
                {historique.map(h => {
                  let label = '—'
                  if (h.type === 'pigeon' && h.idPigeon) label = `🕊️ ${pigMap[h.idPigeon]?.nom ?? 'Pigeon'}`
                  if (h.type === 'couple' && h.idCouple) {
                    const c = couples.find(cp => cp.id === h.idCouple)
                    label = c ? `💑 ${pigMap[c.idMale]?.nom ?? '?'} × ${pigMap[c.idFemelle]?.nom ?? '?'}` : '💑 Couple'
                  }
                  return (
                    <tr key={h.id} className="border-b border-gray-800 last:border-0">
                      <td className="py-2 text-white">{label}</td>
                      <td className="py-2 text-gray-400">{h.dateDebut}</td>
                      <td className="py-2 text-gray-400">{h.dateFin ?? '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
