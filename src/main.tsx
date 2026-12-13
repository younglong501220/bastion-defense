import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import './touchTargets.css';
import './rotateHint';

createRoot(document.getElementById('root')!).render(<App />);
