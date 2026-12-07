import { BottomNav } from './components/BottomNav';
import { OfflineBanner } from './components/OfflineBanner';
import { useActivityStatuses } from './features/activity/useActivityStatus';
import { ItineraryView } from './features/itinerary/ItineraryView';
import { PlaceDetail } from './features/itinerary/PlaceDetail';
import { JoinView } from './features/join/JoinView';
import { joinTrip, leaveTrip } from './features/join/joinTrip';
import { InfoView } from './features/info/InfoView';
import { TodayView } from './features/today/TodayView';
import { UsPlaceholder } from './features/us/UsPlaceholder';
import { useEffect } from 'preact/hooks';
import { currentUid } from './lib/firebase';
import { type Session, useSession } from './lib/session';
import { sessionStillValid } from './lib/sessionGuard';
import { type Route, useRoute } from './router';
import { getTrip } from './trips/registry';

function TripApp({ session, route, onLeave }: { session: Session; route: Route; onLeave(): void }) {
  const trip = getTrip(session.tripId)!;
  const { statuses, pendingWrites, error } = useActivityStatuses(trip.id);
  useEffect(() => {
    void sessionStillValid(session, currentUid).then((ok) => ok || onLeave());
  }, [session.uid]);
  let view;
  switch (route.tab) {
    case 'itinerary':
      view = <ItineraryView trip={trip} dayId={route.dayId} statuses={statuses} />;
      break;
    case 'place':
      view = <ItineraryView trip={trip} statuses={statuses} />;
      break;
    case 'us':
      view = <UsPlaceholder />;
      break;
    case 'info':
      view = (
        <InfoView
          trip={trip}
          session={session}
          onSwitchMember={() => {
            if (confirm('切換身分需要重新輸入邀請碼，確定嗎？')) void leaveTrip().then(onLeave);
          }}
        />
      );
      break;
    default:
      view = <TodayView trip={trip} session={session} statuses={statuses} />;
  }
  return (
    <>
      <OfflineBanner pendingWrites={pendingWrites} />
      {error && <div class="sync-error" role="status">天候狀態同步失敗，到「資訊 → 切換身分」重新加入試試</div>}
      <main class="app-main">{view}</main>
      {route.tab === 'place' && (
        <PlaceDetail place={trip.places[route.placeId]} onClose={() => (history.length > 1 ? history.back() : (location.hash = '#/itinerary'))} />
      )}
      <BottomNav route={route} />
    </>
  );
}

export function App() {
  const [session, setSession] = useSession();
  const [route] = useRoute();
  if (!session) return <JoinView onJoined={setSession} join={joinTrip} />;
  return <TripApp session={session} route={route} onLeave={() => setSession(null)} />;
}
