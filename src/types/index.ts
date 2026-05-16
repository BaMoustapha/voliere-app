export type StatutPigeon    = 'actif' | 'vendu' | 'mort' | 'perdu'
export type StatutCouple    = 'actif' | 'inactif'
export type StatutCage      = 'libre' | 'occupe'
export type TypeSortie      = 'vente' | 'deces' | 'perte'
export type TypeAffectation = 'pigeon' | 'couple'

export interface Pigeon {
  id?: string
  idBague: string
  nom: string
  sexe: 'M' | 'F'
  race: string
  dateNaissance: string
  couleur: string
  photoUrl?: string
  statut: StatutPigeon
  idReproNaissance?: string
  createdAt?: string
}

export interface Couple {
  id?: string
  idMale: string
  idFemelle: string
  dateFormation: string
  dateRupture?: string
  statut: StatutCouple
  createdAt?: string
}

export interface Reproduction {
  id?: string
  idCouple: string
  datePonte: string
  dateEclosion?: string
  nbJeunes: number
  createdAt?: string
}

export interface Cage {
  id?: string
  numero: string
  nom?: string
  superficie?: number
  statut: StatutCage
  createdAt?: string
}

export interface Affectation {
  id?: string
  idCage: string
  idPigeon?: string
  idCouple?: string
  type: TypeAffectation
  dateDebut: string
  dateFin?: string
  createdAt?: string
}

export interface Sortie {
  id?: string
  idPigeon: string
  type: TypeSortie
  dateSortie: string
  prix?: number
  acheteur?: string
  cause?: string
  createdAt?: string
}
