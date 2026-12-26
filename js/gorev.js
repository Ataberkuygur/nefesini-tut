// Gorev: bes isaret fisegi, sonra gecit. Yerler agaclara ve yol haritasina gore secilir
export const FISEK_YER = [[-13, 10], [14, 14], [-15, 27], [13, 31], [-11, 40]], BASLA = { x: 0, z: -1 }, DINO_BASLA = { x: 6, z: 33 };
import { zemin, SU } from './orman.js';
export const fisekYerleri = Y => FISEK_YER.map(([x, z]) => { let en = null, ep = -1e9; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const a = x + i * .7, b = z + j * .7, p = Math.min(1.6, Y.bos(a, b)) * 3 - Math.hypot(i, j) * .25 - (zemin(a, b) < SU + .12 ? 4 : 0); if (Y.acik(a, b) && p > ep) { ep = p; en = { x: a, z: b }; } } return en; });
