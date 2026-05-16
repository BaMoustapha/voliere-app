import {
  collection, doc, getDocs, getDoc,
  addDoc, updateDoc, query, where, serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase'
import type { Pigeon } from '@/types'

const COL = 'pigeons'

export async function getPigeons(): Promise<Pigeon[]> {
  const snap = await getDocs(collection(db, COL))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Pigeon))
}

export async function getPigeonActifs(): Promise<Pigeon[]> {
  const q = query(collection(db, COL), where('statut', '==', 'actif'))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Pigeon))
}

export async function getPigeon(id: string): Promise<Pigeon | null> {
  const snap = await getDoc(doc(db, COL, id))
  return snap.exists() ? { id: snap.id, ...snap.data() } as Pigeon : null
}

export async function addPigeon(data: Omit<Pigeon, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, COL), { ...data, createdAt: serverTimestamp() })
  return ref.id
}

export async function updatePigeon(id: string, data: Partial<Pigeon>): Promise<void> {
  await updateDoc(doc(db, COL, id), data)
}

export async function sortirPigeon(id: string, statut: 'vendu' | 'mort' | 'perdu'): Promise<void> {
  await updateDoc(doc(db, COL, id), { statut })

  // Affectation directe (pigeon seul)
  const qDirect = query(collection(db, 'affectations'), where('idPigeon', '==', id))
  const snapDirect = await getDocs(qDirect)
  const activeDirect = snapDirect.docs.find(d => !d.data().dateFin)
  if (activeDirect) {
    await updateDoc(doc(db, 'affectations', activeDirect.id), {
      dateFin: new Date().toISOString().split('T')[0],
    })
    await updateDoc(doc(db, 'cages', activeDirect.data().idCage), { statut: 'libre' })
    return
  }

  // Pigeon dans un couple → dissoudre + libérer cage
  const snapCouples = await getDocs(
    query(collection(db, 'couples'), where('statut', '==', 'actif'))
  )
  const coupleDoc = snapCouples.docs.find(d =>
    d.data().idMale === id || d.data().idFemelle === id
  )
  if (coupleDoc) {
    await updateDoc(doc(db, 'couples', coupleDoc.id), {
      statut: 'inactif',
      dateRupture: new Date().toISOString().split('T')[0],
    })
    const snapAff = await getDocs(
      query(collection(db, 'affectations'), where('idCouple', '==', coupleDoc.id))
    )
    const activeAff = snapAff.docs.find(d => !d.data().dateFin)
    if (activeAff) {
      await updateDoc(doc(db, 'affectations', activeAff.id), {
        dateFin: new Date().toISOString().split('T')[0],
      })
      await updateDoc(doc(db, 'cages', activeAff.data().idCage), { statut: 'libre' })
    }
  }
}
