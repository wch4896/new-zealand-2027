import { useEffect, useState } from 'preact/hooks';
import type { Day, Trip } from '../../trips/types';
import { penState } from './diary';
import { DiaryView } from './DiaryView';
import { addSegment, releasePen, takePen, useDiary } from './useDiary';

type Props = { trip: Trip; day?: Day; me: { uid: string; name: string }; online: boolean };

/** Connects one day's diary to Firestore: keeps the clock ticking and the held pen fresh. */
export function DiaryScreen({ trip, day, me, online }: Props) {
  const dayId = day?.id ?? 'practice';
  const { pen, segments } = useDiary(trip.id, dayId);
  const [now, setNow] = useState(() => new Date());
  const [offlineWriting, setOfflineWriting] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(t);
  }, []);

  const mine = penState(pen, me.uid, now) === 'mine';
  // Keep the pen while writing: renew it every two minutes, let it go when leaving the page.
  useEffect(() => {
    if (!mine) return;
    const t = setInterval(() => void takePen(trip.id, dayId, me.uid).catch(() => {}), 120_000);
    return () => clearInterval(t);
  }, [mine, trip.id, dayId, me.uid]);
  useEffect(() => () => void (mine && releasePen(trip.id, dayId).catch(() => {})), [mine, trip.id, dayId]);

  return (
    <DiaryView
      trip={trip}
      day={day}
      me={me}
      now={now}
      pen={pen}
      segments={segments}
      offlineWriting={offlineWriting}
      onTake={() => {
        if (!online) setOfflineWriting(true);
        else void takePen(trip.id, dayId, me.uid).catch((e) => console.warn('pen is taken', e));
      }}
      onRelease={() => {
        setOfflineWriting(false);
        void releasePen(trip.id, dayId).catch(() => {});
      }}
      onAdd={(text) => {
        void addSegment(trip.id, dayId, me, text).catch((e) => console.warn('diary part not saved', e));
        setOfflineWriting(false);
        void releasePen(trip.id, dayId).catch(() => {});
      }}
    />
  );
}
