// ses dagarcigini ayri is parcaciginda hesaplar: sayfa donmaz
import { dagar } from './ses.js'; onmessage = e => { const B = dagar(e.data); postMessage(B, Object.values(B).flat().map(d => d.buffer)); };
