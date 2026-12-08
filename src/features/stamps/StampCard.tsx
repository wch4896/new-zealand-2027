import type { Place, Trip } from '../../trips/types';
import { type Stamp, stampsAt } from './passport';
import { StampMark } from './StampMark';

type Props = {
  trip: Trip;
  place: Place;
  me: { uid: string; name: string };
  stamps: Stamp[];
  onStamp(): void;
  onUndo(): void;
};

function shortDate(at: Date, timeZone: string) {
  return new Intl.DateTimeFormat('zh-TW', { timeZone, month: 'numeric', day: 'numeric' }).format(at);
}

/** The place page's stamp: press it when you are there, and it goes into your passport. */
export function StampCard({ trip, place, me, stamps, onStamp, onUndo }: Props) {
  const here = stampsAt(stamps, place.id);
  const mine = here.find((s) => s.uid === me.uid);
  const others = here.filter((s) => s.uid !== me.uid).map((s) => s.byName);
  return (
    <section class={`stamp-card${mine ? ' is-stamped' : ''}`}>
      <div class="stamp-slot">
        {mine ? (
          <StampMark trip={trip} place={place} at={mine.at} size={112} />
        ) : (
          <button type="button" class="stamp-btn" onClick={onStamp}>蓋章</button>
        )}
      </div>
      <div class="stamp-text">
        <h3>{mine ? '收進護照了' : '到了就蓋一個'}</h3>
        <p>
          {mine ? `你在 ${shortDate(mine.at, trip.timeZone)} 蓋的。` : '蓋了會收進你的護照，大家都看得到。'}
          {others.length > 0 && ` ${others.join('、')} ${mine ? '也蓋了' : '已經蓋了'}。`}
        </p>
        {mine && <button type="button" class="text-btn" onClick={onUndo}>收回</button>}
      </div>
    </section>
  );
}
