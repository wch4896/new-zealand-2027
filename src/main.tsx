import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import { App } from './app';
import '@fontsource-variable/plus-jakarta-sans';
import './styles/tokens.css';
import './styles/base.css';
import './styles/views.css';

render(<App />, document.getElementById('app')!);

// A new version takes over as soon as it is downloaded, and the page reloads into it,
// so nobody keeps running an old copy. Also look for one whenever the app comes back to the foreground.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (!reg) return;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && navigator.onLine) void reg.update();
    });
  },
});
