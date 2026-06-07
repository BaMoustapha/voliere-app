interface Props {
  page: number
  total: number
  pageSize: number
  onChange: (page: number) => void
}

export function Pagination({ page, total, pageSize, onChange }: Props) {
  const totalPages = Math.ceil(total / pageSize)
  if (totalPages <= 1) return null

  return (
    <div className="flex items-center justify-between mt-4 text-sm">
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className="px-3 py-2 rounded-lg bg-gray-800 text-gray-400 hover:text-white
                   disabled:opacity-40 disabled:cursor-not-allowed transition-colors border border-gray-700">
        ← Précédent
      </button>
      <span className="text-gray-500">
        Page <span className="text-white font-medium">{page}</span> / {totalPages}
        <span className="ml-2 text-gray-600">({total} résultat{total > 1 ? 's' : ''})</span>
      </span>
      <button
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        className="px-3 py-2 rounded-lg bg-gray-800 text-gray-400 hover:text-white
                   disabled:opacity-40 disabled:cursor-not-allowed transition-colors border border-gray-700">
        Suivant →
      </button>
    </div>
  )
}
