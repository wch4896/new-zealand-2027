import { render } from 'preact';
import { App } from './app';
import '@fontsource-variable/plus-jakarta-sans';
import './styles/tokens.css';
import './styles/base.css';
import './styles/views.css';

render(<App />, document.getElementById('app')!);
