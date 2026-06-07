'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { getSorties } from '@/lib/firestore/sorties'
import { getPigeons } from '@/lib/firestore/pigeons'
import type { Sortie, Pigeon } from '@/types'
import { telechargerCsv } from '@/lib/csv'
import { Pagination } from '@/components/ui/Pagination'

const PAGE_SIZE = 20

const TYPE_BADGE: Record<string, string> = {
  vente: 'bg-blue-900 text-blue-300 border-blue-700',
  deces: 'bg-gray-800 text-gray-400 border-gray-600',
  perte: 'bg-yellow-900 text-yellow-300 border-yellow-700',
}
const TYPE_ICON: Record<string, string> = { vente: '💰', deces: '✝️', perte: '❓' }

export default function SortiesPage() {
  const router = useRouter()
  const [sorties, setSorties] = useState<Sortie[]>([])
  const [pigeons, setPigeons] = useState<Record<string, Pigeon>>({})
  const [loading, setLoading] = useState(true)
  const [filtre,  setFiltre]  = useState<'tous' | 'vente' | 'deces' | 'perte'>('tous')
  const [page, setPage] = useState(1)

  const load = useCallback(() => {
    Promise.all([getSorties(), getPigeons()])
      .then(([s, p]) => {
        setSorties(s.sort((a, b) => b.dateSortie.localeCompare(a.dateSortie)))
        const pm: Record<string, Pigeon> = {}; p.forEach(pig => { if (pig.id) pm[pig.id] = pig }); setPigeons(pm)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const affichées = sorties.filter(s => filtre === 'tous' || s.type === filtre)
  const affichéesPaged = affichées.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const totalVentes = sorties.filter(s => s.type === 'vente' && s.prix).reduce((sum, s) => sum + (s.prix ?? 0), 0)

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Sorties</h1>
          <p className="text-gray-400 text-sm mt-1">{sorties.length} sortie(s) enregistrée(s)</p>
        </div>
        <button
          onClick={() => telechargerCsv('sorties.csv',
            ['Pigeon', 'Bague', 'Type', 'Date', 'Prix', 'Acheteur', 'Cause'],
            affichées.map(s => [
              pigeons[s.idPigeon]?.nom ?? '',
              pigeons[s.idPigeon]?.idBague ?? '',
              s.type,
              s.dateSortie,
              s.prix ? String(s.prix) : '',
              s.acheteur ?? '',
              s.cause ?? '',
            ])
          )}
          className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-700">
          ↓ CSV
        </button>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Ventes', count: sorties.filter(s=>s.type==='vente').length, color: 'text-blue-400',   extra: `${totalVentes.toLocaleString('fr-FR')} FCFA` },
          { label: 'Décès',  count: sorties.filter(s=>s.type==='deces').length, color: 'text-gray-400',   extra: '' },
          { label: 'Pertes', count: sorties.filter(s=>s.type==='perte').length, color: 'text-yellow-400', extra: '' },
        ].map(({ label, count, color, extra }) => (
          <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <div className={`text-2xl font-bold ${color}`}>{count}</div>
            <div className="text-gray-400 text-sm mt-0.5">{label}</div>
            {extra && <div className="text-gray-600 text-xs mt-1">{extra}</div>}
          </div>
        ))}
      </div>
      <div className="flex gap-3 mb-5">
        {(['tous', 'vente', 'deces', 'perte'] as const).map(s => (
          <button key={s} onClick={() => { setPage(1); setFiltre(s) }}
            className={`px-3 py-2 rounded-lg text-sm capitalize transition-colors ${filtre === s ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700'}`}>
            {s === 'tous' ? 'Toutes' : s === 'deces' ? 'Décès' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
      {loading ? <div className="text-center text-gray-500 py-20">Chargement…</div>
      : affichées.length === 0 ? <div className="text-center text-gray-500 py-20">Aucune sortie enregistrée.</div>
      : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 text-left">
                <th className="px-4 py-3 font-medium">Date</th><th className="px-4 py-3 font-medium">Pigeon</th>
                <th className="px-4 py-3 font-medium">Type</th><th className="px-4 py-3 font-medium">Détails</th>
                <th className="px-4 py-3 font-medium text-right">Prix</th>
              </tr>
            </thead>
            <tbody>
              {affichéesPaged.map((s, i) => {
                const pigeon = pigeons[s.idPigeon]
                return (
                  <tr key={s.id} className={`border-b border-gray-800 ${i % 2 === 0 ? '' : 'bg-gray-900/50'}`}>
                    <td className="px-4 py-3 text-gray-400 whitespace-nowrap">{s.dateSortie}</td>
                    <td className="px-4 py-3">
                      {pigeon ? (
                        <button onClick={() => router.push(`/pigeons/${s.idPigeon}`)} className="text-left hover:opacity-80 transition-opacity">
                          <div className="text-white font-medium hover:text-blue-400 transition-colors">{pigeon.nom}</div>
                          <div className="text-gray-600 text-xs font-mono">{pigeon.idBague}</div>
                        </button>
                      ) : <span className="text-gray-500">—</span>}
                    </td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded border text-xs ${TYPE_BADGE[s.type]}`}>{TYPE_ICON[s.type]} {s.type === 'deces' ? 'Décès' : s.type}</span></td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{s.acheteur && <div>Acheteur : {s.acheteur}</div>}{s.cause && <div>Cause : {s.cause}</div>}</td>
                    <td className="px-4 py-3 text-right">{s.prix ? <span className="text-green-400 font-medium">{s.prix.toLocaleString('fr-FR')} FCFA</span> : <span className="text-gray-600">—</span>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} total={affichées.length} pageSize={PAGE_SIZE} onChange={setPage} />
    </div>
  )
}
