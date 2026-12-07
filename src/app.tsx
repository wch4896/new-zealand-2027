import { JoinView } from './features/join/JoinView';
import { joinTrip } from './features/join/joinTrip';
import { useSession } from './lib/session';

export function App() {
  const [session, setSession] = useSession();
  if (!session) return <JoinView onJoined={setSession} join={joinTrip} />;
  return <main class="app-main" />;
}
