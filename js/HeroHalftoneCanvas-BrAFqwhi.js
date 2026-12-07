import{r as We,j as ea}from"./index-cLj60Rsq.js";import{r as aa}from"./index-V_WL3OzM.js";import{W as oa,S as sa,O as na,B as _e,a as Q,D as Xt,b as Oe,V as ra,c as ia,M as la,P as ca}from"./three.module-Npw_m3JR.js";const da=`
  precision highp float;

  attribute float aTrailT;
  attribute float aEdge;
  attribute float aGain;

  uniform vec2 uViewport;

  varying float vTrailT;
  varying float vEdge;
  varying float vGain;

  void main() {
    vTrailT = aTrailT;
    vEdge = aEdge;
    vGain = aGain;

    vec2 ndc = vec2(
      (position.x / max(uViewport.x, 1.0)) * 2.0 - 1.0,
      1.0 - (position.y / max(uViewport.y, 1.0)) * 2.0
    );
    gl_Position = vec4(ndc, 0.0, 1.0);
  }
`,ha=`
  precision highp float;

  uniform float uDark;

  varying float vTrailT;
  varying float vEdge;
  varying float vGain;

  void main() {
    if (vGain <= 0.005) discard;

    // Delicate filament core + whisper-soft warm amber halo
    float coreAcross = exp(-vEdge * vEdge * 8.0);
    float glowAcross = exp(-vEdge * vEdge * 2.6);
    float along = pow(clamp(vTrailT, 0.0, 1.0), 2.1);

    float intensity = (coreAcross * 0.55 + glowAcross * 0.3) * along * vGain;
    if (intensity <= 0.005) discard;

    vec3 lightCol = vec3(0.522, 0.306, 0.133); // Flat #854E22 Ochre on light theme
    vec3 tailDarkTip = vec3(0.74, 0.36, 0.08);
    vec3 tailDarkMid = vec3(0.94, 0.62, 0.22);
    vec3 tailDarkHead = vec3(1.00, 0.90, 0.66);

    vec3 darkCol = mix(tailDarkTip, tailDarkMid, clamp(pow(vTrailT, 0.85), 0.0, 1.0));
    darkCol = mix(darkCol, tailDarkHead, clamp(pow(vTrailT, 2.6) * coreAcross, 0.0, 1.0));

    vec3 col = mix(lightCol, darkCol, uDark);
    float alpha = clamp(intensity * mix(0.28, 0.4, uDark), 0.0, 0.42);
    gl_FragColor = vec4(col, alpha);
  }
`,pa=`
  precision highp float;

  attribute float aIsLit;
  attribute float aSeed;
  attribute float aPower;
  attribute float aFlight;
  attribute float aBoardFade;
  attribute float aStar;

  uniform vec2 uViewport;
  uniform float uPointSize;
  uniform float uDpr;

  varying float vIsLit;
  varying float vSeed;
  varying float vPower;
  varying float vFlight;
  varying float vBoardFade;
  varying float vStar;

  void main() {
    vIsLit = aIsLit;
    vSeed = aSeed;
    vPower = aPower;
    vFlight = aFlight;
    vBoardFade = aBoardFade;
    vStar = aStar;

    // position.xy is in viewport CSS pixels (top-left origin)
    vec2 ndc = vec2(
      (position.x / max(uViewport.x, 1.0)) * 2.0 - 1.0,
      1.0 - (position.y / max(uViewport.y, 1.0)) * 2.0
    );
    gl_Position = vec4(ndc, 0.0, 1.0);

    // Larger sprite bounds on lit LEDs; varied delicate starlight bounds in footer sky
    float ledMul = aIsLit > 0.5 ? 2.55 : 0.95;
    float starMul = 1.15 + aSeed * 1.45;
    float sizeMul = aIsLit > 0.5 ? mix(ledMul, starMul, aStar) : ledMul;
    gl_PointSize = uPointSize * sizeMul * uDpr;
  }
`,ma=`
  precision highp float;

  uniform float uDark;

  varying float vIsLit;
  varying float vSeed;
  varying float vPower;
  varying float vFlight;
  varying float vBoardFade;
  varying float vStar;

  void main() {
    vec2 local = gl_PointCoord - vec2(0.5);
    float r = length(local);
    if (r > 0.5) discard;

    float power = clamp(vPower, 0.0, 1.8);
    // In light theme, fade dots down softly once they reach the top so reading stays calm
    float lightTopFade = mix(1.0, 0.12, smoothstep(0.15, 0.95, vFlight));
    float darkTopFade = mix(1.0, 0.78, vFlight);
    float topSoften = mix(lightTopFade, darkTopFade, uDark);

    if (vIsLit > 0.5) {
      // Physical LED dot sits at r ~ 0.145 inside the 2.55x bloom sprite
      float coreDisc = 1.0 - smoothstep(0.115, 0.15, r);
      float hotPinpoint = exp(-r * r * 125.0);
      float innerCorona = exp(-r * r * 34.0);
      float wideBloom = exp(-r * r * 11.5);

      // Dark mode: blazing incandescent white-gold LED core + warm amber bloom
      vec3 darkCol = vec3(0.74, 0.34, 0.06);
      darkCol = mix(darkCol, vec3(0.84, 0.44, 0.10), clamp(innerCorona * 1.15 * power, 0.0, 1.0));
      darkCol = mix(darkCol, vec3(0.98, 0.72, 0.28), clamp((coreDisc * 0.85 + hotPinpoint * 0.65) * power, 0.0, 1.0));
      darkCol = mix(darkCol, vec3(1.00, 0.96, 0.84), clamp(hotPinpoint * 1.25 * power, 0.0, 1.0));

      float darkCoreA = coreDisc * clamp(0.84 + power * 0.16, 0.0, 1.0);
      float darkCoronaA = innerCorona * clamp(0.45 * power, 0.0, 0.85);
      float darkBloomA = wideBloom * clamp(0.28 * power, 0.0, 0.52) * 0.95;
      float darkAlpha = clamp(max(darkCoreA, max(darkCoronaA, darkBloomA)), 0.0, 0.99);

      // Light mode: crisp flat solid Ochre dots (#854E22) with zero bloom smudge
      vec3 lightCol = vec3(0.522, 0.306, 0.133);
      float lightAlpha = coreDisc;

      vec3 ledCol = mix(lightCol, darkCol, uDark);
      float ledAlpha = mix(lightAlpha, darkAlpha, uDark) * topSoften;

      // Footer night-sky starlight: crisp warm-white pinpoint + soft golden halo + subtle 4-point glint
      float starCore = exp(-r * r * 240.0);
      float starHalo = exp(-r * r * 30.0);
      float crossH = exp(-abs(local.y) * 56.0) * exp(-abs(local.x) * 10.5);
      float crossV = exp(-abs(local.x) * 56.0) * exp(-abs(local.y) * 10.5);
      float glintMask = smoothstep(0.45, 0.96, vSeed);
      float starGlint = (crossH + crossV) * glintMask * 0.55;

      vec3 starCol = vec3(0.90, 0.60, 0.26);
      starCol = mix(starCol, vec3(1.00, 0.91, 0.72), clamp((starHalo * 0.85 + starGlint * 0.9) * power, 0.0, 1.0));
      starCol = mix(starCol, vec3(1.00, 0.99, 0.95), clamp(starCore * 1.35 * power, 0.0, 1.0));

      float starAlpha = clamp(
        (starCore * 1.05 + starGlint * 0.75 + starHalo * 0.34) * clamp(power * 0.95, 0.15, 1.25),
        0.0,
        0.98
      );

      vec3 col = mix(ledCol, starCol, vStar);
      float alpha = mix(ledAlpha, starAlpha, vStar);
      if (alpha <= 0.008) discard;

      gl_FragColor = vec4(col, alpha);
    } else {
      // Standby dot: flat quiet Ink on light mode, subtle amber-brown on dark mode
      float dotDisc = 1.0 - smoothstep(0.24, 0.33, r);
      float softGlow = exp(-r * r * 14.0);

      vec3 standbyLight = vec3(0.059, 0.059, 0.055);
      vec3 standbyDark = vec3(0.48, 0.27, 0.10);
      vec3 wakeLight = vec3(0.522, 0.306, 0.133);
      vec3 wakeDark = vec3(0.95, 0.62, 0.22);

      float wake = clamp(power, 0.0, 1.0);
      vec3 lightCol = mix(standbyLight, wakeLight, wake * 0.75);
      vec3 darkCol = mix(standbyDark, wakeDark, wake * 0.85);
      vec3 col = mix(lightCol, darkCol, uDark);

      float lightAlpha = dotDisc * vBoardFade * clamp(0.14 + wake * 0.36, 0.0, 0.65);
      float darkBaseAlpha = dotDisc * vBoardFade * 0.56;
      float darkWakeAlpha = max(dotDisc, softGlow * 0.6) * wake * vBoardFade * 0.82;
      float darkAlpha = clamp(max(darkBaseAlpha, darkWakeAlpha), 0.0, 0.92);

      float alpha = mix(lightAlpha, darkAlpha, uDark) * (1.0 - vFlight);
      if (alpha <= 0.008) discard;

      gl_FragColor = vec4(col, alpha);
    }
  }
`,me=()=>typeof document<"u"&&document.documentElement.classList.contains("dark"),fa=(C,f)=>{if(Math.abs(C)+Math.abs(f)>.84)return!1;const T=f>.072&&Math.abs(C)+f<.66,k=f<-.072&&Math.abs(C)-f<.66;return!T&&!k},ua=(C,f)=>{const A=Math.abs(C)+Math.abs(f)-.84,T=Math.max(.072-f,Math.abs(C)+f-.66),k=Math.max(f+.072,Math.abs(C)-f-.66);return Math.max(A,Math.max(-T,-k))},fe=(C,f)=>{const A=Math.sin(C*127.1+f*311.7)*43758.5453123;return A-Math.floor(A)},va=()=>{const f=[],A=[];for(let T=-15;T<=15;T+=1)for(let k=-15;k<=15;k+=1){const P=k/15,j=-T/15,Dt=Math.hypot(P,j);if(Dt>1.03)continue;const It=fa(P,j),I=fe(k+71,T+71),l=fe(k*3.7+19,T*2.9+83),v=fe(k*5.3+41,T*4.1+13),ht=fe(k*7.1+29,T*6.3+53),q=P*.48,Ht=-j*.48,Jt=Math.min(.97,Math.max(.03,(.5+q*.88)*.36+I*.64)),Rt=14+l*52,Ft=.03+ht*.94,et=Math.pow(l,.85),Kt=v*.34,Et=Math.max(0,Math.min(1,(Ht+.5)*.56))*.24+v*.14,Z=17+I*16,Qt=4.6+l*2.4,Zt=1-Math.max(0,Math.min(1,(Dt-.42)/.62)),N=It?1:Math.exp(-Math.max(0,ua(P,j))*6.5),$=Math.min(1,Zt*(.45+.55*N)),pt={localX:q,localY:Ht,lit:It?1:0,seed:I,seed2:l,spreadX:Jt,spreadY:Rt,starX:Ft,starYFrac:et,starStart:Kt,liftStart:Et,stiffness:Z,damping:Qt,boardFade:$,nearLogo:N};It?A.push(pt):f.push(pt)}return[...f,...A]},ya=({containerRef:C,onReady:f,onFailure:A})=>{const T=We.useRef(null);return We.useEffect(()=>{const k=T.current,P=C==null?void 0:C.current;if(!k||!P)return;let j;try{j=new oa({canvas:k,alpha:!0,antialias:!1,powerPreference:"low-power"})}catch{A==null||A();return}j.setClearColor(0,0);const Dt=new sa,It=new na(-1,1,1,-1,0,1),I=va(),l=I.length,v=new Float32Array(l*3),ht=new Float32Array(l),q=new Float32Array(l),Ht=new Float32Array(l),Jt=new Float32Array(l),Rt=new Float32Array(l),Ft=new Float32Array(l),et=new Float32Array(l),Kt=new Float32Array(l),Bt=new Float32Array(l);Bt.fill(-10);const Et=new Float32Array(l);Et.fill(-10);const Z=new Float32Array(l);Z.fill(-10);const Qt=new Float32Array(l),Zt=new Float32Array(l);for(let a=0;a<l;a+=1)Ht[a]=I[a].lit,Jt[a]=I[a].seed,Kt[a]=I[a].boardFade;const N=16,$=N-1,pt=[];for(let a=0;a<l;a+=1)I[a].lit&&pt.push(a);const at=pt.length,ot=new Float32Array(at*N),st=new Float32Array(at*N),Gt=new Float32Array(at),$t=at*$*6,g=new Float32Array($t*3),mt=new Float32Array($t),ft=new Float32Array($t),nt=new Float32Array($t),Lt=new _e,ue=new Q(g,3);ue.setUsage(Xt);const ve=new Q(nt,1);ve.setUsage(Xt);let x=0;for(let a=0;a<at;a+=1)for(let n=0;n<$;n+=1){const M=1-n/$,p=1-(n+1)/$;mt[x]=M,ft[x]=-1,x+=1,mt[x]=M,ft[x]=1,x+=1,mt[x]=p,ft[x]=-1,x+=1,mt[x]=M,ft[x]=1,x+=1,mt[x]=p,ft[x]=1,x+=1,mt[x]=p,ft[x]=-1,x+=1}Lt.setAttribute("position",ue),Lt.setAttribute("aTrailT",new Q(mt,1)),Lt.setAttribute("aEdge",new Q(ft,1)),Lt.setAttribute("aGain",ve);const tt=new _e,qt=new Q(v,3);qt.setUsage(Xt);const ge=new Q(Rt,1);ge.setUsage(Xt);const we=new Q(Ft,1);we.setUsage(Xt);const xe=new Q(et,1);xe.setUsage(Xt),tt.setAttribute("position",qt),tt.setAttribute("aIsLit",new Q(Ht,1)),tt.setAttribute("aSeed",new Q(Jt,1)),tt.setAttribute("aPower",ge),tt.setAttribute("aFlight",we),tt.setAttribute("aStar",xe),tt.setAttribute("aBoardFade",new Q(Kt,1));const ut={uViewport:{value:new ra(window.innerWidth,window.innerHeight)},uPointSize:{value:9.5},uDpr:{value:Math.min(window.devicePixelRatio||1,2)},uDark:{value:me()?1:0}},Fe=new Oe({vertexShader:pa,fragmentShader:ma,uniforms:ut,transparent:!0,depthWrite:!1,depthTest:!1}),Ee={uViewport:ut.uViewport,uDark:{value:me()?1:0}},Le=new Oe({vertexShader:da,fragmentShader:ha,uniforms:Ee,transparent:!0,depthWrite:!1,depthTest:!1,side:ia}),Me=new la(Lt,Le);Me.frustumCulled=!1,Dt.add(Me);const Te=new ca(tt,Fe);Te.frustumCulled=!1,Dt.add(Te);let Tt=Math.max(1,window.innerWidth),te=Math.max(1,window.innerHeight),ye=0,be=0,rt=320,it=300,Pe=!1;const r={x:0,y:0,vx:0,vy:0,inStage:!1,hasPosition:!1,lastMoveTime:-10},ee=[{x:0,y:0,time:-10},{x:0,y:0,time:-10},{x:0,y:0,time:-10}];let Ae=0,ke=me()?1:0,ae=ke,vt=null,oe=document.visibilityState!=="hidden",se=!1,ne=!1,Ye=!1,s=0,gt=null,Vt=null,zt=null;const je=(a,n)=>{const p=Math.min(rt,it)*.94,J=ye+rt*.5,o=be-n+it*.5;return{x:J+a.localX*p,y:o+a.localY*p}},re=()=>{if(ne||se)return;Tt=Math.max(1,window.innerWidth),te=Math.max(1,window.innerHeight);const a=Math.min(window.devicePixelRatio||1,2);j.setPixelRatio(a),j.setSize(Tt,te,!1),ut.uViewport.value.set(Tt,te),ut.uDpr.value=a;const n=P.getBoundingClientRect(),M=window.scrollY||0;ye=n.left,be=n.top+M,rt=Math.max(1,n.width),it=Math.max(1,n.height);const p=Math.min(rt,it);if(ut.uPointSize.value=Math.min(11.5,Math.max(7.8,p/31)),!Pe){const J=Math.min(1,Math.max(0,M/380));for(let o=0;o<l;o+=1){const d=I[o],Y=je(d,M),D=d.lit?Math.min(1,Math.max(0,(J-d.liftStart)/(1-d.liftStart))):0,R=D*D*(3-2*D);v[o*3]=Y.x+(d.spreadX*Tt-Y.x)*R,v[o*3+1]=Y.y+(d.spreadY-Y.y)*R,v[o*3+2]=0}for(let o=0;o<at;o+=1){const d=pt[o]*3,Y=v[d],D=v[d+1],R=o*N;for(let B=0;B<N;B+=1)ot[R+B]=Y,st[R+B]=D}qt.needsUpdate=!0,Pe=!0}},Xe=a=>{if(ne||se||!oe){vt=null,gt=null;return}gt===null&&(gt=a);const n=Math.min(.033,Math.max(.001,(a-gt)/1e3));gt=a,s+=n,ae+=(ke-ae)*(1-Math.exp(-n*8)),ut.uDark.value=ae;const M=window.scrollY||0,p=Math.min(1,Math.max(0,M/380)),o=Math.min(rt,it)*.94,d=o/30,Y=Math.sin(s*.92)*.014,D=Math.max(0,1-p*2.5),R=ye+rt*.5,B=be-M+it*.5;let w=0,G=0,wt=0,V=0;if(p>.45&&((!Vt||!Vt.isConnected)&&(Vt=document.querySelector('[data-footer-art="true"]')),Vt)){const e=Vt.getBoundingClientRect();if(wt=e.top,V=e.height,V>40){const t=(te+90-e.top)/(V*.72+120);w=Math.min(1,Math.max(0,t)),(!zt||!zt.isConnected)&&(zt=document.querySelector('[data-footer-sky-anchor="top"]'));const b=zt?zt.getBoundingClientRect().bottom+8:e.top+V*.12;G=Math.max(e.top+10,b)}}Ee.uDark.value=Math.max(ae,w),r.vx*=Math.exp(-n*10),r.vy*=Math.exp(-n*10);for(let e=0;e<l;e+=1){const t=I[e],b=R+t.localX*o,z=B+t.localY*o;let m=b,h=z,F=0,X=0;if(t.lit){const i=Math.min(1,Math.max(0,(p-t.liftStart)/(1-t.liftStart)));F=i*i*(3-2*i);const y=Math.cos(s*(.55+t.seed*.5)+t.seed*18)*7.5*F,_=Math.sin(s*(.85+t.seed2*.6)+t.seed2*22)*4.5*F,H=t.spreadX*Tt+y,O=t.spreadY+_,K=Math.sin(F*Math.PI),dt=Math.sin(s*1.1+t.seed*15)*18*K,kt=-(12+t.seed2*22)*K,St=b+(H-b)*F+dt,Ct=z+(O-z)*F+kt;if(w>.001&&V>40){const Yt=Math.min(1,Math.max(0,(w-t.starStart)/(1-t.starStart)));X=Yt*Yt*(3-2*Yt);const Ne=.56-(t.starX>.2&&t.starX<.48?Math.sin((t.starX-.2)/.28*Math.PI):0)*.14,Je=Math.max(G+44,wt+V*Ne),Ke=Math.cos(s*(.35+t.seed*.35)+t.seed*21)*4.5,Qe=Math.sin(s*(.4+t.seed2*.4)+t.seed2*17)*3,Ze=t.starX*Tt+Ke,$e=G+(Je-G)*t.starYFrac+Qe,qe=Math.sin(X*Math.PI),ta=Math.sin(s*.9+t.seed*14)*24*qe;m=St+(Ze-St)*X+ta,h=Ct+($e-Ct)*X}else m=St,h=Ct}else if(D>0){const i=s*.72+t.localX*4.4+t.localY*3.1,y=s*.54-t.localX*3.3+t.localY*4.7,_=((Math.sin(i)*.62+Math.cos(y)*.38)*d*.28+Math.cos(s*(.45+t.seed*.42)+t.seed*19.3)*d*.14+t.localX*o*Y)*D,H=((Math.cos(i*.92+.7)*.58+Math.sin(y*1.05)*.42)*d*.28+Math.sin(s*(.48+t.seed2*.44)+t.seed2*23.7)*d*.14+t.localY*o*Y)*D;m=b+_,h=z+H}const U=e*3;let E=v[U],L=v[U+1],c=ht[e],u=q[e];const S=s-Bt[e],Wt=S<=0?0:Math.min(1,S/(.65+t.seed2*.45)),ct=Wt*Wt*(3-2*Wt);let W=0;if(p<.2&&ct>.7&&s<Z[e]){const i=Math.max(.2,Z[e]-Et[e]),y=s-Et[e],_=Z[e]-s,H=Math.min(1,y/.14),O=Math.min(1,_/Math.min(.45,i*.4)),K=H*O;W=K*K*(3-2*K);const dt=Math.cos(s*(1.8+t.seed*1.4)+t.seed*16)*6,kt=Math.sin(s*(1.6+t.seed2*1.5)+t.seed2*20)*6,St=r.x+Qt[e]+dt,Ct=r.y+Zt[e]+kt;m=m+(St-m)*W,h=h+(Ct-h)*W}const yt=.02+.98*ct,le=1-W*.35,ce=2.2+(t.damping-2.2)*(.25+.75*ct),_t=1-ct,de=Math.cos(s*2.1+t.seed*19)*32*_t,he=(Math.sin(s*1.9+t.seed2*23)*28-14)*_t,pe=(m-E)*(t.stiffness*yt*le)-c*ce+de,De=(h-L)*(t.stiffness*yt*le)-u*ce+he;c+=pe*n,u+=De*n;let bt=W*.85;if(r.hasPosition&&ct>.35){const i=r.x-E,y=r.y-L,_=i*i+y*y,H=Math.max(115,o*.44);if(_<H*H){const O=Math.sqrt(_),K=1-O/H,dt=K*K;bt=Math.max(bt,dt);const kt=O>.5?i/O:0,St=O>.5?y/O:0,Ct=Math.min(1,Math.max(0,(O-14)/26)),Yt=(420+t.seed*160)*dt*Ct*(t.lit?1:.65)*(1-W*.5)*(1-X*.62);c+=kt*Yt*n,u+=St*Yt*n}}let At=0;for(let i=0;i<3;i+=1){const y=s-ee[i].time;if(y>=0&&y<1.9){const _=E-ee[i].x,H=L-ee[i].y,O=Math.hypot(_,H),K=y*o*1.15,dt=Math.exp(-Math.pow((O-K)/(o*.16),2)),kt=Math.exp(-y*1.6);At+=dt*kt}}E+=c*n,L+=u*n,t.lit&&p===0&&!r.inStage&&W===0&&ct>=1&&Math.abs(m-E)<.08&&Math.abs(h-L)<.08&&Math.abs(c)<.2&&Math.abs(u)<.2&&(E=m,L=h,c=0,u=0),v[U]=E,v[U+1]=L,ht[e]=c,q[e]=u;const Pt=Math.min(.55,Math.hypot(c,u)*.0014),Ot=.88+t.seed*.22,jt=.5+.5*Math.sin(t.localY*14-s*2.8+t.seed*1.9),Nt=.95+.05*Math.sin(s*(5.5+t.seed*6.5)+t.seed*24);if(t.lit){const i=(.95+jt*.16)*Ot*Nt+bt*.45+At*.8+Pt,y=.5+.5*Math.sin(s*(1.15+t.seed*2.5)+t.seed2*31.4),_=Math.pow(y,2.2),H=.38+y*.42+_*.55+bt*.45;Rt[e]=i+(H-i)*X,Ft[e]=F,et[e]=X}else{const i=t.nearLogo*.26;Rt[e]=i+bt*.65+At*.72+Pt*.35,Ft[e]=Math.min(1,p*2.8),et[e]=0}}qt.needsUpdate=!0,ge.needsUpdate=!0,we.needsUpdate=!0,xe.needsUpdate=!0;const xt=Math.min(2.1,Math.max(1.3,ut.uPointSize.value*.2)),lt=1-Math.exp(-n*42),Mt=p>.004;let Ce=!1;for(let e=0;e<at;e+=1){const t=pt[e],b=t*3,z=v[b],m=v[b+1],h=e*N,F=(Mt||Ft[t]>.004)&&et[t]<.96,X=et[t]>.02&&et[t]<.96,U=s<Z[t]+.65;let E=0;if(F||X||U){const c=Math.max(0,-q[t]),u=Math.hypot(ht[t],q[t]);let S=0;F&&(S=Math.max(S,Math.max(c*1.1,u*.45))),X&&(S=Math.max(S,u*.75)),U&&(S=Math.max(S,u*.85)),E=Math.min(1,Math.max(0,(S-20)/200))}const L=Gt[e];if(E>0||L>0){const c=E>L?12:6.5,u=L+(E-L)*(1-Math.exp(-n*c));Gt[e]=u<.005?0:u}if(Gt[e]>0||F||U){ot[h]=z,st[h]=m;for(let c=1;c<N;c+=1)ot[h+c]+=(ot[h+c-1]-ot[h+c])*lt,st[h+c]+=(st[h+c-1]-st[h+c])*lt}else ot[h]=z,st[h]=m;Gt[e]>0&&(Ce=!0)}if(Me.visible=Ce,Ce){let e=0;for(let t=0;t<at;t+=1){const b=Gt[t];if(b<=0){const m=e+$*6;for(;e<m;e+=1)nt[e]=0;continue}const z=t*N;for(let m=0;m<$;m+=1){const h=ot[z+m],F=st[z+m],X=ot[z+m+1],U=st[z+m+1],E=h-X,L=F-U,c=Math.hypot(E,L);let u=0,S=0;c>.05&&(u=-L/c,S=E/c);const Wt=1-m/$,ct=1-(m+1)/$,W=xt*Wt,yt=xt*ct,le=h-u*W,ce=F-S*W,_t=h+u*W,de=F+S*W,he=X-u*yt,pe=U-S*yt,De=X+u*yt,bt=U+S*yt,At=e*3;g[At]=le,g[At+1]=ce,g[At+2]=0,nt[e]=b,e+=1;const Pt=e*3;g[Pt]=_t,g[Pt+1]=de,g[Pt+2]=0,nt[e]=b,e+=1;const Ot=e*3;g[Ot]=he,g[Ot+1]=pe,g[Ot+2]=0,nt[e]=b,e+=1;const jt=e*3;g[jt]=_t,g[jt+1]=de,g[jt+2]=0,nt[e]=b,e+=1;const Nt=e*3;g[Nt]=De,g[Nt+1]=bt,g[Nt+2]=0,nt[e]=b,e+=1;const i=e*3;g[i]=he,g[i+1]=pe,g[i+2]=0,nt[e]=b,e+=1}}ue.needsUpdate=!0,ve.needsUpdate=!0}j.render(Dt,It),Ye||(Ye=!0,f==null||f()),vt=window.requestAnimationFrame(Xe)},Ie=()=>{ne||se||!oe||vt!==null||(gt=null,vt=window.requestAnimationFrame(Xe))},Se=()=>{vt!==null&&(window.cancelAnimationFrame(vt),vt=null),gt=null},He=a=>{const n=r.x,M=r.y,p=a.clientX,J=a.clientY,o=r.lastMoveTime>-5?Math.hypot(p-n,J-M):0;o>.5&&(r.vx=Math.max(-600,Math.min(600,(p-n)*18)),r.vy=Math.max(-600,Math.min(600,(J-M)*18))),r.x=p,r.y=J,r.hasPosition=!0,r.lastMoveTime=s;const d=window.scrollY||0;if(!r.inStage||d>90||o<1.5)return;const Y=Math.min(rt,it),D=Math.max(38,Y*.19),R=D*D;let B=0;for(let w=0;w<l;w+=1){const G=I[w];if(s<Z[w]+.85||s<Bt[w]+.4)continue;const wt=w*3,V=v[wt]-p,xt=v[wt+1]-J;if(V*V+xt*xt>R||!G.lit&&G.seed>.28)continue;if(B>=14)break;B+=1;const lt=G.seed*Math.PI*2+s*.9,Mt=8+G.seed2*28;Qt[w]=Math.cos(lt)*Mt,Zt[w]=Math.sin(lt)*Mt,Et[w]=s,Z[w]=s+.95+G.seed*.65,ht[w]+=r.vx*.22,q[w]+=r.vy*.22}},Re=a=>{r.inStage=!0,r.hasPosition=!0,r.x=a.clientX,r.y=a.clientY},Be=()=>{r.inStage=!1},ie=()=>{r.inStage=!1,r.hasPosition=!1},Ge=a=>{if(a.pointerType==="mouse"&&a.button!==0)return;const n=a.clientX,M=a.clientY;r.x=n,r.y=M,r.inStage=!0,ee[Ae]={x:n,y:M,time:s},Ae=(Ae+1)%3;const p=Math.min(rt,it),J=Math.max(120,p*.95);for(let o=0;o<l;o+=1){const d=I[o],Y=o*3,D=v[Y]-n,R=v[Y+1]-M,B=Math.hypot(D,R),w=B>1?Math.atan2(R,D):d.seed*Math.PI*2,G=(d.seed2-.5)*.72,wt=(d.seed-.5)*.32,V=w+G+wt,xt=Math.max(.28,1-B/(J*1.45)),lt=d.lit?1:.45,Mt=(260+d.seed*480)*(.55+xt*.95)*lt;ht[o]+=Math.cos(V)*Mt,q[o]+=Math.sin(V)*Mt-(25+d.seed2*55)*lt,Z[o]=-10,Bt[o]=s+.65+d.seed*.55}},Ve=()=>{oe=document.visibilityState!=="hidden",oe?Ie():Se()},ze=a=>{a.preventDefault(),se=!0,Se(),A==null||A()},Ue=new MutationObserver(()=>{ke=me()?1:0});Ue.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]});let Ut=null;return typeof ResizeObserver=="function"&&(Ut=new ResizeObserver(re),Ut.observe(P)),window.addEventListener("resize",re,{passive:!0}),window.addEventListener("pointermove",He,{passive:!0}),window.addEventListener("blur",ie),document.addEventListener("mouseleave",ie),P.addEventListener("pointerenter",Re,{passive:!0}),P.addEventListener("pointerleave",Be,{passive:!0}),P.addEventListener("pointerdown",Ge,{passive:!0}),document.addEventListener("visibilitychange",Ve),k.addEventListener("webglcontextlost",ze),re(),Ie(),()=>{ne=!0,Se(),Ue.disconnect(),Ut==null||Ut.disconnect(),window.removeEventListener("resize",re),window.removeEventListener("pointermove",He),window.removeEventListener("blur",ie),document.removeEventListener("mouseleave",ie),P.removeEventListener("pointerenter",Re),P.removeEventListener("pointerleave",Be),P.removeEventListener("pointerdown",Ge),document.removeEventListener("visibilitychange",Ve),k.removeEventListener("webglcontextlost",ze),tt.dispose(),Fe.dispose(),Lt.dispose(),Le.dispose(),j.dispose()}},[C,A,f]),typeof document>"u"?null:aa.createPortal(ea.jsx("canvas",{ref:T,"aria-hidden":"true",className:"pointer-events-none fixed inset-0 z-30 hidden h-full w-full md:block"}),document.body)};export{ya as default};
