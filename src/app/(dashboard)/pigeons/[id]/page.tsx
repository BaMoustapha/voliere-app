'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { getPigeon, sortirPigeon, getPigeons } from '@/lib/firestore/pigeons'
import { addSortie } from '@/lib/firestore/sorties'
import { getReproductions } from '@/lib/firestore/reproductions'
import { getCouples } from '@/lib/firestore/couples'
import { Input, Select } from '@/components/ui/Input'
import type { Pigeon } from '@/types'

export default function PigeonDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router  = useRouter()
  const [pigeon,  setPigeon]  = useState<Pigeon | null>(null)
  const [pere,    setPere]    = useState<Pigeon | null>(null)
  const [mere,    setMere]    = useState<Pigeon | null>(null)
  const [enfants, setEnfants] = useState<Pigeon[]>([])
  const [loading, setLoading] = useState(true)
  const [showSortie, setShowSortie] = useState(false)
  const [sortie, setSortie] = useState({ type: 'vente', date: '', prix: '', acheteur: '', cause: '' })

  const load = useCallback(async () => {
    const p = await getPigeon(id)
    if (!p) { setLoading(false); return }
    setPigeon(p)
    const [tous, couples, repros] = await Promise.all([getPigeons(), getCouples(), getReproductions()])
    const pigMap: Record<string, Pigeon> = {}
    tous.forEach(pig => { if (pig.id) pigMap[pig.id] = pig })
    if (p.idReproNaissance) {
      const repro = repros.find(r => r.id === p.idReproNaissance)
      if (repro) {
        const couple = couples.find(c => c.id === repro.idCouple)
        if (couple) { setPere(pigMap[couple.idMale] ?? null); setMere(pigMap[couple.idFemelle] ?? null) }
      }
    }
    const coupleIds = couples.filter(c => c.idMale === p.id || c.idFemelle === p.id).map(c => c.id!)
    const reproIds  = repros.filter(r => coupleIds.includes(r.idCouple)).map(r => r.id!)
    setEnfants(tous.filter(pig => pig.idReproNaissance && reproIds.includes(pig.idReproNaissance)))
    setLoading(false)
  }, [id])

  useEffect(() => { load() }, [load])

  async function handleSortie(e: React.FormEvent) {
    e.preventDefault()
    if (!pigeon?.id) return
    try {
      await addSortie({
        idPigeon: pigeon.id, type: sortie.type as 'vente' | 'deces' | 'perte',
        dateSortie: sortie.date, prix: sortie.prix ? parseFloat(sortie.prix) : undefined,
        acheteur: sortie.acheteur || undefined, cause: sortie.cause || undefined,
      })
      await sortirPigeon(pigeon.id, sortie.type as 'vendu' | 'mort' | 'perdu')
      router.push('/pigeons')
    } catch {
      toast.error('Erreur lors de l\'enregistrement de la sortie.')
    }
  }

  if (loading) return <div className="text-gray-500 text-center py-20">Chargement…</div>
  if (!pigeon)  return <div className="text-red-400 text-center py-20">Pigeon introuvable.</div>

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <button onClick={() => router.back()} className="text-gray-400 hover:text-white text-sm">← Retour</button>

      {pigeon.photoUrl && (
        <img src={pigeon.photoUrl} alt={pigeon.nom}
          className="w-full h-48 object-cover rounded-xl border border-gray-800"
          onError={e => { (e.target as HTMLImageElement).style.display = 'none' }} />
      )}

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">{pigeon.nom}</h1>
            <p className="text-blue-400 font-mono text-sm mt-1">{pigeon.idBague}</p>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs border capitalize
            ${pigeon.statut === 'actif' ? 'bg-green-900 text-green-300 border-green-700' : 'bg-gray-800 text-gray-400 border-gray-600'}`}>
            {pigeon.statut}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          {([['Sexe', pigeon.sexe === 'M' ? '♂ Mâle' : '♀ Femelle'],['Race',pigeon.race],['Couleur',pigeon.couleur],['Naissance',pigeon.dateNaissance]] as [string,string][]).map(([label, val]) => (
            <div key={label}><div className="text-gray-500 mb-0.5">{label}</div><div className="text-white">{val}</div></div>
          ))}
        </div>
        {pigeon.statut === 'actif' && (
          <div className="mt-6 pt-6 border-t border-gray-800 flex gap-3">
            <button onClick={() => router.push(`/pigeons/${id}/modifier`)}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-lg text-sm transition-colors">
              Modifier
            </button>
            <button onClick={() => setShowSortie(true)}
              className="flex-1 bg-red-900 hover:bg-red-800 text-red-300 py-2.5 rounded-lg text-sm transition-colors">
              Enregistrer une sortie
            </button>
          </div>
        )}
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
        <h2 className="text-white font-semibold mb-4">Généalogie</h2>
        <div className="mb-5">
          <div className="text-gray-500 text-xs uppercase tracking-wide mb-3">Parents</div>
          {pere || mere ? (
            <div className="grid grid-cols-2 gap-3">
              {([['♂ Père', pere], ['♀ Mère', mere]] as [string, Pigeon | null][]).map(([label, p]) => (
                <div key={label}>
                  <div className="text-gray-500 text-xs mb-1">{label}</div>
                  {p ? (
                    <button onClick={() => router.push(`/pigeons/${p.id}`)}
                      className="w-full text-left bg-gray-800 hover:bg-gray-700 rounded-lg px-3 py-2.5 transition-colors">
                      <div className="text-white text-sm font-medium">{p.nom}</div>
                      <div className="text-blue-400 font-mono text-xs mt-0.5">{p.idBague}</div>
                    </button>
                  ) : (
                    <div className="bg-gray-800 rounded-lg px-3 py-2.5 text-gray-600 text-sm">Inconnu</div>
                  )}
                </div>
              ))}
            </div>
          ) : <p className="text-gray-600 text-sm">Aucune information sur les parents.</p>}
        </div>
        <div>
          <div className="text-gray-500 text-xs uppercase tracking-wide mb-3">Descendants ({enfants.length})</div>
          {enfants.length === 0 ? (
            <p className="text-gray-600 text-sm">Aucun descendant enregistré.</p>
          ) : (
            <div className="space-y-2">
              {enfants.map(e => (
                <button key={e.id} onClick={() => router.push(`/pigeons/${e.id}`)}
                  className="w-full text-left flex items-center justify-between bg-gray-800 hover:bg-gray-700 rounded-lg px-3 py-2.5 transition-colors">
                  <div>
                    <span className="text-white text-sm font-medium">{e.nom}</span>
                    <span className="text-gray-500 text-xs ml-2">{e.sexe === 'M' ? '♂' : '♀'}</span>
                  </div>
                  <span className="text-blue-400 font-mono text-xs">{e.idBague}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {showSortie && (
        <div className="bg-gray-900 border border-red-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">Sortie de {pigeon.nom}</h2>
          <form onSubmit={handleSortie} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 block mb-1.5">Type *</label>
                <Select value={sortie.type} onChange={e => setSortie(s => ({ ...s, type: e.target.value }))}>
                  <option value="vente">Vente</option>
                  <option value="deces">Décès</option>
                  <option value="perte">Perte</option>
                </Select>
              </div>
              <div>
                <label className="text-sm text-gray-400 block mb-1.5">Date *</label>
                <Input type="date" required value={sortie.date} onChange={e => setSortie(s => ({ ...s, date: e.target.value }))} />
              </div>
            </div>
            {sortie.type === 'vente' && (
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-sm text-gray-400 block mb-1.5">Prix (FCFA)</label><Input value={sortie.prix} onChange={e => setSortie(s => ({ ...s, prix: e.target.value }))} placeholder="15000" /></div>
                <div><label className="text-sm text-gray-400 block mb-1.5">Acheteur</label><Input value={sortie.acheteur} onChange={e => setSortie(s => ({ ...s, acheteur: e.target.value }))} /></div>
              </div>
            )}
            {sortie.type !== 'vente' && (
              <div><label className="text-sm text-gray-400 block mb-1.5">Cause</label><Input value={sortie.cause} onChange={e => setSortie(s => ({ ...s, cause: e.target.value }))} placeholder="Maladie…" /></div>
            )}
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowSortie(false)} className="flex-1 bg-gray-800 text-gray-300 py-2.5 rounded-lg text-sm">Annuler</button>
              <button type="submit" className="flex-1 bg-red-700 hover:bg-red-600 text-white py-2.5 rounded-lg text-sm">Confirmer</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
