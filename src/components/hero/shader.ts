export const VERT = `#version 300 es
in vec2 a;
void main(){ gl_Position = vec4(a, 0., 1.); }`;

export const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uField;
uniform vec2 uRes, uLight, uShift;
uniform float uTime, uZoom, uFlash, uWave, uPower, uDist;
out vec4 o;

const float H = .15;   // 厚みの半分
const float C = .062;  // 面取りの幅

float field(vec2 p){
  vec2 q = clamp(p, -1.48, 1.48);
  return texture(uField, vec2(q.x, -q.y) / 3. + .5).r + length(p - q);
}
float map(vec3 p){
  float d = field(p.xy), z = abs(p.z) - H;
  return max(max(d, z), (d + z + C) * .7071);
}
vec3 normal(vec3 p){
  vec2 e = vec2(.014, 0.);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)));
}
mat3 rot(float y, float x){
  float a = cos(y), b = sin(y), c = cos(x), d = sin(x);
  return mat3(a,0.,-b, 0.,1.,0., b,0.,a) * mat3(1.,0.,0., 0.,c,d, 0.,-d,c);
}
// 撮影スタジオのように、細長い照明を黒い部屋に並べる
float panel(vec3 d, vec3 c, vec3 up, vec2 size, float soft, float shift){
  c = normalize(c);
  vec3 u = normalize(cross(up, c)), v = cross(c, u);
  float k = dot(d, c);
  if(k <= 0.) return 0.;
  vec2 q = abs(vec2(dot(d, u) / k + shift, dot(d, v) / k)) - size;
  return smoothstep(soft, 0., q.x) * smoothstep(soft, 0., q.y);
}
float studio(vec3 d, float s){
  vec3 L = vec3(uLight.x * 1.5, uLight.y * .9, 1.);
  float l = 0.;
  l += 2.6 * panel(d, L, vec3(.35, 1., 0.), vec2(.17, 1.6), .16, s);
  l += 1.0 * panel(d, L + vec3(.75, 0., 0.), vec3(.35, 1., 0.), vec2(.025, 1.6), .05, s);
  l += 1.1 * panel(d, vec3(-.9, 1.3, .5), vec3(0., 0., 1.), vec2(1.2, .12), .2, s);
  l += .9 * panel(d, vec3(1.6, -.5, -.15), vec3(0., 1., 0.), vec2(.12, 1.2), .15, s);
  l += .8 * panel(d, vec3(-1.6, -.2, .1), vec3(0., 1., 0.), vec2(.06, 1.), .1, s);
  l += .035 * smoothstep(.1, 1., d.y) + .02 * smoothstep(.2, 1., -d.y);
  return l;
}
vec3 spectrum(float t){
  return clamp(vec3(1.5) - abs(4. * t - vec3(3., 2., 1.)), 0., 1.);
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * uRes) / min(uRes.y, uRes.x * 1.25);
  uv -= uShift * (1. - uZoom);

  float z = uZoom * uZoom * (3. - 2. * uZoom);
  float still = 1. - z;
  mat3 R = rot((-uLight.x * .38 + sin(uTime * .31) * .07) * still, (uLight.y * .2 + sin(uTime * .23) * .04) * still);
  // スクロールで字の「足」の間をくぐり抜ける
  vec3 ro = R * vec3(0., -.72 * z, mix(uDist, .12, z));
  vec3 rd = R * normalize(vec3(uv, -1.55));

  vec3 col = vec3(0.);

  // 背後からの光
  float tb = (-H - ro.z) / rd.z;
  if(tb > 0.){
    vec3 b = ro + rd * tb;
    float d = max(field(b.xy), 0.);
    vec2 off = b.xy - vec2(-uLight.x * .7, .1 - uLight.y * .4);
    float pool = exp(-dot(off, off) * .85);
    col += vec3(.80, .88, 1.) * uPower * (.15 * exp(-d * 9.) + .028 * exp(-d * 1.7)) * (pool * 1.7 + .12);
    // フラッシュ：字の輪郭から分光した光の波が広がる
    float w = (d - uWave) / .34 + .5;
    if(w > 0. && w < 1.) col += spectrum(1. - w) * sin(w * 3.14159) * uFlash * .8;
    col += uFlash * vec3(.9, .95, 1.) * exp(-d * 4.) * .4;
  }
  col += z * z * vec3(1.) * smoothstep(1.1 - z, 0., length(uv) - z * .9) * 1.2;

  // 厚みの範囲だけレイを進める
  float t0 = (sign(rd.z) * -(H + .002) - ro.z) / rd.z;
  float t1 = (sign(rd.z) * (H + .002) - ro.z) / rd.z;
  float t = max(t0, 0.);
  float dist = 1., near = 1e3, tn = t;
  float px = 1. / (1.55 * min(uRes.y, uRes.x * 1.25));
  for(int i = 0; i < 56; i++){
    dist = map(ro + rd * t);
    float c = dist / (px * max(t, .05));
    if(c < near){ near = c; tn = t; }
    if(dist < .0007) { near = 0.; break; }
    t += dist * .92;
    if(t > t1) break;
  }
  // 輪郭は画素の重なり具合でなじませる
  float cover = 1. - smoothstep(.2, 1.3, near);
  if(cover > 0.){
    vec3 p = ro + rd * tn, n = normal(p);
    // 光の向きは画面基準に保つ
    vec3 r = transpose(R) * reflect(rd, n);
    vec3 nv = transpose(R) * n;
    float f = pow(1. - max(dot(-rd, n), 0.), 4.);
    float s = .055 + .05 * f;
    vec3 l = vec3(studio(r, -s), studio(r, 0.), studio(r, s));
    vec3 m = l * mix(.55, 1., f) * uPower;
    m += vec3(.0025, .0028, .0034) * (1. + nv.y) * uPower;
    m += uFlash * (.12 + .5 * abs(nv.x)) * vec3(.95, .97, 1.);
    col = mix(col, m, cover);
  }

  col = 1. - exp(-col * 1.5);
  col = pow(col, vec3(.4545));
  col = mix(col, vec3(1.), smoothstep(.7, .96, uZoom));
  col += (hash(gl_FragCoord.xy + fract(uTime)) - .5) * .018;
  o = vec4(col, 1.);
}`;
