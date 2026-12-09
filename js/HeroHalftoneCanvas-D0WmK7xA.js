import{r as Ma,j as Xa}from"./index-DL1nsJkp.js";import{r as Ha}from"./index-owjQ1riN.js";import{W as ya,S as Ra,O as Ia,B as Sa,a as $,D as Pt,b as ka,V as Ba,c as Ga,M as Ua,P as Wa}from"./three.module-Npw_m3JR.js";const Va=`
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
`,za=`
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
`,Oa=`
  precision highp float;

  attribute float aIsLit;
  attribute float aSeed;
  attribute float aSeed2;
  attribute float aPower;
  attribute float aFlight;
  attribute float aBoardFade;
  attribute float aStar;
  attribute float aSparkle;
  attribute float aDarkSky;

  uniform vec2 uViewport;
  uniform float uPointSize;
  uniform float uDpr;

  varying float vIsLit;
  varying float vSeed;
  varying float vSeed2;
  varying float vPower;
  varying float vFlight;
  varying float vBoardFade;
  varying float vStar;
  varying float vSparkle;
  varying float vDarkSky;

  void main() {
    vIsLit = aIsLit;
    vSeed = aSeed;
    vSeed2 = aSeed2;
    vPower = aPower;
    vFlight = aFlight;
    vBoardFade = aBoardFade;
    vStar = aStar;
    vSparkle = aSparkle;
    vDarkSky = aDarkSky;

    // position.xy is in viewport CSS pixels (top-left origin)
    vec2 ndc = vec2(
      (position.x / max(uViewport.x, 1.0)) * 2.0 - 1.0,
      1.0 - (position.y / max(uViewport.y, 1.0)) * 2.0
    );
    gl_Position = vec4(ndc, 0.0, 1.0);

    // Power-law natural star magnitude: mostly tiny crisp pinpoints, rare brighter sparkling stars
    float ledMul = aIsLit > 0.5 ? 2.55 : 0.95;
    float starMag = pow(aSeed, 2.35);
    float litStarMul = 0.34 + starMag * 0.78 + aSparkle * 0.24;
    float dustStarMul = 0.24 + aSeed * 0.26 + aSparkle * 0.1;
    float targetStarMul = aIsLit > 0.5 ? litStarMul : dustStarMul;
    float sizeMul = mix(ledMul, targetStarMul, aStar);
    gl_PointSize = max(2.0, uPointSize * sizeMul) * uDpr;
  }
`,_a=`
  precision highp float;

  uniform float uDark;

  varying float vIsLit;
  varying float vSeed;
  varying float vSeed2;
  varying float vPower;
  varying float vFlight;
  varying float vBoardFade;
  varying float vStar;
  varying float vSparkle;
  varying float vDarkSky;

  vec3 naturalStarTint(float temp) {
    vec3 coolWhite = vec3(0.84, 0.91, 1.00);
    vec3 pureIvory = vec3(1.00, 0.985, 0.945);
    vec3 warmGold = vec3(1.00, 0.87, 0.68);
    return temp < 0.35
      ? mix(coolWhite, pureIvory, temp / 0.35)
      : mix(pureIvory, warmGold, (temp - 0.35) / 0.65);
  }

  vec3 lightStarTint(float temp) {
    vec3 deepOchre = vec3(0.46, 0.25, 0.10);
    vec3 warmOchre = vec3(0.58, 0.34, 0.14);
    vec3 brightAmber = vec3(0.76, 0.47, 0.23);
    return temp < 0.45
      ? mix(deepOchre, warmOchre, temp / 0.45)
      : mix(warmOchre, brightAmber, (temp - 0.45) / 0.55);
  }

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

      // Natural night-sky star: tight jewel-like pinpoint + whisper halo + needle-thin sparkle glint
      float starCore = exp(-r * r * 285.0);
      float starHalo = exp(-r * r * 42.0);
      float spikeReach = mix(18.0, 8.6, clamp(vSparkle, 0.0, 1.0));
      float crossH = exp(-abs(local.y) * 92.0) * exp(-abs(local.x) * spikeReach);
      float crossV = exp(-abs(local.x) * 92.0) * exp(-abs(local.y) * spikeReach);
      vec2 diag = vec2(local.x + local.y, local.x - local.y) * 0.70710678;
      float crossD = (
        exp(-abs(diag.y) * 120.0) * exp(-abs(diag.x) * 20.0) +
        exp(-abs(diag.x) * 120.0) * exp(-abs(diag.y) * 20.0)
      ) * 0.3;
      float glintWeight = vSparkle * (0.26 + 0.74 * smoothstep(0.16, 0.96, vSeed));
      float starGlint = (crossH + crossV + crossD) * glintWeight;

      float onDarkSky = clamp(max(uDark, vDarkSky), 0.0, 1.0);
      vec3 darkTint = naturalStarTint(vSeed2);
      vec3 darkStarCol = mix(darkTint, vec3(1.00, 0.995, 0.98), clamp(starCore * 1.15 + vSparkle * 0.35, 0.0, 1.0));
      vec3 lightTint = lightStarTint(vSeed2);
      vec3 lightStarCol = mix(lightTint, vec3(0.32, 0.16, 0.05), clamp(starCore * 0.7, 0.0, 1.0));
      vec3 starCol = mix(lightStarCol, darkStarCol, onDarkSky);

      float baseStarAlpha = clamp(
        (starCore * 1.12 + starGlint * 0.92 + starHalo * (0.14 + 0.16 * vSparkle)) * clamp(power, 0.0, 1.35),
        0.0,
        0.98
      );
      float starAlpha = baseStarAlpha * mix(0.58, 1.0, onDarkSky);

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
      vec3 ledCol = mix(lightCol, darkCol, uDark);

      float lightAlpha = dotDisc * vBoardFade * clamp(0.14 + wake * 0.36, 0.0, 0.65);
      float darkBaseAlpha = dotDisc * vBoardFade * 0.56;
      float darkWakeAlpha = max(dotDisc, softGlow * 0.6) * wake * vBoardFade * 0.82;
      float darkAlpha = clamp(max(darkBaseAlpha, darkWakeAlpha), 0.0, 0.92);
      float ledAlpha = mix(lightAlpha, darkAlpha, uDark) * (1.0 - vFlight);

      // Ultra-fine distant background stars for natural night-sky depth
      float dustCore = exp(-r * r * 155.0);
      float dustHalo = exp(-r * r * 40.0);
      vec3 dustTint = naturalStarTint(vSeed2);
      vec3 dustCol = mix(dustTint, vec3(1.0, 0.99, 0.97), clamp(dustCore * 0.85 + vSparkle * 0.25, 0.0, 1.0));
      float dustAlpha = clamp(
        (dustCore * 0.84 + dustHalo * (0.14 + 0.12 * vSparkle)) * clamp(power, 0.0, 1.0),
        0.0,
        0.88
      );

      vec3 col = mix(ledCol, dustCol, vStar);
      float alpha = mix(ledAlpha, dustAlpha, vStar);
      if (alpha <= 0.008) discard;

      gl_FragColor = vec4(col, alpha);
    }
  }
`,Ye=()=>typeof document<"u"&&document.documentElement.classList.contains("dark"),ja=(O,P)=>{if(Math.abs(O)+Math.abs(P)>.84)return!1;const _=P>.072&&Math.abs(O)+P<.66,R=P<-.072&&Math.abs(O)-P<.66;return!_&&!R},Na=(O,P)=>{const U=Math.abs(O)+Math.abs(P)-.84,_=Math.max(.072-P,Math.abs(O)+P-.66),R=Math.max(P+.072,Math.abs(O)-P-.66);return Math.max(U,Math.max(-_,-R))},fe=(O,P)=>{const U=Math.sin(O*127.1+P*311.7)*43758.5453123;return U-Math.floor(U)},Ja=()=>{const P=[],U=[];for(let _=-15;_<=15;_+=1)for(let R=-15;R<=15;R+=1){const Q=R/15,at=-_/15,_t=Math.hypot(Q,at);if(_t>1.03)continue;const jt=ja(Q,at),j=fe(R+71,_+71),r=fe(R*3.7+19,_*2.9+83),y=fe(R*5.3+41,_*4.1+13),Et=fe(R*7.1+29,_*6.3+53),ht=fe(R*9.3+61,_*7.7+37),pe=Q*.48,te=-at*.48,ee=.01+Et*.98,Nt=6+r*74,Lt=!jt&&ht<.34?1:0,wt=Math.pow(r,.88),Yt=ee,Xt=.028*(.45+wt*.65),me=Math.min(.99,Math.max(.01,Yt+Xt+(y-.5)*.022)),G=y*.72+j*.32,N=Math.max(0,Math.min(1,(te+.5)*.56))*.24+y*.14,xt=17+j*16,Z=4.6+r*2.4,Mt=1-Math.max(0,Math.min(1,(_t-.42)/.62)),Jt=jt?1:Math.exp(-Math.max(0,Na(Q,at))*6.5),ae=Math.min(1,Mt*(.45+.55*Jt)),Ht={localX:pe,localY:te,lit:jt?1:0,isFooterDust:Lt,seed:j,seed2:r,seed3:y,spreadX:ee,spreadY:Nt,rainStartX:Yt,starX:me,starYFrac:wt,starDelay:G,liftStart:N,stiffness:xt,damping:Z,boardFade:ae,nearLogo:Jt};jt?U.push(Ht):P.push(Ht)}return[...P,...U]},$a=({containerRef:O,onReady:P,onFailure:U})=>{const _=Ma.useRef(null);return Ma.useEffect(()=>{const R=_.current,Q=O==null?void 0:O.current;if(!R||!Q)return;let at;try{at=new ya({canvas:R,alpha:!0,antialias:!1,powerPreference:"low-power"})}catch{try{at=new ya({canvas:R,alpha:!0})}catch{U==null||U();return}}at.setClearColor(0,0);const _t=new Ra,jt=new Ia(-1,1,1,-1,0,1),j=Ja(),r=j.length,y=new Float32Array(r*3),Et=new Float32Array(r),ht=new Float32Array(r),pe=new Float32Array(r),te=new Float32Array(r),ee=new Float32Array(r),Nt=new Float32Array(r),Lt=new Float32Array(r),wt=new Float32Array(r),Yt=new Float32Array(r),Xt=new Float32Array(r),me=new Float32Array(r),G=new Float32Array(r),lt=new Uint8Array(r),N=new Uint8Array(r),xt=new Float32Array(r);xt.fill(-10);const Z=new Uint8Array(r),Mt=new Float32Array(r);Mt.fill(-10);const Jt=new Float32Array(r),ae=new Float32Array(r),Ht=new Float32Array(r);Ht.fill(-10);const ue=new Float32Array(r);ue.fill(-10);const yt=new Float32Array(r);yt.fill(-10);const ta=new Float32Array(r),ea=new Float32Array(r);for(let a=0;a<r;a+=1)pe[a]=j[a].lit,te[a]=j[a].seed,ee[a]=j[a].seed2,me[a]=j[a].boardFade;const ct=16,St=ct-1,Kt=[];for(let a=0;a<r;a+=1)j[a].lit&&Kt.push(a);const ft=Kt.length,pt=new Float32Array(ft*ct),dt=new Float32Array(ft*ct),Qt=new Float32Array(ft),ve=ft*St*6,Y=new Float32Array(ve*3),Rt=new Float32Array(ve),It=new Float32Array(ve),kt=new Float32Array(ve),Zt=new Sa,Xe=new $(Y,3);Xe.setUsage(Pt);const He=new $(kt,1);He.setUsage(Pt);let I=0;for(let a=0;a<ft;a+=1)for(let o=0;o<St;o+=1){const w=1-o/St,S=1-(o+1)/St;Rt[I]=w,It[I]=-1,I+=1,Rt[I]=w,It[I]=1,I+=1,Rt[I]=S,It[I]=-1,I+=1,Rt[I]=w,It[I]=1,I+=1,Rt[I]=S,It[I]=1,I+=1,Rt[I]=S,It[I]=-1,I+=1}Zt.setAttribute("position",Xe),Zt.setAttribute("aTrailT",new $(Rt,1)),Zt.setAttribute("aEdge",new $(It,1)),Zt.setAttribute("aGain",He);const ot=new Sa,ge=new $(y,3);ge.setUsage(Pt);const Re=new $(Nt,1);Re.setUsage(Pt);const Ie=new $(Lt,1);Ie.setUsage(Pt);const Be=new $(wt,1);Be.setUsage(Pt);const Ge=new $(Yt,1);Ge.setUsage(Pt);const Ue=new $(Xt,1);Ue.setUsage(Pt),ot.setAttribute("position",ge),ot.setAttribute("aIsLit",new $(pe,1)),ot.setAttribute("aSeed",new $(te,1)),ot.setAttribute("aSeed2",new $(ee,1)),ot.setAttribute("aPower",Re),ot.setAttribute("aFlight",Ie),ot.setAttribute("aStar",Be),ot.setAttribute("aSparkle",Ge),ot.setAttribute("aDarkSky",Ue),ot.setAttribute("aBoardFade",new $(me,1));const Bt={uViewport:{value:new Ba(window.innerWidth,window.innerHeight)},uPointSize:{value:9.5},uDpr:{value:Math.min(window.devicePixelRatio||1,2)},uDark:{value:Ye()?1:0}},aa=new ka({vertexShader:Oa,fragmentShader:_a,uniforms:Bt,transparent:!0,depthWrite:!1,depthTest:!1}),oa={uViewport:Bt.uViewport,uDark:{value:Ye()?1:0}},sa=new ka({vertexShader:Va,fragmentShader:za,uniforms:oa,transparent:!0,depthWrite:!1,depthTest:!1,side:Ga}),We=new Ua(Zt,sa);We.frustumCulled=!1,_t.add(We);const na=new Wa(ot,aa);na.frustumCulled=!1,_t.add(na);let mt=Math.max(1,window.innerWidth),oe=Math.max(1,window.innerHeight),Ve=0,ze=0,At=320,bt=300,ra=!1;const i={x:0,y:0,vx:0,vy:0,inStage:!1,hasPosition:!1,lastMoveTime:-10},we=[{x:0,y:0,time:-10},{x:0,y:0,time:-10},{x:0,y:0,time:-10}];let Oe=0,_e=Ye()?1:0,xe=_e,Gt=null,Me=document.visibilityState!=="hidden",ye=!1,Se=!1,ia=!1,s=0,Ut=null,se=null,ne=null,X=!1,ke=-10,Ae=0,je=2.6,Ne=0,Je=0,Ke=window.scrollY||0;const la=()=>{if((!se||!se.isConnected)&&(se=document.querySelector('[data-footer-art="true"]')),!se)return{visibleFraction:0,skyTop:0,footerTop:0,footerHeight:0};const a=se.getBoundingClientRect(),o=a.height;if(o<=40)return{visibleFraction:0,skyTop:0,footerTop:a.top,footerHeight:0};const w=Math.max(0,a.top),S=Math.min(oe,a.bottom),k=Math.max(0,S-w)/o;(!ne||!ne.isConnected)&&(ne=document.querySelector('[data-footer-sky-anchor="top"]'));const x=ne?ne.getBoundingClientRect().bottom+8:a.top+o*.12,d=Math.max(a.top+10,x);return{visibleFraction:k,skyTop:d,footerTop:a.top,footerHeight:o}},ca=(a,o,w,S,D)=>{const x=Math.max(o+44,w+S*.63),d=Math.cos(D*(.18+a.seed*.16)+a.seed*21)*1.4,A=Math.sin(D*(.2+a.seed2*.18)+a.seed2*17)*1;return{x:a.starX*mt+d+Ne,y:o+(x-o)*a.starYFrac+A+Je}},Aa=(a,o)=>{const S=Math.min(At,bt)*.94,D=Ve+At*.5,k=ze-o+bt*.5;return{x:D+a.localX*S,y:k+a.localY*S}},be=()=>{if(Se||ye)return;mt=Math.max(1,window.innerWidth),oe=Math.max(1,window.innerHeight);const a=Math.min(window.devicePixelRatio||1,2);at.setPixelRatio(a),at.setSize(mt,oe,!1),Bt.uViewport.value.set(mt,oe),Bt.uDpr.value=a;const o=Q.getBoundingClientRect();if(o.width<10||o.height<10)return;const w=window.scrollY||0;Ve=o.left,ze=o.top+w,At=Math.max(1,o.width),bt=Math.max(1,o.height);const S=Math.min(At,bt);if(Bt.uPointSize.value=Math.min(11.5,Math.max(7.8,S/31)),!ra){const D=Math.min(1,Math.max(0,w/380)),k=la(),x=k.visibleFraction>=.3&&k.footerHeight>40;x&&(X=!0,ke=-10,Ae=1),Ke=w;for(let d=0;d<r;d+=1){const A=j[d],J=Aa(A,w);if(x&&(A.lit||A.isFooterDust)){const W=ca(A,k.skyTop,k.footerTop,k.footerHeight,0);y[d*3]=W.x,y[d*3+1]=W.y,y[d*3+2]=0,G[d]=1,lt[d]=1,N[d]=1,xt[d]=-10}else{const W=A.lit?Math.min(1,Math.max(0,(D-A.liftStart)/(1-A.liftStart))):0,F=W*W*(3-2*W);y[d*3]=J.x+(A.spreadX*mt-J.x)*F,y[d*3+1]=J.y+(A.spreadY-J.y)*F,y[d*3+2]=0}}for(let d=0;d<ft;d+=1){const A=Kt[d]*3,J=y[A],W=y[A+1],F=d*ct;for(let K=0;K<ct;K+=1)pt[F+K]=J,dt[F+K]=W}ge.needsUpdate=!0,ra=!0}},da=a=>{if(Se||ye||!Me){Gt=null,Ut=null;return}Ut===null&&(Ut=a);const o=Math.min(.033,Math.max(.001,(a-Ut)/1e3));Ut=a,s+=o,xe+=(_e-xe)*(1-Math.exp(-o*8)),Bt.uDark.value=xe;const w=window.scrollY||0,S=w-Ke;Ke=w;const D=Math.min(1,Math.max(0,w/380)),x=Math.min(At,bt)*.94,d=x/30,A=Math.sin(s*.92)*.014,J=Math.max(0,1-D*2.5),W=Ve+At*.5,F=ze-w+bt*.5;let K=0,Wt=0,nt=0,Dt=0;if(w>120||X){const e=la();Dt=e.visibleFraction,K=e.skyTop,Wt=e.footerTop,nt=e.footerHeight}if(!X&&nt>40&&Dt>=.3?(X=!0,ke=s,lt.fill(0),N.fill(0),xt.fill(-10),Z.fill(0),Mt.fill(-10),je=s+1.4):X&&Dt<.22&&(X=!1,ke=s,lt.fill(0),N.fill(0),xt.fill(-10),Z.fill(0),Mt.fill(-10)),X&&nt>40&&s>=je){let e=0;for(let T=0;T<r;T+=1)Z[T]>0&&(e+=1);const t=e<3&&Math.random()<.25?2:1;for(let T=0;T<t&&e<4;T+=1)for(let V=0;V<28;V+=1){const H=Kt[Math.floor(Math.random()*ft)],h=j[H];if(N[H]&&G[H]>.96&&Z[H]===0&&h.starYFrac<.78){Mt[H]=s,Z[H]=2;const b=h.starX<.78&&(h.starX<.22||Math.random()<.55),u=115+Math.random()*95,n=b?.28+Math.random()*.28:Math.PI-(.28+Math.random()*.28);Jt[H]=Math.cos(n)*u,ae[H]=Math.sin(n)*u*.72,e+=1;break}}je=s+.75+Math.random()*1.05}const Ft=Math.max(0,s-ke);Ae+=((X?1:0)-Ae)*(1-Math.exp(-o*4.5)),oa.uDark.value=Math.max(xe,Ae),i.vx*=Math.exp(-o*10),i.vy*=Math.exp(-o*10);const xa=1-Math.exp(-o*6.5),ba=X&&i.hasPosition?Math.max(-1,Math.min(1,(i.x/Math.max(1,mt)-.5)*2))*4:0,Da=X&&i.hasPosition?Math.max(-1,Math.min(1,(i.y/Math.max(1,oe)-.5)*2))*2:0;Ne+=(ba-Ne)*xa,Je+=(Da-Je)*xa;for(let e=0;e<r;e+=1){const t=j[e],T=W+t.localX*x,V=F+t.localY*x,H=e*3;let h=y[H],b=y[H+1],u=Et[e],n=ht[e],C=T,M=V,z=0,E=0,ut=!1,st=!1,B=1,v=0,l=!1;const q=t.lit||t.isFooterDust;if(t.lit){const f=Math.min(1,Math.max(0,(D-t.liftStart)/(1-t.liftStart)));z=f*f*(3-2*f);const p=Math.cos(s*(.24+t.seed*.22)+t.seed*18)*2.2*z,g=Math.sin(s*(.28+t.seed2*.24)+t.seed2*22)*1.4*z,c=t.spreadX*mt+p,m=t.spreadY+g,L=Math.sin(z*Math.PI),tt=Math.sin(s*1.1+t.seed*15)*18*L,et=-(12+t.seed2*22)*L;C=T+(c-T)*z+tt,M=V+(m-V)*z+et}else if(J>0&&G[e]<.01){const f=s*.72+t.localX*4.4+t.localY*3.1,p=s*.54-t.localX*3.3+t.localY*4.7,g=((Math.sin(f)*.62+Math.cos(p)*.38)*d*.28+Math.cos(s*(.45+t.seed*.42)+t.seed*19.3)*d*.14+t.localX*x*A)*J,c=((Math.cos(f*.92+.7)*.58+Math.sin(p*1.05)*.42)*d*.28+Math.sin(s*(.48+t.seed2*.44)+t.seed2*23.7)*d*.14+t.localY*x*A)*J;C=T+g,M=V+c}if(q){if(X){if(Ft>=t.starDelay&&(lt[e]||(lt[e]=1,!t.lit&&G[e]<.02&&(h=t.rainStartX*mt,b=-8-t.seed2*36,u=0,n=0),u=22+t.seed*20,n=130+t.seed2*140),nt>40)){const p=ca(t,K,Wt,nt,s);C=p.x,M=p.y;const g=85+t.seed2*50;if(!N[e]&&b>=M-g&&(N[e]=1,xt[e]=s),!N[e])ut=!0,G[e]=Math.min(.72,G[e]+o*2.1);else{if(G[e]=Math.min(1,G[e]+o*2.4),S!==0){const c=Math.min(1,(G[e]-.5)/.45);c>0&&(b-=S*c)}if(Z[e]===2){const c=s-Mt[e];if(c<.12){const m=c/.12;B=1+m*.35,v=m*.45}else if(c<1.2){const m=(c-.12)/1.08,L=1-Math.pow(1-m,1.85),tt=m*m*18,et=C+Jt[e]*L,gt=M+ae[e]*L+tt;u=(et-h)/o,n=(gt-b)/o,h=et,b=gt,C=et,M=gt,B=Math.pow(1-m,1.45)*1.25,v=Math.pow(1-m,2)*.42,l=!0}else if(c<1.65){B=0;const m=C+Jt[e],L=M+ae[e]+18;h=m,b=L,C=m,M=L,u=0,n=0,l=!0}else if(c<2.45)B=0,h=C,b=M,u=0,n=0;else if(c<3.85){const m=(c-2.45)/1.4;B=m*m*(3-2*m)}else Z[e]=0}}}}else if(G[e]>0){const p=t.seed3*.24;if(Ft>=p){lt[e]||(lt[e]=1,u+=(t.seed-.5)*110,n-=90+t.seed2*95);const g=1.1+t.seed*.45;G[e]=Math.max(0,G[e]-o*g)}G[e]>.01&&(st=!0,t.lit||(C=t.rainStartX*mt,M=t.spreadY))}const f=G[e];E=f*f*(3-2*f)}const Fe=s-Ht[e],Tt=Fe<=0?0:Math.min(1,Fe/(.65+t.seed2*.45)),rt=Tt*Tt*(3-2*Tt);let vt=0;if(D<.2&&rt>.7&&s<yt[e]){const f=Math.max(.2,yt[e]-ue[e]),p=s-ue[e],g=yt[e]-s,c=Math.min(1,p/.14),m=Math.min(1,g/Math.min(.45,f*.4)),L=c*m;vt=L*L*(3-2*L);const tt=Math.cos(s*(1.8+t.seed*1.4)+t.seed*16)*6,et=Math.sin(s*(1.6+t.seed2*1.5)+t.seed2*20)*6,gt=i.x+ta[e]+tt,he=i.y+ea[e]+et;C=C+(gt-C)*vt,M=M+(he-M)*vt}if(!l)if(ut){const f=1400+t.seed*700,p=(t.lit?680:540)+t.seed*340,g=(C-h)*4.2-u*2.8,c=n<p?f:(p-n)*4;u+=g*o,n+=c*o}else{const f=.02+.98*rt,p=1-vt*.35;let g=t.stiffness*f*p,c=2.2+(t.damping-2.2)*(.25+.75*rt),m=0,L=0;if(X&&N[e])g=l?9.5:14.5+t.seed*7.5,c=l?4.4:7.4+t.seed2*1.9;else if(st){const Le=Math.sin(E*Math.PI),La=6.8+t.seed*4.4,Ya=4.1+t.seed2*1.3;g=g+(La-g)*(.65+.35*Le),c=c+(Ya-c)*(.65+.35*Le),m=Math.sin(s*1.4+t.seed*18+b*.008)*85*Le,L=Math.cos(s*1.1+t.seed2*16)*28*Le}const tt=1-rt,et=Math.cos(s*2.1+t.seed*19)*32*tt,gt=(Math.sin(s*1.9+t.seed2*23)*28-14)*tt,he=(C-h)*g-u*c+et+m,Ee=(M-b)*g-n*c+gt+L;u+=he*o,n+=Ee*o}let it=vt*.85;if(i.hasPosition&&rt>.35){const f=i.x-h,p=i.y-b,g=f*f+p*p,c=Math.max(115,x*.44);if(g<c*c){const m=Math.sqrt(g),L=1-m/c,tt=L*L;it=Math.max(it,tt);const et=m>.5?f/m:0,gt=m>.5?p/m:0,he=Math.min(1,Math.max(0,(m-14)/26)),Ee=(420+t.seed*160)*tt*he*(t.lit?1:.65)*(1-vt*.5)*(1-E*.88);u+=et*Ee*o,n+=gt*Ee*o}}let Vt=0;for(let f=0;f<3;f+=1){const p=s-we[f].time;if(p>=0&&p<1.9){const g=h-we[f].x,c=b-we[f].y,m=Math.hypot(g,c),L=p*x*1.15,tt=Math.exp(-Math.pow((m-L)/(x*.16),2)),et=Math.exp(-p*1.6);Vt+=tt*et}}l||(h+=u*o,b+=n*o),t.lit&&D===0&&E===0&&!i.inStage&&vt===0&&rt>=1&&Math.abs(C-h)<.08&&Math.abs(M-b)<.08&&Math.abs(u)<.2&&Math.abs(n)<.2&&(h=C,b=M,u=0,n=0),y[H]=h,y[H+1]=b,Et[e]=u,ht[e]=n;const qt=Math.min(.55,Math.hypot(u,n)*.0014),Te=.88+t.seed*.22,Ce=.5+.5*Math.sin(t.localY*14-s*2.8+t.seed*1.9),qe=.95+.05*Math.sin(s*(5.5+t.seed*6.5)+t.seed*24),Pe=Math.min(1,t.starYFrac/.14)*(1-Math.max(0,(t.starYFrac-.78)/.22)*.42),Ct=t.lit?Math.max(z,E):E,zt=.5+.5*Math.sin(s*(.9+t.seed*1.6)+t.seed2*31.4),ie=Math.sin(s*(1.35+t.seed*1.85)+t.seed2*41.3),le=Math.sin(s*(2.15+t.seed2*2.35)+t.seed3*19.7),ce=Math.max(0,ie*le),Ot=s-xt[e],Ea=N[e]&&Ot>=0&&Ot<1.4?Math.exp(-Ot*2.9)*(.45+t.seed*.35):0,de=Ct>.02&&B>.01?Math.min(1,(Math.pow(ce,3.1)*(.58+t.seed*.72)+Ea+v+it*.65)*Ct*Math.min(1,B)):0;if(t.lit){const f=(.95+Ce*.16)*Te*qe+it*.45+Vt*.8+qt,p=.44+zt*.34+de*.62+it*.35,g=(.42+zt*.34+de*.62+it*.35)*(.55+.45*Pe)*B,c=p+(g-p)*E;Nt[e]=f+(c-f)*Ct,Lt[e]=z,wt[e]=Ct,Yt[e]=de,Xt[e]=E}else if(t.isFooterDust&&E>.002){const p=t.nearLogo*.26+it*.65+Vt*.72+qt*.35,g=(.26+zt*.28+de*.42+it*.25)*(.45+.55*Pe)*B;Nt[e]=p+(g-p)*E,Lt[e]=Math.min(1,D*2.8),wt[e]=E,Yt[e]=de*.65,Xt[e]=E}else{const f=t.nearLogo*.26;Nt[e]=f+it*.65+Vt*.72+qt*.35,Lt[e]=Math.min(1,D*2.8),wt[e]=0,Yt[e]=0,Xt[e]=0}}ge.needsUpdate=!0,Re.needsUpdate=!0,Ie.needsUpdate=!0,Be.needsUpdate=!0,Ge.needsUpdate=!0,Ue.needsUpdate=!0;const Ze=Math.min(2.1,Math.max(1.3,Bt.uPointSize.value*.2)),Fa=1-Math.exp(-o*42),Ta=1-Math.exp(-o*23),Ca=1-Math.exp(-o*11.5),Pa=D>.004;let $e=!1;for(let e=0;e<ft;e+=1){const t=Kt[e],T=t*3,V=y[T],H=y[T+1],h=e*ct,b=Xt[t];if(S!==0&&X&&N[t]){const v=Math.min(1,(G[t]-.5)/.45);if(v>0)for(let l=0;l<ct;l+=1)dt[h+l]-=S*v}const u=X&&lt[t]&&!N[t],n=Z[t]===2?s-Mt[t]:-1,C=X&&Z[t]===2&&n>=0&&n<.12,M=X&&Z[t]===2&&n>=.12&&n<1.24,z=(Pa||Lt[t]>.004)&&b<.94&&!u,E=!X&&b>.015,ut=s<yt[t]+.65;let st=0;if(u){const v=Math.max(0,ht[t]);st=Math.min(1,Math.max(0,(v-85)/360))}else if(M){const v=Math.min(1,Math.max(0,(n-.12)/1.12)),l=Math.min(1,v/.16),q=Math.pow(1-v,1.35);st=Math.min(.86,l*q*.9)}else if(z||E||ut){const v=Math.max(0,-ht[t]),l=Math.hypot(Et[t],ht[t]);let q=0;z&&(q=Math.max(q,Math.max(v*1.1,l*.45))),E&&(q=Math.max(q,l*.65)),ut&&(q=Math.max(q,l*.85)),st=Math.min(1,Math.max(0,(q-24)/210))}const B=Qt[e];if(st>0||B>0){const v=u?14:M?16:st>B?11:N[t]?7.5:6.5,l=B+(st-B)*(1-Math.exp(-o*v));Qt[e]=l<.005?0:l}if(C||Z[t]===2&&n>=1.65&&n<2.45){Qt[e]=0;for(let v=0;v<ct;v+=1)pt[h+v]=V,dt[h+v]=H}else if(Qt[e]>0||u||M||z||E||ut){const v=M?Ca:u?Ta:Fa;pt[h]=V,dt[h]=H;for(let l=1;l<ct;l+=1)pt[h+l]+=(pt[h+l-1]-pt[h+l])*v,dt[h+l]+=(dt[h+l-1]-dt[h+l])*v}else pt[h]=V,dt[h]=H;Qt[e]>0&&($e=!0)}if(We.visible=$e,$e){let e=0;for(let t=0;t<ft;t+=1){const T=Qt[t];if(T<=0){const n=e+St*6;for(;e<n;e+=1)kt[e]=0;continue}const V=Kt[t],H=X&&lt[V]&&!N[V],b=X&&Z[V]===2?Ze*.56:H?Ze*.44:Ze*(1-wt[V]*.52),u=t*ct;for(let n=0;n<St;n+=1){const C=pt[u+n],M=dt[u+n],z=pt[u+n+1],E=dt[u+n+1],ut=C-z,st=M-E,B=Math.hypot(ut,st);let v=0,l=0;B>.05&&(v=-st/B,l=ut/B);const q=1-n/St,Fe=1-(n+1)/St,Tt=b*q,rt=b*Fe,vt=C-v*Tt,it=M-l*Tt,Vt=C+v*Tt,qt=M+l*Tt,Te=z-v*rt,Ce=E-l*rt,qe=z+v*rt,Pe=E+l*rt,Ct=e*3;Y[Ct]=vt,Y[Ct+1]=it,Y[Ct+2]=0,kt[e]=T,e+=1;const zt=e*3;Y[zt]=Vt,Y[zt+1]=qt,Y[zt+2]=0,kt[e]=T,e+=1;const ie=e*3;Y[ie]=Te,Y[ie+1]=Ce,Y[ie+2]=0,kt[e]=T,e+=1;const le=e*3;Y[le]=Vt,Y[le+1]=qt,Y[le+2]=0,kt[e]=T,e+=1;const ce=e*3;Y[ce]=qe,Y[ce+1]=Pe,Y[ce+2]=0,kt[e]=T,e+=1;const Ot=e*3;Y[Ot]=Te,Y[Ot+1]=Ce,Y[Ot+2]=0,kt[e]=T,e+=1}}Xe.needsUpdate=!0,He.needsUpdate=!0}at.render(_t,jt),ia||(ia=!0,P==null||P()),Gt=window.requestAnimationFrame(da)},ha=()=>{Se||ye||!Me||Gt!==null||(Ut=null,Gt=window.requestAnimationFrame(da))},Qe=()=>{Gt!==null&&(window.cancelAnimationFrame(Gt),Gt=null),Ut=null},fa=a=>{const o=i.x,w=i.y,S=a.clientX,D=a.clientY,k=i.lastMoveTime>-5?Math.hypot(S-o,D-w):0;k>.5&&(i.vx=Math.max(-600,Math.min(600,(S-o)*18)),i.vy=Math.max(-600,Math.min(600,(D-w)*18))),i.x=S,i.y=D,i.hasPosition=!0,i.lastMoveTime=s;const x=window.scrollY||0;if(!i.inStage||x>90||k<1.5)return;const d=Math.min(At,bt),A=Math.max(38,d*.19),J=A*A;let W=0;for(let F=0;F<r;F+=1){const K=j[F];if(s<yt[F]+.85||s<Ht[F]+.4)continue;const Wt=F*3,nt=y[Wt]-S,Dt=y[Wt+1]-D;if(nt*nt+Dt*Dt>J||!K.lit&&K.seed>.28)continue;if(W>=14)break;W+=1;const Ft=K.seed*Math.PI*2+s*.9,$t=8+K.seed2*28;ta[F]=Math.cos(Ft)*$t,ea[F]=Math.sin(Ft)*$t,ue[F]=s,yt[F]=s+.95+K.seed*.65,Et[F]+=i.vx*.22,ht[F]+=i.vy*.22}},pa=a=>{i.inStage=!0,i.hasPosition=!0,i.x=a.clientX,i.y=a.clientY},ma=()=>{i.inStage=!1},De=()=>{i.inStage=!1,i.hasPosition=!1},ua=a=>{if(a.pointerType==="mouse"&&a.button!==0)return;const o=a.clientX,w=a.clientY;i.x=o,i.y=w,i.inStage=!0,we[Oe]={x:o,y:w,time:s},Oe=(Oe+1)%3;const S=Math.min(At,bt),D=Math.max(120,S*.95);for(let k=0;k<r;k+=1){const x=j[k],d=k*3,A=y[d]-o,J=y[d+1]-w,W=Math.hypot(A,J),F=W>1?Math.atan2(J,A):x.seed*Math.PI*2,K=(x.seed2-.5)*.72,Wt=(x.seed-.5)*.32,nt=F+K+Wt,Dt=Math.max(.28,1-W/(D*1.45)),Ft=x.lit?1:.45,$t=(260+x.seed*480)*(.55+Dt*.95)*Ft;Et[k]+=Math.cos(nt)*$t,ht[k]+=Math.sin(nt)*$t-(25+x.seed2*55)*Ft,yt[k]=-10,Ht[k]=s+.65+x.seed*.55}},va=()=>{Me=document.visibilityState!=="hidden",Me?ha():Qe()},ga=a=>{a.preventDefault(),ye=!0,Qe(),U==null||U()},wa=new MutationObserver(()=>{_e=Ye()?1:0});wa.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]});let re=null;return typeof ResizeObserver=="function"&&(re=new ResizeObserver(be),re.observe(Q)),window.addEventListener("resize",be,{passive:!0}),window.addEventListener("pointermove",fa,{passive:!0}),window.addEventListener("blur",De),document.addEventListener("mouseleave",De),Q.addEventListener("pointerenter",pa,{passive:!0}),Q.addEventListener("pointerleave",ma,{passive:!0}),Q.addEventListener("pointerdown",ua,{passive:!0}),document.addEventListener("visibilitychange",va),R.addEventListener("webglcontextlost",ga),be(),ha(),()=>{Se=!0,Qe(),wa.disconnect(),re==null||re.disconnect(),window.removeEventListener("resize",be),window.removeEventListener("pointermove",fa),window.removeEventListener("blur",De),document.removeEventListener("mouseleave",De),Q.removeEventListener("pointerenter",pa),Q.removeEventListener("pointerleave",ma),Q.removeEventListener("pointerdown",ua),document.removeEventListener("visibilitychange",va),R.removeEventListener("webglcontextlost",ga),ot.dispose(),aa.dispose(),Zt.dispose(),sa.dispose(),at.dispose()}},[O,U,P]),typeof document>"u"?null:Ha.createPortal(Xa.jsx("canvas",{ref:_,"aria-hidden":"true",className:"pointer-events-none fixed inset-0 z-20 hidden h-full w-full md:block"}),document.body)};export{$a as default};
