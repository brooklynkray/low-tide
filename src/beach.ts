// One beach, seen from above, drawn fresh every frame. Everything in Low Tide happens on it.
export type Light = 'day' | 'dusk' | 'night';
type C = [number, number, number];
interface Look { sand: C; wet: C; shallow: C; deep: C; foam: C; sun: C; glow: number; dark: number }
const LOOKS: Record<Light, Look> = {
  day: { sand: [0.86, 0.755, 0.60], wet: [0.60, 0.485, 0.355], shallow: [0.42, 0.76, 0.72], deep: [0.045, 0.40, 0.47], foam: [1, 1, 0.98], sun: [1, 0.95, 0.84], glow: 0, dark: 0 },
  dusk: { sand: [0.70, 0.475, 0.385], wet: [0.42, 0.265, 0.27], shallow: [0.56, 0.44, 0.50], deep: [0.13, 0.17, 0.33], foam: [1, 0.86, 0.80], sun: [1, 0.62, 0.40], glow: 0.12, dark: 0.45 },
  night: { sand: [0.150, 0.165, 0.225], wet: [0.060, 0.075, 0.125], shallow: [0.055, 0.135, 0.205], deep: [0.010, 0.030, 0.075], foam: [0.42, 0.55, 0.70], sun: [0.55, 0.68, 0.92], glow: 1, dark: 1 },
};
const FRAG = `precision highp float;
uniform vec2 R;uniform float T,L,W,V,GLOW,DARK;uniform vec3 SAND,WET,SHAL,DEEP,FOAM,SUN;uniform sampler2D D;uniform vec4 LAMP[8];uniform vec3 RING[10];
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){return vec2(h(p),h(p+17.3));}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(.8,.6,-.6,.8)*p*2.05;a*=.5;}return s;}
float lace(vec2 p){vec2 i=floor(p),f=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h2(i+g);o=.5+.38*sin(T*.35+6.28*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
float shore(float x,float l){return mix(.90,.27,l)+.045*sin(x*2.7+.6)+.022*sin(x*6.1+l*1.7)+(n(vec2(x*7.,l*2.2))-.5)*.05+(n(vec2(x*24.,l*5.))-.5)*.014;}
void main(){
  vec2 p=gl_FragCoord.xy/R.y;float px=1.4/R.y;vec2 uv=gl_FragCoord.xy/R;
  // sand
  float big=fbm(p*2.2+4.),rip=sin((p.y*46.+fbm(p*vec2(3.,5.))*13.))*.5+.5,g1=n(p*R.y*.55),g2=n(p*R.y*.23+9.);
  float m=texture2D(D,uv).r;vec2 e=vec2(2.2/R.y);float mx=texture2D(D,uv+vec2(e.x*R.y/R.x,0.)).r-texture2D(D,uv-vec2(e.x*R.y/R.x,0.)).r,my=texture2D(D,uv+vec2(0.,e.y)).r-texture2D(D,uv-vec2(0.,e.y)).r;
  float grain=(g1-.5)*.13+(g2-.5)*.08,relief=(big-.5)*.24+(rip-.5)*.055*smoothstep(.35,.7,big);
  float cut=(mx*.75-my*1.)*2.1,rim=smoothstep(.02,.22,m)*(1.-smoothstep(.24,.6,m));vec3 dry=SAND*(1.+grain+relief);dry*=1.+clamp(cut,-.62,.42)-.30*smoothstep(.35,.9,m)+rim*.13;
  vec2 ci=floor(p*13.),cf=fract(p*13.);float ch=h(ci+3.);if(ch>.955){vec2 o=h2(ci)*.5+.25;float s=.05+.07*h(ci+8.);vec2 q=cf-o;float an=h(ci+1.)*6.28;q=mat2(cos(an),-sin(an),sin(an),cos(an))*q*vec2(1.,1.5);float r=length(q),sh=length(q-vec2(.012,-.02)*1.4);dry*=1.-.42*smoothstep(s*1.5,s*.6,sh);vec3 sc=mix(vec3(.93,.86,.80),vec3(.62,.44,.38),h(ci+5.))*(SAND*.75+.22*SUN);dry=mix(dry,sc*(.82+.35*smoothstep(s,-s,q.x+q.y)),smoothstep(s,s*.82,r));}
  float sw=shore(p.x,W),wet=smoothstep(-.012,.02,p.y-sw+(n(p*30.)-.5)*.012);float sheen=smoothstep(0.,.35,p.y-sw);
  vec3 c=mix(dry,dry*WET/SAND*(1.05),wet);c+=SUN*wet*(.05+.07*sheen)*(.4+n(p*vec2(5.,16.)+T*.02))*(DARK>.7?.35:1.);c+=FOAM*.10*smoothstep(.006,.0,abs(p.y-sw-.004-.006*n(p*40.)))*smoothstep(.25,.75,n(p*vec2(26.,40.)))*(.5+n(p*R.y*.4));
  // water
  float s=shore(p.x,L),d=p.y-s;vec2 rr=vec2(0.);float ringl=0.;for(int i=0;i<10;i++){if(RING[i].z<0.)continue;vec2 q=p-RING[i].xy;float r=length(q),t=RING[i].z,w=r-t*.17;float a=exp(-w*w*900.)*exp(-t*.85)+.55*exp(-pow(w+.045,2.)*1500.)*exp(-t*1.1);rr+=normalize(q+1e-5)*a*sin(w*150.);ringl+=a;}
  c*=1.-.30*smoothstep(-.022,.0,d)*(1.-step(0.,d))*(.4+.6*max(V,0.));
  if(d>0.){
    vec2 q=p*vec2(5.,8.5);vec2 wv=vec2(fbm(q+vec2(T*.10,-T*.16)),fbm(q*1.15+vec2(-T*.12,-T*.10)+7.))-.47;float depth=1.-exp(-d*2.5),film=smoothstep(0.,.10,d);
    vec2 cq=p*9.+wv*2.3+rr*.6;float ca=0.;for(int i=0;i<3;i++){float f=float(i);cq+=vec2(sin(cq.y*1.1+T*.42+f),cos(cq.x*1.2-T*.35+f*2.))*.62;ca+=1./max(abs(sin(cq.x+cq.y*.35)*1.7+cos(cq.y)*.8)*6.,.42);}ca=pow(clamp(ca*.27,0.,1.),2.1);
    vec3 bed=c*(.86+.2*wv.x);vec3 body=mix(SHAL,DEEP,smoothstep(.05,1.05,d+.35*(fbm(p*1.6+2.)-.5)));vec3 w=mix(bed,body,clamp(.18+depth*1.02,0.,1.)*film+.12*(1.-film));w+=SUN*SHAL*ca*(1.-depth*.72)*film*mix(.62,.16,DARK);
    float gl=pow(clamp(.5+wv.x*1.3+wv.y*1.1+dot(rr,vec2(.5,.8)),0.,1.),9.);w+=SUN*gl*mix(.42,.30,DARK)*film;w+=mix(SUN,vec3(.2,.9,1.),GLOW)*clamp(dot(rr,vec2(-.6,.8)),-.25,1.)*.30+vec3(.05,.55,.75)*GLOW*ringl*.38;
    float wake=max(V,0.);vec2 lp=p*vec2(13.,16.)+wv*2.4+vec2(0.,-L*4.);lp+=.55*vec2(n(p*21.+T*.05),n(p*21.+9.-T*.05));float thin=smoothstep(.22,.72,fbm(p*6.5+vec2(3.,-L*3.)));float la=lace(lp),lb=lace(lp*2.3+5.),far=clamp(d/.42,0.,1.),th=mix(.40,.02,pow(far,.55))*(.25+1.15*thin);float fo=smoothstep(th,th*.12,la)*(1.-far)*(.35+.65*thin)*(.45+.55*smoothstep(.35,.62,fbm(p*4.+vec2(0.,-L*2.))));fo=max(fo,smoothstep(th*.9,th*.1,lb)*.60*(1.-smoothstep(.0,.20,d)));
    float fr=smoothstep(.0,.004,d)*(1.-smoothstep(.006,.030+.022*n(p*14.),d));float bub=.72+.28*n(p*R.y*.30);fo=max(fo*(.62+.38*wake),fr*(.72+.28*wake))*bub;
    w=mix(w,FOAM,clamp(fo,0.,1.)*.93);vec3 bio=vec3(.02,.62,.95)*GLOW;w+=bio*(fr*.75+fo*.32*(1.-far))*(.25+.9*wake)+bio*step(.985,h(floor(p*110.)))*smoothstep(.34,.04,length(fract(p*110.)-.5))*smoothstep(.4,.0,d)*(.4+.6*sin(T*.9+40.*h(floor(p*110.)+3.))+1.2*wake);
    c=mix(c,w,smoothstep(0.,.0035,d));
  }
  // little floats of leaves and petals, each with a candle
  for(int i=0;i<8;i++){vec4 k=LAMP[i];if(k.z<=0.)continue;vec2 q=p-k.xy;float r=length(q);float fl=.86+.14*n(vec2(T*3.1,k.w*9.));c+=vec3(1.,.50,.16)*k.z*fl*(.0042/(r*r+.012)+.10*exp(-r*7.))*mix(.35,1.,DARK);
    float a=atan(q.y,q.x)+k.w*6.+T*.05;float pl=.043*(.80+.20*abs(cos(a*5.))),p2=.030*(.74+.26*abs(cos(a*4.+.6)));vec3 leaf=mix(vec3(.10,.24,.09),vec3(.24,.42,.14),abs(cos(a*5.))),pet=mix(vec3(.80,.24,.42),vec3(1.,.72,.72),smoothstep(.0,.03,r));vec3 lampc=vec3(1.,.66,.30)*fl;float shd=smoothstep(.066,.03,length(q+vec2(-.006,.010)));c=mix(c,c*.55,shd*k.z*.7*step(pl,r));
    c=mix(c,leaf*(.30+.9*lampc*exp(-r*22.)+.45*SUN*(1.-DARK*.8)),smoothstep(pl+px,pl-px,r)*k.z);c=mix(c,pet*(.35+1.1*lampc*exp(-r*16.)+.35*SUN*(1.-DARK*.8)),smoothstep(p2+px,p2-px,r)*k.z);c=mix(c,vec3(1.,.90,.62)*1.15,smoothstep(.0105,.005,r)*k.z);}
  vec2 vq=uv-.5;c*=1.-dot(vq,vq)*mix(.38,.75,DARK);c+=(h(gl_FragCoord.xy+fract(T))-.5)/200.;gl_FragColor=vec4(c,1.);
}`;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** The smooth part of the water's edge, matching the picture. 0 is the bottom of the screen, 1 the top. */
export const shore = (x: number, l: number) => mix(0.9, 0.27, l) + 0.045 * Math.sin(x * 2.7 + 0.6) + 0.022 * Math.sin(x * 6.1 + l * 1.7);
export interface Lamp { x: number; y: number; age: number; seed: number; drift: number; going?: number }

export class Beach {
  level = 0.3; wet = 0.6; speed = 0; frames = 0; ok = false; lamps: Lamp[] = [];
  /** What the sea is doing. A number holds it there; 'swell' lets it come and go by itself. */
  tide: number | 'swell' = 'swell'; pull = 1.1;
  private g: WebGLRenderingContext | null; private u: Record<string, WebGLUniformLocation | null> = {}; private rings: [number, number, number][] = []; private now: Look = structuredClone(LOOKS.day); private want: Look = LOOKS.day; private last = 0; private t = 40; private sand = document.createElement('canvas'); private pen: CanvasRenderingContext2D; private dirty = true; private drawn = false; private scale = 1; private slow = 33;
  constructor(private el: HTMLCanvasElement) {
    this.pen = this.sand.getContext('2d', { willReadFrequently: true })!;
    this.g = el.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (this.g) this.ok = this.build(this.g); this.fit(); addEventListener('resize', () => this.fit()); el.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ok = false; }); el.addEventListener('webglcontextrestored', () => { this.ok = this.build(this.g!); this.dirty = true; }); requestAnimationFrame(this.tick);
  }
  private build(g: WebGLRenderingContext): boolean {
    const mk = (t: number, s: string) => { const x = g.createShader(t)!; g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(x)); return x; }, p = g.createProgram()!; g.attachShader(p, mk(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}')); g.attachShader(p, mk(g.FRAGMENT_SHADER, FRAG)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return false; g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); for (const n of ['R', 'T', 'L', 'W', 'V', 'GLOW', 'DARK', 'SAND', 'WET', 'SHAL', 'DEEP', 'FOAM', 'SUN', 'LAMP', 'RING']) this.u[n] = g.getUniformLocation(p, n);
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); return true;
  }
  private fit(): void { const k = 720 / innerHeight, w = Math.max(64, Math.round(innerWidth * k)); if (this.sand.width === w && this.sand.height === 720) return; this.sand.width = w; this.sand.height = 720; this.pen.fillStyle = '#000'; this.pen.fillRect(0, 0, w, 720); this.dirty = true; }
  light(l: Light, now = false): void { this.want = LOOKS[l]; if (now) this.now = structuredClone(this.want); }
  /** Screen point to beach point. */
  at(x: number, y: number): [number, number] { return [x / innerHeight, 1 - y / innerHeight]; }
  ring(x: number, y: number): void { const [a, b] = this.at(x, y); this.rings.push([a, b, 0]); if (this.rings.length > 10) this.rings.shift(); }
  draw(x0: number, y0: number, x1: number, y1: number, size = 30): void { // a groove, built up from wide and faint to narrow and deep
    const k = 720 / innerHeight, c = this.pen; c.globalCompositeOperation = 'lighten'; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 * k, y0 * k); c.lineTo(x1 * k + 0.01, y1 * k);
    for (let i = 1; i <= 14; i++) { const q = i / 14, v = Math.round(255 * q * q * (3 - 2 * q)); c.strokeStyle = `rgb(${v},${v},${v})`; c.lineWidth = size * (1 - q * 0.82); c.stroke(); } this.dirty = this.drawn = true;
  }
  get marked(): boolean { return this.drawn; }
  float(x: number, y: number): Lamp { const [a, b] = this.at(x, y), l: Lamp = { x: a, y: b, age: 0, seed: Math.random(), drift: (Math.random() - 0.5) * 0.02 }; this.lamps.push(l); if (this.lamps.length > 8) this.lamps.shift(); return l; }
  /** Put the lamps out gently, for when you go somewhere else. */
  douse(): void { for (const l of this.lamps) l.going ??= 1; }
  private wash(dt: number): void { // the sea takes whatever was drawn
    if (!this.drawn) return; const c = this.pen, w = this.sand.width, a = innerWidth / innerHeight; c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(0,0,0,${Math.min(1, dt * 2.6)})`; c.beginPath(); c.moveTo(0, 0); for (let i = 0; i <= 24; i++) c.lineTo((i / 24) * w, (1 - shore((i / 24) * a, this.level)) * 720); c.lineTo(w, 0); c.fill(); this.dirty = true; if (this.level > 1.35) this.gone += dt; else this.gone = 0; if (this.gone > 3) { c.fillStyle = '#000'; c.fillRect(0, 0, w, 720); this.drawn = false; }
  } private gone = 0;
  private tick = (t: number): void => {
    requestAnimationFrame(this.tick); if (document.hidden) { this.last = t; return; } const gap = t - this.last; if (gap < 24) return; this.last = t; const dt = Math.min(0.1, gap / 1000); this.t += dt; this.frames++;
    const old = this.level; if (this.tide === 'swell') { const w = this.t / 11.5, f = w % 1, up = f < 0.42 ? f / 0.42 : 1 - (f - 0.42) / 0.58, s = up * up * (3 - 2 * up); this.level += (mix(0.10, 0.50 + 0.16 * Math.sin(Math.floor(w) * 2.4), s) - this.level) * Math.min(1, dt * 1.6); } else this.level += (this.tide - this.level) * Math.min(1, dt * this.pull);
    this.speed = mix(this.speed, Math.max(-1, Math.min(1, ((this.level - old) / dt) * 5)), 0.12); this.wet = Math.max(this.level, this.wet - dt * 0.03); this.rings = this.rings.map(([x, y, a]) => [x, y, a + dt] as [number, number, number]).filter((r) => r[2] < 6); for (const l of this.lamps) { l.age += dt; if (l.going !== undefined) l.going -= dt * 1.6; l.y += dt * (0.022 + 0.018 * Math.min(1, l.age / 6)); l.x += dt * (l.drift + 0.008 * Math.sin(l.age * 0.7 + l.seed * 9)); } this.lamps = this.lamps.filter((l) => l.y < 1.12 && (l.going ?? 1) > 0); this.wash(dt);
    const k = Math.min(1, dt * 0.9), n = this.now, w = this.want; for (const c of ['sand', 'wet', 'shallow', 'deep', 'foam', 'sun'] as const) for (let i = 0; i < 3; i++) n[c][i] = mix(n[c][i], w[c][i], k); n.glow = mix(n.glow, w.glow, k); n.dark = mix(n.dark, w.dark, k); this.paint(gap);
  };
  private paint(gap: number): void {
    const g = this.g; if (!g || !this.ok) return; if (gap < 300 && this.frames > 30) { this.slow = this.slow * 0.96 + gap * 0.04; if (this.slow > 48 && this.scale > 0.45) { this.scale -= 0.12; this.slow = 33; } }
    const d = Math.min(devicePixelRatio, 1.4) * this.scale, w = Math.round(innerWidth * d), h = Math.round(innerHeight * d); if (this.el.width !== w || this.el.height !== h) { this.el.width = w; this.el.height = h; g.viewport(0, 0, w, h); } if (this.dirty) { g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, g.LUMINANCE, g.UNSIGNED_BYTE, this.sand); this.dirty = false; }
    const u = this.u, n = this.now; g.uniform2f(u.R, w, h); g.uniform1f(u.T, this.t); g.uniform1f(u.L, this.level); g.uniform1f(u.W, this.wet); g.uniform1f(u.V, this.speed); g.uniform1f(u.GLOW, n.glow); g.uniform1f(u.DARK, n.dark); g.uniform3fv(u.SAND, n.sand); g.uniform3fv(u.WET, n.wet); g.uniform3fv(u.SHAL, n.shallow); g.uniform3fv(u.DEEP, n.deep); g.uniform3fv(u.FOAM, n.foam); g.uniform3fv(u.SUN, n.sun);
    const la = new Float32Array(32), ri = new Float32Array(30).fill(-1); this.lamps.forEach((l, i) => la.set([l.x, l.y, Math.min(1, l.age / 1.2) * (l.going ?? 1), l.seed + 0.01], i * 4)); this.rings.forEach((r, i) => ri.set(r, i * 3)); g.uniform4fv(u.LAMP, la); g.uniform3fv(u.RING, ri); g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
