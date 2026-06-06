import {
  collection, doc, getDocs, getDoc,
  addDoc, updateDoc, deleteDoc,
  query, where, serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { Cage, Affectation } from '@/types'

const COL     = 'cages'
const COL_AFF = 'affectations'

export async function getCages(): Promise<Cage[]> {
  const snap = await getDocs(collection(db, COL))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Cage))
}

export async function getCage(id: string): Promise<Cage | null> {
  const snap = await getDoc(doc(db, COL, id))
  return snap.exists() ? { id: snap.id, ...snap.data() } as Cage : null
}

export async function addCage(data: Omit<Cage, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, COL), {
    ...data, statut: 'libre', createdAt: serverTimestamp(),
  })
  return ref.id
}

export async function updateCage(id: string, data: Partial<Cage>): Promise<void> {
  await updateDoc(doc(db, COL, id), data)
}

export async function supprimerCage(id: string): Promise<void> {
  const [cage, activeAff] = await Promise.all([getCage(id), getAffectationActive(id)])
  if (!cage) throw new Error('Cage introuvable')
  if (activeAff) throw new Error('Impossible de supprimer une cage occupée')
  await deleteDoc(doc(db, COL, id))
}

export async function affecterCage(data: Omit<Affectation, 'id'>): Promise<string> {
  const [cage, activeAff] = await Promise.all([getCage(data.idCage), getAffectationActive(data.idCage)])
  if (!cage) throw new Error('Cage introuvable')
  if (activeAff) throw new Error('Cette cage est déjà occupée')

  // Vérifier que le pigeon ou le couple n'est pas déjà affecté
  if (data.type === 'pigeon' && data.idPigeon) {
    const q = query(collection(db, COL_AFF), where('idPigeon', '==', data.idPigeon), where('dateFin', '==', null))
    const snap = await getDocs(q)
    if (!snap.empty) throw new Error('Ce pigeon est déjà affecté à une autre cage')
  } else if (data.type === 'couple' && data.idCouple) {
    const q = query(collection(db, COL_AFF), where('idCouple', '==', data.idCouple), where('dateFin', '==', null))
    const snap = await getDocs(q)
    if (!snap.empty) throw new Error('Ce couple est déjà affecté à une autre cage')
  }

  await updateDoc(doc(db, COL, data.idCage), { statut: 'occupe' })
  const ref = await addDoc(collection(db, COL_AFF), {
    idCage:    data.idCage,
    type:      data.type,
    idPigeon:  data.idPigeon  ?? null,
    idCouple:  data.idCouple  ?? null,
    dateDebut: data.dateDebut,
    dateFin:   null,
    createdAt: serverTimestamp(),
  })
  return ref.id
}

export async function libererCage(idCage: string, idAffectation: string): Promise<void> {
  await updateDoc(doc(db, COL_AFF, idAffectation), {
    dateFin: new Date().toISOString().split('T')[0],
  })
  await updateDoc(doc(db, COL, idCage), { statut: 'libre' })
}

export async function getAffectationActive(idCage: string): Promise<Affectation | null> {
  const q = query(collection(db, COL_AFF), where('idCage', '==', idCage))
  const snap = await getDocs(q)
  const active = snap.docs.find(d => !d.data().dateFin)
  return active ? { id: active.id, ...active.data() } as Affectation : null
}

export async function getAllAffectations(): Promise<Affectation[]> {
  const snap = await getDocs(collection(db, COL_AFF))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Affectation))
}

export async function getAffectationsParCage(idCage: string): Promise<Affectation[]> {
  const q = query(collection(db, COL_AFF), where('idCage', '==', idCage))
  const snap = await getDocs(q)
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() } as Affectation))
    .sort((a, b) => b.dateDebut.localeCompare(a.dateDebut))
}
