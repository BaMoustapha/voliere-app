import {
  collection, addDoc, getDocs, serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { Sortie } from '@/types'

const COL = 'sorties'

export async function addSortie(data: Omit<Sortie, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, COL), { ...data, createdAt: serverTimestamp() })
  return ref.id
}

export async function getSorties(): Promise<Sortie[]> {
  const snap = await getDocs(collection(db, COL))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Sortie))
}
