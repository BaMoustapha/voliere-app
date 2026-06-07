'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { getReproductions } from '@/lib/firestore/reproductions'
import { getCouples } from '@/lib/firestore/couples'
import { getPigeons } from '@/lib/firestore/pigeons'
import type { Reproduction, Couple, Pigeon } from '@/types'
import { telechargerCsv } from '@/lib/csv'
import { Pagination } from '@/components/ui/Pagination'

const PAGE_SIZE = 20

export default function ReproductionsPage() {
  const router  = useRouter()
  const [repros,  setRepros]  = useState<Reproduction[]>([])
  const [couples, setCouples] = useState<Record<string, Couple>>({})
  const [pigeons, setPigeons] = useState<Record<string, Pigeon>>({})
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)

  const load = useCallback(() => {
    async function fetch() {
      const [r, c, p] = await Promise.all([getReproductions(), getCouples(), getPigeons()])
      setRepros(r.sort((a, b) => b.datePonte.localeCompare(a.datePonte)))
      const cm: Record<string, Couple> = {}; c.forEach(cp => { if (cp.id) cm[cp.id] = cp }); setCouples(cm)
      const pm: Record<string, Pigeon> = {}; p.forEach(pig => { if (pig.id) pm[pig.id] = pig }); setPigeons(pm)
    }
    fetch().catch(() => {}).finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const reprosPaged = repros.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  function nomCouple(idCouple: string) {
    const c = couples[idCouple]
    if (!c) return '—'
    return `${pigeons[c.idMale]?.nom ?? '?'} × ${pigeons[c.idFemelle]?.nom ?? '?'}`
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Reproductions</h1>
          <p className="text-gray-400 text-sm mt-1">{repros.length} reproduction(s) enregistrée(s)</p>
        </div>
        <button
          onClick={() => telechargerCsv('reproductions.csv',
            ['Couple', 'Ponte', 'Éclosion', 'Jeunes'],
            repros.map(r => [
              nomCouple(r.idCouple),
              r.datePonte,
              r.dateEclosion ?? '',
              String(r.nbJeunes),
            ])
          )}
          className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-700">
          ↓ CSV
        </button>
      </div>
      {loading ? <div className="text-center text-gray-500 py-20">Chargement…</div>
      : repros.length === 0 ? (
        <div className="text-center text-gray-500 py-20">
          <p className="mb-2">Aucune reproduction enregistrée.</p>
          <p className="text-sm text-gray-600">Ajoutez une reproduction depuis la fiche d'un couple.</p>
        </div>
      ) : (
        <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 text-gray-400 text-left">
                <th className="px-4 py-3 font-medium">Date de ponte</th>
                <th className="px-4 py-3 font-medium">Couple</th>
                <th className="px-4 py-3 font-medium">Éclosion</th>
                <th className="px-4 py-3 font-medium">Jeunes</th>
                <th className="px-4 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {reprosPaged.map((r, i) => (
                <tr key={r.id}
                  onClick={() => router.push(`/couples/${r.idCouple}`)}
                  className={`border-b border-gray-800 cursor-pointer hover:bg-gray-800 transition-colors ${i % 2 === 0 ? '' : 'bg-gray-900/50'}`}>
                  <td className="px-4 py-3 text-white">{r.datePonte}</td>
                  <td className="px-4 py-3 text-gray-300">{nomCouple(r.idCouple)}</td>
                  <td className="px-4 py-3 text-gray-400">{r.dateEclosion ?? '—'}</td>
                  <td className="px-4 py-3"><span className="text-green-400 font-medium">{r.nbJeunes}</span><span className="text-gray-500 text-xs ml-1">jeune(s)</span></td>
                  <td className="px-4 py-3 text-right" onClick={e => e.stopPropagation()}>
                    {r.nbJeunes > 0 && (
                      <button onClick={() => router.push(`/reproductions/${r.id}/enregistrer-jeunes`)}
                        className="text-blue-400 hover:text-blue-300 text-xs transition-colors">Baguer →</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} total={repros.length} pageSize={PAGE_SIZE} onChange={setPage} />
    </div>
  )
}
