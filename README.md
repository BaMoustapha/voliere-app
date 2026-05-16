# Volière — Baay Pitàq

Application web de gestion de volière de pigeons, développée dans le cadre du projet DTS Bakeli 2026.

🔗 **Live** : [voliere-app-ten.vercel.app](https://voliere-app-ten.vercel.app)

---

## Fonctionnalités

- **Pigeons** — Fiche complète par pigeon (bague, race, couleur, statut)
- **Couples** — Formation, dissolution, historique des reproductions
- **Cases** — Gestion des cases de la volière avec affectation pigeon/couple
- **Visualisation** — Vue cartographique interactive de toutes les cases en temps réel
- **Reproductions** — Suivi des pontes, éclosions et baguage des jeunes
- **Sorties** — Enregistrement des ventes, décès et pertes

## Stack technique

| Technologie | Usage |
|-------------|-------|
| Next.js 15 (App Router) | Framework frontend |
| TypeScript | Typage statique |
| Firebase Auth | Authentification |
| Firebase Firestore | Base de données |
| Tailwind CSS v3 | Styles |
| Vercel | Déploiement |

## Règles métier

- 1 pigeon = 1 seul couple actif à la fois
- 1 case = 1 pigeon OU 1 couple (jamais les deux)
- Sortie d'un pigeon → libère la case + dissout le couple automatiquement
- Dissolution d'un couple → libère la case automatiquement
- Soft delete uniquement sur les pigeons

## Installation locale

```bash
# Cloner le projet
git clone <repo-url>
cd voliere-app

# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env.local
# Remplir les valeurs Firebase dans .env.local

# Lancer le serveur de développement
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000)

## Variables d'environnement

```env
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

## Structure du projet

```
src/
├── app/
│   ├── (auth)/          # Pages non protégées (login)
│   └── (dashboard)/     # Pages protégées
│       ├── page.tsx          # Tableau de bord
│       ├── pigeons/          # CRUD pigeons
│       ├── couples/          # CRUD couples
│       ├── cages/            # CRUD cases
│       ├── visualisation/    # Vue cartographique
│       ├── reproductions/    # Historique pontes
│       └── sorties/          # Ventes / décès / pertes
├── lib/
│   └── firestore/       # Fonctions CRUD par entité
├── components/
│   └── ui/              # Composants réutilisables
└── types/
    └── index.ts         # Types TypeScript
```

## Auteur

Projet réalisé par **Bakeli DTS 2026**
