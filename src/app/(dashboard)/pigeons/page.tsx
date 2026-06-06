'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { getPigeons } from '@/lib/firestore/pigeons'
import { Input } from '@/components/ui/Input'
import { telechargerCsv } from '@/lib/csv'
import { Pagination } from '@/components/ui/Pagination'
import type { Pigeon } from '@/types'

type SortField = 'nom' | 'idBague' | 'dateNaissance' | 'statut'
type SortDir   = 'asc' | 'desc'

const PAGE_SIZE = 20

const STATUT_BADGE: Record<string, string> = {
  actif: 'bg-green-900 text-green-300 border-green-700',
  vendu: 'bg-blue-900 text-blue-300 border-blue-700',
  mort:  'bg-gray-800 text-gray-400 border-gray-600',
  perdu: 'bg-yellow-900 text-yellow-300 border-yellow-700',
}

export default function PigeonsPage() {
  const [pigeons, setPigeons] = useState<Pigeon[]>([])
  const [loading, setLoading] = useState(true)
  const [filtre,  setFiltre]  = useState('tous')
  const [search,  setSearch]  = useState('')
  const [sortField, setSortField] = useState<SortField>('nom')
  const [sortDir,   setSortDir]   = useState<SortDir>('asc')
  const [page, setPage] = useState(1)

  const load = useCallback(() => {
    getPigeons()
      .then(data => setPigeons(data.sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  function toggleSort(field: SortField) {
    setPage(1)
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('asc') }
  }

  const affichés = useMemo(() => {
    const filtered = pigeons.filter(p => {
      const matchStatut = filtre === 'tous' || p.statut === filtre
      const matchSearch = p.nom.toLowerCase().includes(search.toLowerCase())
                       || p.idBague.toLowerCase().includes(search.toLowerCase())
      return matchStatut && matchSearch
    })
    return [...filtered].sort((a, b) => {
      const va = a[sortField] ?? ''; const vb = b[sortField] ?? ''
      return sortDir === 'asc' ? String(va).localeCompare(String(vb), 'fr') : String(vb).localeCompare(String(va), 'fr')
    })
  }, [pigeons, filtre, search, sortField, sortDir])

  useEffect(() => { setPage(1) }, [search, filtre])

  const affichésPaged = affichés.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Pigeons</h1>
          <p className="text-gray-400 text-sm mt-1">{pigeons.length} pigeon(s) enregistré(s)</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => telechargerCsv('pigeons.csv',
              ['Bague', 'Nom', 'Sexe', 'Race', 'Couleur', 'Naissance', 'Statut'],
              affichés.map(p => [p.idBague, p.nom, p.sexe === 'M' ? 'Mâle' : 'Femelle', p.race, p.couleur, p.dateNaissance, p.statut])
            )}
            className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-700">
            ↓ CSV
          </button>
          <Link href="/pigeons/nouveau"
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            + Nouveau pigeon
          </Link>
        </div>
      </div>
      <div className="flex gap-3 mb-5">
        <Input type="text" placeholder="Rechercher par nom ou bague…"
          value={search} onChange={e => setSearch(e.target.value)} className="flex-1" />
        {['tous', 'actif', 'vendu', 'mort', 'perdu'].map(s => (
          <button key={s} onClick={() => { setPage(1); setFiltre(s) }}
            className={`px-3 py-2 rounded-lg text-sm capitalize transition-colors
              ${filtre === s ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700'}`}>
            {s}
          </button>
        ))}
      </div>
      {loading ? (
        <div className="text-center text-gray-500 py-20">Chargement…</div>
      ) : affichés.length === 0 ? (
        <div className="text-center text-gray-500 py-20">Aucun pigeon trouvé.</div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 text-left">
                {([['idBague','Bague'],['nom','Nom'],['dateNaissance','Naissance'],['statut','Statut']] as [SortField,string][]).map(([field, label]) => (
                  <th key={field} className="px-4 py-3 font-medium cursor-pointer hover:text-white select-none"
                    onClick={() => toggleSort(field)}>
                    {label}{sortField === field ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''}
                  </th>
                ))}
                <th className="px-4 py-3 font-medium">Sexe</th>
                <th className="px-4 py-3 font-medium">Race</th>
                <th className="px-4 py-3 font-medium">Couleur</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {affichésPaged.map((p, i) => (
                <tr key={p.id}
                  className={`border-b border-gray-800 hover:bg-gray-800 transition-colors ${i % 2 === 0 ? '' : 'bg-gray-900/50'}`}>
                  <td className="px-4 py-3 font-mono text-blue-400">{p.idBague}</td>
                  <td className="px-4 py-3 text-white font-medium">{p.nom}</td>
                  <td className="px-4 py-3 text-gray-300">{p.dateNaissance}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded border text-xs capitalize ${STATUT_BADGE[p.statut]}`}>
                      {p.statut}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-300">{p.sexe === 'M' ? '♂ Mâle' : '♀ Femelle'}</td>
                  <td className="px-4 py-3 text-gray-300">{p.race}</td>
                  <td className="px-4 py-3 text-gray-300">{p.couleur}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/pigeons/${p.id}`} className="text-gray-400 hover:text-white text-xs transition-colors">
                      Voir →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} total={affichés.length} pageSize={PAGE_SIZE} onChange={setPage} />
    </div>
  )
}
