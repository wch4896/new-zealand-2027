import { addDoc, collection, doc, onSnapshot, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore';
import { useEffect, useState } from 'preact/hooks';
import { getDb } from '../../lib/firebase';
import type { DayId } from '../../trips/types';
import { PEN_MINUTES, type Pen } from './diary';
import type { Segment } from './DiaryView';

const diaryPath = (tripId: string, dayId: DayId | 'practice') => `trips/${tripId}/diaries/${dayId}`;

/** Who holds the pen for a day, and the parts written so far, live. */
export function useDiary(tripId: string, dayId: DayId | 'practice'): { pen: Pen; segments: Segment[] } {
  const [pen, setPen] = useState<Pen>(null);
  const [segments, setSegments] = useState<Segment[]>([]);
  useEffect(() => {
    const db = getDb();
    const offPen = onSnapshot(
      doc(db, diaryPath(tripId, dayId)),
      (snap) => {
        const p = snap.data()?.pen;
        setPen(p && p.expiresAt instanceof Timestamp ? { uid: p.uid, expiresAt: p.expiresAt.toDate() } : null);
      },
      (err) => console.warn('diary pen listener failed', err),
    );
    const offSegs = onSnapshot(
      collection(db, `${diaryPath(tripId, dayId)}/segments`),
      (snap) => {
        const out: Segment[] = [];
        snap.forEach((d) => {
          const data = d.data({ serverTimestamps: 'estimate' });
          out.push({
            id: d.id,
            text: data.text,
            authorUid: data.authorUid,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
          });
        });
        setSegments(out);
      },
      (err) => console.warn('diary segments listener failed', err),
    );
    return () => {
      offPen();
      offSegs();
    };
  }, [tripId, dayId]);
  return { pen, segments };
}

/** Take (or keep holding) the pen for the next few minutes. Rejected by the server if someone else holds it. */
export function takePen(tripId: string, dayId: DayId | 'practice', uid: string): Promise<void> {
  const expiresAt = Timestamp.fromMillis(Date.now() + PEN_MINUTES * 60_000);
  return setDoc(doc(getDb(), diaryPath(tripId, dayId)), { pen: { uid, takenAt: serverTimestamp(), expiresAt } });
}

export function releasePen(tripId: string, dayId: DayId | 'practice'): Promise<void> {
  return setDoc(doc(getDb(), diaryPath(tripId, dayId)), { pen: null });
}

export function addSegment(tripId: string, dayId: DayId | 'practice', me: { uid: string; name: string }, text: string): Promise<unknown> {
  return addDoc(collection(getDb(), `${diaryPath(tripId, dayId)}/segments`), {
    text,
    authorUid: me.uid,
    authorName: me.name.slice(0, 20),
    createdAt: serverTimestamp(),
    writtenAtLocal: new Date().toISOString(),
    writtenOffline: !navigator.onLine,
  });
}
