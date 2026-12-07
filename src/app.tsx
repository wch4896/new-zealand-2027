import { BottomNav } from './components/BottomNav';
import { OfflineBanner } from './components/OfflineBanner';
import { JoinView } from './features/join/JoinView';
import { joinTrip } from './features/join/joinTrip';
import { UsPlaceholder } from './features/us/UsPlaceholder';
import { useSession } from './lib/session';
import { type Route, useRoute } from './router';

function View({ route }: { route: Route }) {
  switch (route.tab) {
    case 'us':
      return <UsPlaceholder />;
    default:
      return null;
  }
}

export function App() {
  const [session, setSession] = useSession();
  const [route] = useRoute();
  if (!session) return <JoinView onJoined={setSession} join={joinTrip} />;
  return (
    <>
      <OfflineBanner />
      <main class="app-main">
        <View route={route} />
      </main>
      <BottomNav route={route} />
    </>
  );
}
