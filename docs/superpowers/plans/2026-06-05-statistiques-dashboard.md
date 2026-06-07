# Statistiques Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter une section Statistiques interactive (Recharts) au tableau de bord existant avec 4 visualisations : évolution pigeons/mois, reproductions/mois, répartition sorties, performance couples.

**Architecture:** Recharts installé comme dépendance. Composants isolés dans `src/components/stats/`. Dashboard charge `getReproductions()` en plus des données existantes et passe les tableaux bruts aux composants. Calcul des buckets mensuels dans chaque composant.

**Tech Stack:** Next.js 15 App Router, TypeScript, Recharts, Tailwind CSS v3, Firebase Firestore

---

## Fichiers

| Action | Fichier | Rôle |
|---|---|---|
| Modify | `package.json` | Ajouter recharts |
| Create | `src/components/stats/EvolutionChart.tsx` | LineChart pigeons ajoutés/mois |
| Create | `src/components/stats/ReproductionsChart.tsx` | BarChart pontes + jeunes/mois |
| Create | `src/components/stats/SortiesChart.tsx` | PieChart ventes/décès/pertes |
| Create | `src/components/stats/CouplesTable.tsx` | Table performance couples |
| Modify | `src/app/(dashboard)/page.tsx` | Charger reproductions + rendre section stats |

---

### Task 1 : Installer Recharts

**Files:**
- Modify: `package.json`

- [ ] **Step 1 : Installer la dépendance**

```bash
npm install recharts
```

- [ ] **Step 2 : Vérifier l'installation**

```bash
npm ls recharts
```

Expected output: `recharts@2.x.x`

- [ ] **Step 3 : Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add recharts for statistics charts"
```

---

### Task 2 : EvolutionChart — pigeons ajoutés par mois

**Files:**
- Create: `src/components/stats/EvolutionChart.tsx`

- [ ] **Step 1 : Créer le composant**

```tsx
'use client'

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts'
import type { Pigeon } from '@/types'

interface Props { pigeons: Pigeon[] }

function derniersMois(n = 6): string[] {
  const mois: string[] = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    mois.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }
  return mois
}

const MOIS_FR = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc']

export function EvolutionChart({ pigeons }: Props) {
  const mois = derniersMois(6)
  const data = mois.map(m => ({
    mois: MOIS_FR[parseInt(m.slice(5, 7)) - 1],
    ajoutés: pigeons.filter(p => p.dateNaissance?.startsWith(m)).length,
  }))

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <h3 className="text-white font-semibold mb-4">Pigeons ajoutés / mois</h3>
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="mois" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
            labelStyle={{ color: '#f9fafb' }}
            itemStyle={{ color: '#3b82f6' }}
          />
          <Line type="monotone" dataKey="ajoutés" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 2 : Commit**

```bash
git add src/components/stats/EvolutionChart.tsx
git commit -m "feat: add EvolutionChart component"
```

---

### Task 3 : ReproductionsChart — pontes et jeunes par mois

**Files:**
- Create: `src/components/stats/ReproductionsChart.tsx`

- [ ] **Step 1 : Créer le composant**

```tsx
'use client'

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import type { Reproduction } from '@/types'

interface Props { reproductions: Reproduction[] }

function derniersMois(n = 6): string[] {
  const mois: string[] = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    mois.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }
  return mois
}

const MOIS_FR = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc']

export function ReproductionsChart({ reproductions }: Props) {
  const mois = derniersMois(6)
  const data = mois.map(m => {
    const reprosM = reproductions.filter(r => r.datePonte?.startsWith(m))
    return {
      mois: MOIS_FR[parseInt(m.slice(5, 7)) - 1],
      pontes: reprosM.length,
      jeunes: reprosM.reduce((s, r) => s + (r.nbJeunes ?? 0), 0),
    }
  })

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <h3 className="text-white font-semibold mb-4">Reproductions / mois</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="mois" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 8 }}
            labelStyle={{ color: '#f9fafb' }}
          />
          <Legend wrapperStyle={{ color: '#9ca3af', fontSize: 12 }} />
          <Bar dataKey="pontes" fill="#a855f7" radius={[4, 4, 0, 0]} />
          <Bar dataKey="jeunes" fill="#22c55e" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
```

- [ ] **Step 2 : Commit**

```bash
git add src/components/stats/ReproductionsChart.tsx
git commit -m "feat: add ReproductionsChart component"
```

---

### Task 4 : SortiesChart — répartition par type

**Files:**
- Create: `src/components/stats/SortiesChart.tsx`

- [ ] **Step 1 : Créer le composant**

```tsx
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
```

- [ ] **Step 2 : Commit**

```bash
git add src/components/stats/SortiesChart.tsx
git commit -m "feat: add SortiesChart component"
```

---

### Task 5 : CouplesTable — performance par couple

**Files:**
- Create: `src/components/stats/CouplesTable.tsx`

- [ ] **Step 1 : Créer le composant**

```tsx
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
```

- [ ] **Step 2 : Commit**

```bash
git add src/components/stats/CouplesTable.tsx
git commit -m "feat: add CouplesTable component"
```

---

### Task 6 : Intégrer dans le Dashboard

**Files:**
- Modify: `src/app/(dashboard)/page.tsx`

- [ ] **Step 1 : Ajouter l'import de getReproductions et des composants**

En haut du fichier, ajouter après les imports existants :

```tsx
import { getReproductions } from '@/lib/firestore/reproductions'
import { EvolutionChart }     from '@/components/stats/EvolutionChart'
import { ReproductionsChart } from '@/components/stats/ReproductionsChart'
import { SortiesChart }       from '@/components/stats/SortiesChart'
import { CouplesTable }       from '@/components/stats/CouplesTable'
import type { Pigeon, Couple, Sortie, Reproduction } from '@/types'
```

- [ ] **Step 2 : Ajouter l'état reproductions**

Dans le composant, après `const [stats, setStats] = useState<Stats | null>(null)` :

```tsx
const [reproductions, setReproductions] = useState<Reproduction[]>([])
const [pigeons,       setPigeons]       = useState<Pigeon[]>([])
const [couples,       setCouples]       = useState<Couple[]>([])
const [sorties,       setSorties]       = useState<Sortie[]>([])
```

- [ ] **Step 3 : Modifier le Promise.all pour inclure reproductions et stocker les tableaux bruts**

Remplacer le bloc `load` existant :

```tsx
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
```

- [ ] **Step 4 : Ajouter la section Statistiques après les widgets existants**

À la fin du bloc `<>...</>`, après `</div>` (fermeture du `grid grid-cols-1 md:grid-cols-3`), ajouter :

```tsx
<div className="mt-6">
  <h2 className="text-lg font-semibold text-white mb-4">Statistiques</h2>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <EvolutionChart pigeons={pigeons} />
    <ReproductionsChart reproductions={reproductions} />
    <SortiesChart sorties={sorties} />
    <CouplesTable couples={couples} pigeons={pigeons} reproductions={reproductions} />
  </div>
</div>
```

- [ ] **Step 5 : Build de vérification**

```bash
npm run build
```

Expected: aucune erreur TypeScript ni de compilation.

- [ ] **Step 6 : Commit**

```bash
git add src/app/(dashboard)/page.tsx
git commit -m "feat: integrate statistics section into dashboard"
```
