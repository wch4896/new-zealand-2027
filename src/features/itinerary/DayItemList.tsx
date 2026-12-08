import { Tag } from '../../components/Tag';
import { toHash } from '../../router';
import type { Trip } from '../../trips/types';
import type { SlotState } from '../activity/resolveActivity';
import type { ResolvedItem } from '../today/selectToday';

export const SLOT_TAG: Partial<Record<SlotState, string>> = {
  superseded: '已改期',
  unneeded: '不需要了',
  cancelled: '已取消',
  done: '完成 ✓',
  standby: '備案時段',
};

export function DayItemList({ trip, items, highlight }: { trip: Trip; items: ResolvedItem[]; highlight?: ResolvedItem }) {
  return (
    <ol class="timeline">
      {items.map((item, i) => {
        const activity = item.activityId ? trip.activities[item.activityId] : undefined;
        const who = item.participants ?? activity?.participants;
        const names = who?.map((id) => trip.members.find((m) => m.id === id)?.name ?? id).join('、');
        const crossed = item.slotState === 'superseded' || item.slotState === 'unneeded' || item.slotState === 'cancelled';
        const cls = ['timeline-item', item.slotState && `is-${item.slotState}`, item === highlight && 'is-next'].filter(Boolean).join(' ');
        return (
          <li key={i} class={cls}>
            <span class="timeline-time">{item.time ?? item.period ?? ''}</span>
            <div class="timeline-body">
              {item.placeId && trip.places[item.placeId] ? (
                <a class="timeline-label" href={toHash({ tab: 'place', placeId: item.placeId })}>
                  {crossed ? <s>{item.label}</s> : item.label}
                </a>
              ) : (
                <span class="timeline-label">{crossed ? <s>{item.label}</s> : item.label}</span>
              )}
              <span class="timeline-tags">
                {item.tentative && <Tag variant="tentative">待定</Tag>}
                {item.movedIn && <Tag variant="status">改到今天</Tag>}
                {item.slotState && SLOT_TAG[item.slotState] && <Tag variant="status">{SLOT_TAG[item.slotState]}</Tag>}
                {names && <Tag variant="participants">{names}</Tag>}
              </span>
              {item.note && <span class="timeline-note">{item.note}</span>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
