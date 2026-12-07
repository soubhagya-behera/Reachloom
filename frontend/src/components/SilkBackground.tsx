import { useEffect, useRef } from 'react';

/* Fold — motion background (adapted for Reachloom)
 * Original technique: dvklab "Fold" — dyed silk folding over itself on white.
 * Three S-curve creases run diagonally; colour is sharp at the hinge and
 * bleeds softly away; dye travels along each crease; layers multiply.
 * Palette adapted: teal → indigo dye, restrained amber only at the hinge,
 * on cool warm-white paper. Ported from the standalone bg.js reference with
 * React lifecycle management: one WebGL context per mount, full cleanup on
 * unmount (rAF, observers, listeners, GL objects). The shader, fallback,
 * reduced-motion still frame and ?preview half-resolution are unchanged.
 */

const FALLBACK =
  'radial-gradient(34% 22% at 42% 46%, rgba(13,133,153,.55), transparent),' +
  'radial-gradient(28% 20% at 62% 58%, rgba(46,64,199,.45), transparent),' +
  'radial-gradient(12% 8% at 50% 50%, rgba(217,97,30,.35), transparent), #fbfcfb';

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision highp float;
uniform vec2 r; uniform float t; uniform vec2 m;
// Reachloom silk — adapted from dvklab Fold.
// The creases read as connections: a background enters at one side and the
// dye — relevance — travels along the fold, handing colour to the next founder.
float th(float x){x=clamp(x,-9.,9.);float e=exp(2.*x);return (e-1.)/(e+1.);}

vec4 fold(vec2 p,float k,float T){
  vec2 dir=normalize(vec2(1.,.82+.15*sin(T*.21+k)));
  vec2 nrm=vec2(-dir.y,dir.x);
  float u=dot(p,dir), v=dot(p,nrm);
  float bend=.75+.35*sin(T*.37+k*2.1);
  float off=.28+(k-1.)*.4+.16*sin(T*.29+k*3.7);
  float cr=off+bend*.3*th((u-.3*sin(T*.23+k))*3.4)-.05*u;
  float d=v-cr;
  if(mod(k,2.)>.5) d=-d;
  float along=exp(-pow((u-.45*sin(T*.31+k*2.7))/(.27+.09*sin(T*.4+k)),2.));
  float px=1.5/r.y;
  float inside=smoothstep(-px,px,d);
  float fall=exp(-max(d,0.)*(8.+3.*sin(T*.33+k)));
  float al=clamp(inside*fall*along*1.45,0.,1.);
  float hv=.5+.5*sin(u*2.2+T*.45+k*2.);
  vec3 col=mix(vec3(.05,.53,.60),vec3(.18,.25,.78),smoothstep(.55,.95,hv));
  col=mix(col,vec3(.85,.38,.12),exp(-max(d,0.)*40.)*.55);
  return vec4(col,al);
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*r)/r.y;
  p+=(m-.5)*.06;
  float T=t*1.35;
  vec3 c=vec3(.996,.997,.992);
  for(int i=0;i<3;i++){
    float k=float(i);
    vec4 f=fold(p,k,T+k*7.3);
    c*=mix(vec3(1.),f.rgb,f.a);
  }
  float g=fract(sin(dot(gl_FragCoord.xy+fract(t*7.)*91.,vec2(12.9898,78.233)))*43758.5453);
  c+=(g-.5)*.010;
  gl_FragColor=vec4(c,1.);
}
`;

export function SilkBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
    } catch {
      gl = null;
    }
    if (!gl) {
      canvas.style.background = FALLBACK;
      return;
    }

    const onPageHide = () => {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
    window.addEventListener('pagehide', onPageHide);

    const sh = (type: number, src: string): WebGLShader | null => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const vertShader = sh(gl.VERTEX_SHADER, VERT);
    const fragShader = sh(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vertShader || !fragShader || !prog) {
      canvas.style.background = FALLBACK;
      if (vertShader) gl.deleteShader(vertShader);
      if (fragShader) gl.deleteShader(fragShader);
      if (prog) gl.deleteProgram(prog);
      window.removeEventListener('pagehide', onPageHide);
      return;
    }
    gl.attachShader(prog, vertShader);
    gl.attachShader(prog, fragShader);
    gl.bindAttribLocation(prog, 0, 'p');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      canvas.style.background = FALLBACK;
      gl.deleteShader(vertShader);
      gl.deleteShader(fragShader);
      gl.deleteProgram(prog);
      window.removeEventListener('pagehide', onPageHide);
      return;
    }
    gl.useProgram(prog);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const ur = gl.getUniformLocation(prog, 'r');
    const ut = gl.getUniformLocation(prog, 't');
    const um = gl.getUniformLocation(prog, 'm');
    if (!ur || !ut || !um) {
      canvas.style.background = FALLBACK;
      gl.deleteBuffer(buffer);
      gl.deleteShader(vertShader);
      gl.deleteShader(fragShader);
      gl.deleteProgram(prog);
      window.removeEventListener('pagehide', onPageHide);
      return;
    }

    const resize = () => {
      const P = /[?&]preview/.test(window.location.search) ? 0.5 : 1;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5) * P;
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener('resize', resize);
    }
    resize();

    let mx = 0.5, my = 0.5, tx = mx, ty = my, visible = true;
    const onPointerMove = (e: PointerEvent) => {
      const b = canvas.getBoundingClientRect();
      tx = (e.clientX - b.left) / b.width; ty = 1 - (e.clientY - b.top) / b.height;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    let visibilityObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      visibilityObserver = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
      visibilityObserver.observe(canvas);
    }
    const still =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      /* reduced motion: redraws the same still frame (t=20) each tick,
         matching upstream Fold — a single draw would lose the buffer. */
      mx += (tx - mx) * 0.04; my += (ty - my) * 0.04;
      gl.uniform2f(ur, canvas.width, canvas.height);
      gl.uniform1f(ut, still ? 20 : (now - t0) / 1000);
      gl.uniform2f(um, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      if (typeof ResizeObserver === 'undefined') window.removeEventListener('resize', resize);
      visibilityObserver?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pagehide', onPageHide);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vertShader);
      gl.deleteShader(fragShader);
      gl.deleteProgram(prog);
    };
  }, []);

  return <canvas ref={canvasRef} className="rl-bg-canvas" aria-hidden="true" />;
}
