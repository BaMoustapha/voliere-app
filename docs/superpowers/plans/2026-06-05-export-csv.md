# Export CSV Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ajouter un bouton "↓ CSV" sur les pages /pigeons, /couples, /reproductions et /sorties qui télécharge les données filtrées en CSV.

**Architecture:** Utilitaire `src/lib/csv.ts` avec deux fonctions pures (`toCsv` + `telechargerCsv`). Chaque page liste importe `telechargerCsv` et l'appelle avec ses propres headers et données filtrées. Zéro dépendance externe. BOM UTF-8 inclus pour compatibilité Excel/Windows.

**Tech Stack:** Next.js 15 App Router, TypeScript, Blob API navigateur

---

## Fichiers

| Action | Fichier | Rôle |
|---|---|---|
| Create | `src/lib/csv.ts` | Utilitaire CSV : escape, Blob, download |
| Modify | `src/app/(dashboard)/pigeons/page.tsx` | Bouton CSV sur données filtrées |
| Modify | `src/app/(dashboard)/couples/page.tsx` | Bouton CSV sur données filtrées |
| Modify | `src/app/(dashboard)/reproductions/page.tsx` | Bouton CSV sur toutes les repros |
| Modify | `src/app/(dashboard)/sorties/page.tsx` | Bouton CSV sur données filtrées |

---

### Task 1 : Utilitaire CSV

**Files:**
- Create: `src/lib/csv.ts`

- [ ] **Step 1 : Créer le fichier**

```typescript
function escape(v: string): string {
  const s = v ?? ''
  return s.includes(',') || s.includes('"') || s.includes('\n')
    ? `"${s.replace(/"/g, '""')}"`
    : s
}

export function toCsv(headers: string[], rows: string[][]): string {
  return [
    headers.map(escape).join(','),
    ...rows.map(row => row.map(escape).join(',')),
  ].join('\n')
}

export function telechargerCsv(filename: string, headers: string[], rows: string[][]): void {
  const blob = new Blob(['﻿' + toCsv(headers, rows)], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
```

Note: `'﻿'` = BOM UTF-8, requis pour qu'Excel sur Windows ouvre les accents correctement. Utiliser l'escape sequence `'﻿'` dans le code TypeScript, pas le caractère littéral.

- [ ] **Step 2 : Commit**

```bash
git add src/lib/csv.ts
git commit -m "feat: add CSV export utility"
```

---

### Task 2 : Export CSV sur /pigeons

**Files:**
- Modify: `src/app/(dashboard)/pigeons/page.tsx`

- [ ] **Step 1 : Ajouter l'import**

En haut du fichier, après les imports existants :
```tsx
import { telechargerCsv } from '@/lib/csv'
```

- [ ] **Step 2 : Ajouter le bouton CSV dans le header**

Remplacer le bloc `<div className="flex items-center justify-between mb-6">` pour ajouter le bouton à côté de "+ Nouveau pigeon" :

```tsx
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
```

- [ ] **Step 3 : Commit**

```bash
git add src/app/(dashboard)/pigeons/page.tsx
git commit -m "feat: add CSV export to pigeons page"
```

---

### Task 3 : Export CSV sur /couples

**Files:**
- Modify: `src/app/(dashboard)/couples/page.tsx`

- [ ] **Step 1 : Ajouter l'import**

```tsx
import { telechargerCsv } from '@/lib/csv'
```

- [ ] **Step 2 : Modifier le header**

Remplacer le bloc `<div className="flex items-center justify-between mb-6">` :

```tsx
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
```

- [ ] **Step 3 : Commit**

```bash
git add src/app/(dashboard)/couples/page.tsx
git commit -m "feat: add CSV export to couples page"
```

---

### Task 4 : Export CSV sur /reproductions

**Files:**
- Modify: `src/app/(dashboard)/reproductions/page.tsx`

- [ ] **Step 1 : Ajouter l'import**

```tsx
import { telechargerCsv } from '@/lib/csv'
```

- [ ] **Step 2 : Modifier le header**

Remplacer :
```tsx
<div className="flex items-center justify-between mb-6">
  <div>
    <h1 className="text-2xl font-bold text-white">Reproductions</h1>
    <p className="text-gray-400 text-sm mt-1">{repros.length} reproduction(s) enregistrée(s)</p>
  </div>
</div>
```

Par :
```tsx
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
```

- [ ] **Step 3 : Commit**

```bash
git add src/app/(dashboard)/reproductions/page.tsx
git commit -m "feat: add CSV export to reproductions page"
```

---

### Task 5 : Export CSV sur /sorties

**Files:**
- Modify: `src/app/(dashboard)/sorties/page.tsx`

- [ ] **Step 1 : Ajouter l'import**

```tsx
import { telechargerCsv } from '@/lib/csv'
```

- [ ] **Step 2 : Modifier le header**

Remplacer :
```tsx
<div className="mb-6"><h1 className="text-2xl font-bold text-white">Sorties</h1><p className="text-gray-400 text-sm mt-1">{sorties.length} sortie(s) enregistrée(s)</p></div>
```

Par :
```tsx
<div className="flex items-center justify-between mb-6">
  <div>
    <h1 className="text-2xl font-bold text-white">Sorties</h1>
    <p className="text-gray-400 text-sm mt-1">{sorties.length} sortie(s) enregistrée(s)</p>
  </div>
  <button
    onClick={() => telechargerCsv('sorties.csv',
      ['Pigeon', 'Bague', 'Type', 'Date', 'Prix', 'Acheteur', 'Cause'],
      affichées.map(s => [
        pigeons[s.idPigeon]?.nom ?? '',
        pigeons[s.idPigeon]?.idBague ?? '',
        s.type,
        s.dateSortie,
        s.prix ? String(s.prix) : '',
        s.acheteur ?? '',
        s.cause ?? '',
      ])
    )}
    className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-gray-700">
    ↓ CSV
  </button>
</div>
```

- [ ] **Step 3 : Build de vérification**

```bash
npm run build
```

Expected: aucune erreur TypeScript.

- [ ] **Step 4 : Commit**

```bash
git add src/app/(dashboard)/sorties/page.tsx
git commit -m "feat: add CSV export to sorties page"
```
