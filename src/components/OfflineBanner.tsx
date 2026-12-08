import { useOnline } from '../lib/useOnline';

export function OfflineBanner({ pendingWrites = 0 }: { pendingWrites?: number }) {
  if (useOnline()) return null;
  return (
    <div class="offline-banner" role="status">
      離線中，資料會在連線後同步{pendingWrites > 0 && `（${pendingWrites} 筆待同步）`}
    </div>
  );
}
