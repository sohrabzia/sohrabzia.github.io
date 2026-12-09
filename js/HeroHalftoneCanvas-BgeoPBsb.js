import{r as Ca,j as Va}from"./index-AjWXNZHS.js";import{r as za}from"./index-Cpu84UCa.js";import{W as Ta,S as Oa,O as _a,B as Da,a as tt,D as Yt,b as Fa,V as ja,c as Na,M as Ja,P as Ka}from"./three.module-Npw_m3JR.js";const Qa=`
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
`,Za=`
  precision highp float;

  uniform float uDark;
  uniform float uRain;

  varying float vTrailT;
  varying float vEdge;
  varying float vGain;

  void main() {
    if (vGain <= 0.005) discard;

    // Delicate filament core + whisper-soft warm amber halo (or cool silver rain streak)
    float coreAcross = exp(-vEdge * vEdge * mix(8.0, 12.5, uRain));
    float glowAcross = exp(-vEdge * vEdge * mix(2.6, 4.2, uRain));
    float along = pow(clamp(vTrailT, 0.0, 1.0), mix(2.1, 1.35, uRain));

    float intensity = (coreAcross * 0.55 + glowAcross * 0.3) * along * vGain;
    if (intensity <= 0.005) discard;

    vec3 lightCol = vec3(0.522, 0.306, 0.133); // Flat #854E22 Ochre on light theme
    vec3 tailDarkTip = vec3(0.74, 0.36, 0.08);
    vec3 tailDarkMid = vec3(0.94, 0.62, 0.22);
    vec3 tailDarkHead = vec3(1.00, 0.90, 0.66);

    vec3 darkCol = mix(tailDarkTip, tailDarkMid, clamp(pow(vTrailT, 0.85), 0.0, 1.0));
    darkCol = mix(darkCol, tailDarkHead, clamp(pow(vTrailT, 2.6) * coreAcross, 0.0, 1.0));

    vec3 rainTail = vec3(0.56, 0.65, 0.74);
    vec3 rainHead = vec3(0.86, 0.92, 0.98);
    vec3 rainCol = mix(rainTail, rainHead, clamp(pow(vTrailT, 1.2), 0.0, 1.0));

    vec3 baseCol = mix(lightCol, darkCol, uDark);
    vec3 col = mix(baseCol, rainCol, uRain);
    float baseAlpha = clamp(intensity * mix(0.28, 0.4, uDark), 0.0, 0.42);
    float rainAlpha = clamp(intensity * 0.54, 0.0, 0.44);
    float alpha = mix(baseAlpha, rainAlpha, uRain);
    gl_FragColor = vec4(col, alpha);
  }
`,$a=`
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
`,qa=`
  precision highp float;

  uniform float uDark;
  uniform float uRain;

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
      // In footer rain mode, dissolve star dots/glints into cool misty raindrop tips
      float rainMask = clamp(vDarkSky * uRain, 0.0, 1.0);
      starCol = mix(starCol, vec3(0.84, 0.90, 0.97), rainMask);
      starAlpha *= 1.0 - rainMask * 0.92;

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

      // Ultra-fine distant background stars for natural night-sky depth (or faint mist specks in rain mode)
      float dustCore = exp(-r * r * 155.0);
      float dustHalo = exp(-r * r * 40.0);
      vec3 dustTint = naturalStarTint(vSeed2);
      vec3 dustCol = mix(dustTint, vec3(1.0, 0.99, 0.97), clamp(dustCore * 0.85 + vSparkle * 0.25, 0.0, 1.0));
      float dustAlpha = clamp(
        (dustCore * 0.84 + dustHalo * (0.14 + 0.12 * vSparkle)) * clamp(power, 0.0, 1.0),
        0.0,
        0.88
      );
      float dustRainMask = clamp(vDarkSky * uRain, 0.0, 1.0);
      dustCol = mix(dustCol, vec3(0.76, 0.83, 0.91), dustRainMask);
      dustAlpha *= 1.0 - dustRainMask * 0.78;

      vec3 col = mix(ledCol, dustCol, vStar);
      float alpha = mix(ledAlpha, dustAlpha, vStar);
      if (alpha <= 0.008) discard;

      gl_FragColor = vec4(col, alpha);
    }
  }
`,Ge=()=>typeof document<"u"&&document.documentElement.classList.contains("dark"),to=(J,P)=>{if(Math.abs(J)+Math.abs(P)>.84)return!1;const K=P>.072&&Math.abs(J)+P<.66,I=P<-.072&&Math.abs(J)-P<.66;return!K&&!I},eo=(J,P)=>{const O=Math.abs(J)+Math.abs(P)-.84,K=Math.max(.072-P,Math.abs(J)+P-.66),I=Math.max(P+.072,Math.abs(J)-P-.66);return Math.max(O,Math.max(-K,-I))},me=(J,P)=>{const O=Math.sin(J*127.1+P*311.7)*43758.5453123;return O-Math.floor(O)},ao=()=>{const P=[],O=[];for(let K=-15;K<=15;K+=1)for(let I=-15;I<=15;I+=1){const $=I/15,st=-K/15,jt=Math.hypot($,st);if(jt>1.03)continue;const Nt=to($,st),W=me(I+71,K+71),s=me(I*3.7+19,K*2.9+83),S=me(I*5.3+41,K*4.1+13),Xt=me(I*7.1+29,K*6.3+53),dt=me(I*9.3+61,K*7.7+37),ue=$*.48,ee=-st*.48,ae=.01+Xt*.98,Jt=6+s*74,Ht=!Nt&&dt<.34?1:0,kt=Math.pow(s,.88),It=ae,Bt=.028*(.45+kt*.65),ve=Math.min(.99,Math.max(.01,It+Bt+(S-.5)*.022)),X=S*.72+W*.32,V=Math.max(0,Math.min(1,(ee+.5)*.56))*.24+S*.14,oe=17+W*16,gt=4.6+s*2.4,_=1-Math.max(0,Math.min(1,(jt-.42)/.62)),ht=Nt?1:Math.exp(-Math.max(0,eo($,st))*6.5),ne=Math.min(1,_*(.45+.55*ht)),Kt={localX:ue,localY:ee,lit:Nt?1:0,isFooterDust:Ht,seed:W,seed2:s,seed3:S,spreadX:ae,spreadY:Jt,rainStartX:It,starX:ve,starYFrac:kt,starDelay:X,liftStart:V,stiffness:oe,damping:gt,boardFade:ne,nearLogo:ht};Nt?O.push(Kt):P.push(Kt)}return[...P,...O]},ro=({containerRef:J,onReady:P,onFailure:O})=>{const K=Ca.useRef(null);return Ca.useEffect(()=>{const I=K.current,$=J==null?void 0:J.current;if(!I||!$)return;let st;try{st=new Ta({canvas:I,alpha:!0,antialias:!1,powerPreference:"low-power"})}catch{try{st=new Ta({canvas:I,alpha:!0})}catch{O==null||O();return}}st.setClearColor(0,0);const jt=new Oa,Nt=new _a(-1,1,1,-1,0,1),W=ao(),s=W.length,S=new Float32Array(s*3),Xt=new Float32Array(s),dt=new Float32Array(s),ue=new Float32Array(s),ee=new Float32Array(s),ae=new Float32Array(s),Jt=new Float32Array(s),Ht=new Float32Array(s),kt=new Float32Array(s),It=new Float32Array(s),Bt=new Float32Array(s),ve=new Float32Array(s),X=new Float32Array(s),it=new Uint8Array(s),V=new Uint8Array(s),oe=new Uint8Array(s),gt=new Float32Array(s);gt.fill(-10);const _=new Uint8Array(s),ht=new Float32Array(s);ht.fill(-10);const ne=new Float32Array(s),Kt=new Float32Array(s),ge=new Float32Array(s);ge.fill(-10);const xe=new Float32Array(s);xe.fill(-10);const St=new Float32Array(s);St.fill(-10);const sa=new Float32Array(s),ia=new Float32Array(s);for(let o=0;o<s;o+=1)ue[o]=W[o].lit,ee[o]=W[o].seed,ae[o]=W[o].seed2,ve[o]=W[o].boardFade;const ft=16,At=ft-1,Qt=[];for(let o=0;o<s;o+=1)W[o].lit&&Qt.push(o);const xt=Qt.length,Mt=new Float32Array(xt*ft),pt=new Float32Array(xt*ft),Zt=new Float32Array(xt),Me=xt*At*6,H=new Float32Array(Me*3),Gt=new Float32Array(Me),Ut=new Float32Array(Me),bt=new Float32Array(Me),$t=new Da,Ue=new tt(H,3);Ue.setUsage(Yt);const We=new tt(bt,1);We.setUsage(Yt);let B=0;for(let o=0;o<xt;o+=1)for(let a=0;a<At;a+=1){const M=1-a/At,y=1-(a+1)/At;Gt[B]=M,Ut[B]=-1,B+=1,Gt[B]=M,Ut[B]=1,B+=1,Gt[B]=y,Ut[B]=-1,B+=1,Gt[B]=M,Ut[B]=1,B+=1,Gt[B]=y,Ut[B]=1,B+=1,Gt[B]=y,Ut[B]=-1,B+=1}$t.setAttribute("position",Ue),$t.setAttribute("aTrailT",new tt(Gt,1)),$t.setAttribute("aEdge",new tt(Ut,1)),$t.setAttribute("aGain",We);const rt=new Da,we=new tt(S,3);we.setUsage(Yt);const Ve=new tt(Jt,1);Ve.setUsage(Yt);const ze=new tt(Ht,1);ze.setUsage(Yt);const Oe=new tt(kt,1);Oe.setUsage(Yt);const _e=new tt(It,1);_e.setUsage(Yt);const je=new tt(Bt,1);je.setUsage(Yt),rt.setAttribute("position",we),rt.setAttribute("aIsLit",new tt(ue,1)),rt.setAttribute("aSeed",new tt(ee,1)),rt.setAttribute("aSeed2",new tt(ae,1)),rt.setAttribute("aPower",Ve),rt.setAttribute("aFlight",ze),rt.setAttribute("aStar",Oe),rt.setAttribute("aSparkle",_e),rt.setAttribute("aDarkSky",je),rt.setAttribute("aBoardFade",new tt(ve,1));const Ct={uViewport:{value:new ja(window.innerWidth,window.innerHeight)},uPointSize:{value:9.5},uDpr:{value:Math.min(window.devicePixelRatio||1,2)},uDark:{value:Ge()?1:0},uRain:{value:0}},ra=new Fa({vertexShader:$a,fragmentShader:qa,uniforms:Ct,transparent:!0,depthWrite:!1,depthTest:!1}),Ne={uViewport:Ct.uViewport,uDark:{value:Ge()?1:0},uRain:{value:0}},la=new Fa({vertexShader:Qa,fragmentShader:Za,uniforms:Ne,transparent:!0,depthWrite:!1,depthTest:!1,side:Na}),Je=new Ja($t,la);Je.frustumCulled=!1,jt.add(Je);const ca=new Ka(rt,ra);ca.frustumCulled=!1,jt.add(ca);let mt=Math.max(1,window.innerWidth),se=Math.max(1,window.innerHeight),Ke=0,Qe=0,Tt=320,Dt=300,da=!1;const p={x:0,y:0,vx:0,vy:0,inStage:!1,hasPosition:!1,lastMoveTime:-10},ye=[{x:0,y:0,time:-10},{x:0,y:0,time:-10},{x:0,y:0,time:-10}];let Ze=0,$e=Ge()?1:0,ke=$e,q=typeof document<"u"&&document.documentElement.dataset.footerRain==="true",Se=q?1:0,Wt=null,Ae=document.visibilityState!=="hidden",be=!1,Ce=!1,ha=!1,n=0,Vt=null,ie=null,re=null,A=!1,Te=-10,De=0,Fe=2.6,qe=0,ta=0,ea=window.scrollY||0;const fa=()=>{if((!ie||!ie.isConnected)&&(ie=document.querySelector('[data-footer-art="true"]')),!ie)return{visibleFraction:0,skyTop:0,footerTop:0,footerHeight:0};const o=ie.getBoundingClientRect(),a=o.height;if(a<=40)return{visibleFraction:0,skyTop:0,footerTop:o.top,footerHeight:0};const M=Math.max(0,o.top),y=Math.min(se,o.bottom),b=Math.max(0,y-M)/a;(!re||!re.isConnected)&&(re=document.querySelector('[data-footer-sky-anchor="top"]'));const k=re?re.getBoundingClientRect().bottom+8:o.top+a*.12,m=Math.max(o.top+10,k);return{visibleFraction:b,skyTop:m,footerTop:o.top,footerHeight:a}},pa=(o,a,M,y,D)=>{const k=Math.max(a+44,M+y*.63),m=Math.cos(D*(.18+o.seed*.16)+o.seed*21)*1.4,C=Math.sin(D*(.2+o.seed2*.18)+o.seed2*17)*1;return{x:o.starX*mt+m+qe,y:a+(k-a)*o.starYFrac+C+ta}},Ea=(o,a)=>{const y=Math.min(Tt,Dt)*.94,D=Ke+Tt*.5,b=Qe-a+Dt*.5;return{x:D+o.localX*y,y:b+o.localY*y}},Ee=()=>{if(Ce||be)return;mt=Math.max(1,window.innerWidth),se=Math.max(1,window.innerHeight);const o=Math.min(window.devicePixelRatio||1,2);st.setPixelRatio(o),st.setSize(mt,se,!1),Ct.uViewport.value.set(mt,se),Ct.uDpr.value=o;const a=$.getBoundingClientRect();if(a.width<10||a.height<10)return;const M=window.scrollY||0;Ke=a.left,Qe=a.top+M,Tt=Math.max(1,a.width),Dt=Math.max(1,a.height);const y=Math.min(Tt,Dt);if(Ct.uPointSize.value=Math.min(11.5,Math.max(7.8,y/31)),!da){const D=Math.min(1,Math.max(0,M/380)),b=fa(),k=b.visibleFraction>=.3&&b.footerHeight>40;k&&(A=!0,Te=-10,De=1),ea=M;for(let m=0;m<s;m+=1){const C=W[m],Q=Ea(C,M);if(k&&(C.lit||C.isFooterDust)){const j=pa(C,b.skyTop,b.footerTop,b.footerHeight,0);S[m*3]=j.x,S[m*3+1]=j.y,S[m*3+2]=0,X[m]=1,it[m]=1,V[m]=1,gt[m]=-10}else{const j=C.lit?Math.min(1,Math.max(0,(D-C.liftStart)/(1-C.liftStart))):0,F=j*j*(3-2*j);S[m*3]=Q.x+(C.spreadX*mt-Q.x)*F,S[m*3+1]=Q.y+(C.spreadY-Q.y)*F,S[m*3+2]=0}}for(let m=0;m<xt;m+=1){const C=Qt[m]*3,Q=S[C],j=S[C+1],F=m*ft;for(let N=0;N<ft;N+=1)Mt[F+N]=Q,pt[F+N]=j}we.needsUpdate=!0,da=!0}},ma=o=>{if(Ce||be||!Ae){Wt=null,Vt=null;return}Vt===null&&(Vt=o);const a=Math.min(.033,Math.max(.001,(o-Vt)/1e3));Vt=o,n+=a,ke+=($e-ke)*(1-Math.exp(-a*8)),Ct.uDark.value=ke;const M=window.scrollY||0,y=M-ea;ea=M;const D=Math.min(1,Math.max(0,M/380)),k=Math.min(Tt,Dt)*.94,m=k/30,C=Math.sin(n*.92)*.014,Q=Math.max(0,1-D*2.5),j=Ke+Tt*.5,F=Qe-M+Dt*.5;let N=0,Ft=0,et=0,Et=0;if(M>120||A){const e=fa();Et=e.visibleFraction,N=e.skyTop,Ft=e.footerTop,et=e.footerHeight}if(!A&&et>40&&Et>=.3?(A=!0,Te=n,it.fill(0),V.fill(0),gt.fill(-10),_.fill(0),ht.fill(-10),Fe=n+1.4):A&&Et<.22&&(A=!1,Te=n,it.fill(0),V.fill(0),gt.fill(-10),_.fill(0),ht.fill(-10)),A&&!q&&et>40&&n>=Fe){let e=0;for(let E=0;E<s;E+=1)_[E]>0&&(e+=1);const t=e<3&&Math.random()<.25?2:1;for(let E=0;E<t&&e<4;E+=1)for(let G=0;G<28;G+=1){const R=Qt[Math.floor(Math.random()*xt)],i=W[R];if(V[R]&&X[R]>.96&&_[R]===0&&i.starYFrac<.78){ht[R]=n,_[R]=2;const w=i.starX<.78&&(i.starX<.22||Math.random()<.55),u=115+Math.random()*95,h=w?.28+Math.random()*.28:Math.PI-(.28+Math.random()*.28);ne[R]=Math.cos(h)*u,Kt[R]=Math.sin(h)*u*.72,e+=1;break}}Fe=n+.75+Math.random()*1.05}const Lt=Math.max(0,n-Te);De+=((A?1:0)-De)*(1-Math.exp(-a*4.5)),Se+=((A&&q?1:0)-Se)*(1-Math.exp(-a*4.2)),Ne.uDark.value=Math.max(ke,De),Ne.uRain.value=Se,Ct.uRain.value=Se;const Aa=Math.max(0,N-24),La=Ft+et+28;oe.fill(0),p.vx*=Math.exp(-a*10),p.vy*=Math.exp(-a*10);const ba=1-Math.exp(-a*6.5),Pa=A&&p.hasPosition?Math.max(-1,Math.min(1,(p.x/Math.max(1,mt)-.5)*2))*4:0,Ra=A&&p.hasPosition?Math.max(-1,Math.min(1,(p.y/Math.max(1,se)-.5)*2))*2:0;qe+=(Pa-qe)*ba,ta+=(Ra-ta)*ba;for(let e=0;e<s;e+=1){const t=W[e],E=j+t.localX*k,G=F+t.localY*k,R=e*3;let i=S[R],w=S[R+1],u=Xt[e],h=dt[e],l=E,T=G,z=0,Y=0,ut=!1,vt=!1,at=!1,U=1,g=0,c=!1;const Z=t.lit||t.isFooterDust;if(t.lit){const v=Math.min(1,Math.max(0,(D-t.liftStart)/(1-t.liftStart)));z=v*v*(3-2*v);const f=Math.cos(n*(.24+t.seed*.22)+t.seed*18)*2.2*z,x=Math.sin(n*(.28+t.seed2*.24)+t.seed2*22)*1.4*z,r=t.spreadX*mt+f,d=t.spreadY+x,L=Math.sin(z*Math.PI),ot=Math.sin(n*1.1+t.seed*15)*18*L,nt=-(12+t.seed2*22)*L;l=E+(r-E)*z+ot,T=G+(d-G)*z+nt}else if(Q>0&&X[e]<.01){const v=n*.72+t.localX*4.4+t.localY*3.1,f=n*.54-t.localX*3.3+t.localY*4.7,x=((Math.sin(v)*.62+Math.cos(f)*.38)*m*.28+Math.cos(n*(.45+t.seed*.42)+t.seed*19.3)*m*.14+t.localX*k*C)*Q,r=((Math.cos(v*.92+.7)*.58+Math.sin(f*1.05)*.42)*m*.28+Math.sin(n*(.48+t.seed2*.44)+t.seed2*23.7)*m*.14+t.localY*k*C)*Q;l=E+x,T=G+r}if(Z){if(A){if(Lt>=t.starDelay&&(it[e]||(it[e]=1,!t.lit&&X[e]<.02&&(i=t.rainStartX*mt,w=-8-t.seed2*36,u=0,h=0),u=22+t.seed*20,h=130+t.seed2*140),et>40))if(q){vt=!0,V[e]=1,_[e]=0,X[e]=Math.min(1,X[e]+a*2.4),y!==0&&(w-=y);const f=(520+t.seed*460)*(t.lit?1:.68),x=-f*(.14+t.seed2*.055),r=1-Math.exp(-a*7.5);if(u+=(x-u)*r,h+=(f-h)*r,i+=u*a,w+=h*a,w>La||i<-36){const d=mt+180,L=(n*43*(.45+t.seed)+t.seed3*d)%d;i=(t.starX*d+L)%d-20,w=Aa-t.seed2*64,u=x,h=f,oe[e]=1}l=i,T=w}else{const f=pa(t,N,Ft,et,n);l=f.x,T=f.y;const x=85+t.seed2*50;if(!V[e]&&w>=T-x&&(V[e]=1,gt[e]=n),!V[e])ut=!0,X[e]=Math.min(.72,X[e]+a*2.1);else{if(X[e]=Math.min(1,X[e]+a*2.4),y!==0){const r=Math.min(1,(X[e]-.5)/.45);r>0&&(w-=y*r)}if(_[e]===2){const r=n-ht[e];if(r<.12){const d=r/.12;U=1+d*.35,g=d*.45}else if(r<1.2){const d=(r-.12)/1.08,L=1-Math.pow(1-d,1.85),ot=d*d*18,nt=l+ne[e]*L,yt=T+Kt[e]*L+ot;u=(nt-i)/a,h=(yt-w)/a,i=nt,w=yt,l=nt,T=yt,U=Math.pow(1-d,1.45)*1.25,g=Math.pow(1-d,2)*.42,c=!0}else if(r<1.65){U=0;const d=l+ne[e],L=T+Kt[e]+18;i=d,w=L,l=d,T=L,u=0,h=0,c=!0}else if(r<2.45)U=0,i=l,w=T,u=0,h=0;else if(r<3.85){const d=(r-2.45)/1.4;U=d*d*(3-2*d)}else _[e]=0}}}}else if(X[e]>0){const f=t.seed3*.24;if(Lt>=f){it[e]||(it[e]=1,u+=(t.seed-.5)*110,h-=90+t.seed2*95);const x=1.1+t.seed*.45;X[e]=Math.max(0,X[e]-a*x)}X[e]>.01&&(at=!0,t.lit||(l=t.rainStartX*mt,T=t.spreadY))}const v=X[e];Y=v*v*(3-2*v)}const Re=n-ge[e],Pt=Re<=0?0:Math.min(1,Re/(.65+t.seed2*.45)),lt=Pt*Pt*(3-2*Pt);let wt=0;if(D<.2&&lt>.7&&n<St[e]){const v=Math.max(.2,St[e]-xe[e]),f=n-xe[e],x=St[e]-n,r=Math.min(1,f/.14),d=Math.min(1,x/Math.min(.45,v*.4)),L=r*d;wt=L*L*(3-2*L);const ot=Math.cos(n*(1.8+t.seed*1.4)+t.seed*16)*6,nt=Math.sin(n*(1.6+t.seed2*1.5)+t.seed2*20)*6,yt=p.x+sa[e]+ot,pe=p.y+ia[e]+nt;l=l+(yt-l)*wt,T=T+(pe-T)*wt}if(!(c||vt))if(ut){const v=1400+t.seed*700,f=(t.lit?680:540)+t.seed*340,x=(l-i)*4.2-u*2.8,r=h<f?v:(f-h)*4;u+=x*a,h+=r*a}else{const v=.02+.98*lt,f=1-wt*.35;let x=t.stiffness*v*f,r=2.2+(t.damping-2.2)*(.25+.75*lt),d=0,L=0;if(A&&V[e])x=c?9.5:14.5+t.seed*7.5,r=c?4.4:7.4+t.seed2*1.9;else if(at){const Be=Math.sin(Y*Math.PI),Ua=6.8+t.seed*4.4,Wa=4.1+t.seed2*1.3;x=x+(Ua-x)*(.65+.35*Be),r=r+(Wa-r)*(.65+.35*Be),d=Math.sin(n*1.4+t.seed*18+w*.008)*85*Be,L=Math.cos(n*1.1+t.seed2*16)*28*Be}const ot=1-lt,nt=Math.cos(n*2.1+t.seed*19)*32*ot,yt=(Math.sin(n*1.9+t.seed2*23)*28-14)*ot,pe=(l-i)*x-u*r+nt+d,Ie=(T-w)*x-h*r+yt+L;u+=pe*a,h+=Ie*a}let ct=wt*.85;if(p.hasPosition&&lt>.35){const v=p.x-i,f=p.y-w,x=v*v+f*f,r=Math.max(115,k*.44);if(x<r*r){const d=Math.sqrt(x),L=1-d/r,ot=L*L;ct=Math.max(ct,ot);const nt=d>.5?v/d:0,yt=d>.5?f/d:0,pe=Math.min(1,Math.max(0,(d-14)/26)),Ie=(420+t.seed*160)*ot*pe*(t.lit?1:.65)*(1-wt*.5)*(1-Y*.88);u+=nt*Ie*a,h+=yt*Ie*a}}let zt=0;for(let v=0;v<3;v+=1){const f=n-ye[v].time;if(f>=0&&f<1.9){const x=i-ye[v].x,r=w-ye[v].y,d=Math.hypot(x,r),L=f*k*1.15,ot=Math.exp(-Math.pow((d-L)/(k*.16),2)),nt=Math.exp(-f*1.6);zt+=ot*nt}}!c&&!vt&&(i+=u*a,w+=h*a),t.lit&&D===0&&Y===0&&!p.inStage&&wt===0&&lt>=1&&Math.abs(l-i)<.08&&Math.abs(T-w)<.08&&Math.abs(u)<.2&&Math.abs(h)<.2&&(i=l,w=T,u=0,h=0),S[R]=i,S[R+1]=w,Xt[e]=u,dt[e]=h;const te=Math.min(.55,Math.hypot(u,h)*.0014),Ye=.88+t.seed*.22,Xe=.5+.5*Math.sin(t.localY*14-n*2.8+t.seed*1.9),na=.95+.05*Math.sin(n*(5.5+t.seed*6.5)+t.seed*24),He=Math.min(1,t.starYFrac/.14)*(1-Math.max(0,(t.starYFrac-.78)/.22)*.42),Rt=t.lit?Math.max(z,Y):Y,Ot=.5+.5*Math.sin(n*(.9+t.seed*1.6)+t.seed2*31.4),ce=Math.sin(n*(1.35+t.seed*1.85)+t.seed2*41.3),de=Math.sin(n*(2.15+t.seed2*2.35)+t.seed3*19.7),he=Math.max(0,ce*de),_t=n-gt[e],Ga=V[e]&&_t>=0&&_t<1.4?Math.exp(-_t*2.9)*(.45+t.seed*.35):0,fe=Rt>.02&&U>.01?Math.min(1,(Math.pow(he,3.1)*(.58+t.seed*.72)+Ga+g+ct*.65)*Rt*Math.min(1,U)):0;if(t.lit){const v=(.95+Xe*.16)*Ye*na+ct*.45+zt*.8+te,f=.44+Ot*.34+fe*.62+ct*.35,x=(.42+Ot*.34+fe*.62+ct*.35)*(.55+.45*He)*U,r=f+(x-f)*Y;Jt[e]=v+(r-v)*Rt,Ht[e]=z,kt[e]=Rt,It[e]=fe,Bt[e]=Y}else if(t.isFooterDust&&Y>.002){const f=t.nearLogo*.26+ct*.65+zt*.72+te*.35,x=(.26+Ot*.28+fe*.42+ct*.25)*(.45+.55*He)*U;Jt[e]=f+(x-f)*Y,Ht[e]=Math.min(1,D*2.8),kt[e]=Y,It[e]=fe*.65,Bt[e]=Y}else{const v=t.nearLogo*.26;Jt[e]=v+ct*.65+zt*.72+te*.35,Ht[e]=Math.min(1,D*2.8),kt[e]=0,It[e]=0,Bt[e]=0}}we.needsUpdate=!0,Ve.needsUpdate=!0,ze.needsUpdate=!0,Oe.needsUpdate=!0,_e.needsUpdate=!0,je.needsUpdate=!0;const Pe=Math.min(2.1,Math.max(1.3,Ct.uPointSize.value*.2)),Ya=1-Math.exp(-a*42),Xa=1-Math.exp(-a*23),Ha=1-Math.exp(-a*29),Ia=1-Math.exp(-a*11.5),Ba=D>.004;let oa=!1;for(let e=0;e<xt;e+=1){const t=Qt[e],E=t*3,G=S[E],R=S[E+1],i=e*ft,w=Bt[t];if(y!==0&&A&&V[t]){const g=q?1:Math.min(1,(X[t]-.5)/.45);if(g>0)for(let c=0;c<ft;c+=1)pt[i+c]-=y*g}const u=A&&q&&et>40&&it[t],h=A&&!q&&it[t]&&!V[t],l=_[t]===2?n-ht[t]:-1,T=A&&!q&&_[t]===2&&l>=0&&l<.12,z=A&&!q&&_[t]===2&&l>=.12&&l<1.24,Y=(Ba||Ht[t]>.004)&&w<.94&&!h&&!u,ut=!A&&w>.015,vt=n<St[t]+.65;let at=0;if(u){const g=Math.max(0,dt[t]),c=Math.min(1,Math.max(0,(R-Aa)/68)),Z=.42+W[t].seed*.58;at=Math.min(1,Math.max(0,(g-90)/340))*c*Z}else if(h){const g=Math.max(0,dt[t]);at=Math.min(1,Math.max(0,(g-85)/360))}else if(z){const g=Math.min(1,Math.max(0,(l-.12)/1.12)),c=Math.min(1,g/.16),Z=Math.pow(1-g,1.35);at=Math.min(.86,c*Z*.9)}else if(Y||ut||vt){const g=Math.max(0,-dt[t]),c=Math.hypot(Xt[t],dt[t]);let Z=0;Y&&(Z=Math.max(Z,Math.max(g*1.1,c*.45))),ut&&(Z=Math.max(Z,c*.65)),vt&&(Z=Math.max(Z,c*.85)),at=Math.min(1,Math.max(0,(Z-24)/210))}const U=Zt[e];if(at>0||U>0){const g=u?15:h?14:z?16:at>U?11:V[t]?7.5:6.5,c=U+(at-U)*(1-Math.exp(-a*g));Zt[e]=c<.005?0:c}if(oe[t]||T||_[t]===2&&l>=1.65&&l<2.45){Zt[e]=0;for(let g=0;g<ft;g+=1)Mt[i+g]=G,pt[i+g]=R}else if(Zt[e]>0||u||h||z||Y||ut||vt){const g=u?Ha:z?Ia:h?Xa:Ya;Mt[i]=G,pt[i]=R;for(let c=1;c<ft;c+=1)Mt[i+c]+=(Mt[i+c-1]-Mt[i+c])*g,pt[i+c]+=(pt[i+c-1]-pt[i+c])*g}else Mt[i]=G,pt[i]=R;Zt[e]>0&&(oa=!0)}if(Je.visible=oa,oa){let e=0;for(let t=0;t<xt;t+=1){const E=Zt[t];if(E<=0){const l=e+At*6;for(;e<l;e+=1)bt[e]=0;continue}const G=Qt[t],R=A&&q&&it[G],i=A&&!q&&it[G]&&!V[G],w=A&&!q&&_[G]===2,u=R?Pe*(.3+W[G].seed*.24):w?Pe*.56:i?Pe*.44:Pe*(1-kt[G]*.52),h=t*ft;for(let l=0;l<At;l+=1){const T=Mt[h+l],z=pt[h+l],Y=Mt[h+l+1],ut=pt[h+l+1],vt=T-Y,at=z-ut,U=Math.hypot(vt,at);let g=0,c=0;U>.05&&(g=-at/U,c=vt/U);const Z=1-l/At,Re=1-(l+1)/At,Pt=u*Z,lt=u*Re,wt=T-g*Pt,ct=z-c*Pt,zt=T+g*Pt,te=z+c*Pt,Ye=Y-g*lt,Xe=ut-c*lt,na=Y+g*lt,He=ut+c*lt,Rt=e*3;H[Rt]=wt,H[Rt+1]=ct,H[Rt+2]=0,bt[e]=E,e+=1;const Ot=e*3;H[Ot]=zt,H[Ot+1]=te,H[Ot+2]=0,bt[e]=E,e+=1;const ce=e*3;H[ce]=Ye,H[ce+1]=Xe,H[ce+2]=0,bt[e]=E,e+=1;const de=e*3;H[de]=zt,H[de+1]=te,H[de+2]=0,bt[e]=E,e+=1;const he=e*3;H[he]=na,H[he+1]=He,H[he+2]=0,bt[e]=E,e+=1;const _t=e*3;H[_t]=Ye,H[_t+1]=Xe,H[_t+2]=0,bt[e]=E,e+=1}}Ue.needsUpdate=!0,We.needsUpdate=!0}st.render(jt,Nt),ha||(ha=!0,P==null||P()),Wt=window.requestAnimationFrame(ma)},ua=()=>{Ce||be||!Ae||Wt!==null||(Vt=null,Wt=window.requestAnimationFrame(ma))},aa=()=>{Wt!==null&&(window.cancelAnimationFrame(Wt),Wt=null),Vt=null},va=o=>{const a=p.x,M=p.y,y=o.clientX,D=o.clientY,b=p.lastMoveTime>-5?Math.hypot(y-a,D-M):0;b>.5&&(p.vx=Math.max(-600,Math.min(600,(y-a)*18)),p.vy=Math.max(-600,Math.min(600,(D-M)*18))),p.x=y,p.y=D,p.hasPosition=!0,p.lastMoveTime=n;const k=window.scrollY||0;if(!p.inStage||k>90||b<1.5)return;const m=Math.min(Tt,Dt),C=Math.max(38,m*.19),Q=C*C;let j=0;for(let F=0;F<s;F+=1){const N=W[F];if(n<St[F]+.85||n<ge[F]+.4)continue;const Ft=F*3,et=S[Ft]-y,Et=S[Ft+1]-D;if(et*et+Et*Et>Q||!N.lit&&N.seed>.28)continue;if(j>=14)break;j+=1;const Lt=N.seed*Math.PI*2+n*.9,qt=8+N.seed2*28;sa[F]=Math.cos(Lt)*qt,ia[F]=Math.sin(Lt)*qt,xe[F]=n,St[F]=n+.95+N.seed*.65,Xt[F]+=p.vx*.22,dt[F]+=p.vy*.22}},ga=o=>{p.inStage=!0,p.hasPosition=!0,p.x=o.clientX,p.y=o.clientY},xa=()=>{p.inStage=!1},Le=()=>{p.inStage=!1,p.hasPosition=!1},Ma=o=>{if(o.pointerType==="mouse"&&o.button!==0)return;const a=o.clientX,M=o.clientY;p.x=a,p.y=M,p.inStage=!0,ye[Ze]={x:a,y:M,time:n},Ze=(Ze+1)%3;const y=Math.min(Tt,Dt),D=Math.max(120,y*.95);for(let b=0;b<s;b+=1){const k=W[b],m=b*3,C=S[m]-a,Q=S[m+1]-M,j=Math.hypot(C,Q),F=j>1?Math.atan2(Q,C):k.seed*Math.PI*2,N=(k.seed2-.5)*.72,Ft=(k.seed-.5)*.32,et=F+N+Ft,Et=Math.max(.28,1-j/(D*1.45)),Lt=k.lit?1:.45,qt=(260+k.seed*480)*(.55+Et*.95)*Lt;Xt[b]+=Math.cos(et)*qt,dt[b]+=Math.sin(et)*qt-(25+k.seed2*55)*Lt,St[b]=-10,ge[b]=n+.65+k.seed*.55}},wa=()=>{Ae=document.visibilityState!=="hidden",Ae?ua():aa()},ya=o=>{o.preventDefault(),be=!0,aa(),O==null||O()},ka=o=>{var M;const a=!!((M=o==null?void 0:o.detail)!=null&&M.isRain);a!==q&&(q=a,_.fill(0),ht.fill(-10),!a&&A&&(V.fill(1),gt.fill(n),Fe=n+1.4))},Sa=new MutationObserver(()=>{$e=Ge()?1:0});Sa.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]});let le=null;return typeof ResizeObserver=="function"&&(le=new ResizeObserver(Ee),le.observe($)),window.addEventListener("footer-rain-change",ka),window.addEventListener("resize",Ee,{passive:!0}),window.addEventListener("pointermove",va,{passive:!0}),window.addEventListener("blur",Le),document.addEventListener("mouseleave",Le),$.addEventListener("pointerenter",ga,{passive:!0}),$.addEventListener("pointerleave",xa,{passive:!0}),$.addEventListener("pointerdown",Ma,{passive:!0}),document.addEventListener("visibilitychange",wa),I.addEventListener("webglcontextlost",ya),Ee(),ua(),()=>{Ce=!0,aa(),Sa.disconnect(),le==null||le.disconnect(),window.removeEventListener("footer-rain-change",ka),window.removeEventListener("resize",Ee),window.removeEventListener("pointermove",va),window.removeEventListener("blur",Le),document.removeEventListener("mouseleave",Le),$.removeEventListener("pointerenter",ga),$.removeEventListener("pointerleave",xa),$.removeEventListener("pointerdown",Ma),document.removeEventListener("visibilitychange",wa),I.removeEventListener("webglcontextlost",ya),rt.dispose(),ra.dispose(),$t.dispose(),la.dispose(),st.dispose()}},[J,O,P]),typeof document>"u"?null:za.createPortal(Va.jsx("canvas",{ref:K,"aria-hidden":"true",className:"pointer-events-none fixed inset-0 z-20 hidden h-full w-full md:block"}),document.body)};export{ro as default};
