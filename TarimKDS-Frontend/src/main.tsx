import 'leaflet/dist/leaflet.css';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { EkimGozlemleri } from './components/ortak/EkimOnerisi.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<EkimGozlemleri><App /></EkimGozlemleri>);
