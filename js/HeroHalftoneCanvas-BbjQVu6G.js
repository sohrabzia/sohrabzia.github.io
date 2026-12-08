import{r as ga,j as Ca}from"./index-BXPlQcXi.js";import{r as La}from"./index-By99FURd.js";import{W as wa,S as Ea,O as Pa,B as Ma,a as Z,D as Lt,b as xa,V as Ya,c as Xa,M as Ha,P as Ia}from"./three.module-Npw_m3JR.js";const Ra=`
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
`,Ba=`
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
`,Ga=`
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
`,Ua=`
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
`,Ye=()=>typeof document<"u"&&document.documentElement.classList.contains("dark"),Wa=(O,L)=>{if(Math.abs(O)+Math.abs(L)>.84)return!1;const _=L>.072&&Math.abs(O)+L<.66,X=L<-.072&&Math.abs(O)-L<.66;return!_&&!X},Va=(O,L)=>{const W=Math.abs(O)+Math.abs(L)-.84,_=Math.max(.072-L,Math.abs(O)+L-.66),X=Math.max(L+.072,Math.abs(O)-L-.66);return Math.max(W,Math.max(-_,-X))},he=(O,L)=>{const W=Math.sin(O*127.1+L*311.7)*43758.5453123;return W-Math.floor(W)},za=()=>{const L=[],W=[];for(let _=-15;_<=15;_+=1)for(let X=-15;X<=15;X+=1){const K=X/15,et=-_/15,_t=Math.hypot(K,et);if(_t>1.03)continue;const jt=Wa(K,et),j=he(X+71,_+71),n=he(X*3.7+19,_*2.9+83),y=he(X*5.3+41,_*4.1+13),Et=he(X*7.1+29,_*6.3+53),ht=he(X*9.3+61,_*7.7+37),fe=K*.48,te=-et*.48,ee=.01+Et*.98,Nt=6+n*74,Pt=!jt&&ht<.34?1:0,gt=Math.pow(n,.88),Yt=ee,Xt=.028*(.45+gt*.65),pe=Math.min(.99,Math.max(.01,Yt+Xt+(y-.5)*.022)),R=y*.72+j*.32,N=Math.max(0,Math.min(1,(te+.5)*.56))*.24+y*.14,wt=17+j*16,Q=4.6+n*2.4,Mt=1-Math.max(0,Math.min(1,(_t-.42)/.62)),Jt=jt?1:Math.exp(-Math.max(0,Va(K,et))*6.5),ae=Math.min(1,Mt*(.45+.55*Jt)),Ht={localX:fe,localY:te,lit:jt?1:0,isFooterDust:Pt,seed:j,seed2:n,seed3:y,spreadX:ee,spreadY:Nt,rainStartX:Yt,starX:pe,starYFrac:gt,starDelay:R,liftStart:N,stiffness:wt,damping:Q,boardFade:ae,nearLogo:Jt};jt?W.push(Ht):L.push(Ht)}return[...L,...W]},Na=({containerRef:O,onReady:L,onFailure:W})=>{const _=ga.useRef(null);return ga.useEffect(()=>{const X=_.current,K=O==null?void 0:O.current;if(!X||!K)return;let et;try{et=new wa({canvas:X,alpha:!0,antialias:!1,powerPreference:"low-power"})}catch{try{et=new wa({canvas:X,alpha:!0})}catch{W==null||W();return}}et.setClearColor(0,0);const _t=new Ea,jt=new Pa(-1,1,1,-1,0,1),j=za(),n=j.length,y=new Float32Array(n*3),Et=new Float32Array(n),ht=new Float32Array(n),fe=new Float32Array(n),te=new Float32Array(n),ee=new Float32Array(n),Nt=new Float32Array(n),Pt=new Float32Array(n),gt=new Float32Array(n),Yt=new Float32Array(n),Xt=new Float32Array(n),pe=new Float32Array(n),R=new Float32Array(n),lt=new Uint8Array(n),N=new Uint8Array(n),wt=new Float32Array(n);wt.fill(-10);const Q=new Uint8Array(n),Mt=new Float32Array(n);Mt.fill(-10);const Jt=new Float32Array(n),ae=new Float32Array(n),Ht=new Float32Array(n);Ht.fill(-10);const me=new Float32Array(n);me.fill(-10);const xt=new Float32Array(n);xt.fill(-10);const $e=new Float32Array(n),qe=new Float32Array(n);for(let a=0;a<n;a+=1)fe[a]=j[a].lit,te[a]=j[a].seed,ee[a]=j[a].seed2,pe[a]=j[a].boardFade;const ct=16,yt=ct-1,Kt=[];for(let a=0;a<n;a+=1)j[a].lit&&Kt.push(a);const ft=Kt.length,pt=new Float32Array(ft*ct),dt=new Float32Array(ft*ct),Qt=new Float32Array(ft),ue=ft*yt*6,Y=new Float32Array(ue*3),It=new Float32Array(ue),Rt=new Float32Array(ue),St=new Float32Array(ue),Zt=new Ma,Xe=new Z(Y,3);Xe.setUsage(Lt);const He=new Z(St,1);He.setUsage(Lt);let H=0;for(let a=0;a<ft;a+=1)for(let o=0;o<yt;o+=1){const w=1-o/yt,S=1-(o+1)/yt;It[H]=w,Rt[H]=-1,H+=1,It[H]=w,Rt[H]=1,H+=1,It[H]=S,Rt[H]=-1,H+=1,It[H]=w,Rt[H]=1,H+=1,It[H]=S,Rt[H]=1,H+=1,It[H]=S,Rt[H]=-1,H+=1}Zt.setAttribute("position",Xe),Zt.setAttribute("aTrailT",new Z(It,1)),Zt.setAttribute("aEdge",new Z(Rt,1)),Zt.setAttribute("aGain",He);const at=new Ma,ve=new Z(y,3);ve.setUsage(Lt);const Ie=new Z(Nt,1);Ie.setUsage(Lt);const Re=new Z(Pt,1);Re.setUsage(Lt);const Be=new Z(gt,1);Be.setUsage(Lt);const Ge=new Z(Yt,1);Ge.setUsage(Lt);const Ue=new Z(Xt,1);Ue.setUsage(Lt),at.setAttribute("position",ve),at.setAttribute("aIsLit",new Z(fe,1)),at.setAttribute("aSeed",new Z(te,1)),at.setAttribute("aSeed2",new Z(ee,1)),at.setAttribute("aPower",Ie),at.setAttribute("aFlight",Re),at.setAttribute("aStar",Be),at.setAttribute("aSparkle",Ge),at.setAttribute("aDarkSky",Ue),at.setAttribute("aBoardFade",new Z(pe,1));const Bt={uViewport:{value:new Ya(window.innerWidth,window.innerHeight)},uPointSize:{value:9.5},uDpr:{value:Math.min(window.devicePixelRatio||1,2)},uDark:{value:Ye()?1:0}},ta=new xa({vertexShader:Ga,fragmentShader:Ua,uniforms:Bt,transparent:!0,depthWrite:!1,depthTest:!1}),ea={uViewport:Bt.uViewport,uDark:{value:Ye()?1:0}},aa=new xa({vertexShader:Ra,fragmentShader:Ba,uniforms:ea,transparent:!0,depthWrite:!1,depthTest:!1,side:Xa}),We=new Ha(Zt,aa);We.frustumCulled=!1,_t.add(We);const oa=new Ia(at,ta);oa.frustumCulled=!1,_t.add(oa);let kt=Math.max(1,window.innerWidth),ge=Math.max(1,window.innerHeight),Ve=0,ze=0,At=320,bt=300,sa=!1;const m={x:0,y:0,vx:0,vy:0,inStage:!1,hasPosition:!1,lastMoveTime:-10},we=[{x:0,y:0,time:-10},{x:0,y:0,time:-10},{x:0,y:0,time:-10}];let Oe=0,_e=Ye()?1:0,Me=_e,Gt=null,xe=document.visibilityState!=="hidden",ye=!1,Se=!1,na=!1,s=0,Ut=null,oe=null,se=null,B=!1,ke=-10,Ae=0,je=2.6,Ne=window.scrollY||0;const ra=()=>{if((!oe||!oe.isConnected)&&(oe=document.querySelector('[data-footer-art="true"]')),!oe)return{visibleFraction:0,skyTop:0,footerTop:0,footerHeight:0};const a=oe.getBoundingClientRect(),o=a.height;if(o<=40)return{visibleFraction:0,skyTop:0,footerTop:a.top,footerHeight:0};const w=Math.max(0,a.top),S=Math.min(ge,a.bottom),b=Math.max(0,S-w)/o;(!se||!se.isConnected)&&(se=document.querySelector('[data-footer-sky-anchor="top"]'));const M=se?se.getBoundingClientRect().bottom+8:a.top+o*.12,c=Math.max(a.top+10,M);return{visibleFraction:b,skyTop:c,footerTop:a.top,footerHeight:o}},ia=(a,o,w,S,F)=>{const M=.6-(a.starX>.2&&a.starX<.48?Math.sin((a.starX-.2)/.28*Math.PI):0)*.16,c=Math.max(o+44,w+S*M),D=Math.cos(F*(.18+a.seed*.16)+a.seed*21)*1.4,G=Math.sin(F*(.2+a.seed2*.18)+a.seed2*17)*1;return{x:a.starX*kt+D,y:o+(c-o)*a.starYFrac+G}},ya=(a,o)=>{const S=Math.min(At,bt)*.94,F=Ve+At*.5,b=ze-o+bt*.5;return{x:F+a.localX*S,y:b+a.localY*S}},be=()=>{if(Se||ye)return;kt=Math.max(1,window.innerWidth),ge=Math.max(1,window.innerHeight);const a=Math.min(window.devicePixelRatio||1,2);et.setPixelRatio(a),et.setSize(kt,ge,!1),Bt.uViewport.value.set(kt,ge),Bt.uDpr.value=a;const o=K.getBoundingClientRect();if(o.width<10||o.height<10)return;const w=window.scrollY||0;Ve=o.left,ze=o.top+w,At=Math.max(1,o.width),bt=Math.max(1,o.height);const S=Math.min(At,bt);if(Bt.uPointSize.value=Math.min(11.5,Math.max(7.8,S/31)),!sa){const F=Math.min(1,Math.max(0,w/380)),b=ra(),M=b.visibleFraction>=.3&&b.footerHeight>40;M&&(B=!0,ke=-10,Ae=1),Ne=w;for(let c=0;c<n;c+=1){const D=j[c],G=ya(D,w);if(M&&(D.lit||D.isFooterDust)){const V=ia(D,b.skyTop,b.footerTop,b.footerHeight,0);y[c*3]=V.x,y[c*3+1]=V.y,y[c*3+2]=0,R[c]=1,lt[c]=1,N[c]=1,wt[c]=-10}else{const V=D.lit?Math.min(1,Math.max(0,(F-D.liftStart)/(1-D.liftStart))):0,T=V*V*(3-2*V);y[c*3]=G.x+(D.spreadX*kt-G.x)*T,y[c*3+1]=G.y+(D.spreadY-G.y)*T,y[c*3+2]=0}}for(let c=0;c<ft;c+=1){const D=Kt[c]*3,G=y[D],V=y[D+1],T=c*ct;for(let J=0;J<ct;J+=1)pt[T+J]=G,dt[T+J]=V}ve.needsUpdate=!0,sa=!0}},la=a=>{if(Se||ye||!xe){Gt=null,Ut=null;return}Ut===null&&(Ut=a);const o=Math.min(.033,Math.max(.001,(a-Ut)/1e3));Ut=a,s+=o,Me+=(_e-Me)*(1-Math.exp(-o*8)),Bt.uDark.value=Me;const w=window.scrollY||0,S=w-Ne;Ne=w;const F=Math.min(1,Math.max(0,w/380)),M=Math.min(At,bt)*.94,c=M/30,D=Math.sin(s*.92)*.014,G=Math.max(0,1-F*2.5),V=Ve+At*.5,T=ze-w+bt*.5;let J=0,Wt=0,nt=0,Dt=0;if(w>120||B){const e=ra();Dt=e.visibleFraction,J=e.skyTop,Wt=e.footerTop,nt=e.footerHeight}if(!B&&nt>40&&Dt>=.3?(B=!0,ke=s,lt.fill(0),N.fill(0),wt.fill(-10),Q.fill(0),Mt.fill(-10),je=s+2.8):B&&Dt<.22&&(B=!1,ke=s,lt.fill(0),N.fill(0),wt.fill(-10),Q.fill(0),Mt.fill(-10)),B&&nt>40&&s>=je){let e=0;for(let t=0;t<n;t+=1)Q[t]>0&&(e+=1);if(e<2)for(let t=0;t<28;t+=1){const k=Kt[Math.floor(Math.random()*ft)],U=j[k];if(N[k]&&R[k]>.96&&Q[k]===0&&U.starYFrac<.78){Mt[k]=s,Q[k]=2;const ot=U.starX<.78&&(U.starX<.22||Math.random()<.55),h=115+Math.random()*90,A=ot?.28+Math.random()*.28:Math.PI-(.28+Math.random()*.28);Jt[k]=Math.cos(A)*h,ae[k]=Math.sin(A)*h*.72;break}}je=s+2.1+Math.random()*2.8}const Ft=Math.max(0,s-ke);Ae+=((B?1:0)-Ae)*(1-Math.exp(-o*4.5)),ea.uDark.value=Math.max(Me,Ae),m.vx*=Math.exp(-o*10),m.vy*=Math.exp(-o*10);for(let e=0;e<n;e+=1){const t=j[e],k=V+t.localX*M,U=T+t.localY*M,ot=e*3;let h=y[ot],A=y[ot+1],v=Et[e],r=ht[e],C=k,x=U,z=0,E=0,mt=!1,st=!1,I=1,u=0,i=!1;const $=t.lit||t.isFooterDust;if(t.lit){const d=Math.min(1,Math.max(0,(F-t.liftStart)/(1-t.liftStart)));z=d*d*(3-2*d);const f=Math.cos(s*(.24+t.seed*.22)+t.seed*18)*2.2*z,g=Math.sin(s*(.28+t.seed2*.24)+t.seed2*22)*1.4*z,l=t.spreadX*kt+f,p=t.spreadY+g,P=Math.sin(z*Math.PI),q=Math.sin(s*1.1+t.seed*15)*18*P,tt=-(12+t.seed2*22)*P;C=k+(l-k)*z+q,x=U+(p-U)*z+tt}else if(G>0&&R[e]<.01){const d=s*.72+t.localX*4.4+t.localY*3.1,f=s*.54-t.localX*3.3+t.localY*4.7,g=((Math.sin(d)*.62+Math.cos(f)*.38)*c*.28+Math.cos(s*(.45+t.seed*.42)+t.seed*19.3)*c*.14+t.localX*M*D)*G,l=((Math.cos(d*.92+.7)*.58+Math.sin(f*1.05)*.42)*c*.28+Math.sin(s*(.48+t.seed2*.44)+t.seed2*23.7)*c*.14+t.localY*M*D)*G;C=k+g,x=U+l}if($){if(B){if(Ft>=t.starDelay&&(lt[e]||(lt[e]=1,!t.lit&&R[e]<.02&&(h=t.rainStartX*kt,A=-8-t.seed2*36,v=0,r=0),v=22+t.seed*20,r=130+t.seed2*140),nt>40)){const f=ia(t,J,Wt,nt,s);C=f.x,x=f.y;const g=85+t.seed2*50;if(!N[e]&&A>=x-g&&(N[e]=1,wt[e]=s),!N[e])mt=!0,R[e]=Math.min(.72,R[e]+o*2.1);else{if(R[e]=Math.min(1,R[e]+o*2.4),S!==0){const l=Math.min(1,(R[e]-.5)/.45);l>0&&(A-=S*l)}if(Q[e]===2){const l=s-Mt[e];if(l<.12){const p=l/.12;I=1+p*.35,u=p*.45}else if(l<1.2){const p=(l-.12)/1.08,P=1-Math.pow(1-p,1.85),q=p*p*18,tt=C+Jt[e]*P,vt=x+ae[e]*P+q;v=(tt-h)/o,r=(vt-A)/o,h=tt,A=vt,C=tt,x=vt,I=Math.pow(1-p,1.45)*1.25,u=Math.pow(1-p,2)*.42,i=!0}else if(l<1.65){I=0;const p=C+Jt[e],P=x+ae[e]+18;h=p,A=P,C=p,x=P,v=0,r=0,i=!0}else if(l<2.95)I=0,h=C,A=x,v=0,r=0;else if(l<4.55){const p=(l-2.95)/1.6;I=p*p*(3-2*p)}else Q[e]=0}}}}else if(R[e]>0){const f=t.seed3*.24;if(Ft>=f){lt[e]||(lt[e]=1,v+=(t.seed-.5)*110,r-=90+t.seed2*95);const g=1.1+t.seed*.45;R[e]=Math.max(0,R[e]-o*g)}R[e]>.01&&(st=!0,t.lit||(C=t.rainStartX*kt,x=t.spreadY))}const d=R[e];E=d*d*(3-2*d)}const Fe=s-Ht[e],Tt=Fe<=0?0:Math.min(1,Fe/(.65+t.seed2*.45)),rt=Tt*Tt*(3-2*Tt);let ut=0;if(F<.2&&rt>.7&&s<xt[e]){const d=Math.max(.2,xt[e]-me[e]),f=s-me[e],g=xt[e]-s,l=Math.min(1,f/.14),p=Math.min(1,g/Math.min(.45,d*.4)),P=l*p;ut=P*P*(3-2*P);const q=Math.cos(s*(1.8+t.seed*1.4)+t.seed*16)*6,tt=Math.sin(s*(1.6+t.seed2*1.5)+t.seed2*20)*6,vt=m.x+$e[e]+q,de=m.y+qe[e]+tt;C=C+(vt-C)*ut,x=x+(de-x)*ut}if(!i)if(mt){const d=1400+t.seed*700,f=(t.lit?680:540)+t.seed*340,g=(C-h)*4.2-v*2.8,l=r<f?d:(f-r)*4;v+=g*o,r+=l*o}else{const d=.02+.98*rt,f=1-ut*.35;let g=t.stiffness*d*f,l=2.2+(t.damping-2.2)*(.25+.75*rt),p=0,P=0;if(B&&N[e])g=i?9.5:14.5+t.seed*7.5,l=i?4.4:7.4+t.seed2*1.9;else if(st){const Pe=Math.sin(E*Math.PI),Fa=6.8+t.seed*4.4,Ta=4.1+t.seed2*1.3;g=g+(Fa-g)*(.65+.35*Pe),l=l+(Ta-l)*(.65+.35*Pe),p=Math.sin(s*1.4+t.seed*18+A*.008)*85*Pe,P=Math.cos(s*1.1+t.seed2*16)*28*Pe}const q=1-rt,tt=Math.cos(s*2.1+t.seed*19)*32*q,vt=(Math.sin(s*1.9+t.seed2*23)*28-14)*q,de=(C-h)*g-v*l+tt+p,Ee=(x-A)*g-r*l+vt+P;v+=de*o,r+=Ee*o}let it=ut*.85;if(m.hasPosition&&rt>.35){const d=m.x-h,f=m.y-A,g=d*d+f*f,l=Math.max(115,M*.44);if(g<l*l){const p=Math.sqrt(g),P=1-p/l,q=P*P;it=Math.max(it,q);const tt=p>.5?d/p:0,vt=p>.5?f/p:0,de=Math.min(1,Math.max(0,(p-14)/26)),Ee=(420+t.seed*160)*q*de*(t.lit?1:.65)*(1-ut*.5)*(1-E*.88);v+=tt*Ee*o,r+=vt*Ee*o}}let Vt=0;for(let d=0;d<3;d+=1){const f=s-we[d].time;if(f>=0&&f<1.9){const g=h-we[d].x,l=A-we[d].y,p=Math.hypot(g,l),P=f*M*1.15,q=Math.exp(-Math.pow((p-P)/(M*.16),2)),tt=Math.exp(-f*1.6);Vt+=q*tt}}i||(h+=v*o,A+=r*o),t.lit&&F===0&&E===0&&!m.inStage&&ut===0&&rt>=1&&Math.abs(C-h)<.08&&Math.abs(x-A)<.08&&Math.abs(v)<.2&&Math.abs(r)<.2&&(h=C,A=x,v=0,r=0),y[ot]=h,y[ot+1]=A,Et[e]=v,ht[e]=r;const qt=Math.min(.55,Math.hypot(v,r)*.0014),Te=.88+t.seed*.22,Ce=.5+.5*Math.sin(t.localY*14-s*2.8+t.seed*1.9),Ze=.95+.05*Math.sin(s*(5.5+t.seed*6.5)+t.seed*24),Le=Math.min(1,t.starYFrac/.14)*(1-Math.max(0,(t.starYFrac-.78)/.22)*.42),Ct=t.lit?Math.max(z,E):E,zt=.5+.5*Math.sin(s*(.9+t.seed*1.6)+t.seed2*31.4),re=Math.sin(s*(1.35+t.seed*1.85)+t.seed2*41.3),ie=Math.sin(s*(2.15+t.seed2*2.35)+t.seed3*19.7),le=Math.max(0,re*ie),Ot=s-wt[e],Da=N[e]&&Ot>=0&&Ot<1.4?Math.exp(-Ot*2.9)*(.45+t.seed*.35):0,ce=Ct>.02&&I>.01?Math.min(1,(Math.pow(le,3.1)*(.58+t.seed*.72)+Da+u+it*.65)*Ct*Math.min(1,I)):0;if(t.lit){const d=(.95+Ce*.16)*Te*Ze+it*.45+Vt*.8+qt,f=.44+zt*.34+ce*.62+it*.35,g=(.42+zt*.34+ce*.62+it*.35)*(.55+.45*Le)*I,l=f+(g-f)*E;Nt[e]=d+(l-d)*Ct,Pt[e]=z,gt[e]=Ct,Yt[e]=ce,Xt[e]=E}else if(t.isFooterDust&&E>.002){const f=t.nearLogo*.26+it*.65+Vt*.72+qt*.35,g=(.26+zt*.28+ce*.42+it*.25)*(.45+.55*Le)*I;Nt[e]=f+(g-f)*E,Pt[e]=Math.min(1,F*2.8),gt[e]=E,Yt[e]=ce*.65,Xt[e]=E}else{const d=t.nearLogo*.26;Nt[e]=d+it*.65+Vt*.72+qt*.35,Pt[e]=Math.min(1,F*2.8),gt[e]=0,Yt[e]=0,Xt[e]=0}}ve.needsUpdate=!0,Ie.needsUpdate=!0,Re.needsUpdate=!0,Be.needsUpdate=!0,Ge.needsUpdate=!0,Ue.needsUpdate=!0;const Ke=Math.min(2.1,Math.max(1.3,Bt.uPointSize.value*.2)),Sa=1-Math.exp(-o*42),ka=1-Math.exp(-o*23),Aa=1-Math.exp(-o*11.5),ba=F>.004;let Qe=!1;for(let e=0;e<ft;e+=1){const t=Kt[e],k=t*3,U=y[k],ot=y[k+1],h=e*ct,A=Xt[t];if(S!==0&&B&&N[t]){const u=Math.min(1,(R[t]-.5)/.45);if(u>0)for(let i=0;i<ct;i+=1)dt[h+i]-=S*u}const v=B&&lt[t]&&!N[t],r=Q[t]===2?s-Mt[t]:-1,C=B&&Q[t]===2&&r>=0&&r<.12,x=B&&Q[t]===2&&r>=.12&&r<1.24,z=(ba||Pt[t]>.004)&&A<.94&&!v,E=!B&&A>.015,mt=s<xt[t]+.65;let st=0;if(v){const u=Math.max(0,ht[t]);st=Math.min(1,Math.max(0,(u-85)/360))}else if(x){const u=Math.min(1,Math.max(0,(r-.12)/1.12)),i=Math.min(1,u/.16),$=Math.pow(1-u,1.35);st=Math.min(.86,i*$*.9)}else if(z||E||mt){const u=Math.max(0,-ht[t]),i=Math.hypot(Et[t],ht[t]);let $=0;z&&($=Math.max($,Math.max(u*1.1,i*.45))),E&&($=Math.max($,i*.65)),mt&&($=Math.max($,i*.85)),st=Math.min(1,Math.max(0,($-24)/210))}const I=Qt[e];if(st>0||I>0){const u=v?14:x?16:st>I?11:N[t]?7.5:6.5,i=I+(st-I)*(1-Math.exp(-o*u));Qt[e]=i<.005?0:i}if(C||Q[t]===2&&r>=1.65&&r<2.95){Qt[e]=0;for(let u=0;u<ct;u+=1)pt[h+u]=U,dt[h+u]=ot}else if(Qt[e]>0||v||x||z||E||mt){const u=x?Aa:v?ka:Sa;pt[h]=U,dt[h]=ot;for(let i=1;i<ct;i+=1)pt[h+i]+=(pt[h+i-1]-pt[h+i])*u,dt[h+i]+=(dt[h+i-1]-dt[h+i])*u}else pt[h]=U,dt[h]=ot;Qt[e]>0&&(Qe=!0)}if(We.visible=Qe,Qe){let e=0;for(let t=0;t<ft;t+=1){const k=Qt[t];if(k<=0){const r=e+yt*6;for(;e<r;e+=1)St[e]=0;continue}const U=Kt[t],ot=B&&lt[U]&&!N[U],A=B&&Q[U]===2?Ke*.56:ot?Ke*.44:Ke*(1-gt[U]*.52),v=t*ct;for(let r=0;r<yt;r+=1){const C=pt[v+r],x=dt[v+r],z=pt[v+r+1],E=dt[v+r+1],mt=C-z,st=x-E,I=Math.hypot(mt,st);let u=0,i=0;I>.05&&(u=-st/I,i=mt/I);const $=1-r/yt,Fe=1-(r+1)/yt,Tt=A*$,rt=A*Fe,ut=C-u*Tt,it=x-i*Tt,Vt=C+u*Tt,qt=x+i*Tt,Te=z-u*rt,Ce=E-i*rt,Ze=z+u*rt,Le=E+i*rt,Ct=e*3;Y[Ct]=ut,Y[Ct+1]=it,Y[Ct+2]=0,St[e]=k,e+=1;const zt=e*3;Y[zt]=Vt,Y[zt+1]=qt,Y[zt+2]=0,St[e]=k,e+=1;const re=e*3;Y[re]=Te,Y[re+1]=Ce,Y[re+2]=0,St[e]=k,e+=1;const ie=e*3;Y[ie]=Vt,Y[ie+1]=qt,Y[ie+2]=0,St[e]=k,e+=1;const le=e*3;Y[le]=Ze,Y[le+1]=Le,Y[le+2]=0,St[e]=k,e+=1;const Ot=e*3;Y[Ot]=Te,Y[Ot+1]=Ce,Y[Ot+2]=0,St[e]=k,e+=1}}Xe.needsUpdate=!0,He.needsUpdate=!0}et.render(_t,jt),na||(na=!0,L==null||L()),Gt=window.requestAnimationFrame(la)},ca=()=>{Se||ye||!xe||Gt!==null||(Ut=null,Gt=window.requestAnimationFrame(la))},Je=()=>{Gt!==null&&(window.cancelAnimationFrame(Gt),Gt=null),Ut=null},da=a=>{const o=m.x,w=m.y,S=a.clientX,F=a.clientY,b=m.lastMoveTime>-5?Math.hypot(S-o,F-w):0;b>.5&&(m.vx=Math.max(-600,Math.min(600,(S-o)*18)),m.vy=Math.max(-600,Math.min(600,(F-w)*18))),m.x=S,m.y=F,m.hasPosition=!0,m.lastMoveTime=s;const M=window.scrollY||0;if(!m.inStage||M>90||b<1.5)return;const c=Math.min(At,bt),D=Math.max(38,c*.19),G=D*D;let V=0;for(let T=0;T<n;T+=1){const J=j[T];if(s<xt[T]+.85||s<Ht[T]+.4)continue;const Wt=T*3,nt=y[Wt]-S,Dt=y[Wt+1]-F;if(nt*nt+Dt*Dt>G||!J.lit&&J.seed>.28)continue;if(V>=14)break;V+=1;const Ft=J.seed*Math.PI*2+s*.9,$t=8+J.seed2*28;$e[T]=Math.cos(Ft)*$t,qe[T]=Math.sin(Ft)*$t,me[T]=s,xt[T]=s+.95+J.seed*.65,Et[T]+=m.vx*.22,ht[T]+=m.vy*.22}},ha=a=>{m.inStage=!0,m.hasPosition=!0,m.x=a.clientX,m.y=a.clientY},fa=()=>{m.inStage=!1},De=()=>{m.inStage=!1,m.hasPosition=!1},pa=a=>{if(a.pointerType==="mouse"&&a.button!==0)return;const o=a.clientX,w=a.clientY;m.x=o,m.y=w,m.inStage=!0,we[Oe]={x:o,y:w,time:s},Oe=(Oe+1)%3;const S=Math.min(At,bt),F=Math.max(120,S*.95);for(let b=0;b<n;b+=1){const M=j[b],c=b*3,D=y[c]-o,G=y[c+1]-w,V=Math.hypot(D,G),T=V>1?Math.atan2(G,D):M.seed*Math.PI*2,J=(M.seed2-.5)*.72,Wt=(M.seed-.5)*.32,nt=T+J+Wt,Dt=Math.max(.28,1-V/(F*1.45)),Ft=M.lit?1:.45,$t=(260+M.seed*480)*(.55+Dt*.95)*Ft;Et[b]+=Math.cos(nt)*$t,ht[b]+=Math.sin(nt)*$t-(25+M.seed2*55)*Ft,xt[b]=-10,Ht[b]=s+.65+M.seed*.55}},ma=()=>{xe=document.visibilityState!=="hidden",xe?ca():Je()},ua=a=>{a.preventDefault(),ye=!0,Je(),W==null||W()},va=new MutationObserver(()=>{_e=Ye()?1:0});va.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]});let ne=null;return typeof ResizeObserver=="function"&&(ne=new ResizeObserver(be),ne.observe(K)),window.addEventListener("resize",be,{passive:!0}),window.addEventListener("pointermove",da,{passive:!0}),window.addEventListener("blur",De),document.addEventListener("mouseleave",De),K.addEventListener("pointerenter",ha,{passive:!0}),K.addEventListener("pointerleave",fa,{passive:!0}),K.addEventListener("pointerdown",pa,{passive:!0}),document.addEventListener("visibilitychange",ma),X.addEventListener("webglcontextlost",ua),be(),ca(),()=>{Se=!0,Je(),va.disconnect(),ne==null||ne.disconnect(),window.removeEventListener("resize",be),window.removeEventListener("pointermove",da),window.removeEventListener("blur",De),document.removeEventListener("mouseleave",De),K.removeEventListener("pointerenter",ha),K.removeEventListener("pointerleave",fa),K.removeEventListener("pointerdown",pa),document.removeEventListener("visibilitychange",ma),X.removeEventListener("webglcontextlost",ua),at.dispose(),ta.dispose(),Zt.dispose(),aa.dispose(),et.dispose()}},[O,W,L]),typeof document>"u"?null:La.createPortal(Ca.jsx("canvas",{ref:_,"aria-hidden":"true",className:"pointer-events-none fixed inset-0 z-30 hidden h-full w-full md:block"}),document.body)};export{Na as default};
