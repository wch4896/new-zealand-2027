import { BottomNav } from './components/BottomNav';
import { OfflineBanner } from './components/OfflineBanner';
import { useActivityStatuses } from './features/activity/useActivityStatus';
import { ItineraryView } from './features/itinerary/ItineraryView';
import { PlaceDetail } from './features/itinerary/PlaceDetail';
import { JoinView } from './features/join/JoinView';
import { joinTrip } from './features/join/joinTrip';
import { TodayView } from './features/today/TodayView';
import { UsPlaceholder } from './features/us/UsPlaceholder';
import { type Session, useSession } from './lib/session';
import { type Route, useRoute } from './router';
import { getTrip } from './trips/registry';

function TripApp({ session, route }: { session: Session; route: Route }) {
  const trip = getTrip(session.tripId)!;
  const { statuses, pendingWrites } = useActivityStatuses(trip.id);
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
      view = null;
      break;
    default:
      view = <TodayView trip={trip} session={session} statuses={statuses} />;
  }
  return (
    <>
      <OfflineBanner pendingWrites={pendingWrites} />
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
  return <TripApp session={session} route={route} />;
}
