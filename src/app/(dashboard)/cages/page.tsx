'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { getCages, getAllAffectations } from '@/lib/firestore/cages'
import { getPigeons } from '@/lib/firestore/pigeons'
import { getCouples } from '@/lib/firestore/couples'
import type { Cage, Affectation, Pigeon, Couple } from '@/types'

export default function CagesPage() {
  const [cages,   setCages]   = useState<Cage[]>([])
  const [affMap,  setAffMap]  = useState<Record<string, Affectation>>({})
  const [pigeons, setPigeons] = useState<Record<string, Pigeon>>({})
  const [couples, setCouples] = useState<Record<string, Couple>>({})
  const [loading, setLoading] = useState(true)

  const load = useCallback(() => {
    async function fetch() {
      const [cagesData, affs, pigsData, cplsData] = await Promise.all([getCages(), getAllAffectations(), getPigeons(), getCouples()])
      setCages(cagesData)
      const am: Record<string, Affectation> = {}; affs.filter(a => !a.dateFin).forEach(a => { am[a.idCage] = a }); setAffMap(am)
      const pm: Record<string, Pigeon> = {}; pigsData.forEach(p => { if (p.id) pm[p.id] = p }); setPigeons(pm)
      const cm: Record<string, Couple> = {}; cplsData.forEach(c => { if (c.id) cm[c.id] = c }); setCouples(cm)
    }
    fetch().catch(() => {}).finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  function occupantLabel(aff: Affectation): string {
    if (aff.type === 'pigeon' && aff.idPigeon) return `🕊️ ${pigeons[aff.idPigeon]?.nom ?? '—'}`
    if (aff.type === 'couple' && aff.idCouple) {
      const c = couples[aff.idCouple]
      if (c) return `💑 ${pigeons[c.idMale]?.nom ?? '?'} × ${pigeons[c.idFemelle]?.nom ?? '?'}`
    }
    return '—'
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Cases</h1>
          <p className="text-gray-400 text-sm mt-1">{cages.filter(c=>!affMap[c.id!]).length} libre(s) · {cages.filter(c=>!!affMap[c.id!]).length} occupée(s) · {cages.length} total</p>
        </div>
        <div className="flex gap-2">
          <Link href="/visualisation" className="bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700 px-4 py-2 rounded-lg text-sm transition-colors">🗺️ Visualisation</Link>
          <Link href="/cages/nouvelle" className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">+ Nouvelle case</Link>
        </div>
      </div>
      {loading ? <div className="text-center text-gray-500 py-20">Chargement…</div>
      : cages.length === 0 ? <div className="text-center text-gray-500 py-20">Aucune case enregistrée.</div>
      : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {cages.map(cage => {
            const aff = affMap[cage.id!]; const libre = !aff
            return (
              <Link key={cage.id} href={`/cages/${cage.id}`}
                className={`block rounded-xl p-5 border transition-colors hover:border-gray-500 ${libre ? 'bg-gray-900 border-gray-800' : 'bg-gray-900 border-yellow-800'}`}>
                <div className="flex items-start justify-between mb-3">
                  <div><div className="text-white font-semibold">Case {cage.numero}</div></div>
                  <span className={`w-3 h-3 rounded-full mt-1 flex-shrink-0 ${libre ? 'bg-green-500' : aff?.type === 'couple' ? 'bg-orange-400' : 'bg-red-500'}`} />
                </div>
                <div className="text-sm">{libre ? <span className="text-green-400">Libre</span> : <span className="text-gray-300">{aff ? occupantLabel(aff) : 'Occupée'}</span>}</div>
                {cage.superficie && <div className="text-gray-600 text-xs mt-2">{cage.superficie} m²</div>}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
