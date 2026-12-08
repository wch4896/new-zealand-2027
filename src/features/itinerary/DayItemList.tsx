import { Tag } from '../../components/Tag';
import type { Trip } from '../../trips/types';
import type { SlotState } from '../activity/resolveActivity';
import type { ResolvedItem } from '../today/selectToday';
import { PlaceRow } from './PlaceCard';

export const SLOT_TAG: Partial<Record<SlotState, string>> = {
  superseded: '已改期',
  unneeded: '不需要了',
  cancelled: '已取消',
  done: '完成',
  standby: '備案時段',
};

export function ItemTags({ trip, item }: { trip: Trip; item: ResolvedItem }) {
  const activity = item.activityId ? trip.activities[item.activityId] : undefined;
  const who = item.participants ?? activity?.participants;
  const names = who?.map((id) => trip.members.find((m) => m.id === id)?.name ?? id).join('、');
  const slotTag = item.slotState && SLOT_TAG[item.slotState];
  if (!item.tentative && !item.movedIn && !slotTag && !activity?.weatherDependent && !names) return null;
  return (
    <>
      {item.tentative && <Tag variant="tentative">待定</Tag>}
      {item.movedIn && <Tag variant="status">改到今天</Tag>}
      {slotTag && <Tag variant="status">{slotTag}</Tag>}
      {activity?.weatherDependent && !slotTag && <Tag variant="weather">看天氣</Tag>}
      {names && <Tag variant="participants">{names}</Tag>}
    </>
  );
}

/** A day's stops as a timeline of rows. */
export function DayItemList({ trip, items, highlight }: { trip: Trip; items: ResolvedItem[]; highlight?: ResolvedItem }) {
  return (
    <ol class="timeline">
      {items.map((item, i) => {
        const crossed = item.slotState === 'superseded' || item.slotState === 'unneeded' || item.slotState === 'cancelled';
        const place = item.placeId ? trip.places[item.placeId] : undefined;
        const state = item === highlight ? 'next' : crossed ? 'muted' : item.slotState === 'done' ? 'done' : undefined;
        return (
          <PlaceRow
            key={i}
            place={place}
            title={item.label}
            time={item.time ?? item.period}
            note={item.note}
            tags={ItemTags({ trip, item })}
            state={state}
          />
        );
      })}
    </ol>
  );
}
