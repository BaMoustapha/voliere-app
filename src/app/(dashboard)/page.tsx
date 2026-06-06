'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { getPigeons } from '@/lib/firestore/pigeons'
import { getCouples } from '@/lib/firestore/couples'
import { getCages, getAllAffectations } from '@/lib/firestore/cages'
import { getSorties } from '@/lib/firestore/sorties'
import { getReproductions } from '@/lib/firestore/reproductions'
import { EvolutionChart }     from '@/components/stats/EvolutionChart'
import { ReproductionsChart } from '@/components/stats/ReproductionsChart'
import { SortiesChart }       from '@/components/stats/SortiesChart'
import { CouplesTable }       from '@/components/stats/CouplesTable'
import type { Pigeon, Couple, Sortie, Reproduction } from '@/types'

interface Stats {
  totalPigeons: number; pigeonsActifs: number; couplesActifs: number
  cagesLibres: number; cagesTotal: number; totalVentes: number; nbVentes: number
  sortiesCeMois: number
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [reproductions, setReproductions] = useState<Reproduction[]>([])
  const [pigeons,       setPigeons]       = useState<Pigeon[]>([])
  const [couples,       setCouples]       = useState<Couple[]>([])
  const [sorties,       setSorties]       = useState<Sortie[]>([])

  const load = useCallback(() => {
    Promise.all([getPigeons(), getCouples(), getCages(), getSorties(), getAllAffectations(), getReproductions()])
      .then(([pigs, couplesData, cages, sortiesData, affs, repros]) => {
        const occupiedIds = new Set(affs.filter(a => !a.dateFin).map(a => a.idCage))
        const moisCourant = new Date().toISOString().slice(0, 7)
        setPigeons(pigs)
        setCouples(couplesData)
        setSorties(sortiesData)
        setReproductions(repros)
        setStats({
          totalPigeons:   pigs.length,
          pigeonsActifs:  pigs.filter(p => p.statut === 'actif').length,
          couplesActifs:  couplesData.filter(c => c.statut === 'actif').length,
          cagesLibres:    cages.filter(c => !occupiedIds.has(c.id!)).length,
          cagesTotal:     cages.length,
          nbVentes:       sortiesData.filter(s => s.type === 'vente').length,
          totalVentes:    sortiesData.filter(s => s.type === 'vente' && s.prix)
            .reduce((sum, s) => sum + (s.prix ?? 0), 0),
          sortiesCeMois:  sortiesData.filter(s => s.dateSortie.startsWith(moisCourant)).length,
        })
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => { load() }, [load])

  const cagesOccupees = (stats?.cagesTotal ?? 0) - (stats?.cagesLibres ?? 0)

  const cards = [
    { label: 'Pigeons actifs',  value: stats?.pigeonsActifs ?? 0, sub: `sur ${stats?.totalPigeons ?? 0} total`,    href: '/pigeons',  icon: '🕊️', color: 'border-blue-700',   dot: 'bg-blue-500'   },
    { label: 'Couples actifs',  value: stats?.couplesActifs ?? 0, sub: 'en cours',                                 href: '/couples',  icon: '💑', color: 'border-purple-700', dot: 'bg-purple-500' },
    { label: 'Cases libres',    value: stats?.cagesLibres ?? 0,   sub: `sur ${stats?.cagesTotal ?? 0} cases`,      href: '/cages',    icon: '🏠', color: 'border-green-700',  dot: 'bg-green-500'  },
    { label: 'Sorties ce mois', value: stats?.sortiesCeMois ?? 0, sub: `${stats?.nbVentes ?? 0} vente(s) au total`, href: '/sorties', icon: '📤', color: 'border-yellow-700', dot: 'bg-yellow-500' },
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Tableau de bord</h1>
        <p className="text-gray-400 text-sm mt-1">Volière de Baay Pitàq</p>
      </div>

      {loading ? (
        <div className="text-center text-gray-500 py-20">Chargement…</div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {cards.map(card => (
              <Link key={card.label} href={card.href}
                className={`bg-gray-900 border ${card.color} rounded-xl p-5 hover:opacity-80 transition-opacity`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-2xl">{card.icon}</span>
                  <span className={`w-2 h-2 rounded-full ${card.dot}`} />
                </div>
                <div className="text-2xl font-bold text-white">{card.value}</div>
                <div className="text-gray-400 text-sm mt-0.5">{card.label}</div>
                <div className="text-gray-600 text-xs mt-1">{card.sub}</div>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/visualisation"
              className="col-span-1 md:col-span-2 bg-gray-900 border border-gray-800
                         hover:border-blue-700 rounded-xl p-6 transition-colors">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-white font-semibold text-lg">🗺️ Visualisation</div>
                  <div className="text-gray-400 text-sm mt-1">
                    {cagesOccupees} case(s) occupée(s) · {stats?.cagesLibres ?? 0} libre(s)
                  </div>
                  <div className="flex gap-3 mt-4">
                    {[{color:'bg-green-500',label:'Libre'},{color:'bg-red-500',label:'Pigeon'},{color:'bg-orange-400',label:'Couple'}].map(({color,label}) => (
                      <div key={label} className="flex items-center gap-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
                        <span className="text-gray-500 text-xs">{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="text-6xl opacity-20">🗺️</div>
              </div>
            </Link>
            <div className="flex flex-col gap-4">
              <Link href="/reproductions"
                className="flex-1 bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-xl p-5 transition-colors">
                <div className="text-2xl mb-2">🥚</div>
                <div className="text-white font-medium">Reproductions</div>
                <div className="text-gray-500 text-xs mt-0.5">Historique des pontes</div>
              </Link>
              <Link href="/sorties"
                className="flex-1 bg-gray-900 border border-gray-800 hover:border-gray-600 rounded-xl p-5 transition-colors">
                <div className="text-2xl mb-2">📤</div>
                <div className="text-white font-medium">Sorties</div>
                <div className="text-gray-500 text-xs mt-0.5">Ventes, décès, pertes</div>
              </Link>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-lg font-semibold text-white mb-4">Statistiques</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <EvolutionChart pigeons={pigeons} />
              <ReproductionsChart reproductions={reproductions} />
              <SortiesChart sorties={sorties} />
              <CouplesTable couples={couples} pigeons={pigeons} reproductions={reproductions} />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
