import { useEffect, useState } from 'preact/hooks';
import { BottomNav } from './components/BottomNav';
import { OfflineBanner } from './components/OfflineBanner';
import { TripSwitcher } from './components/TripSwitcher';
import { useActivityStatuses } from './features/activity/useActivityStatus';
import { InfoView } from './features/info/InfoView';
import { ItineraryView } from './features/itinerary/ItineraryView';
import { PlaceDetail } from './features/itinerary/PlaceDetail';
import { JoinView } from './features/join/JoinView';
import { joinTrip, leaveTrip } from './features/join/joinTrip';
import { ExploreView } from './features/explore/ExploreView';
import { TodayView } from './features/today/TodayView';
import { UsPlaceholder } from './features/us/UsPlaceholder';
import { currentUid } from './lib/firebase';
import { type Session, type SessionStore, useSessions } from './lib/session';
import { pruneStore } from './lib/sessionGuard';
import { type Route, useRoute } from './router';
import { useTrip } from './trips/useTrip';

type TripAppProps = {
  session: Session;
  store: SessionStore;
  route: Route;
  onSwitch(tripId: string): void;
  onAdd(): void;
  onLeft(): void;
};

function TripApp({ session, store, route, onSwitch, onAdd, onLeft }: TripAppProps) {
  const tripState = useTrip(session.tripId);
  const { statuses, pendingWrites, error } = useActivityStatuses(session.tripId);
  const header = (
    <header class="app-header">
      <TripSwitcher store={store} onSwitch={onSwitch} onAdd={onAdd} />
      <a class="avatar" href="#/info" aria-label={`${session.name}，旅程資訊`}>{[...session.name][0]?.toUpperCase()}</a>
    </header>
  );

  if (tripState.status !== 'ready') {
    return (
      <>
        {header}
        <main class="app-main placeholder">
          <p>{tripState.status === 'loading' ? '載入旅程中…' : '這趟旅程載入失敗，連上網路後再打開一次'}</p>
        </main>
      </>
    );
  }

  const { trip } = tripState;
  const leave = () => {
    if (!confirm(`要離開「${trip.title}」嗎？之後可以用邀請碼重新加入。`)) return;
    leaveTrip(session).then(onLeft, () => alert('需要網路才能離開旅程，請連上網路再試一次'));
  };

  let view;
  switch (route.tab) {
    case 'itinerary':
      view = <ItineraryView trip={trip} dayId={route.dayId} statuses={statuses} />;
      break;
    case 'place':
      view = <ItineraryView trip={trip} statuses={statuses} />;
      break;
    case 'explore':
      view = <ExploreView trip={trip} kind={route.kind} />;
      break;
    case 'us':
      view = <UsPlaceholder />;
      break;
    case 'info':
      view = <InfoView trip={trip} session={session} onLeave={leave} />;
      break;
    default:
      view = <TodayView trip={trip} session={session} statuses={statuses} />;
  }
  return (
    <>
      <OfflineBanner pendingWrites={pendingWrites} />
      {error && <div class="sync-error" role="status">天候狀態同步失敗，請確認網路後重新打開 app</div>}
      {header}
      <main class="app-main">{view}</main>
      {route.tab === 'place' && (
        <PlaceDetail place={trip.places[route.placeId]} onClose={() => (history.length > 1 ? history.back() : (location.hash = '#/itinerary'))} />
      )}
      <BottomNav route={route} />
    </>
  );
}

export function App() {
  const s = useSessions();
  const [route] = useRoute();
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (s.store.sessions.length === 0) return;
    void pruneStore(s.store, currentUid).then((next) => next !== s.store && s.replace(next));
  }, []);

  if (!s.current || adding) {
    return (
      <JoinView
        onJoined={(session) => {
          s.add(session);
          setAdding(false);
          location.hash = '#/today';
        }}
        join={joinTrip}
        onCancel={s.current ? () => setAdding(false) : undefined}
      />
    );
  }
  const session = s.current;
  return (
    <TripApp
      key={session.tripId}
      session={session}
      store={s.store}
      route={route}
      onSwitch={(tripId) => {
        s.switchTo(tripId);
        location.hash = '#/today';
      }}
      onAdd={() => setAdding(true)}
      onLeft={() => {
        s.remove(session.tripId);
        setAdding(true);
      }}
    />
  );
}
