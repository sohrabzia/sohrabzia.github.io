import{r as Ye,j as Ge}from"./index-DM3pyJhs.js";import{r as He}from"./index-Dtqf7kWl.js";import{W as Be,g as ze,y as Ve,b as Xe,u as N,z as It,J as Ie,V as _e,D as We,l as Ue,K as Oe}from"./three.module-BE3MWvJy.js";const je=`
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
`,Ne=`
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
`,Je=`
  precision highp float;

  attribute float aIsLit;
  attribute float aSeed;
  attribute float aPower;
  attribute float aFlight;
  attribute float aBoardFade;

  uniform vec2 uViewport;
  uniform float uPointSize;
  uniform float uDpr;

  varying float vIsLit;
  varying float vSeed;
  varying float vPower;
  varying float vFlight;
  varying float vBoardFade;

  void main() {
    vIsLit = aIsLit;
    vSeed = aSeed;
    vPower = aPower;
    vFlight = aFlight;
    vBoardFade = aBoardFade;

    // position.xy is in viewport CSS pixels (top-left origin)
    vec2 ndc = vec2(
      (position.x / max(uViewport.x, 1.0)) * 2.0 - 1.0,
      1.0 - (position.y / max(uViewport.y, 1.0)) * 2.0
    );
    gl_Position = vec4(ndc, 0.0, 1.0);

    // Larger sprite bounds on lit LEDs so their soft warm optical bloom overlaps naturally
    float sizeMul = aIsLit > 0.5 ? 2.55 : 0.95;
    gl_PointSize = uPointSize * sizeMul * uDpr;
  }
`,Ke=`
  precision highp float;

  uniform float uDark;

  varying float vIsLit;
  varying float vSeed;
  varying float vPower;
  varying float vFlight;
  varying float vBoardFade;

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

      vec3 col = mix(lightCol, darkCol, uDark);
      float alpha = mix(lightAlpha, darkAlpha, uDark) * topSoften;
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
`,ve=()=>typeof document<"u"&&document.documentElement.classList.contains("dark"),Qe=(S,f)=>{if(Math.abs(S)+Math.abs(f)>.84)return!1;const Y=f>.072&&Math.abs(S)+f<.66,D=f<-.072&&Math.abs(S)-f<.66;return!Y&&!D},Ze=(S,f)=>{const A=Math.abs(S)+Math.abs(f)-.84,Y=Math.max(.072-f,Math.abs(S)+f-.66),D=Math.max(f+.072,Math.abs(S)-f-.66);return Math.max(A,Math.max(-Y,-D))},ge=(S,f)=>{const A=Math.sin(S*127.1+f*311.7)*43758.5453123;return A-Math.floor(A)},$e=()=>{const f=[],A=[];for(let Y=-15;Y<=15;Y+=1)for(let D=-15;D<=15;D+=1){const T=D/15,z=-Y/15,wt=Math.hypot(T,z);if(wt>1.03)continue;const Dt=Qe(T,z),X=ge(D+71,Y+71),d=ge(D*3.7+19,Y*2.9+83),w=ge(D*5.3+41,Y*4.1+13),$=T*.48,J=-z*.48,Rt=Math.min(.97,Math.max(.03,(.5+$*.88)*.36+X*.64)),Gt=14+d*52,xt=Math.max(0,Math.min(1,(J+.5)*.56))*.24+w*.14,Bt=17+X*16,Mt=4.6+d*2.4,yt=1-Math.max(0,Math.min(1,(wt-.42)/.62)),V=Dt?1:Math.exp(-Math.max(0,Ze(T,z))*6.5),zt=Math.min(1,yt*(.45+.55*V)),Lt={localX:$,localY:J,lit:Dt?1:0,seed:X,seed2:d,spreadX:Rt,spreadY:Gt,liftStart:xt,stiffness:Bt,damping:Mt,boardFade:zt,nearLogo:V};Dt?A.push(Lt):f.push(Lt)}return[...f,...A]},aa=({containerRef:S,onReady:f,onFailure:A})=>{const Y=Ye.useRef(null);return Ye.useEffect(()=>{const D=Y.current,T=S==null?void 0:S.current;if(!D||!T)return;let z;try{z=new Be({canvas:D,alpha:!0,antialias:!1,powerPreference:"low-power"})}catch{A==null||A();return}z.setClearColor(0,0);const wt=new ze,Dt=new Ve(-1,1,1,-1,0,1),X=$e(),d=X.length,w=new Float32Array(d*3),$=new Float32Array(d),J=new Float32Array(d),Rt=new Float32Array(d),Gt=new Float32Array(d),Ht=new Float32Array(d),xt=new Float32Array(d),Bt=new Float32Array(d),Mt=new Float32Array(d);Mt.fill(-10);const yt=new Float32Array(d);yt.fill(-10);const V=new Float32Array(d);V.fill(-10);const zt=new Float32Array(d),Lt=new Float32Array(d);for(let a=0;a<d;a+=1)Rt[a]=X[a].lit,Gt[a]=X[a].seed,Bt[a]=X[a].boardFade;const q=16,tt=q-1,Vt=[];for(let a=0;a<d;a+=1)X[a].lit&&Vt.push(a);const et=Vt.length,at=new Float32Array(et*q),ot=new Float32Array(et*q),Ct=new Float32Array(et),_t=et*tt*6,v=new Float32Array(_t*3),ht=new Float32Array(_t),mt=new Float32Array(_t),nt=new Float32Array(_t),bt=new Xe,ae=new N(v,3);ae.setUsage(It);const oe=new N(nt,1);oe.setUsage(It);let x=0;for(let a=0;a<et;a+=1)for(let n=0;n<tt;n+=1){const M=1-n/tt,m=1-(n+1)/tt;ht[x]=M,mt[x]=-1,x+=1,ht[x]=M,mt[x]=1,x+=1,ht[x]=m,mt[x]=-1,x+=1,ht[x]=M,mt[x]=1,x+=1,ht[x]=m,mt[x]=1,x+=1,ht[x]=m,mt[x]=-1,x+=1}bt.setAttribute("position",ae),bt.setAttribute("aTrailT",new N(ht,1)),bt.setAttribute("aEdge",new N(mt,1)),bt.setAttribute("aGain",oe);const st=new Xe,Wt=new N(w,3);Wt.setUsage(It);const ne=new N(Ht,1);ne.setUsage(It);const se=new N(xt,1);se.setUsage(It),st.setAttribute("position",Wt),st.setAttribute("aIsLit",new N(Rt,1)),st.setAttribute("aSeed",new N(Gt,1)),st.setAttribute("aPower",ne),st.setAttribute("aFlight",se),st.setAttribute("aBoardFade",new N(Bt,1));const it={uViewport:{value:new _e(window.innerWidth,window.innerHeight)},uPointSize:{value:9.5},uDpr:{value:Math.min(window.devicePixelRatio||1,2)},uDark:{value:ve()?1:0}},we=new Ie({vertexShader:Je,fragmentShader:Ke,uniforms:it,transparent:!0,depthWrite:!1,depthTest:!1}),xe=new Ie({vertexShader:je,fragmentShader:Ne,uniforms:{uViewport:it.uViewport,uDark:it.uDark},transparent:!0,depthWrite:!1,depthTest:!1,side:We}),ie=new Ue(bt,xe);ie.frustumCulled=!1,wt.add(ie);const Me=new Oe(st,we);Me.frustumCulled=!1,wt.add(Me);let Et=Math.max(1,window.innerWidth),re=Math.max(1,window.innerHeight),le=0,ce=0,rt=320,lt=300,ye=!1;const s={x:0,y:0,vx:0,vy:0,inStage:!1,hasPosition:!1,lastMoveTime:-10},Ut=[{x:0,y:0,time:-10},{x:0,y:0,time:-10},{x:0,y:0,time:-10}];let de=0,he=ve()?1:0,me=he,pt=null,Ot=document.visibilityState!=="hidden",jt=!1,Nt=!1,be=!1,i=0,ft=null;const Re=(a,n)=>{const m=Math.min(rt,lt)*.94,_=le+rt*.5,o=ce-n+lt*.5;return{x:_+a.localX*m,y:o+a.localY*m}},Jt=()=>{if(Nt||jt)return;Et=Math.max(1,window.innerWidth),re=Math.max(1,window.innerHeight);const a=Math.min(window.devicePixelRatio||1,2);z.setPixelRatio(a),z.setSize(Et,re,!1),it.uViewport.value.set(Et,re),it.uDpr.value=a;const n=T.getBoundingClientRect(),M=window.scrollY||0;le=n.left,ce=n.top+M,rt=Math.max(1,n.width),lt=Math.max(1,n.height);const m=Math.min(rt,lt);if(it.uPointSize.value=Math.min(11.5,Math.max(7.8,m/31)),!ye){const _=Math.min(1,Math.max(0,M/380));for(let o=0;o<d;o+=1){const r=X[o],F=Re(r,M),L=r.lit?Math.min(1,Math.max(0,(_-r.liftStart)/(1-r.liftStart))):0,I=L*L*(3-2*L);w[o*3]=F.x+(r.spreadX*Et-F.x)*I,w[o*3+1]=F.y+(r.spreadY-F.y)*I,w[o*3+2]=0}for(let o=0;o<et;o+=1){const r=Vt[o]*3,F=w[r],L=w[r+1],I=o*q;for(let R=0;R<q;R+=1)at[I+R]=F,ot[I+R]=L}Wt.needsUpdate=!0,ye=!0}},Ae=a=>{if(Nt||jt||!Ot){pt=null,ft=null;return}ft===null&&(ft=a);const n=Math.min(.033,Math.max(.001,(a-ft)/1e3));ft=a,i+=n,me+=(he-me)*(1-Math.exp(-n*8)),it.uDark.value=me;const M=window.scrollY||0,m=Math.min(1,Math.max(0,M/380)),o=Math.min(rt,lt)*.94,r=o/30,F=Math.sin(i*.92)*.014,L=Math.max(0,1-m*2.5),I=le+rt*.5,R=ce-M+lt*.5;s.vx*=Math.exp(-n*10),s.vy*=Math.exp(-n*10);for(let e=0;e<d;e+=1){const t=X[e],u=I+t.localX*o,G=R+t.localY*o;let p=u,h=G,C=0;if(t.lit){const c=Math.min(1,Math.max(0,(m-t.liftStart)/(1-t.liftStart)));C=c*c*(3-2*c);const g=Math.cos(i*(.55+t.seed*.5)+t.seed*18)*7.5*C,j=Math.sin(i*(.85+t.seed2*.6)+t.seed2*22)*4.5*C,W=t.spreadX*Et+g,B=t.spreadY+j,U=Math.sin(C*Math.PI),dt=Math.sin(i*1.1+t.seed*15)*18*U,gt=-(12+t.seed2*22)*U;p=u+(W-u)*C+dt,h=G+(B-G)*C+gt}else if(L>0){const c=i*.72+t.localX*4.4+t.localY*3.1,g=i*.54-t.localX*3.3+t.localY*4.7,j=((Math.sin(c)*.62+Math.cos(g)*.38)*r*.28+Math.cos(i*(.45+t.seed*.42)+t.seed*19.3)*r*.14+t.localX*o*F)*L,W=((Math.cos(c*.92+.7)*.58+Math.sin(g*1.05)*.42)*r*.28+Math.sin(i*(.48+t.seed2*.44)+t.seed2*23.7)*r*.14+t.localY*o*F)*L;p=u+j,h=G+W}const H=e*3;let k=w[H],E=w[H+1],l=$[e],y=J[e];const P=i-Mt[e],Q=P<=0?0:Math.min(1,P/(.65+t.seed2*.45)),ct=Q*Q*(3-2*Q);let Z=0;if(m<.2&&ct>.7&&i<V[e]){const c=Math.max(.2,V[e]-yt[e]),g=i-yt[e],j=V[e]-i,W=Math.min(1,g/.14),B=Math.min(1,j/Math.min(.45,c*.4)),U=W*B;Z=U*U*(3-2*U);const dt=Math.cos(i*(1.8+t.seed*1.4)+t.seed*16)*6,gt=Math.sin(i*(1.6+t.seed2*1.5)+t.seed2*20)*6,fe=s.x+zt[e]+dt,ue=s.y+Lt[e]+gt;p=p+(fe-p)*Z,h=h+(ue-h)*Z}const ut=.02+.98*ct,vt=1-Z*.35,Qt=2.2+(t.damping-2.2)*(.25+.75*ct),Zt=1-ct,$t=Math.cos(i*2.1+t.seed*19)*32*Zt,qt=(Math.sin(i*1.9+t.seed2*23)*28-14)*Zt,te=(p-k)*(t.stiffness*ut*vt)-l*Qt+$t,ee=(h-E)*(t.stiffness*ut*vt)-y*Qt+qt;l+=te*n,y+=ee*n;let kt=Z*.85;if(s.hasPosition&&ct>.35){const c=s.x-k,g=s.y-E,j=c*c+g*g,W=Math.max(115,o*.44);if(j<W*W){const B=Math.sqrt(j),U=1-B/W,dt=U*U;kt=Math.max(kt,dt);const gt=B>.5?c/B:0,fe=B>.5?g/B:0,ue=Math.min(1,Math.max(0,(B-14)/26)),Pe=(420+t.seed*160)*dt*ue*(t.lit?1:.65)*(1-Z*.5);l+=gt*Pe*n,y+=fe*Pe*n}}let Ft=0;for(let c=0;c<3;c+=1){const g=i-Ut[c].time;if(g>=0&&g<1.9){const j=k-Ut[c].x,W=E-Ut[c].y,B=Math.hypot(j,W),U=g*o*1.15,dt=Math.exp(-Math.pow((B-U)/(o*.16),2)),gt=Math.exp(-g*1.6);Ft+=dt*gt}}k+=l*n,E+=y*n,t.lit&&m===0&&!s.inStage&&Z===0&&ct>=1&&Math.abs(p-k)<.08&&Math.abs(h-E)<.08&&Math.abs(l)<.2&&Math.abs(y)<.2&&(k=p,E=h,l=0,y=0),w[H]=k,w[H+1]=E,$[e]=l,J[e]=y;const St=Math.min(.55,Math.hypot(l,y)*.0014),Pt=.88+t.seed*.22,Yt=.5+.5*Math.sin(t.localY*14-i*2.8+t.seed*1.9),Xt=.95+.05*Math.sin(i*(5.5+t.seed*6.5)+t.seed*24);if(t.lit)Ht[e]=(.95+Yt*.16)*Pt*Xt+kt*.45+Ft*.8+St,xt[e]=C;else{const c=t.nearLogo*.26;Ht[e]=c+kt*.65+Ft*.72+St*.35,xt[e]=Math.min(1,m*2.8)}}Wt.needsUpdate=!0,ne.needsUpdate=!0,se.needsUpdate=!0;const b=Math.min(2.1,Math.max(1.3,it.uPointSize.value*.2)),O=1-Math.exp(-n*42),At=m>.004;let K=!1;for(let e=0;e<et;e+=1){const t=Vt[e],u=t*3,G=w[u],p=w[u+1],h=e*q,C=At||xt[t]>.004,H=i<V[t]+.65;let k=0;if(C||H){const l=Math.max(0,-J[t]),y=Math.hypot($[t],J[t]);let P=0;C&&(P=Math.max(P,Math.max(l*1.1,y*.45))),H&&(P=Math.max(P,y*.85)),k=Math.min(1,Math.max(0,(P-20)/200))}const E=Ct[e];if(k>0||E>0){const l=k>E?12:6.5,y=E+(k-E)*(1-Math.exp(-n*l));Ct[e]=y<.005?0:y}if(Ct[e]>0||C||H){at[h]=G,ot[h]=p;for(let l=1;l<q;l+=1)at[h+l]+=(at[h+l-1]-at[h+l])*O,ot[h+l]+=(ot[h+l-1]-ot[h+l])*O}else at[h]=G,ot[h]=p;Ct[e]>0&&(K=!0)}if(ie.visible=K,K){let e=0;for(let t=0;t<et;t+=1){const u=Ct[t];if(u<=0){const p=e+tt*6;for(;e<p;e+=1)nt[e]=0;continue}const G=t*q;for(let p=0;p<tt;p+=1){const h=at[G+p],C=ot[G+p],H=at[G+p+1],k=ot[G+p+1],E=h-H,l=C-k,y=Math.hypot(E,l);let P=0,Q=0;y>.05&&(P=-l/y,Q=E/y);const ct=1-p/tt,Z=1-(p+1)/tt,ut=b*ct,vt=b*Z,Qt=h-P*ut,Zt=C-Q*ut,$t=h+P*ut,qt=C+Q*ut,te=H-P*vt,ee=k-Q*vt,kt=H+P*vt,Ft=k+Q*vt,St=e*3;v[St]=Qt,v[St+1]=Zt,v[St+2]=0,nt[e]=u,e+=1;const Pt=e*3;v[Pt]=$t,v[Pt+1]=qt,v[Pt+2]=0,nt[e]=u,e+=1;const Yt=e*3;v[Yt]=te,v[Yt+1]=ee,v[Yt+2]=0,nt[e]=u,e+=1;const Xt=e*3;v[Xt]=$t,v[Xt+1]=qt,v[Xt+2]=0,nt[e]=u,e+=1;const c=e*3;v[c]=kt,v[c+1]=Ft,v[c+2]=0,nt[e]=u,e+=1;const g=e*3;v[g]=te,v[g+1]=ee,v[g+2]=0,nt[e]=u,e+=1}}ae.needsUpdate=!0,oe.needsUpdate=!0}z.render(wt,Dt),be||(be=!0,f==null||f()),pt=window.requestAnimationFrame(Ae)},ke=()=>{Nt||jt||!Ot||pt!==null||(ft=null,pt=window.requestAnimationFrame(Ae))},pe=()=>{pt!==null&&(window.cancelAnimationFrame(pt),pt=null),ft=null},Se=a=>{const n=s.x,M=s.y,m=a.clientX,_=a.clientY,o=s.lastMoveTime>-5?Math.hypot(m-n,_-M):0;o>.5&&(s.vx=Math.max(-600,Math.min(600,(m-n)*18)),s.vy=Math.max(-600,Math.min(600,(_-M)*18))),s.x=m,s.y=_,s.hasPosition=!0,s.lastMoveTime=i;const r=window.scrollY||0;if(!s.inStage||r>90||o<1.5)return;const F=Math.min(rt,lt),L=Math.max(38,F*.19),I=L*L;let R=0;for(let b=0;b<d;b+=1){const O=X[b];if(i<V[b]+.85||i<Mt[b]+.4)continue;const At=b*3,K=w[At]-m,e=w[At+1]-_;if(K*K+e*e>I||!O.lit&&O.seed>.28)continue;if(R>=14)break;R+=1;const t=O.seed*Math.PI*2+i*.9,u=8+O.seed2*28;zt[b]=Math.cos(t)*u,Lt[b]=Math.sin(t)*u,yt[b]=i,V[b]=i+.95+O.seed*.65,$[b]+=s.vx*.22,J[b]+=s.vy*.22}},De=a=>{s.inStage=!0,s.hasPosition=!0,s.x=a.clientX,s.y=a.clientY},Le=()=>{s.inStage=!1},Kt=()=>{s.inStage=!1,s.hasPosition=!1},Ce=a=>{if(a.pointerType==="mouse"&&a.button!==0)return;const n=a.clientX,M=a.clientY;s.x=n,s.y=M,s.inStage=!0,Ut[de]={x:n,y:M,time:i},de=(de+1)%3;const m=Math.min(rt,lt),_=Math.max(120,m*.95);for(let o=0;o<d;o+=1){const r=X[o],F=o*3,L=w[F]-n,I=w[F+1]-M,R=Math.hypot(L,I),b=R>1?Math.atan2(I,L):r.seed*Math.PI*2,O=(r.seed2-.5)*.72,At=(r.seed-.5)*.32,K=b+O+At,e=Math.max(.28,1-R/(_*1.45)),t=r.lit?1:.45,u=(260+r.seed*480)*(.55+e*.95)*t;$[o]+=Math.cos(K)*u,J[o]+=Math.sin(K)*u-(25+r.seed2*55)*t,V[o]=-10,Mt[o]=i+.65+r.seed*.55}},Ee=()=>{Ot=document.visibilityState!=="hidden",Ot?ke():pe()},Te=a=>{a.preventDefault(),jt=!0,pe(),A==null||A()},Fe=new MutationObserver(()=>{he=ve()?1:0});Fe.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]});let Tt=null;return typeof ResizeObserver=="function"&&(Tt=new ResizeObserver(Jt),Tt.observe(T)),window.addEventListener("resize",Jt,{passive:!0}),window.addEventListener("pointermove",Se,{passive:!0}),window.addEventListener("blur",Kt),document.addEventListener("mouseleave",Kt),T.addEventListener("pointerenter",De,{passive:!0}),T.addEventListener("pointerleave",Le,{passive:!0}),T.addEventListener("pointerdown",Ce,{passive:!0}),document.addEventListener("visibilitychange",Ee),D.addEventListener("webglcontextlost",Te),Jt(),ke(),()=>{Nt=!0,pe(),Fe.disconnect(),Tt==null||Tt.disconnect(),window.removeEventListener("resize",Jt),window.removeEventListener("pointermove",Se),window.removeEventListener("blur",Kt),document.removeEventListener("mouseleave",Kt),T.removeEventListener("pointerenter",De),T.removeEventListener("pointerleave",Le),T.removeEventListener("pointerdown",Ce),document.removeEventListener("visibilitychange",Ee),D.removeEventListener("webglcontextlost",Te),st.dispose(),we.dispose(),bt.dispose(),xe.dispose(),z.dispose()}},[S,A,f]),typeof document>"u"?null:He.createPortal(Ge.jsx("canvas",{ref:Y,"aria-hidden":"true",className:"pointer-events-none fixed inset-0 z-30 hidden h-full w-full md:block"}),document.body)};export{aa as default};
