// Ilk acilis: butun shader'lar ayni anda derlenir, sayfa donmaz. Liste js/derle.json.gz icinde (oyunun kendi kaynaklari).
// three.js ayni kaynagi sonra yeniden istediginde hazir program verilir; listede olmayan her sey eskisi gibi derlenir.
export async function onDerle(gl, haber) {
  const es = gl.getExtension('KHR_parallel_shader_compile'); if (!es) return;
  const { D, P } = await new Response((await fetch(new URL('./derle.json.gz', import.meta.url))).body.pipeThrough(new DecompressionStream('gzip'))).json();
  const gol = new Map(), yap = (tur, i) => { const ad = tur + ":" + i; let s = gol.get(ad); if (!s) { s = gl.createShader(tur); gl.shaderSource(s, D[i]); gl.compileShader(s); gol.set(ad, s); } return s; };
  const H = P.map(([v, f, b]) => { const p = gl.createProgram(); gl.attachShader(p, yap(gl.VERTEX_SHADER, v)); gl.attachShader(p, yap(gl.FRAGMENT_SHADER, f)); for (const [i, a] of b) gl.bindAttribLocation(p, i, a); return p; });
  for (const p of H) gl.linkProgram(p); gl.flush();
  const bek = new Set(H); while (bek.size) { for (const p of bek) if (gl.getProgramParameter(p, es.COMPLETION_STATUS_KHR)) bek.delete(p); haber(1 - bek.size / H.length); if (bek.size) await new Promise(r => setTimeout(r, 100)); }
  return () => { for (const p of H) gl.deleteProgram(p); for (const s of gol.values()) gl.deleteShader(s); };
}
// Zayif kart: ayni yuzeyler daha az okumayla boyanir (tek golge ornegi, tek katman gurultu, puruzlu yansima). Hazir listeye de three.js'in istegine de ayni degisiklik girer, liste tutar.
export function ucuzla(gl) {
  const asil = gl.shaderSource.bind(gl); gl.shaderSource = (s, t) => asil(s, !t.includes('getShadow(') || !t.includes('gl_FragColor') ? t : t
    .replace('#if defined( SHADOWMAP_TYPE_PCF )', '#if 1\n\t\t\tshadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );\n\t\t#elif defined( SHADOWMAP_TYPE_PCF )')
    .replace(/float f3\(vec3 p\)\{[^}]*\}/, 'float f3(vec3 p){ return n3(p)*.8+.1; }')
    .replace('envMapRotation * reflectVec, roughness )', 'envMapRotation * reflectVec, 1.0 )'));
}
