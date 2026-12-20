import { hydrateRoot } from 'react-dom/client';
import { Newsletters } from './Newsletters.js';

const root = document.getElementById('app')!;
const initialMode = root.dataset.mode === 'daylight' ? 'daylight' : 'keynote';
hydrateRoot(root, <Newsletters initialMode={initialMode} />);
