import {
  collection, doc, getDocs, getDoc,
  addDoc, updateDoc, query, where, serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { Reproduction } from '@/types'

const COL = 'reproductions'

export async function getReproductions(): Promise<Reproduction[]> {
  const snap = await getDocs(collection(db, COL))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Reproduction))
}

export async function getReproductionsParCouple(idCouple: string): Promise<Reproduction[]> {
  const q = query(collection(db, COL), where('idCouple', '==', idCouple))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Reproduction))
}

export async function getReproduction(id: string): Promise<Reproduction | null> {
  const snap = await getDoc(doc(db, COL, id))
  return snap.exists() ? { id: snap.id, ...snap.data() } as Reproduction : null
}

export async function addReproduction(data: Omit<Reproduction, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, COL), { ...data, createdAt: serverTimestamp() })
  return ref.id
}

export async function updateReproduction(id: string, data: Partial<Reproduction>): Promise<void> {
  await updateDoc(doc(db, COL, id), data)
}
