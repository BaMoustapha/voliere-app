'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { getCouples } from '@/lib/firestore/couples'
import { getPigeons } from '@/lib/firestore/pigeons'
import type { Couple, Pigeon } from '@/types'
import { telechargerCsv } from '@/lib/csv'
import { Pagination } from '@/components/ui/Pagination'

const PAGE_SIZE = 20

export default function CouplesPage() {
  const [couples, setCouples] = useState<Couple[]>([])
  const [pigeons, setPigeons] = useState<Record<string, Pigeon>>({})
  const [loading, setLoading] = useState(true)
  const [filtre,  setFiltre]  = useState<'tous' | 'actif' | 'inactif'>('tous')
  const [page, setPage] = useState(1)

  const load = useCallback(() => {
    Promise.all([getCouples(), getPigeons()])
      .then(([c, p]) => {
        setCouples(c)
        const map: Record<string, Pigeon> = {}
        p.forEach(pig => { if (pig.id) map[pig.id] = pig })
        setPigeons(map)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const affichés = couples.filter(c => filtre === 'tous' || c.statut === filtre)
  const affichésPaged = affichés.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const nomPigeon = (id: string) => pigeons[id]?.nom ?? '—'

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Couples</h1>
          <p className="text-gray-400 text-sm mt-1">{couples.filter(c => c.statut === 'actif').length} couple(s) actif(s)</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => telechargerCsv('couples.csv',
              ['Mâle', 'Femelle', 'Formation', 'Rupture', 'Statut'],
              affichés.map(c => [
                nomPigeon(c.idMale),
                nomPigeon(c.idFemelle),
                c.dateFormation,
                c.dateRupture ?? '',
                c.statut,
              ])
            )}
            className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-700">
            ↓ CSV
          </button>
          <Link href="/couples/nouveau"
            className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
            + Nouveau couple
          </Link>
        </div>
      </div>
      <div className="flex gap-3 mb-5">
        {(['tous', 'actif', 'inactif'] as const).map(s => (
          <button key={s} onClick={() => { setPage(1); setFiltre(s) }}
            className={`px-3 py-2 rounded-lg text-sm capitalize transition-colors
              ${filtre === s ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white border border-gray-700'}`}>
            {s}
          </button>
        ))}
      </div>
      {loading ? <div className="text-center text-gray-500 py-20">Chargement…</div>
      : affichés.length === 0 ? <div className="text-center text-gray-500 py-20">Aucun couple trouvé.</div>
      : (
        <div className="space-y-3">
          {affichésPaged.map(c => (
            <Link key={c.id} href={`/couples/${c.id}`}
              className="block bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-xl p-5 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="text-center"><div className="text-xs text-gray-500 mb-1">♂ Mâle</div><div className="text-white font-medium">{nomPigeon(c.idMale)}</div></div>
                  <div className="text-2xl text-gray-600">💑</div>
                  <div className="text-center"><div className="text-xs text-gray-500 mb-1">♀ Femelle</div><div className="text-white font-medium">{nomPigeon(c.idFemelle)}</div></div>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-0.5 rounded border text-xs capitalize ${c.statut === 'actif' ? 'bg-green-900 text-green-300 border-green-700' : 'bg-gray-800 text-gray-400 border-gray-600'}`}>{c.statut}</span>
                  <div className="text-gray-500 text-xs mt-2">Formé le {c.dateFormation}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
      <Pagination page={page} total={affichés.length} pageSize={PAGE_SIZE} onChange={setPage} />
    </div>
  )
}
