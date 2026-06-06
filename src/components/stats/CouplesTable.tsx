import type { Couple, Pigeon, Reproduction } from '@/types'

interface Props {
  couples: Couple[]
  pigeons: Pigeon[]
  reproductions: Reproduction[]
}

export function CouplesTable({ couples, pigeons, reproductions }: Props) {
  const pigeonMap = Object.fromEntries(pigeons.map(p => [p.id!, p]))

  const rows = couples.map(c => {
    const repros = reproductions.filter(r => r.idCouple === c.id)
    const totalJeunes = repros.reduce((s, r) => s + (r.nbJeunes ?? 0), 0)
    const male    = pigeonMap[c.idMale]
    const femelle = pigeonMap[c.idFemelle]
    return {
      id: c.id!,
      label: `${male?.nom ?? '?'} × ${femelle?.nom ?? '?'}`,
      statut: c.statut,
      pontes: repros.length,
      jeunes: totalJeunes,
    }
  })

  if (rows.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <h3 className="text-white font-semibold mb-2">Performance des couples</h3>
        <p className="text-gray-500 text-sm">Aucun couple enregistré</p>
      </div>
    )
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <h3 className="text-white font-semibold mb-4">Performance des couples</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-400 text-left border-b border-gray-800">
              <th className="pb-2 font-medium">Couple</th>
              <th className="pb-2 font-medium">Statut</th>
              <th className="pb-2 font-medium text-right">Pontes</th>
              <th className="pb-2 font-medium text-right">Jeunes nés</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} className="border-b border-gray-800 last:border-0">
                <td className="py-2 text-white">{r.label}</td>
                <td className="py-2">
                  <span className={`text-xs px-2 py-0.5 rounded border ${
                    r.statut === 'actif'
                      ? 'bg-green-900 text-green-300 border-green-700'
                      : 'bg-gray-800 text-gray-400 border-gray-700'
                  }`}>{r.statut}</span>
                </td>
                <td className="py-2 text-gray-300 text-right">{r.pontes}</td>
                <td className="py-2 text-gray-300 text-right">{r.jeunes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
