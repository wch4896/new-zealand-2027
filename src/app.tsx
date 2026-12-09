import { useEffect, useState } from 'preact/hooks';
import { BottomNav } from './components/BottomNav';
import { OfflineBanner } from './components/OfflineBanner';
import { TripSwitcher } from './components/TripSwitcher';
import { useActivityStatuses } from './features/activity/useActivityStatus';
import { InfoView } from './features/info/InfoView';
import { ItineraryView } from './features/itinerary/ItineraryView';
import { PlaceDetail } from './features/itinerary/PlaceDetail';
import { JoinView } from './features/join/JoinView';
import { joinTrip } from './features/join/joinTrip';
import { ExploreView } from './features/explore/ExploreView';
import { TodayView } from './features/today/TodayView';
import { useRates } from './features/split/fx';
import { SplitView } from './features/split/SplitView';
import { saveExpense, setExpenseDeleted, useExpenses } from './features/split/useExpenses';
import { useStamps } from './features/stamps/useStamps';
import { DiaryScreen } from './features/diary/DiaryScreen';
import { UsView } from './features/us/UsView';
import { currentUid } from './lib/firebase';
import { useOnline } from './lib/useOnline';
import { type Session, type SessionStore, useSessions } from './lib/session';
import { pruneStore } from './lib/sessionGuard';
import { type Route, useRoute } from './router';
import { memberByName } from './trips/labels';
import { useTrip } from './trips/useTrip';

type TripAppProps = {
  session: Session;
  store: SessionStore;
  route: Route;
  onSwitch(tripId: string): void;
  onAdd(): void;
};

function TripApp({ session, store, route, onSwitch, onAdd }: TripAppProps) {
  const tripState = useTrip(session.tripId);
  const { statuses, pendingWrites, error } = useActivityStatuses(session.tripId);
  const stamps = useStamps(session.tripId);
  const expenses = useExpenses(session.tripId);
  const online = useOnline();
  const me = { uid: session.uid, name: session.name };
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
    case 'split':
      view = (
        <SplitWithRates
          trip={trip}
          me={memberByName(trip, session.name)?.id ?? trip.members[0].id}
          expenses={expenses}
          online={online}
          onSave={(draft, id) => void saveExpense(trip.id, me, draft, id)}
          onDelete={(id) => void setExpenseDeleted(trip.id, me, id, true)}
          onRestore={(id) => void setExpenseDeleted(trip.id, me, id, false)}
        />
      );
      break;
    case 'diary': {
      const day = trip.days.find((d) => d.id === route.dayId);
      view =
        day || route.dayId === 'practice' ? (
          <DiaryScreen key={route.dayId} trip={trip} day={day} me={me} online={online} />
        ) : (
          <UsView trip={trip} me={me} stamps={stamps} />
        );
      break;
    }
    case 'us':
      view = <UsView trip={trip} me={me} stamps={stamps} />;
      break;
    case 'info':
      view = <InfoView trip={trip} session={session} />;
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
        <PlaceDetail trip={trip} place={trip.places[route.placeId]} me={me} stamps={stamps} onClose={() => (history.length > 1 ? history.back() : (location.hash = '#/itinerary'))} />
      )}
      <BottomNav route={route} />
    </>
  );
}

function SplitWithRates({ online, ...rest }: Omit<Parameters<typeof SplitView>[0], 'rates'> & { online: boolean }) {
  const rates = useRates(rest.trip.currencies, online);
  return <SplitView {...rest} rates={rates} />;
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
    />
  );
}
