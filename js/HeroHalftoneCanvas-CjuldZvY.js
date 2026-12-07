import{r as da,j as xa}from"./index-C8vhKUPE.js";import{r as Ma}from"./index-D199nkPe.js";import{W as ya,S as Sa,O as ka,B as ha,a as K,D as bt,b as pa,V as ba,c as Aa,M as Ca,P as Ta}from"./three.module-Npw_m3JR.js";const Da=`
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
`,Fa=`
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
`,La=`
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
`,Ea=`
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
`,Le=()=>typeof document<"u"&&document.documentElement.classList.contains("dark"),Pa=(B,b)=>{if(Math.abs(B)+Math.abs(b)>.84)return!1;const G=b>.072&&Math.abs(B)+b<.66,P=b<-.072&&Math.abs(B)-b<.66;return!G&&!P},Ya=(B,b)=>{const R=Math.abs(B)+Math.abs(b)-.84,G=Math.max(.072-b,Math.abs(B)+b-.66),P=Math.max(b+.072,Math.abs(B)-b-.66);return Math.max(R,Math.max(-G,-P))},ce=(B,b)=>{const R=Math.sin(B*127.1+b*311.7)*43758.5453123;return R-Math.floor(R)},Ha=()=>{const b=[],R=[];for(let G=-15;G<=15;G+=1)for(let P=-15;P<=15;P+=1){const O=P/15,q=-G/15,Xt=Math.hypot(O,q);if(Xt>1.03)continue;const It=Pa(O,q),_=ce(P+71,G+71),n=ce(P*3.7+19,G*2.9+83),v=ce(P*5.3+41,G*4.1+13),At=ce(P*7.1+29,G*6.3+53),nt=ce(P*9.3+61,G*7.7+37),de=O*.48,_t=-q*.48,jt=.01+At*.98,Bt=6+n*74,Ct=!It&&nt<.34?1:0,dt=Math.pow(n,.88),Tt=jt,Dt=.028*(.45+dt*.65),he=Math.min(.99,Math.max(.01,Tt+Dt+(v-.5)*.022)),X=v*.72+_*.32,j=Math.max(0,Math.min(1,(_t+.5)*.56))*.24+v*.14,ht=17+_*16,Gt=4.6+n*2.4,Ut=1-Math.max(0,Math.min(1,(Xt-.42)/.62)),tt=It?1:Math.exp(-Math.max(0,Ya(O,q))*6.5),pe=Math.min(1,Ut*(.45+.55*tt)),Nt={localX:de,localY:_t,lit:It?1:0,isFooterDust:Ct,seed:_,seed2:n,seed3:v,spreadX:jt,spreadY:Bt,rainStartX:Tt,starX:he,starYFrac:dt,starDelay:X,liftStart:j,stiffness:ht,damping:Gt,boardFade:pe,nearLogo:tt};It?R.push(Nt):b.push(Nt)}return[...b,...R]},Ba=({containerRef:B,onReady:b,onFailure:R})=>{const G=da.useRef(null);return da.useEffect(()=>{const P=G.current,O=B==null?void 0:B.current;if(!P||!O)return;let q;try{q=new ya({canvas:P,alpha:!0,antialias:!1,powerPreference:"low-power"})}catch{R==null||R();return}q.setClearColor(0,0);const Xt=new Sa,It=new ka(-1,1,1,-1,0,1),_=Ha(),n=_.length,v=new Float32Array(n*3),At=new Float32Array(n),nt=new Float32Array(n),de=new Float32Array(n),_t=new Float32Array(n),jt=new Float32Array(n),Bt=new Float32Array(n),Ct=new Float32Array(n),dt=new Float32Array(n),Tt=new Float32Array(n),Dt=new Float32Array(n),he=new Float32Array(n),X=new Float32Array(n),ot=new Uint8Array(n),j=new Uint8Array(n),ht=new Float32Array(n);ht.fill(-10);const Gt=new Float32Array(n);Gt.fill(-10);const Ut=new Float32Array(n);Ut.fill(-10);const tt=new Float32Array(n);tt.fill(-10);const pe=new Float32Array(n),Nt=new Float32Array(n);for(let a=0;a<n;a+=1)de[a]=_[a].lit,_t[a]=_[a].seed,jt[a]=_[a].seed2,he[a]=_[a].boardFade;const rt=16,pt=rt-1,Jt=[];for(let a=0;a<n;a+=1)_[a].lit&&Jt.push(a);const ft=Jt.length,mt=new Float32Array(ft*rt),it=new Float32Array(ft*rt),Kt=new Float32Array(ft),fe=ft*pt*6,C=new Float32Array(fe*3),Ft=new Float32Array(fe),Lt=new Float32Array(fe),ut=new Float32Array(fe),Wt=new ha,Ee=new K(C,3);Ee.setUsage(bt);const Pe=new K(ut,1);Pe.setUsage(bt);let L=0;for(let a=0;a<ft;a+=1)for(let o=0;o<pt;o+=1){const p=1-o/pt,g=1-(o+1)/pt;Ft[L]=p,Lt[L]=-1,L+=1,Ft[L]=p,Lt[L]=1,L+=1,Ft[L]=g,Lt[L]=-1,L+=1,Ft[L]=p,Lt[L]=1,L+=1,Ft[L]=g,Lt[L]=1,L+=1,Ft[L]=g,Lt[L]=-1,L+=1}Wt.setAttribute("position",Ee),Wt.setAttribute("aTrailT",new K(Ft,1)),Wt.setAttribute("aEdge",new K(Lt,1)),Wt.setAttribute("aGain",Pe);const Z=new ha,me=new K(v,3);me.setUsage(bt);const Ye=new K(Bt,1);Ye.setUsage(bt);const He=new K(Ct,1);He.setUsage(bt);const Re=new K(dt,1);Re.setUsage(bt);const Xe=new K(Tt,1);Xe.setUsage(bt);const Ie=new K(Dt,1);Ie.setUsage(bt),Z.setAttribute("position",me),Z.setAttribute("aIsLit",new K(de,1)),Z.setAttribute("aSeed",new K(_t,1)),Z.setAttribute("aSeed2",new K(jt,1)),Z.setAttribute("aPower",Ye),Z.setAttribute("aFlight",He),Z.setAttribute("aStar",Re),Z.setAttribute("aSparkle",Xe),Z.setAttribute("aDarkSky",Ie),Z.setAttribute("aBoardFade",new K(he,1));const Et={uViewport:{value:new ba(window.innerWidth,window.innerHeight)},uPointSize:{value:9.5},uDpr:{value:Math.min(window.devicePixelRatio||1,2)},uDark:{value:Le()?1:0}},je=new pa({vertexShader:La,fragmentShader:Ea,uniforms:Et,transparent:!0,depthWrite:!1,depthTest:!1}),Ne={uViewport:Et.uViewport,uDark:{value:Le()?1:0}},Je=new pa({vertexShader:Da,fragmentShader:Fa,uniforms:Ne,transparent:!0,depthWrite:!1,depthTest:!1,side:Aa}),Be=new Ca(Wt,Je);Be.frustumCulled=!1,Xt.add(Be);const Ke=new Ta(Z,je);Ke.frustumCulled=!1,Xt.add(Ke);let vt=Math.max(1,window.innerWidth),ue=Math.max(1,window.innerHeight),Ge=0,Ue=0,gt=320,wt=300,Qe=!1;const c={x:0,y:0,vx:0,vy:0,inStage:!1,hasPosition:!1,lastMoveTime:-10},ve=[{x:0,y:0,time:-10},{x:0,y:0,time:-10},{x:0,y:0,time:-10}];let We=0,Ve=Le()?1:0,ge=Ve,Pt=null,we=document.visibilityState!=="hidden",xe=!1,Me=!1,Ze=!1,s=0,Yt=null,Qt=null,Zt=null,Q=!1,ye=-10,Se=0,ze=window.scrollY||0;const $e=()=>{if((!Qt||!Qt.isConnected)&&(Qt=document.querySelector('[data-footer-art="true"]')),!Qt)return{visibleFraction:0,skyTop:0,footerTop:0,footerHeight:0};const a=Qt.getBoundingClientRect(),o=a.height;if(o<=40)return{visibleFraction:0,skyTop:0,footerTop:a.top,footerHeight:0};const p=Math.max(0,a.top),g=Math.min(ue,a.bottom),x=Math.max(0,g-p)/o;(!Zt||!Zt.isConnected)&&(Zt=document.querySelector('[data-footer-sky-anchor="top"]'));const m=Zt?Zt.getBoundingClientRect().bottom+8:a.top+o*.12,r=Math.max(a.top+10,m);return{visibleFraction:x,skyTop:r,footerTop:a.top,footerHeight:o}},qe=(a,o,p,g,y)=>{const m=.6-(a.starX>.2&&a.starX<.48?Math.sin((a.starX-.2)/.28*Math.PI):0)*.16,r=Math.max(o+44,p+g*m),M=Math.cos(y*(.18+a.seed*.16)+a.seed*21)*1.4,Y=Math.sin(y*(.2+a.seed2*.18)+a.seed2*17)*1;return{x:a.starX*vt+M,y:o+(r-o)*a.starYFrac+Y}},fa=(a,o)=>{const g=Math.min(gt,wt)*.94,y=Ge+gt*.5,x=Ue-o+wt*.5;return{x:y+a.localX*g,y:x+a.localY*g}},ke=()=>{if(Me||xe)return;vt=Math.max(1,window.innerWidth),ue=Math.max(1,window.innerHeight);const a=Math.min(window.devicePixelRatio||1,2);q.setPixelRatio(a),q.setSize(vt,ue,!1),Et.uViewport.value.set(vt,ue),Et.uDpr.value=a;const o=O.getBoundingClientRect(),p=window.scrollY||0;Ge=o.left,Ue=o.top+p,gt=Math.max(1,o.width),wt=Math.max(1,o.height);const g=Math.min(gt,wt);if(Et.uPointSize.value=Math.min(11.5,Math.max(7.8,g/31)),!Qe){const y=Math.min(1,Math.max(0,p/380)),x=$e(),m=x.visibleFraction>=.3&&x.footerHeight>40;m&&(Q=!0,ye=-10,Se=1),ze=p;for(let r=0;r<n;r+=1){const M=_[r],Y=fa(M,p);if(m&&(M.lit||M.isFooterDust)){const I=qe(M,x.skyTop,x.footerTop,x.footerHeight,0);v[r*3]=I.x,v[r*3+1]=I.y,v[r*3+2]=0,X[r]=1,ot[r]=1,j[r]=1,ht[r]=-10}else{const I=M.lit?Math.min(1,Math.max(0,(y-M.liftStart)/(1-M.liftStart))):0,S=I*I*(3-2*I);v[r*3]=Y.x+(M.spreadX*vt-Y.x)*S,v[r*3+1]=Y.y+(M.spreadY-Y.y)*S,v[r*3+2]=0}}for(let r=0;r<ft;r+=1){const M=Jt[r]*3,Y=v[M],I=v[M+1],S=r*rt;for(let U=0;U<rt;U+=1)mt[S+U]=Y,it[S+U]=I}me.needsUpdate=!0,Qe=!0}},ta=a=>{if(Me||xe||!we){Pt=null,Yt=null;return}Yt===null&&(Yt=a);const o=Math.min(.033,Math.max(.001,(a-Yt)/1e3));Yt=a,s+=o,ge+=(Ve-ge)*(1-Math.exp(-o*8)),Et.uDark.value=ge;const p=window.scrollY||0,g=p-ze;ze=p;const y=Math.min(1,Math.max(0,p/380)),m=Math.min(gt,wt)*.94,r=m/30,M=Math.sin(s*.92)*.014,Y=Math.max(0,1-y*2.5),I=Ge+gt*.5,S=Ue-p+wt*.5;let U=0,Ht=0,st=0,xt=0;if(p>120||Q){const e=$e();xt=e.visibleFraction,U=e.skyTop,Ht=e.footerTop,st=e.footerHeight}!Q&&st>40&&xt>=.3?(Q=!0,ye=s,ot.fill(0),j.fill(0),ht.fill(-10)):Q&&xt<.22&&(Q=!1,ye=s,ot.fill(0),j.fill(0),ht.fill(-10));const Mt=Math.max(0,s-ye);Se+=((Q?1:0)-Se)*(1-Math.exp(-o*4.5)),Ne.uDark.value=Math.max(ge,Se*.78),c.vx*=Math.exp(-o*10),c.vy*=Math.exp(-o*10);for(let e=0;e<n;e+=1){const t=_[e],W=I+t.localX*m,et=S+t.localY*m,yt=e*3;let w=v[yt],T=v[yt+1],d=At[e],k=nt[e],D=W,F=et,E=0,A=0,H=!1,f=!1;const V=t.lit||t.isFooterDust;if(t.lit){const i=Math.min(1,Math.max(0,(y-t.liftStart)/(1-t.liftStart)));E=i*i*(3-2*i);const l=Math.cos(s*(.24+t.seed*.22)+t.seed*18)*2.2*E,h=Math.sin(s*(.28+t.seed2*.24)+t.seed2*22)*1.4*E,u=t.spreadX*vt+l,z=t.spreadY+h,J=Math.sin(E*Math.PI),at=Math.sin(s*1.1+t.seed*15)*18*J,ct=-(12+t.seed2*22)*J;D=W+(u-W)*E+at,F=et+(z-et)*E+ct}else if(Y>0&&X[e]<.01){const i=s*.72+t.localX*4.4+t.localY*3.1,l=s*.54-t.localX*3.3+t.localY*4.7,h=((Math.sin(i)*.62+Math.cos(l)*.38)*r*.28+Math.cos(s*(.45+t.seed*.42)+t.seed*19.3)*r*.14+t.localX*m*M)*Y,u=((Math.cos(i*.92+.7)*.58+Math.sin(l*1.05)*.42)*r*.28+Math.sin(s*(.48+t.seed2*.44)+t.seed2*23.7)*r*.14+t.localY*m*M)*Y;D=W+h,F=et+u}if(V){if(Q){if(Mt>=t.starDelay&&(ot[e]||(ot[e]=1,!t.lit&&X[e]<.02&&(w=t.rainStartX*vt,T=-8-t.seed2*36,d=0,k=0),d=22+t.seed*20,k=130+t.seed2*140),st>40)){const l=qe(t,U,Ht,st,s);D=l.x,F=l.y;const h=85+t.seed2*50;if(!j[e]&&T>=F-h&&(j[e]=1,ht[e]=s),!j[e])H=!0,X[e]=Math.min(.72,X[e]+o*2.1);else if(X[e]=Math.min(1,X[e]+o*2.4),g!==0){const u=Math.min(1,(X[e]-.5)/.45);u>0&&(T-=g*u)}}}else if(X[e]>0){const l=t.seed3*.24;if(Mt>=l){ot[e]||(ot[e]=1,d+=(t.seed-.5)*110,k-=90+t.seed2*95);const h=1.1+t.seed*.45;X[e]=Math.max(0,X[e]-o*h)}X[e]>.01&&(f=!0,t.lit||(D=t.rainStartX*vt,F=t.spreadY))}const i=X[e];A=i*i*(3-2*i)}const St=s-Gt[e],qt=St<=0?0:Math.min(1,St/(.65+t.seed2*.45)),kt=qt*qt*(3-2*qt);let $=0;if(y<.2&&kt>.7&&s<tt[e]){const i=Math.max(.2,tt[e]-Ut[e]),l=s-Ut[e],h=tt[e]-s,u=Math.min(1,l/.14),z=Math.min(1,h/Math.min(.45,i*.4)),J=u*z;$=J*J*(3-2*J);const at=Math.cos(s*(1.8+t.seed*1.4)+t.seed*16)*6,ct=Math.sin(s*(1.6+t.seed2*1.5)+t.seed2*20)*6,ie=c.x+pe[e]+at,le=c.y+Nt[e]+ct;D=D+(ie-D)*$,F=F+(le-F)*$}if(H){const i=1400+t.seed*700,l=(t.lit?680:540)+t.seed*340,h=(D-w)*4.2-d*2.8,u=k<l?i:(l-k)*4;d+=h*o,k+=u*o}else{const i=.02+.98*kt,l=1-$*.35;let h=t.stiffness*i*l,u=2.2+(t.damping-2.2)*(.25+.75*kt),z=0,J=0;if(Q&&j[e])h=14.5+t.seed*7.5,u=7.4+t.seed2*1.9;else if(f){const Fe=Math.sin(A*Math.PI),ga=6.8+t.seed*4.4,wa=4.1+t.seed2*1.3;h=h+(ga-h)*(.65+.35*Fe),u=u+(wa-u)*(.65+.35*Fe),z=Math.sin(s*1.4+t.seed*18+T*.008)*85*Fe,J=Math.cos(s*1.1+t.seed2*16)*28*Fe}const at=1-kt,ct=Math.cos(s*2.1+t.seed*19)*32*at,ie=(Math.sin(s*1.9+t.seed2*23)*28-14)*at,le=(D-w)*h-d*u+ct+z,De=(F-T)*h-k*u+ie+J;d+=le*o,k+=De*o}let N=$*.85;if(c.hasPosition&&kt>.35){const i=c.x-w,l=c.y-T,h=i*i+l*l,u=Math.max(115,m*.44);if(h<u*u){const z=Math.sqrt(h),J=1-z/u,at=J*J;N=Math.max(N,at);const ct=z>.5?i/z:0,ie=z>.5?l/z:0,le=Math.min(1,Math.max(0,(z-14)/26)),De=(420+t.seed*160)*at*le*(t.lit?1:.65)*(1-$*.5)*(1-A*.88);d+=ct*De*o,k+=ie*De*o}}let zt=0;for(let i=0;i<3;i+=1){const l=s-ve[i].time;if(l>=0&&l<1.9){const h=w-ve[i].x,u=T-ve[i].y,z=Math.hypot(h,u),J=l*m*1.15,at=Math.exp(-Math.pow((z-J)/(m*.16),2)),ct=Math.exp(-l*1.6);zt+=at*ct}}w+=d*o,T+=k*o,t.lit&&y===0&&A===0&&!c.inStage&&$===0&&kt>=1&&Math.abs(D-w)<.08&&Math.abs(F-T)<.08&&Math.abs(d)<.2&&Math.abs(k)<.2&&(w=D,T=F,d=0,k=0),v[yt]=w,v[yt+1]=T,At[e]=d,nt[e]=k;const te=Math.min(.55,Math.hypot(d,k)*.0014),Ae=.88+t.seed*.22,Ce=.5+.5*Math.sin(t.localY*14-s*2.8+t.seed*1.9),Te=.95+.05*Math.sin(s*(5.5+t.seed*6.5)+t.seed*24),ee=Math.min(1,t.starYFrac/.14)*(1-Math.max(0,(t.starYFrac-.78)/.22)*.42),Ot=t.lit?Math.max(E,A):A,ae=.5+.5*Math.sin(s*(.9+t.seed*1.6)+t.seed2*31.4),oe=Math.sin(s*(1.35+t.seed*1.85)+t.seed2*41.3),se=Math.sin(s*(2.15+t.seed2*2.35)+t.seed3*19.7),ne=Math.max(0,oe*se),Rt=s-ht[e],re=j[e]&&Rt>=0&&Rt<1.4?Math.exp(-Rt*2.9)*(.45+t.seed*.35):0,lt=Ot>.02?Math.min(1,(Math.pow(ne,3.1)*(.58+t.seed*.72)+re+N*.65)*Ot):0;if(t.lit){const i=(.95+Ce*.16)*Ae*Te+N*.45+zt*.8+te,l=.44+ae*.34+lt*.62+N*.35,h=(.42+ae*.34+lt*.62+N*.35)*(.55+.45*ee),u=l+(h-l)*A;Bt[e]=i+(u-i)*Ot,Ct[e]=E,dt[e]=Ot,Tt[e]=lt,Dt[e]=A}else if(t.isFooterDust&&A>.002){const l=t.nearLogo*.26+N*.65+zt*.72+te*.35,h=(.26+ae*.28+lt*.42+N*.25)*(.45+.55*ee);Bt[e]=l+(h-l)*A,Ct[e]=Math.min(1,y*2.8),dt[e]=A,Tt[e]=lt*.65,Dt[e]=A}else{const i=t.nearLogo*.26;Bt[e]=i+N*.65+zt*.72+te*.35,Ct[e]=Math.min(1,y*2.8),dt[e]=0,Tt[e]=0,Dt[e]=0}}me.needsUpdate=!0,Ye.needsUpdate=!0,He.needsUpdate=!0,Re.needsUpdate=!0,Xe.needsUpdate=!0,Ie.needsUpdate=!0;const ca=Math.min(2.1,Math.max(1.3,Et.uPointSize.value*.2)),ma=1-Math.exp(-o*42),ua=1-Math.exp(-o*23),va=y>.004;let _e=!1;for(let e=0;e<ft;e+=1){const t=Jt[e],W=t*3,et=v[W],yt=v[W+1],w=e*rt,T=Dt[t];if(g!==0&&Q&&j[t]){const H=Math.min(1,(X[t]-.5)/.45);if(H>0)for(let f=0;f<rt;f+=1)it[w+f]-=g*H}const d=Q&&ot[t]&&!j[t],k=(va||Ct[t]>.004)&&T<.94&&!d,D=!Q&&T>.015,F=s<tt[t]+.65;let E=0;if(d){const H=Math.max(0,nt[t]);E=Math.min(1,Math.max(0,(H-85)/360))}else if(k||D||F){const H=Math.max(0,-nt[t]),f=Math.hypot(At[t],nt[t]);let V=0;k&&(V=Math.max(V,Math.max(H*1.1,f*.45))),D&&(V=Math.max(V,f*.65)),F&&(V=Math.max(V,f*.85)),E=Math.min(1,Math.max(0,(V-24)/210))}const A=Kt[e];if(E>0||A>0){const H=d?14:E>A?11:j[t]?9.5:6.5,f=A+(E-A)*(1-Math.exp(-o*H));Kt[e]=f<.005?0:f}if(Kt[e]>0||d||k||D||F){const H=d?ua:ma;mt[w]=et,it[w]=yt;for(let f=1;f<rt;f+=1)mt[w+f]+=(mt[w+f-1]-mt[w+f])*H,it[w+f]+=(it[w+f-1]-it[w+f])*H}else mt[w]=et,it[w]=yt;Kt[e]>0&&(_e=!0)}if(Be.visible=_e,_e){let e=0;for(let t=0;t<ft;t+=1){const W=Kt[t];if(W<=0){const d=e+pt*6;for(;e<d;e+=1)ut[e]=0;continue}const et=Jt[t],w=Q&&ot[et]&&!j[et]?ca*.44:ca*(1-dt[et]*.52),T=t*rt;for(let d=0;d<pt;d+=1){const k=mt[T+d],D=it[T+d],F=mt[T+d+1],E=it[T+d+1],A=k-F,H=D-E,f=Math.hypot(A,H);let V=0,St=0;f>.05&&(V=-H/f,St=A/f);const qt=1-d/pt,kt=1-(d+1)/pt,$=w*qt,N=w*kt,zt=k-V*$,te=D-St*$,Ae=k+V*$,Ce=D+St*$,Te=F-V*N,ee=E-St*N,Ot=F+V*N,ae=E+St*N,oe=e*3;C[oe]=zt,C[oe+1]=te,C[oe+2]=0,ut[e]=W,e+=1;const se=e*3;C[se]=Ae,C[se+1]=Ce,C[se+2]=0,ut[e]=W,e+=1;const ne=e*3;C[ne]=Te,C[ne+1]=ee,C[ne+2]=0,ut[e]=W,e+=1;const Rt=e*3;C[Rt]=Ae,C[Rt+1]=Ce,C[Rt+2]=0,ut[e]=W,e+=1;const re=e*3;C[re]=Ot,C[re+1]=ae,C[re+2]=0,ut[e]=W,e+=1;const lt=e*3;C[lt]=Te,C[lt+1]=ee,C[lt+2]=0,ut[e]=W,e+=1}}Ee.needsUpdate=!0,Pe.needsUpdate=!0}q.render(Xt,It),Ze||(Ze=!0,b==null||b()),Pt=window.requestAnimationFrame(ta)},ea=()=>{Me||xe||!we||Pt!==null||(Yt=null,Pt=window.requestAnimationFrame(ta))},Oe=()=>{Pt!==null&&(window.cancelAnimationFrame(Pt),Pt=null),Yt=null},aa=a=>{const o=c.x,p=c.y,g=a.clientX,y=a.clientY,x=c.lastMoveTime>-5?Math.hypot(g-o,y-p):0;x>.5&&(c.vx=Math.max(-600,Math.min(600,(g-o)*18)),c.vy=Math.max(-600,Math.min(600,(y-p)*18))),c.x=g,c.y=y,c.hasPosition=!0,c.lastMoveTime=s;const m=window.scrollY||0;if(!c.inStage||m>90||x<1.5)return;const r=Math.min(gt,wt),M=Math.max(38,r*.19),Y=M*M;let I=0;for(let S=0;S<n;S+=1){const U=_[S];if(s<tt[S]+.85||s<Gt[S]+.4)continue;const Ht=S*3,st=v[Ht]-g,xt=v[Ht+1]-y;if(st*st+xt*xt>Y||!U.lit&&U.seed>.28)continue;if(I>=14)break;I+=1;const Mt=U.seed*Math.PI*2+s*.9,Vt=8+U.seed2*28;pe[S]=Math.cos(Mt)*Vt,Nt[S]=Math.sin(Mt)*Vt,Ut[S]=s,tt[S]=s+.95+U.seed*.65,At[S]+=c.vx*.22,nt[S]+=c.vy*.22}},oa=a=>{c.inStage=!0,c.hasPosition=!0,c.x=a.clientX,c.y=a.clientY},sa=()=>{c.inStage=!1},be=()=>{c.inStage=!1,c.hasPosition=!1},na=a=>{if(a.pointerType==="mouse"&&a.button!==0)return;const o=a.clientX,p=a.clientY;c.x=o,c.y=p,c.inStage=!0,ve[We]={x:o,y:p,time:s},We=(We+1)%3;const g=Math.min(gt,wt),y=Math.max(120,g*.95);for(let x=0;x<n;x+=1){const m=_[x],r=x*3,M=v[r]-o,Y=v[r+1]-p,I=Math.hypot(M,Y),S=I>1?Math.atan2(Y,M):m.seed*Math.PI*2,U=(m.seed2-.5)*.72,Ht=(m.seed-.5)*.32,st=S+U+Ht,xt=Math.max(.28,1-I/(y*1.45)),Mt=m.lit?1:.45,Vt=(260+m.seed*480)*(.55+xt*.95)*Mt;At[x]+=Math.cos(st)*Vt,nt[x]+=Math.sin(st)*Vt-(25+m.seed2*55)*Mt,tt[x]=-10,Gt[x]=s+.65+m.seed*.55}},ra=()=>{we=document.visibilityState!=="hidden",we?ea():Oe()},ia=a=>{a.preventDefault(),xe=!0,Oe(),R==null||R()},la=new MutationObserver(()=>{Ve=Le()?1:0});la.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]});let $t=null;return typeof ResizeObserver=="function"&&($t=new ResizeObserver(ke),$t.observe(O)),window.addEventListener("resize",ke,{passive:!0}),window.addEventListener("pointermove",aa,{passive:!0}),window.addEventListener("blur",be),document.addEventListener("mouseleave",be),O.addEventListener("pointerenter",oa,{passive:!0}),O.addEventListener("pointerleave",sa,{passive:!0}),O.addEventListener("pointerdown",na,{passive:!0}),document.addEventListener("visibilitychange",ra),P.addEventListener("webglcontextlost",ia),ke(),ea(),()=>{Me=!0,Oe(),la.disconnect(),$t==null||$t.disconnect(),window.removeEventListener("resize",ke),window.removeEventListener("pointermove",aa),window.removeEventListener("blur",be),document.removeEventListener("mouseleave",be),O.removeEventListener("pointerenter",oa),O.removeEventListener("pointerleave",sa),O.removeEventListener("pointerdown",na),document.removeEventListener("visibilitychange",ra),P.removeEventListener("webglcontextlost",ia),Z.dispose(),je.dispose(),Wt.dispose(),Je.dispose(),q.dispose()}},[B,R,b]),typeof document>"u"?null:Ma.createPortal(xa.jsx("canvas",{ref:G,"aria-hidden":"true",className:"pointer-events-none fixed inset-0 z-30 hidden h-full w-full md:block"}),document.body)};export{Ba as default};
