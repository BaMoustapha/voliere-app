'use client'

import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { getCages, getAllAffectations, affecterCage, libererCage } from '@/lib/firestore/cages'
import { getPigeons, getPigeonActifs } from '@/lib/firestore/pigeons'
import { getCouples, getCouplesActifs } from '@/lib/firestore/couples'
import { Select, Input } from '@/components/ui/Input'
import { ConfirmModal } from '@/components/ui/ConfirmModal'
import type { Cage, Affectation, Pigeon, Couple } from '@/types'

type CageEnrichie = Cage & {
  affectation:   Affectation | null
  occupant:      string | null
  bague:         string | null
  couleurStatut: 'libre' | 'pigeon' | 'couple'
}

const COULEURS = {
  libre:  { bg: 'bg-green-900/40',  border: 'border-green-700',  hover: 'hover:border-green-400',  dot: 'bg-green-400',  text: 'text-green-300'  },
  pigeon: { bg: 'bg-red-900/40',    border: 'border-red-700',    hover: 'hover:border-red-400',    dot: 'bg-red-400',    text: 'text-red-300'    },
  couple: { bg: 'bg-orange-900/40', border: 'border-orange-700', hover: 'hover:border-orange-400', dot: 'bg-orange-400', text: 'text-orange-300' },
}

export default function VisualisationPage() {
  const router = useRouter()
  const [cages,         setCages]         = useState<CageEnrichie[]>([])
  const [pigeonsActifs, setPigeonsActifs] = useState<Pigeon[]>([])
  const [couplesActifs, setCouplesActifs] = useState<Couple[]>([])
  const [pigMap,        setPigMap]        = useState<Record<string, Pigeon>>({})
  const [loading,       setLoading]       = useState(true)
  const [selected,      setSelected]      = useState<CageEnrichie | null>(null)
  const [lastUpdate,    setLastUpdate]    = useState(new Date())
  const [typeAff,       setTypeAff]       = useState<'pigeon' | 'couple'>('pigeon')
  const [selectedId,    setSelectedId]    = useState('')
  const [dateDebut,     setDateDebut]     = useState('')
  const [saving,        setSaving]        = useState(false)
  const [confirm,       setConfirm]       = useState<{ message: string; action: () => void } | null>(null)

  const charger = useCallback(async () => {
    const [cagesData, affs, pigsData, cplsData] = await Promise.all([
      getCages(), getAllAffectations(), getPigeons(), getCouples(),
    ])
    const pigeonMap: Record<string, Pigeon> = {}
    pigsData.forEach(p => { if (p.id) pigeonMap[p.id] = p })
    const coupleMap: Record<string, Couple> = {}
    cplsData.forEach(c => { if (c.id) coupleMap[c.id] = c })
    const affActive: Record<string, Affectation> = {}
    affs.filter(a => !a.dateFin).forEach(a => { affActive[a.idCage] = a })

    const enrichies: CageEnrichie[] = cagesData.map(cage => {
      const aff = affActive[cage.id!] ?? null
      let occupant: string | null = null
      let bague: string | null = null
      let couleurStatut: 'libre' | 'pigeon' | 'couple' = 'libre'
      if (aff) {
        if (aff.type === 'pigeon' && aff.idPigeon) {
          const p  = pigeonMap[aff.idPigeon]
          occupant = p?.nom ?? 'Pigeon'
          bague    = p?.idBague ?? null
          couleurStatut = 'pigeon'
        } else if (aff.type === 'couple' && aff.idCouple) {
          const c = coupleMap[aff.idCouple]
          if (c) {
            const male    = pigeonMap[c.idMale]
            const femelle = pigeonMap[c.idFemelle]
            occupant = `${male?.nom ?? '?'} × ${femelle?.nom ?? '?'}`
            bague    = `${male?.idBague ?? '?'} × ${femelle?.idBague ?? '?'}`
          } else {
            occupant = 'Couple'
          }
          couleurStatut = 'couple'
        }
      }
      return { ...cage, affectation: aff, occupant, bague, couleurStatut }
    })
    enrichies.sort((a, b) => a.numero.localeCompare(b.numero, undefined, { numeric: true }))
    setPigMap(pigeonMap)
    setCages(enrichies)
    setLastUpdate(new Date())
    setLoading(false)
  }, [])

  useEffect(() => {
    getPigeonActifs()
      .then(p => setPigeonsActifs(p))
      .catch(() => {})
    getCouplesActifs()
      .then(c => setCouplesActifs(c))
      .catch(() => {})
  }, [])

  useEffect(() => {
    charger()
    const interval = setInterval(charger, 30_000)
    return () => clearInterval(interval)
  }, [charger])

  useEffect(() => {
    setSelected(prev => {
      if (!prev) return null
      return cages.find(c => c.id === prev.id) ?? null
    })
  }, [cages])

  async function handleAffecter(e: React.FormEvent) {
    e.preventDefault()
    if (!selected) return
    setSaving(true)
    try {
      await affecterCage({
        idCage:   selected.id!,
        type:     typeAff,
        idPigeon: typeAff === 'pigeon' ? selectedId : undefined,
        idCouple: typeAff === 'couple' ? selectedId : undefined,
        dateDebut,
      })
      toast.success('Case affectée !')
      setSelectedId('')
      setDateDebut('')
      const [p, c] = await Promise.all([getPigeonActifs(), getCouplesActifs()])
      setPigeonsActifs(p)
      setCouplesActifs(c)
      await charger()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Erreur lors de l'affectation.")
    } finally {
      setSaving(false)
    }
  }

  function handleLiberer() {
    if (!selected?.affectation?.id) return
    setConfirm({
      message: 'Libérer cette case ?',
      action: async () => {
        try {
          await libererCage(selected.id!, selected.affectation!.id!)
          toast.success('Case libérée !')
          const [p, c] = await Promise.all([getPigeonActifs(), getCouplesActifs()])
          setPigeonsActifs(p)
          setCouplesActifs(c)
          await charger()
        } catch {
          toast.error('Erreur lors de la libération.')
        }
      },
    })
  }

  const nbLibres  = cages.filter(c => c.couleurStatut === 'libre').length
  const nbPigeons = cages.filter(c => c.couleurStatut === 'pigeon').length
  const nbCouples = cages.filter(c => c.couleurStatut === 'couple').length

  return (
    <div className="max-w-6xl mx-auto">
      {confirm && (
        <ConfirmModal
          message={confirm.message}
          onConfirm={() => { confirm.action(); setConfirm(null) }}
          onCancel={() => setConfirm(null)}
        />
      )}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Visualisation de la volière</h1>
          <p className="text-gray-400 text-sm mt-1">
            Mis à jour à {lastUpdate.toLocaleTimeString('fr-FR')} ·{' '}
            <button onClick={charger} className="text-blue-400 hover:text-blue-300">Rafraîchir</button>
          </p>
        </div>
        <button onClick={() => router.push('/cages/nouvelle')}
          className="bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm transition-colors">
          + Ajouter une case
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-6 mb-6 bg-gray-900 border border-gray-800 rounded-xl px-5 py-4">
        {([
          { key: 'libre',  label: 'Libre',    count: nbLibres  },
          { key: 'pigeon', label: '1 pigeon', count: nbPigeons },
          { key: 'couple', label: 'Couple',   count: nbCouples },
        ] as const).map(({ key, label, count }) => (
          <div key={key} className="flex items-center gap-2.5">
            <span className={`w-3 h-3 rounded-full ${COULEURS[key].dot}`} />
            <span className="text-gray-400 text-sm">{label}</span>
            <span className={`text-sm font-semibold ${COULEURS[key].text}`}>{count}</span>
          </div>
        ))}
        <div className="ml-auto text-gray-500 text-sm">{cages.length} case(s) au total</div>
      </div>

      {loading ? (
        <div className="text-center text-gray-500 py-32">Chargement de la volière…</div>
      ) : cages.length === 0 ? (
        <div className="text-center text-gray-500 py-32">
          <div className="text-4xl mb-4">🏠</div>
          <p className="mb-4">Aucune case enregistrée.</p>
          <button onClick={() => router.push('/cages/nouvelle')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
            Créer la première case
          </button>
        </div>
      ) : (
        <div className="flex gap-5">
          {/* Grille des cages */}
          <div className="flex-1">
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-3">
              {cages.map(cage => {
                const c          = COULEURS[cage.couleurStatut]
                const isSelected = selected?.id === cage.id
                const tooltipText = cage.bague
                  ?? (cage.couleurStatut === 'libre' ? `Case ${cage.numero} — libre` : cage.occupant ?? '')
                return (
                  <button key={cage.id}
                    onClick={() => setSelected(isSelected ? null : cage)}
                    title={tooltipText}
                    className={`relative aspect-square rounded-xl border-2 transition-all duration-200
                      flex flex-col items-center justify-center p-2 text-center cursor-pointer group
                      ${c.bg} ${c.border} ${c.hover}
                      ${isSelected ? 'scale-105 ring-2 ring-white/30 ring-offset-2 ring-offset-gray-950' : ''}`}>
                    <span className={`w-2.5 h-2.5 rounded-full mb-1.5 ${c.dot}`} />
                    <span className="text-white font-bold text-xs leading-tight">{cage.numero}</span>
                    {cage.couleurStatut !== 'libre' && (
                      <span className="text-base mt-0.5 leading-none">
                        {cage.couleurStatut === 'couple' ? '💑' : '🕊️'}
                      </span>
                    )}
                    {tooltipText && (
                      <span className="absolute -top-10 left-1/2 -translate-x-1/2
                        bg-gray-800 border border-gray-600 text-white text-xs rounded-lg
                        px-2 py-1.5 whitespace-nowrap opacity-0 group-hover:opacity-100
                        transition-opacity pointer-events-none z-10 shadow-xl">
                        {tooltipText}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Panneau latéral */}
          <div className={`transition-all duration-300 ${selected ? 'w-72 opacity-100' : 'w-0 opacity-0 overflow-hidden'}`}>
            {selected && (
              <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 sticky top-6 space-y-4">

                {/* En-tête */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-white font-bold text-lg">Case {selected.numero}</div>
                  </div>
                  <button onClick={() => setSelected(null)}
                    className="text-gray-600 hover:text-white text-lg leading-none transition-colors">
                    ×
                  </button>
                </div>

                {/* Statut */}
                <div className={`rounded-lg p-3 border ${COULEURS[selected.couleurStatut].bg} ${COULEURS[selected.couleurStatut].border}`}>
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${COULEURS[selected.couleurStatut].dot}`} />
                    <span className={`text-sm font-medium ${COULEURS[selected.couleurStatut].text}`}>
                      {selected.couleurStatut === 'libre'  && 'Libre'}
                      {selected.couleurStatut === 'pigeon' && '1 pigeon'}
                      {selected.couleurStatut === 'couple' && 'Couple'}
                    </span>
                  </div>
                  {selected.occupant && (
                    <div className="text-white text-sm mt-2 font-medium">{selected.occupant}</div>
                  )}
                  {selected.bague && (
                    <div className="text-blue-400 font-mono text-xs mt-1">{selected.bague}</div>
                  )}
                  {selected.affectation && (
                    <div className="text-gray-500 text-xs mt-1">Depuis le {selected.affectation.dateDebut}</div>
                  )}
                </div>

                {selected.superficie && (
                  <div className="text-gray-500 text-xs">{selected.superficie} m²</div>
                )}

                {/* Cage libre → formulaire affectation inline */}
                {selected.couleurStatut === 'libre' && (
                  <form onSubmit={handleAffecter} className="space-y-3">
                    <div className="text-gray-400 text-xs font-medium uppercase tracking-wide">
                      Affecter un occupant
                    </div>
                    <div className="flex gap-1.5">
                      {(['pigeon', 'couple'] as const).map(t => (
                        <button key={t} type="button"
                          onClick={() => { setTypeAff(t); setSelectedId('') }}
                          className={`flex-1 py-1.5 rounded-lg text-xs transition-colors
                            ${typeAff === t ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 border border-gray-700'}`}>
                          {t === 'pigeon' ? '🕊️ Pigeon' : '💑 Couple'}
                        </button>
                      ))}
                    </div>
                    <Select value={selectedId} onChange={e => setSelectedId(e.target.value)} required>
                      <option value="">Sélectionner…</option>
                      {typeAff === 'pigeon'
                        ? pigeonsActifs.map(p => (
                            <option key={p.id} value={p.id}>{p.nom} — {p.idBague}</option>
                          ))
                        : couplesActifs.map(c => (
                            <option key={c.id} value={c.id}>
                              {pigMap[c.idMale]?.nom ?? '?'} × {pigMap[c.idFemelle]?.nom ?? '?'}
                            </option>
                          ))
                      }
                    </Select>
                    <div>
                      <label className="text-xs text-gray-500 block mb-1">Date d'entrée *</label>
                      <Input type="date" required value={dateDebut}
                        onChange={e => setDateDebut(e.target.value)} />
                    </div>
                    <button type="submit"
                      disabled={saving || !selectedId || !dateDebut}
                      className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50
                                 text-white py-2.5 rounded-lg text-sm transition-colors">
                      {saving ? 'Enregistrement…' : 'Confirmer'}
                    </button>
                  </form>
                )}

                {/* Cage occupée → libérer + voir pigeon */}
                {selected.couleurStatut !== 'libre' && (
                  <div className="space-y-2">
                    <button onClick={handleLiberer}
                      className="w-full bg-red-900 hover:bg-red-800 text-red-300 py-2.5 rounded-lg text-sm transition-colors">
                      Libérer la case
                    </button>
                    {selected.affectation?.type === 'pigeon' && selected.affectation.idPigeon && (
                      <button onClick={() => router.push(`/pigeons/${selected.affectation!.idPigeon}`)}
                        className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-lg text-sm transition-colors">
                        Voir le pigeon →
                      </button>
                    )}
                    {selected.affectation?.type === 'couple' && selected.affectation.idCouple && (
                      <button onClick={() => router.push(`/couples/${selected.affectation!.idCouple}`)}
                        className="w-full bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-lg text-sm transition-colors">
                        Voir le couple →
                      </button>
                    )}
                  </div>
                )}

                {/* Lien détail cage */}
                <button onClick={() => router.push(`/cages/${selected.id}`)}
                  className="w-full text-gray-600 hover:text-gray-400 text-xs transition-colors text-center pt-1">
                  Voir détail complet →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
