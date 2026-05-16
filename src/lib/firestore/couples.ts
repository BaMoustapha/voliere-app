import {
  collection, doc, getDocs, getDoc,
  addDoc, updateDoc, query, where, serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { Couple } from '@/types'

const COL = 'couples'

export async function getCouples(): Promise<Couple[]> {
  const snap = await getDocs(collection(db, COL))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Couple))
}

export async function getCouplesActifs(): Promise<Couple[]> {
  const q = query(collection(db, COL), where('statut', '==', 'actif'))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Couple))
}

export async function getCouple(id: string): Promise<Couple | null> {
  const snap = await getDoc(doc(db, COL, id))
  return snap.exists() ? { id: snap.id, ...snap.data() } as Couple : null
}

export async function addCouple(data: Omit<Couple, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, COL), { ...data, createdAt: serverTimestamp() })
  return ref.id
}

export async function dissoudreCouple(id: string): Promise<void> {
  await updateDoc(doc(db, COL, id), {
    statut: 'inactif',
    dateRupture: new Date().toISOString().split('T')[0],
  })
  const snapAff = await getDocs(
    query(collection(db, 'affectations'), where('idCouple', '==', id))
  )
  const activeAff = snapAff.docs.find(d => !d.data().dateFin)
  if (activeAff) {
    await updateDoc(doc(db, 'affectations', activeAff.id), {
      dateFin: new Date().toISOString().split('T')[0],
    })
    await updateDoc(doc(db, 'cages', activeAff.data().idCage), { statut: 'libre' })
  }
}

export async function pigeonDejaDansCouple(idPigeon: string): Promise<boolean> {
  const snap = await getDocs(
    query(collection(db, COL), where('statut', '==', 'actif'))
  )
  return snap.docs.some(d => {
    const data = d.data()
    return data.idMale === idPigeon || data.idFemelle === idPigeon
  })
}
