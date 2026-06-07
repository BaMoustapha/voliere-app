# Historique Affectations par Case

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement task-by-task.

**Goal:** Afficher l'historique complet des affectations passées sur la fiche `/cages/[id]`.

**Architecture:** Nouvelle fonction Firestore `getAffectationsParCage`. Chargée dans le `load` existant. Section tableau ajoutée sous les actions existantes.

---

## Fichiers

| Action | Fichier |
|---|---|
| Modify | `src/lib/firestore/cages.ts` |
| Modify | `src/app/(dashboard)/cages/[id]/page.tsx` |

---

### Task 1 : Fonction Firestore

**Files:** `src/lib/firestore/cages.ts`

- [ ] Ajouter à la fin du fichier :

```typescript
export async function getAffectationsParCage(idCage: string): Promise<Affectation[]> {
  const q = query(collection(db, COL_AFF), where('idCage', '==', idCage))
  const snap = await getDocs(q)
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() } as Affectation))
    .sort((a, b) => b.dateDebut.localeCompare(a.dateDebut))
}
```

- [ ] Commit :
```bash
git add src/lib/firestore/cages.ts
git commit -m "feat: add getAffectationsParCage firestore function"
```

---

### Task 2 : Section historique sur la fiche case

**Files:** `src/app/(dashboard)/cages/[id]/page.tsx`

- [ ] Ajouter l'import de `getAffectationsParCage` dans la ligne d'import existante de `cages.ts` :

```tsx
import { getCage, getAffectationActive, affecterCage, libererCage, updateCage, supprimerCage, getAffectationsParCage } from '@/lib/firestore/cages'
```

- [ ] Ajouter l'état historique après les états existants :

```tsx
const [historique, setHistorique] = useState<Affectation[]>([])
```

- [ ] Modifier le `load` callback pour charger l'historique. Remplacer :

```tsx
  const load = useCallback(async () => {
    const [c, a, tousLesPigeons, cp] = await Promise.all([getCage(id), getAffectationActive(id), getPigeons(), getCouplesActifs()])
    setCage(c); setAff(a)
    setPigeonsActifs(tousLesPigeons.filter(p => p.statut === 'actif'))
    setCouples(cp)
    const pm: Record<string, Pigeon> = {}; tousLesPigeons.forEach(p => { if (p.id) pm[p.id] = p }); setPigMap(pm)
    setLoading(false)
  }, [id])
```

Par :

```tsx
  const load = useCallback(async () => {
    const [c, a, tousLesPigeons, cp, hist] = await Promise.all([
      getCage(id), getAffectationActive(id), getPigeons(), getCouplesActifs(), getAffectationsParCage(id),
    ])
    setCage(c); setAff(a)
    setPigeonsActifs(tousLesPigeons.filter(p => p.statut === 'actif'))
    setCouples(cp)
    const pm: Record<string, Pigeon> = {}; tousLesPigeons.forEach(p => { if (p.id) pm[p.id] = p }); setPigMap(pm)
    setHistorique(hist.filter(h => h.dateFin))
    setLoading(false)
  }, [id])
```

- [ ] Ajouter la section historique dans le JSX, juste avant la balise fermante `</div>` de la page (après les formulaires showForm et showEdit) :

```tsx
      {historique.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="text-white font-semibold mb-4">Historique des occupants</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-left border-b border-gray-800">
                  <th className="pb-2 font-medium">Occupant</th>
                  <th className="pb-2 font-medium">Entrée</th>
                  <th className="pb-2 font-medium">Sortie</th>
                </tr>
              </thead>
              <tbody>
                {historique.map(h => {
                  let label = '—'
                  if (h.type === 'pigeon' && h.idPigeon) label = `🕊️ ${pigMap[h.idPigeon]?.nom ?? 'Pigeon'}`
                  if (h.type === 'couple' && h.idCouple) {
                    const c = couples.find(cp => cp.id === h.idCouple)
                    label = c ? `💑 ${pigMap[c.idMale]?.nom ?? '?'} × ${pigMap[c.idFemelle]?.nom ?? '?'}` : '💑 Couple'
                  }
                  return (
                    <tr key={h.id} className="border-b border-gray-800 last:border-0">
                      <td className="py-2 text-white">{label}</td>
                      <td className="py-2 text-gray-400">{h.dateDebut}</td>
                      <td className="py-2 text-gray-400">{h.dateFin ?? '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
```

- [ ] Build :
```bash
npm run build
```

- [ ] Commit :
```bash
git add src/app/(dashboard)/cages/[id]/page.tsx
git commit -m "feat: show affectation history on cage detail page"
```
