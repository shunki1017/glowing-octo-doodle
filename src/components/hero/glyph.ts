/** ロゴの「美」の字形（ロゴ画像の座標系 203x176 をトレース） */
const GLYPH_PATHS = [
  "M50 11H67L76 32H59Z",
  "M136 11H153L144 32H127Z",
  "M28 30H175V43H28Z",
  "M35 56.5H168V69H35Z",
  "M23 83.5H180V96H23Z",
  "M27 110H176V123H27Z",
  "M94 40H108V84C108 120 80 162 29 172L24 157.5C70 150 94 126 94 84Z",
  "M97 112H109L115 123C128 141 150 153 180 157.5L172.5 171C136 164 112 146 101 124Z",
];

const CENTER = { x: 101.5, y: 91.5 };
const UNIT = 80;
/** テクスチャが覆う範囲（-EXTENT 〜 +EXTENT） */
export const EXTENT = 1.5;

function edt1d(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s: number;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q * q - r * r) / (2 * (q - r));
    } while (s <= z[k] && --k > -1);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k];
    d[q] = (q - r) * (q - r) + f[r];
  }
}

function edt2d(grid: Float64Array, n: number) {
  const f = new Float64Array(n);
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  for (let x = 0; x < n; x++) {
    for (let y = 0; y < n; y++) f[y] = grid[y * n + x];
    edt1d(f, n, d, v, z);
    for (let y = 0; y < n; y++) grid[y * n + x] = d[y];
  }
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) f[x] = grid[y * n + x];
    edt1d(f, n, d, v, z);
    for (let x = 0; x < n; x++) grid[y * n + x] = d[x];
  }
}

/** 距離場の段差をならす（反射に縞が出るのを防ぐ） */
function blur(src: Float32Array, n: number, r: number) {
  const tmp = new Float32Array(n * n);
  const w = 2 * r + 1;
  for (const [from, to, step, line] of [[src, tmp, 1, n], [tmp, src, n, 1]] as const) {
    for (let l = 0; l < n; l++) {
      const at = (i: number) => from[l * line + Math.min(n - 1, Math.max(0, i)) * step];
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += at(i);
      for (let i = 0; i < n; i++) {
        to[l * line + i * step] = sum / w;
        sum += at(i + r + 1) - at(i - r);
      }
    }
  }
}

/** 字形の符号付き距離場を作る（内側が負） */
export function createGlyphField(n: number): Float32Array | null {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = n;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  const s = n / (2 * EXTENT * UNIT);
  ctx.setTransform(s, 0, 0, s, n / 2 - CENTER.x * s, n / 2 - CENTER.y * s);
  for (const p of GLYPH_PATHS) ctx.fill(new Path2D(p));
  const { data } = ctx.getImageData(0, 0, n, n);

  const INF = 1e12;
  const outer = new Float64Array(n * n);
  const inner = new Float64Array(n * n);
  for (let i = 0; i < n * n; i++) {
    const a = data[i * 4 + 3] / 255;
    outer[i] = a >= 1 ? 0 : a <= 0 ? INF : Math.max(0, 0.5 - a) ** 2;
    inner[i] = a <= 0 ? 0 : a >= 1 ? INF : Math.max(0, a - 0.5) ** 2;
  }
  edt2d(outer, n);
  edt2d(inner, n);

  const out = new Float32Array(n * n);
  const px = (2 * EXTENT) / n;
  for (let i = 0; i < n * n; i++) out[i] = (Math.sqrt(outer[i]) - Math.sqrt(inner[i])) * px;
  blur(out, n, 2);
  blur(out, n, 2);
  return out;
}
