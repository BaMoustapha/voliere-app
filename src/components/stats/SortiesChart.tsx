'use client'

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import type { Sortie } from '@/types'

interface Props { sorties: Sortie[] }

const COULEURS: Record<string, string> = {
  vente: '#3b82f6',
  deces: '#6b7280',
  perte: '#eab308',
}

const LABELS: Record<string, string> = {
  vente: 'Ventes',
  deces: 'Décès',
  perte: 'Pertes',
}

export function SortiesChart({ sorties }: Props) {
  const counts = ['vente', 'deces', 'perte'].map(type => ({
    name: LABELS[type],
    value: sorties.filter(s => s.type === type).length,
    color: COULEURS[type],
  })).filter(d => d.value > 0)

  if (counts.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex flex-col items-center justify-center h-full min-h-[260px]">
        <h3 className="text-white font-semibold mb-2">Répartition des sorties</h3>
        <p className="text-gray-500 text-sm">Aucune sortie enregistrée</p>
      </div>
    )
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <h3 className="text-white font-semibold mb-4">Répartition des sorties</h3>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={counts} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} paddingAngle={3}>
            {counts.map((entry, i) => (
              <Cell key={i} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
            itemStyle={{ color: '#f9fafb' }}
          />
          <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
