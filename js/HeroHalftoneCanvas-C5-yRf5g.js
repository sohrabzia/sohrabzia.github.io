import{r as Ta,j as Va}from"./index-CMk0XmuQ.js";import{r as Oa}from"./index-CCUNRcAZ.js";import{W as Da,S as _a,O as ja,B as Fa,a as tt,D as Yt,b as Ea,V as Na,c as Ja,M as Ka,P as Qa}from"./three.module-Npw_m3JR.js";const Za=`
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
`,$a=`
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
`,qa=`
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
  uniform float uStarSize;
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
    float ledSize = uPointSize * ledMul;
    float starSize = uStarSize * targetStarMul;
    gl_PointSize = max(2.0, mix(ledSize, starSize, aStar)) * uDpr;
  }
`,to=`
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
`,Ge=()=>typeof document<"u"&&document.documentElement.classList.contains("dark"),eo=(J,P)=>{if(Math.abs(J)+Math.abs(P)>.84)return!1;const K=P>.072&&Math.abs(J)+P<.66,I=P<-.072&&Math.abs(J)-P<.66;return!K&&!I},ao=(J,P)=>{const O=Math.abs(J)+Math.abs(P)-.84,K=Math.max(.072-P,Math.abs(J)+P-.66),I=Math.max(P+.072,Math.abs(J)-P-.66);return Math.max(O,Math.max(-K,-I))},me=(J,P)=>{const O=Math.sin(J*127.1+P*311.7)*43758.5453123;return O-Math.floor(O)},oo=()=>{const P=[],O=[];for(let K=-15;K<=15;K+=1)for(let I=-15;I<=15;I+=1){const $=I/15,st=-K/15,jt=Math.hypot($,st);if(jt>1.03)continue;const Nt=eo($,st),W=me(I+71,K+71),s=me(I*3.7+19,K*2.9+83),k=me(I*5.3+41,K*4.1+13),Xt=me(I*7.1+29,K*6.3+53),ht=me(I*9.3+61,K*7.7+37),ue=$*.48,te=-st*.48,ee=.01+Xt*.98,Jt=6+s*74,Ht=!Nt&&ht<.34?1:0,kt=Math.pow(s,.88),It=ee,Bt=.028*(.45+kt*.65),ve=Math.min(.99,Math.max(.01,It+Bt+(k-.5)*.022)),X=k*.72+W*.32,z=Math.max(0,Math.min(1,(te+.5)*.56))*.24+k*.14,ae=17+W*16,gt=4.6+s*2.4,_=1-Math.max(0,Math.min(1,(jt-.42)/.62)),ft=Nt?1:Math.exp(-Math.max(0,ao($,st))*6.5),oe=Math.min(1,_*(.45+.55*ft)),Kt={localX:ue,localY:te,lit:Nt?1:0,isFooterDust:Ht,seed:W,seed2:s,seed3:k,spreadX:ee,spreadY:Jt,rainStartX:It,starX:ve,starYFrac:kt,starDelay:X,liftStart:z,stiffness:ae,damping:gt,boardFade:oe,nearLogo:ft};Nt?O.push(Kt):P.push(Kt)}return[...P,...O]},ro=({containerRef:J,onReady:P,onFailure:O})=>{const K=Ta.useRef(null);return Ta.useEffect(()=>{const I=K.current,$=J==null?void 0:J.current;if(!I||!$)return;let st;try{st=new Da({canvas:I,alpha:!0,antialias:!1,powerPreference:"low-power"})}catch{try{st=new Da({canvas:I,alpha:!0})}catch{O==null||O();return}}st.setClearColor(0,0);const jt=new _a,Nt=new ja(-1,1,1,-1,0,1),W=oo(),s=W.length,k=new Float32Array(s*3),Xt=new Float32Array(s),ht=new Float32Array(s),ue=new Float32Array(s),te=new Float32Array(s),ee=new Float32Array(s),Jt=new Float32Array(s),Ht=new Float32Array(s),kt=new Float32Array(s),It=new Float32Array(s),Bt=new Float32Array(s),ve=new Float32Array(s),X=new Float32Array(s),it=new Uint8Array(s),z=new Uint8Array(s),ae=new Uint8Array(s),gt=new Float32Array(s);gt.fill(-10);const _=new Uint8Array(s),ft=new Float32Array(s);ft.fill(-10);const oe=new Float32Array(s),Kt=new Float32Array(s),ge=new Float32Array(s);ge.fill(-10);const xe=new Float32Array(s);xe.fill(-10);const At=new Float32Array(s);At.fill(-10);const ia=new Float32Array(s),ra=new Float32Array(s);for(let o=0;o<s;o+=1)ue[o]=W[o].lit,te[o]=W[o].seed,ee[o]=W[o].seed2,ve[o]=W[o].boardFade;const pt=16,bt=pt-1,Qt=[];for(let o=0;o<s;o+=1)W[o].lit&&Qt.push(o);const xt=Qt.length,Mt=new Float32Array(xt*pt),mt=new Float32Array(xt*pt),Zt=new Float32Array(xt),Me=xt*bt*6,H=new Float32Array(Me*3),Gt=new Float32Array(Me),Ut=new Float32Array(Me),Ct=new Float32Array(Me),$t=new Fa,Ue=new tt(H,3);Ue.setUsage(Yt);const We=new tt(Ct,1);We.setUsage(Yt);let B=0;for(let o=0;o<xt;o+=1)for(let a=0;a<bt;a+=1){const M=1-a/bt,w=1-(a+1)/bt;Gt[B]=M,Ut[B]=-1,B+=1,Gt[B]=M,Ut[B]=1,B+=1,Gt[B]=w,Ut[B]=-1,B+=1,Gt[B]=M,Ut[B]=1,B+=1,Gt[B]=w,Ut[B]=1,B+=1,Gt[B]=w,Ut[B]=-1,B+=1}$t.setAttribute("position",Ue),$t.setAttribute("aTrailT",new tt(Gt,1)),$t.setAttribute("aEdge",new tt(Ut,1)),$t.setAttribute("aGain",We);const rt=new Fa,we=new tt(k,3);we.setUsage(Yt);const ze=new tt(Jt,1);ze.setUsage(Yt);const Ve=new tt(Ht,1);Ve.setUsage(Yt);const Oe=new tt(kt,1);Oe.setUsage(Yt);const _e=new tt(It,1);_e.setUsage(Yt);const je=new tt(Bt,1);je.setUsage(Yt),rt.setAttribute("position",we),rt.setAttribute("aIsLit",new tt(ue,1)),rt.setAttribute("aSeed",new tt(te,1)),rt.setAttribute("aSeed2",new tt(ee,1)),rt.setAttribute("aPower",ze),rt.setAttribute("aFlight",Ve),rt.setAttribute("aStar",Oe),rt.setAttribute("aSparkle",_e),rt.setAttribute("aDarkSky",je),rt.setAttribute("aBoardFade",new tt(ve,1));const wt={uViewport:{value:new Na(window.innerWidth,window.innerHeight)},uPointSize:{value:9.5},uStarSize:{value:9.5},uDpr:{value:Math.min(window.devicePixelRatio||1,2)},uDark:{value:Ge()?1:0},uRain:{value:0}},la=new Ea({vertexShader:qa,fragmentShader:to,uniforms:wt,transparent:!0,depthWrite:!1,depthTest:!1}),Ne={uViewport:wt.uViewport,uDark:{value:Ge()?1:0},uRain:{value:0}},ca=new Ea({vertexShader:Za,fragmentShader:$a,uniforms:Ne,transparent:!0,depthWrite:!1,depthTest:!1,side:Ja}),Je=new Ka($t,ca);Je.frustumCulled=!1,jt.add(Je);const da=new Qa(rt,la);da.frustumCulled=!1,jt.add(da);let lt=Math.max(1,window.innerWidth),ne=Math.max(1,window.innerHeight),Ke=0,Qe=0,Tt=320,Dt=300,ha=!1;const p={x:0,y:0,vx:0,vy:0,inStage:!1,hasPosition:!1,lastMoveTime:-10},ye=[{x:0,y:0,time:-10},{x:0,y:0,time:-10},{x:0,y:0,time:-10}];let Ze=0,$e=Ge()?1:0,Se=$e,q=typeof document<"u"&&document.documentElement.dataset.footerRain==="true",ke=q?1:0,Wt=null,Ae=document.visibilityState!=="hidden",be=!1,Ce=!1,fa=!1,n=0,zt=null,se=null,ie=null,A=!1,Te=-10,De=0,Fe=2.6,qe=0,ta=0,ea=window.scrollY||0;const pa=()=>{if((!se||!se.isConnected)&&(se=document.querySelector('[data-footer-art="true"]')),!se)return{visibleFraction:0,skyTop:0,footerTop:0,footerHeight:0};const o=se.getBoundingClientRect(),a=o.height;if(a<=40)return{visibleFraction:0,skyTop:0,footerTop:o.top,footerHeight:0};const M=Math.max(0,o.top),w=Math.min(ne,o.bottom),b=Math.max(0,w-M)/a;(!ie||!ie.isConnected)&&(ie=document.querySelector('[data-footer-sky-anchor="top"]'));const S=ie?ie.getBoundingClientRect().bottom+8:o.top+a*.12,m=Math.max(o.top+10,S);return{visibleFraction:b,skyTop:m,footerTop:o.top,footerHeight:a}},ma=(o,a,M,w,D)=>{const S=Math.max(a+44,M+w*.63),m=Math.cos(D*(.18+o.seed*.16)+o.seed*21)*1.4,C=Math.sin(D*(.2+o.seed2*.18)+o.seed2*17)*1;return{x:o.starX*lt+m+qe,y:a+(S-a)*o.starYFrac+C+ta}},La=(o,a)=>{const w=Math.min(Tt,Dt)*.94,D=Ke+Tt*.5,b=Qe-a+Dt*.5;return{x:D+o.localX*w,y:b+o.localY*w}},Ee=()=>{if(Ce||be)return;lt=Math.max(1,window.innerWidth),ne=Math.max(1,window.innerHeight);const o=Math.min(window.devicePixelRatio||1,2);st.setPixelRatio(o),st.setSize(lt,ne,!1),wt.uViewport.value.set(lt,ne),wt.uDpr.value=o;const a=$.getBoundingClientRect();if(a.width<10||a.height<10)return;const M=window.scrollY||0;Ke=a.left,Qe=a.top+M,Tt=Math.max(1,a.width),Dt=Math.max(1,a.height);const w=Math.min(Tt,Dt);if(wt.uPointSize.value=Math.min(11.5,Math.max(3.1,w/31)),wt.uStarSize.value=Math.min(11.5,Math.max(7.2,Math.max(w/31,lt/95))),!ha){const D=Math.min(1,Math.max(0,M/380)),b=pa(),S=b.visibleFraction>=.3&&b.footerHeight>40;S&&(A=!0,Te=-10,De=1),ea=M;for(let m=0;m<s;m+=1){const C=W[m],Q=La(C,M);if(S&&(C.lit||C.isFooterDust)){const j=ma(C,b.skyTop,b.footerTop,b.footerHeight,0);k[m*3]=j.x,k[m*3+1]=j.y,k[m*3+2]=0,X[m]=1,it[m]=1,z[m]=1,gt[m]=-10}else{const j=C.lit?Math.min(1,Math.max(0,(D-C.liftStart)/(1-C.liftStart))):0,F=j*j*(3-2*j);k[m*3]=Q.x+(C.spreadX*lt-Q.x)*F,k[m*3+1]=Q.y+(C.spreadY-Q.y)*F,k[m*3+2]=0}}for(let m=0;m<xt;m+=1){const C=Qt[m]*3,Q=k[C],j=k[C+1],F=m*pt;for(let N=0;N<pt;N+=1)Mt[F+N]=Q,mt[F+N]=j}we.needsUpdate=!0,ha=!0}},ua=o=>{if(Ce||be||!Ae){Wt=null,zt=null;return}zt===null&&(zt=o);const a=Math.min(.033,Math.max(.001,(o-zt)/1e3));zt=o,n+=a,Se+=($e-Se)*(1-Math.exp(-a*8)),wt.uDark.value=Se;const M=window.scrollY||0,w=M-ea;ea=M;const D=Math.min(1,Math.max(0,M/380)),S=Math.min(Tt,Dt)*.94,m=S/30,C=Math.sin(n*.92)*.014,Q=Math.max(0,1-D*2.5),j=Ke+Tt*.5,F=Qe-M+Dt*.5;let N=0,Ft=0,et=0,Et=0;if(M>120||A){const e=pa();Et=e.visibleFraction,N=e.skyTop,Ft=e.footerTop,et=e.footerHeight}if(!A&&et>40&&Et>=.3?(A=!0,Te=n,it.fill(0),z.fill(0),gt.fill(-10),_.fill(0),ft.fill(-10),Fe=n+1.4):A&&Et<.22&&(A=!1,Te=n,it.fill(0),z.fill(0),gt.fill(-10),_.fill(0),ft.fill(-10)),A&&!q&&et>40&&n>=Fe){let e=0;for(let E=0;E<s;E+=1)_[E]>0&&(e+=1);const t=e<3&&Math.random()<.25?2:1;for(let E=0;E<t&&e<4;E+=1)for(let G=0;G<28;G+=1){const R=Qt[Math.floor(Math.random()*xt)],i=W[R];if(z[R]&&X[R]>.96&&_[R]===0&&i.starYFrac<.78){ft[R]=n,_[R]=2;const y=i.starX<.78&&(i.starX<.22||Math.random()<.55),u=115+Math.random()*95,h=y?.28+Math.random()*.28:Math.PI-(.28+Math.random()*.28);oe[R]=Math.cos(h)*u,Kt[R]=Math.sin(h)*u*.72,e+=1;break}}Fe=n+.75+Math.random()*1.05}const Lt=Math.max(0,n-Te);De+=((A?1:0)-De)*(1-Math.exp(-a*4.5)),ke+=((A&&q?1:0)-ke)*(1-Math.exp(-a*4.2)),Ne.uDark.value=Math.max(Se,De),Ne.uRain.value=ke,wt.uRain.value=ke;const ba=Math.max(0,N-24),Pa=Ft+et+28;ae.fill(0),p.vx*=Math.exp(-a*10),p.vy*=Math.exp(-a*10);const Ca=1-Math.exp(-a*6.5),Ra=A&&p.hasPosition?Math.max(-1,Math.min(1,(p.x/Math.max(1,lt)-.5)*2))*4:0,Ya=A&&p.hasPosition?Math.max(-1,Math.min(1,(p.y/Math.max(1,ne)-.5)*2))*2:0;qe+=(Ra-qe)*Ca,ta+=(Ya-ta)*Ca;for(let e=0;e<s;e+=1){const t=W[e],E=j+t.localX*S,G=F+t.localY*S,R=e*3;let i=k[R],y=k[R+1],u=Xt[e],h=ht[e],l=E,T=G,V=0,Y=0,ut=!1,vt=!1,at=!1,U=1,g=0,c=!1;const Z=t.lit||t.isFooterDust;if(t.lit){const v=Math.min(1,Math.max(0,(D-t.liftStart)/(1-t.liftStart)));V=v*v*(3-2*v);const f=Math.cos(n*(.24+t.seed*.22)+t.seed*18)*2.2*V,x=Math.sin(n*(.28+t.seed2*.24)+t.seed2*22)*1.4*V,r=t.spreadX*lt+f,d=t.spreadY+x,L=Math.sin(V*Math.PI),ot=Math.sin(n*1.1+t.seed*15)*18*L,nt=-(12+t.seed2*22)*L;l=E+(r-E)*V+ot,T=G+(d-G)*V+nt}else if(Q>0&&X[e]<.01){const v=n*.72+t.localX*4.4+t.localY*3.1,f=n*.54-t.localX*3.3+t.localY*4.7,x=((Math.sin(v)*.62+Math.cos(f)*.38)*m*.28+Math.cos(n*(.45+t.seed*.42)+t.seed*19.3)*m*.14+t.localX*S*C)*Q,r=((Math.cos(v*.92+.7)*.58+Math.sin(f*1.05)*.42)*m*.28+Math.sin(n*(.48+t.seed2*.44)+t.seed2*23.7)*m*.14+t.localY*S*C)*Q;l=E+x,T=G+r}if(Z){if(A){if(Lt>=t.starDelay&&(it[e]||(it[e]=1,!t.lit&&X[e]<.02&&(i=t.rainStartX*lt,y=-8-t.seed2*36,u=0,h=0),u=22+t.seed*20,h=130+t.seed2*140),et>40))if(q){vt=!0,z[e]=1,_[e]=0,X[e]=Math.min(1,X[e]+a*2.4),w!==0&&(y-=w);const f=(520+t.seed*460)*(t.lit?1:.68),x=-f*(.14+t.seed2*.055),r=1-Math.exp(-a*7.5);if(u+=(x-u)*r,h+=(f-h)*r,i+=u*a,y+=h*a,y>Pa||i<-36){const d=lt+180,L=(n*43*(.45+t.seed)+t.seed3*d)%d;i=(t.starX*d+L)%d-20,y=ba-t.seed2*64,u=x,h=f,ae[e]=1}l=i,T=y}else{const f=ma(t,N,Ft,et,n);l=f.x,T=f.y;const x=85+t.seed2*50;if(!z[e]&&y>=T-x&&(z[e]=1,gt[e]=n),!z[e])ut=!0,X[e]=Math.min(.72,X[e]+a*2.1);else{if(X[e]=Math.min(1,X[e]+a*2.4),w!==0){const r=Math.min(1,(X[e]-.5)/.45);r>0&&(y-=w*r)}if(_[e]===2){const r=n-ft[e];if(r<.12){const d=r/.12;U=1+d*.35,g=d*.45}else if(r<1.2){const d=(r-.12)/1.08,L=1-Math.pow(1-d,1.85),ot=d*d*18,nt=l+oe[e]*L,St=T+Kt[e]*L+ot;u=(nt-i)/a,h=(St-y)/a,i=nt,y=St,l=nt,T=St,U=Math.pow(1-d,1.45)*1.25,g=Math.pow(1-d,2)*.42,c=!0}else if(r<1.65){U=0;const d=l+oe[e],L=T+Kt[e]+18;i=d,y=L,l=d,T=L,u=0,h=0,c=!0}else if(r<2.45)U=0,i=l,y=T,u=0,h=0;else if(r<3.85){const d=(r-2.45)/1.4;U=d*d*(3-2*d)}else _[e]=0}}}}else if(X[e]>0){const f=t.seed3*.24;if(Lt>=f){it[e]||(it[e]=1,u+=(t.seed-.5)*110,h-=90+t.seed2*95);const x=1.1+t.seed*.45;X[e]=Math.max(0,X[e]-a*x)}X[e]>.01&&(at=!0,t.lit||(l=t.rainStartX*lt,T=t.spreadY))}const v=X[e];Y=v*v*(3-2*v)}const Re=n-ge[e],Pt=Re<=0?0:Math.min(1,Re/(.65+t.seed2*.45)),ct=Pt*Pt*(3-2*Pt);let yt=0;if(D<.2&&ct>.7&&n<At[e]){const v=Math.max(.2,At[e]-xe[e]),f=n-xe[e],x=At[e]-n,r=Math.min(1,f/.14),d=Math.min(1,x/Math.min(.45,v*.4)),L=r*d;yt=L*L*(3-2*L);const ot=Math.cos(n*(1.8+t.seed*1.4)+t.seed*16)*6,nt=Math.sin(n*(1.6+t.seed2*1.5)+t.seed2*20)*6,St=p.x+ia[e]+ot,pe=p.y+ra[e]+nt;l=l+(St-l)*yt,T=T+(pe-T)*yt}if(!(c||vt))if(ut){const v=1400+t.seed*700,f=(t.lit?680:540)+t.seed*340,x=(l-i)*4.2-u*2.8,r=h<f?v:(f-h)*4;u+=x*a,h+=r*a}else{const v=.02+.98*ct,f=1-yt*.35;let x=t.stiffness*v*f,r=2.2+(t.damping-2.2)*(.25+.75*ct),d=0,L=0;if(A&&z[e])x=c?9.5:14.5+t.seed*7.5,r=c?4.4:7.4+t.seed2*1.9;else if(at){const Be=Math.sin(Y*Math.PI),Wa=6.8+t.seed*4.4,za=4.1+t.seed2*1.3;x=x+(Wa-x)*(.65+.35*Be),r=r+(za-r)*(.65+.35*Be),d=Math.sin(n*1.4+t.seed*18+y*.008)*85*Be,L=Math.cos(n*1.1+t.seed2*16)*28*Be}const ot=1-ct,nt=Math.cos(n*2.1+t.seed*19)*32*ot,St=(Math.sin(n*1.9+t.seed2*23)*28-14)*ot,pe=(l-i)*x-u*r+nt+d,Ie=(T-y)*x-h*r+St+L;u+=pe*a,h+=Ie*a}let dt=yt*.85;if(p.hasPosition&&ct>.35){const v=p.x-i,f=p.y-y,x=v*v+f*f,r=Math.max(115,S*.44);if(x<r*r){const d=Math.sqrt(x),L=1-d/r,ot=L*L;dt=Math.max(dt,ot);const nt=d>.5?v/d:0,St=d>.5?f/d:0,pe=Math.min(1,Math.max(0,(d-14)/26)),Ie=(420+t.seed*160)*ot*pe*(t.lit?1:.65)*(1-yt*.5)*(1-Y*.88);u+=nt*Ie*a,h+=St*Ie*a}}let Vt=0;for(let v=0;v<3;v+=1){const f=n-ye[v].time;if(f>=0&&f<1.9){const x=i-ye[v].x,r=y-ye[v].y,d=Math.hypot(x,r),L=f*S*1.15,ot=Math.exp(-Math.pow((d-L)/(S*.16),2)),nt=Math.exp(-f*1.6);Vt+=ot*nt}}!c&&!vt&&(i+=u*a,y+=h*a),t.lit&&D===0&&Y===0&&!p.inStage&&yt===0&&ct>=1&&Math.abs(l-i)<.08&&Math.abs(T-y)<.08&&Math.abs(u)<.2&&Math.abs(h)<.2&&(i=l,y=T,u=0,h=0),k[R]=i,k[R+1]=y,Xt[e]=u,ht[e]=h;const qt=Math.min(.55,Math.hypot(u,h)*.0014),Ye=.88+t.seed*.22,Xe=.5+.5*Math.sin(t.localY*14-n*2.8+t.seed*1.9),sa=.95+.05*Math.sin(n*(5.5+t.seed*6.5)+t.seed*24),He=Math.min(1,t.starYFrac/.14)*(1-Math.max(0,(t.starYFrac-.78)/.22)*.42),Rt=t.lit?Math.max(V,Y):Y,Ot=.5+.5*Math.sin(n*(.9+t.seed*1.6)+t.seed2*31.4),ce=Math.sin(n*(1.35+t.seed*1.85)+t.seed2*41.3),de=Math.sin(n*(2.15+t.seed2*2.35)+t.seed3*19.7),he=Math.max(0,ce*de),_t=n-gt[e],Ua=z[e]&&_t>=0&&_t<1.4?Math.exp(-_t*2.9)*(.45+t.seed*.35):0,fe=Rt>.02&&U>.01?Math.min(1,(Math.pow(he,3.1)*(.58+t.seed*.72)+Ua+g+dt*.65)*Rt*Math.min(1,U)):0;if(t.lit){const v=(.95+Xe*.16)*Ye*sa+dt*.45+Vt*.8+qt,f=.44+Ot*.34+fe*.62+dt*.35,x=(.42+Ot*.34+fe*.62+dt*.35)*(.55+.45*He)*U,r=f+(x-f)*Y;Jt[e]=v+(r-v)*Rt,Ht[e]=V,kt[e]=Rt,It[e]=fe,Bt[e]=Y}else if(t.isFooterDust&&Y>.002){const f=t.nearLogo*.26+dt*.65+Vt*.72+qt*.35,x=(.26+Ot*.28+fe*.42+dt*.25)*(.45+.55*He)*U;Jt[e]=f+(x-f)*Y,Ht[e]=Math.min(1,D*2.8),kt[e]=Y,It[e]=fe*.65,Bt[e]=Y}else{const v=t.nearLogo*.26;Jt[e]=v+dt*.65+Vt*.72+qt*.35,Ht[e]=Math.min(1,D*2.8),kt[e]=0,It[e]=0,Bt[e]=0}}we.needsUpdate=!0,ze.needsUpdate=!0,Ve.needsUpdate=!0,Oe.needsUpdate=!0,_e.needsUpdate=!0,je.needsUpdate=!0;const Pe=Math.min(2.1,Math.max(1.3,wt.uPointSize.value*.2)),Xa=1-Math.exp(-a*42),Ha=1-Math.exp(-a*23),Ia=1-Math.exp(-a*29),Ba=1-Math.exp(-a*11.5),Ga=D>.004;let na=!1;for(let e=0;e<xt;e+=1){const t=Qt[e],E=t*3,G=k[E],R=k[E+1],i=e*pt,y=Bt[t];if(w!==0&&A&&z[t]){const g=q?1:Math.min(1,(X[t]-.5)/.45);if(g>0)for(let c=0;c<pt;c+=1)mt[i+c]-=w*g}const u=A&&q&&et>40&&it[t],h=A&&!q&&it[t]&&!z[t],l=_[t]===2?n-ft[t]:-1,T=A&&!q&&_[t]===2&&l>=0&&l<.12,V=A&&!q&&_[t]===2&&l>=.12&&l<1.24,Y=(Ga||Ht[t]>.004)&&y<.94&&!h&&!u,ut=!A&&y>.015,vt=n<At[t]+.65;let at=0;if(u){const g=Math.max(0,ht[t]),c=Math.min(1,Math.max(0,(R-ba)/68)),Z=.42+W[t].seed*.58;at=Math.min(1,Math.max(0,(g-90)/340))*c*Z}else if(h){const g=Math.max(0,ht[t]);at=Math.min(1,Math.max(0,(g-85)/360))}else if(V){const g=Math.min(1,Math.max(0,(l-.12)/1.12)),c=Math.min(1,g/.16),Z=Math.pow(1-g,1.35);at=Math.min(.86,c*Z*.9)}else if(Y||ut||vt){const g=Math.max(0,-ht[t]),c=Math.hypot(Xt[t],ht[t]);let Z=0;Y&&(Z=Math.max(Z,Math.max(g*1.1,c*.45))),ut&&(Z=Math.max(Z,c*.65)),vt&&(Z=Math.max(Z,c*.85)),at=Math.min(1,Math.max(0,(Z-24)/210))}const U=Zt[e];if(at>0||U>0){const g=u?15:h?14:V?16:at>U?11:z[t]?7.5:6.5,c=U+(at-U)*(1-Math.exp(-a*g));Zt[e]=c<.005?0:c}if(ae[t]||T||_[t]===2&&l>=1.65&&l<2.45){Zt[e]=0;for(let g=0;g<pt;g+=1)Mt[i+g]=G,mt[i+g]=R}else if(Zt[e]>0||u||h||V||Y||ut||vt){const g=u?Ia:V?Ba:h?Ha:Xa;Mt[i]=G,mt[i]=R;for(let c=1;c<pt;c+=1)Mt[i+c]+=(Mt[i+c-1]-Mt[i+c])*g,mt[i+c]+=(mt[i+c-1]-mt[i+c])*g}else Mt[i]=G,mt[i]=R;Zt[e]>0&&(na=!0)}if(Je.visible=na,na){let e=0;for(let t=0;t<xt;t+=1){const E=Zt[t];if(E<=0){const l=e+bt*6;for(;e<l;e+=1)Ct[e]=0;continue}const G=Qt[t],R=A&&q&&it[G],i=A&&!q&&it[G]&&!z[G],y=A&&!q&&_[G]===2,u=R?Pe*(.3+W[G].seed*.24):y?Pe*.56:i?Pe*.44:Pe*(1-kt[G]*.52),h=t*pt;for(let l=0;l<bt;l+=1){const T=Mt[h+l],V=mt[h+l],Y=Mt[h+l+1],ut=mt[h+l+1],vt=T-Y,at=V-ut,U=Math.hypot(vt,at);let g=0,c=0;U>.05&&(g=-at/U,c=vt/U);const Z=1-l/bt,Re=1-(l+1)/bt,Pt=u*Z,ct=u*Re,yt=T-g*Pt,dt=V-c*Pt,Vt=T+g*Pt,qt=V+c*Pt,Ye=Y-g*ct,Xe=ut-c*ct,sa=Y+g*ct,He=ut+c*ct,Rt=e*3;H[Rt]=yt,H[Rt+1]=dt,H[Rt+2]=0,Ct[e]=E,e+=1;const Ot=e*3;H[Ot]=Vt,H[Ot+1]=qt,H[Ot+2]=0,Ct[e]=E,e+=1;const ce=e*3;H[ce]=Ye,H[ce+1]=Xe,H[ce+2]=0,Ct[e]=E,e+=1;const de=e*3;H[de]=Vt,H[de+1]=qt,H[de+2]=0,Ct[e]=E,e+=1;const he=e*3;H[he]=sa,H[he+1]=He,H[he+2]=0,Ct[e]=E,e+=1;const _t=e*3;H[_t]=Ye,H[_t+1]=Xe,H[_t+2]=0,Ct[e]=E,e+=1}}Ue.needsUpdate=!0,We.needsUpdate=!0}st.render(jt,Nt),fa||(fa=!0,P==null||P()),Wt=window.requestAnimationFrame(ua)},va=()=>{Ce||be||!Ae||Wt!==null||(zt=null,Wt=window.requestAnimationFrame(ua))},aa=()=>{Wt!==null&&(window.cancelAnimationFrame(Wt),Wt=null),zt=null},ga=o=>{const a=p.x,M=p.y,w=o.clientX,D=o.clientY,b=p.lastMoveTime>-5?Math.hypot(w-a,D-M):0;b>.5&&(p.vx=Math.max(-600,Math.min(600,(w-a)*18)),p.vy=Math.max(-600,Math.min(600,(D-M)*18))),p.x=w,p.y=D,p.hasPosition=!0,p.lastMoveTime=n;const S=window.scrollY||0;if(!p.inStage||S>90||b<1.5)return;const m=Math.min(Tt,Dt),C=Math.max(38,m*.19),Q=C*C;let j=0;for(let F=0;F<s;F+=1){const N=W[F];if(n<At[F]+.85||n<ge[F]+.4)continue;const Ft=F*3,et=k[Ft]-w,Et=k[Ft+1]-D;if(et*et+Et*Et>Q||!N.lit&&N.seed>.28)continue;if(j>=14)break;j+=1;const Lt=N.seed*Math.PI*2+n*.9,le=8+N.seed2*28;ia[F]=Math.cos(Lt)*le,ra[F]=Math.sin(Lt)*le,xe[F]=n,At[F]=n+.95+N.seed*.65,Xt[F]+=p.vx*.22,ht[F]+=p.vy*.22}},xa=o=>{p.inStage=!0,p.hasPosition=!0,p.x=o.clientX,p.y=o.clientY},Ma=()=>{p.inStage=!1},Le=()=>{p.inStage=!1,p.hasPosition=!1},wa=o=>{if(o.pointerType==="mouse"&&o.button!==0)return;const a=o.clientX,M=o.clientY;p.x=a,p.y=M,p.inStage=!0,ye[Ze]={x:a,y:M,time:n},Ze=(Ze+1)%3;const w=Math.min(Tt,Dt),D=Math.max(120,w*.95);for(let b=0;b<s;b+=1){const S=W[b],m=b*3,C=k[m]-a,Q=k[m+1]-M,j=Math.hypot(C,Q),F=j>1?Math.atan2(Q,C):S.seed*Math.PI*2,N=(S.seed2-.5)*.72,Ft=(S.seed-.5)*.32,et=F+N+Ft,Et=Math.max(.28,1-j/(D*1.45)),Lt=S.lit?1:.45,le=.45+.55*Math.min(1,w/260),oa=(260+S.seed*480)*(.55+Et*.95)*Lt*le;Xt[b]+=Math.cos(et)*oa,ht[b]+=Math.sin(et)*oa-(25+S.seed2*55)*Lt,At[b]=-10,ge[b]=n+.65+S.seed*.55}},ya=()=>{Ae=document.visibilityState!=="hidden",Ae?va():aa()},Sa=o=>{o.preventDefault(),be=!0,aa(),O==null||O()},ka=o=>{var M;const a=!!((M=o==null?void 0:o.detail)!=null&&M.isRain);a!==q&&(q=a,_.fill(0),ft.fill(-10),!a&&A&&(z.fill(1),gt.fill(n),Fe=n+1.4))},Aa=new MutationObserver(()=>{$e=Ge()?1:0});Aa.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]});let re=null;return typeof ResizeObserver=="function"&&(re=new ResizeObserver(Ee),re.observe($)),window.addEventListener("footer-rain-change",ka),window.addEventListener("resize",Ee,{passive:!0}),window.addEventListener("pointermove",ga,{passive:!0}),window.addEventListener("blur",Le),document.addEventListener("mouseleave",Le),$.addEventListener("pointerenter",xa,{passive:!0}),$.addEventListener("pointerleave",Ma,{passive:!0}),$.addEventListener("pointerdown",wa,{passive:!0}),document.addEventListener("visibilitychange",ya),I.addEventListener("webglcontextlost",Sa),Ee(),va(),()=>{Ce=!0,aa(),Aa.disconnect(),re==null||re.disconnect(),window.removeEventListener("footer-rain-change",ka),window.removeEventListener("resize",Ee),window.removeEventListener("pointermove",ga),window.removeEventListener("blur",Le),document.removeEventListener("mouseleave",Le),$.removeEventListener("pointerenter",xa),$.removeEventListener("pointerleave",Ma),$.removeEventListener("pointerdown",wa),document.removeEventListener("visibilitychange",ya),I.removeEventListener("webglcontextlost",Sa),rt.dispose(),la.dispose(),$t.dispose(),ca.dispose(),st.dispose()}},[J,O,P]),typeof document>"u"?null:Oa.createPortal(Va.jsx("canvas",{ref:K,"aria-hidden":"true",className:"pointer-events-none fixed inset-0 z-20 block h-full w-full"}),document.body)};export{ro as default};
