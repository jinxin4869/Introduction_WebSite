// 水墨の背景と、横に流れる経歴の絵巻を動かす。
// JS や WebGL が使えない環境では、CSS の静止画と縦積みの経歴がそのまま表示される。
(() => {
  document.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)'), small = matchMedia('(max-width:820px)');
  const scroll = document.querySelector('.scroll'), track = document.querySelector('.track');
  const works = document.querySelector('.works'), next = document.querySelector('.next'), cv = document.getElementById('land');
  let pan = 0, mist = 0, low = 0;

  // スクロール量から、絵巻の位置・霞の濃さ・山の高さを決める
  function read() {
    const vh = innerHeight, r = scroll.getBoundingClientRect();
    const flat = small.matches || reduce.matches;
    const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh)));
    if (!flat) track.style.transform = `translateX(${p * (track.offsetWidth - innerWidth)}px)`;
    pan = flat ? scrollY / vh * .25 : Math.min(scrollY, vh) / vh * .3 + p * 4.2;
    low = Math.min(1, Math.max(0, 1 - r.top / vh));
    const w = 1 - works.getBoundingClientRect().top / vh;
    // 最後の「これから」で、霞が晴れて山がもう一度あらわれる
    const clear = Math.min(1, Math.max(0, 1 - next.getBoundingClientRect().top / vh));
    mist = Math.min(1, Math.max(0, flat ? low * .8 : w)) * (flat ? 1 : 1 - clear);
  }

  const save = navigator.connection && navigator.connection.saveData;
  const gl = !save && cv.getContext('webgl', { antialias: false, alpha: true });
  let draw = () => {};
  if (gl) {
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision highp float;uniform vec2 R;uniform float X,M,L,T;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
    void main(){
      vec2 u=gl_FragCoord.xy/R.y;float asp=R.x/R.y;
      vec3 paper=vec3(.902,.906,.894);
      float grain=fb(u*vec2(90.,260.))*.5+n(u*700.)*.5;
      vec3 c=paper-(grain-.5)*.035;
      // 遠景の淡い墨だまり
      c-=.11*smoothstep(.5,.85,fb(u*1.4+vec2(X*-.05,3.+T*.012)))*(1.-M);
      for(int i=0;i<6;i++){
        float k=float(i)/5.;
        float px=(u.x-X*mix(.12,1.,k*k))*mix(1.5,1.05,k)+float(i)*17.3+40.;
        float ridge=n(vec2(px*1.9,float(i)*3.1));
        ridge=pow(ridge,1.7)*.72+fb(vec2(px*3.3,float(i)))*.34;
        ridge+=(fb(vec2(px*17.,float(i)*5.))-.5)*.10;
        float base=mix(.34,-.13,k), amp=mix(.52,.40,k);
        float top=(base+amp*ridge)*mix(1.,.66,L);
        top+=(n(u*vec2(160.,120.)+float(i))-.5)*.012;
        float d=top-u.y;
        float in_=smoothstep(0.,mix(.02,.006,k),d);
        // 皴（しわ）: 斜面に沿った渇筆
        float slope=fb(vec2(px*9.+d*5.,d*22.+float(i)*4.));
        float dry=smoothstep(.42,.72,fb(vec2(px*34.-d*13.,d*9.)));
        float body=exp(-d*mix(8.5,4.2,k));
        float edge=exp(-d*mix(70.,48.,k));
        float ink=mix(.20,.95,k*k)*body*(.45+.75*slope)*(.70+.45*dry)+edge*mix(.10,.42,k);
        ink*=1.-M*mix(.72,.93,k);
        float veil=in_*mix(.92,.97,k);
        c=mix(c,paper-(grain-.5)*.035,veil);
        c=mix(c,vec3(.050,.058,.064),clamp(ink,0.,.97)*in_);
      }
      // 川霧
      float fog=smoothstep(.20,.0,u.y)*(.55+.45*fb(vec2(u.x*2.4-X+T*.02,u.y*7.)));
      c=mix(c,paper,fog*mix(.35,.93,L));
      float w=smoothstep(.60,.74,fb(vec2((u.x-X)*3.,u.y*64.)))*smoothstep(.15,.06,u.y)*L*(1.-M);
      c-=w*.26;
      gl_FragColor=vec4(c,1.);}`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.useProgram(pr);
      document.documentElement.classList.add('ink-live');
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p');
      const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const U = Object.fromEntries(['R', 'X', 'M', 'L', 'T'].map(k => [k, gl.getUniformLocation(pr, k)]));
      draw = t => {
        const s = small.matches ? 1 : Math.min(1, 1200 / innerWidth), w = cv.clientWidth * s | 0, h = cv.clientHeight * s | 0;
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
        gl.uniform2f(U.R, w, h); gl.uniform1f(U.X, sx); gl.uniform1f(U.M, sm); gl.uniform1f(U.L, sl); gl.uniform1f(U.T, t);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
    }
  }
  let sx = 0, sm = 0, sl = 0, last = 0, dirty = true;
  read(); sx = pan; sm = mist; sl = low;
  function frame(t) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    const e = reduce.matches ? 1 : .14;
    const moving = Math.abs(pan - sx) + Math.abs(mist - sm) + Math.abs(low - sl) > .0008;
    // 止まっている間は毎秒12回まで。スマホと、霞で山が薄い場面では描き直さない
    if (!moving && !dirty && (reduce.matches || small.matches || sm > .9 || t - last < 83)) return;
    sx += (pan - sx) * e; sm += (mist - sm) * e; sl += (low - sl) * e;
    draw(reduce.matches || small.matches ? 0 : t / 1000); last = t; dirty = false;
  }
  addEventListener('scroll', read, { passive: true });
  addEventListener('resize', () => { read(); dirty = true; });
  document.fonts.ready.then(read);
  requestAnimationFrame(frame);
})();
