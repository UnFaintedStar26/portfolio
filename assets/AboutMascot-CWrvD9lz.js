import{A as e,B as t,C as n,D as r,E as i,F as a,G as o,H as s,I as c,K as l,L as u,M as d,O as f,P as p,R as m,S as h,T as g,U as _,W as v,_ as y,a as b,b as x,d as S,i as C,j as w,k as T,r as E,t as D,u as O,v as k,x as A,y as j,z as M}from"./index-DXT_k6X_.js";var N=l(n(),1),P=[new URL(new URL(`far-hsAjh07X.glb`,import.meta.url).href,``+import.meta.url).href,new URL(new URL(`far-CJKXv-qo.glb`,import.meta.url).href,``+import.meta.url).href,new URL(new URL(`far-Djoq_UEK.glb`,import.meta.url).href,``+import.meta.url).href,new URL(new URL(`far_42-B3wD2l5B.glb`,import.meta.url).href,``+import.meta.url).href,new URL(new URL(`far-BfuvBCbd.glb`,import.meta.url).href,``+import.meta.url).href,new URL(new URL(`far_wedge-C5dYaxyA.glb`,import.meta.url).href,``+import.meta.url).href],F=120,I=[-2,-1,0,1],L=`attribute float aSlot;
attribute float aPush;
uniform float uDensity;
uniform float uParallax;
varying vec3 vNormal;
void main() {
  mat4 world = modelMatrix * instanceMatrix;
  vNormal = normalize(mat3(world) * normal);
  vec3 p = position + vec3(aPush * uParallax * ${20 .toFixed(1)}, 0.0, 0.0);
  gl_Position = aSlot > uDensity ? vec4(0.0, 0.0, 2.0, 1.0) : projectionMatrix * viewMatrix * world * vec4(p, 1.0);
}`,R=`varying vec3 vNormal;
void main() {
  float shade = 0.3 + 0.7 * max(dot(normalize(vNormal), normalize(vec3(-0.4, 0.8, 0.45))), 0.0);
  gl_FragColor = vec4(vec3(shade), 0.25);
}`;function z(e){e.updateMatrixWorld(!0);let t=[];e.traverse(e=>{if(!(e instanceof c))return;let n=e.geometry,i=new r;i.setAttribute(`position`,n.getAttribute(`position`).clone()),i.setAttribute(`normal`,n.getAttribute(`normal`).clone()),i.setIndex(n.index?.clone()??null),i.applyMatrix4(e.matrixWorld),t.push(i.index?i.toNonIndexed():i)});let n=S(t);t.forEach(e=>e.dispose()),n.computeBoundingBox();let i=n.boundingBox;return n.translate(-(i.min.x+i.max.x)/2,-i.min.y,-(i.min.z+i.max.z)/2)}function B(t){let n=t.map(z),r=7,i=()=>(r=r*16807%2147483647)/2147483647,o=[];for(let e of[-1,1])for(let t of[{min:9,jitter:4,push:0},{min:18,jitter:8,push:e}]){let r=i()*10;for(;;){let a=n[Math.floor(i()*n.length)].clone().rotateY(Math.floor(i()*4)*Math.PI/2);a.computeBoundingBox();let s=a.boundingBox,c=s.max.z-s.min.z;if(r+c>F){a.dispose();break}a.translate(e*(t.min+i()*t.jitter+(s.max.x-s.min.x)/2),0,r+c/2);let l=a.getAttribute(`position`).count;a.setAttribute(`aSlot`,new T(new Float32Array(l).fill(i()),1)),a.setAttribute(`aPush`,new T(new Float32Array(l).fill(t.push),1)),o.push(a),r+=c+3+i()*8}}let s=S(o);o.forEach(e=>e.dispose()),n.forEach(e=>e.dispose());let c=new M({uniforms:{uDensity:{value:1},uParallax:{value:0}},vertexShader:L,fragmentShader:R}),l=new w(s,c,I.length);l.frustumCulled=!1;let u=new a;I.forEach((e,t)=>l.setMatrixAt(t,u.makeTranslation(0,0,e*F)));let d=new e;return d.add(l),{group:d,material:c,scroll(e){l.position.z=-(e%F)},dispose(){s.dispose(),c.dispose(),l.dispose()}}}var V=`varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,H=`#include <packing>
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform float uTime;
uniform vec2 uResolution;
uniform float uDpr;
uniform float uCamNear;
uniform float uCamFar;
uniform float uOutline;
uniform float uDensity;
uniform float uScanSpeed;
uniform float uBalance;
uniform float uStreakLength;
uniform float uStreakCount;
uniform float uStreakOpacity;
uniform float uDir;
uniform mat4 uInvProj;
uniform mat4 uCamWorld;
uniform float uHorizon;
uniform vec2 uForward;
uniform float uBgOpacity;
uniform float uScroll;
varying vec2 vUv;

const vec3 RED = vec3(0.8078, 0.1882, 0.1608);
const vec3 RED_DARK = vec3(0.4443, 0.1035, 0.0884);
const vec3 RED_MID = vec3(0.6301, 0.1468, 0.1254);
const vec3 RED_LIGHT = vec3(0.8751, 0.4723, 0.4545);
const vec3 RED_PALE = vec3(0.9424, 0.7565, 0.7482);
const vec3 GREY = vec3(0.78);
const vec3 GREY_DARK = vec3(0.35);

float hash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
float alphaAt(vec2 px) { return texture2D(tColor, px / uResolution).a; }
float viewDepth(vec2 px) { return -perspectiveDepthToViewZ(texture2D(tDepth, px / uResolution).x, uCamNear, uCamFar); }

// 1 on the far side of a depth step or just inside the silhouette, so each contour is drawn once, on one side.
float contourAt(vec2 px, float z, vec2 offset) {
  vec2 q = px + offset;
  if (alphaAt(q) < 0.5) return 1.0;
  return step(0.06, z - viewDepth(q));
}

float ring(vec2 px, float r) {
  float d = r * 0.7071;
  float hit = max(max(alphaAt(px + vec2(r, 0.0)), alphaAt(px - vec2(r, 0.0))),
    max(alphaAt(px + vec2(0.0, r)), alphaAt(px - vec2(0.0, r))));
  hit = max(hit, max(max(alphaAt(px + vec2(d, d)), alphaAt(px - vec2(d, d))),
    max(alphaAt(px + vec2(d, -d)), alphaAt(px - vec2(d, -d)))));
  return step(0.5, hit);
}

vec4 over(vec4 under, vec3 c, float a) { return vec4(c * a + under.rgb * (1.0 - a), a + under.a * (1.0 - a)); }

// 1 where a building pixel meets the sky or ground, a nearer surface or another face of a different shade.
float buildingEdgeAt(vec2 px, float z, float shade, vec2 offset) {
  vec4 n = texture2D(tColor, (px + offset) / uResolution);
  if (n.a < 0.1) return 1.0;
  if (n.a >= 0.5) return 0.0;
  return max(step(0.04 * z, abs(viewDepth(px + offset) - z)), step(0.12, abs(n.r - shade)));
}

// Buildings from the street: dark red faces shaded by their direction, black scan lines, light red edges, and a fade
// with distance.
vec4 building(vec2 px, vec4 tex, float gap) {
  float z = viewDepth(px);
  float o = 1.5 * uDpr;
  float edge = max(max(buildingEdgeAt(px, z, tex.r, vec2(o, 0.0)), buildingEdgeAt(px, z, tex.r, vec2(-o, 0.0))),
    max(buildingEdgeAt(px, z, tex.r, vec2(0.0, o)), buildingEdgeAt(px, z, tex.r, vec2(0.0, -o))));
  vec3 tone = tex.r < 0.45 ? RED_DARK * 0.55 : tex.r < 0.75 ? RED_DARK : RED_MID;
  vec3 c = edge > 0.5 ? RED_LIGHT : mix(tone, vec3(0.0), gap);
  float a = (edge > 0.5 ? 1.0 : 0.85) * exp(-max(z - 6.0, 0.0) / 45.0);
  return vec4(c * a, a);
}

// The world passing behind the robot: 3D buildings of the city along the street, a ground grid scrolling backwards
// and a horizon line, faded out toward the canvas edges. Premultiplied alpha, so the stars behind show through.
vec4 background(vec2 px, vec4 tex, float gap) {
  vec2 uv = px / uResolution;
  vec4 ray = uInvProj * vec4(uv * 2.0 - 1.0, 1.0, 1.0);
  vec3 dir = normalize(mat3(uCamWorld) * (ray.xyz / ray.w));
  float t = cameraPosition.y / max(-dir.y, 1e-4);
  vec2 ground = (cameraPosition.xz + dir.xz * t);
  vec2 g = vec2(dot(ground, uForward) + uTime * uScroll, dot(ground, vec2(uForward.y, -uForward.x))) / 1.6;
  vec2 lines = 1.0 - clamp(abs(fract(g - 0.5) - 0.5) / max(fwidth(g) * 1.2, vec2(1e-4)), 0.0, 1.0);
  float grid = max(lines.x, lines.y) * step(dir.y, 0.0) * exp(-t / 16.0);

  vec4 acc = vec4(0.0);
  if (tex.a >= 0.1 && tex.a < 0.5) {
    acc = building(px, tex, gap);
  } else {
    float horizonPx = uHorizon * uResolution.y;
    acc = over(acc, vec3(0.0), 0.35 * smoothstep(0.0, 30.0 * uDpr, horizonPx - px.y));
    acc = over(acc, RED, grid * (1.0 - 0.5 * gap));
    acc = over(acc, RED, 0.8 * (1.0 - smoothstep(0.0, 1.5 * uDpr, abs(px.y - horizonPx))));
  }
  vec2 c = abs(uv - 0.5) * 2.0;
  return acc * uBgOpacity * (1.0 - smoothstep(0.55, 1.0, c.x)) * (1.0 - smoothstep(0.7, 1.0, c.y));
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec4 tex = texture2D(tColor, vUv);
  float period = max(2.0, 100.0 / max(uDensity, 1.0) * uDpr);
  float phase = fract((px.y + uTime * uScanSpeed * uDpr) / period);
  float duty = mix(0.12, 0.72, uBalance);
  float aa = 1.0 / period;
  float sweepY = (1.25 - fract(uTime * uScanSpeed * 0.006) * 1.5) * uResolution.y;
  float sweep = 1.0 - smoothstep(0.0, 22.0 * uDpr, abs(px.y - sweepY));
  vec4 bg = background(px, tex, 1.0 - smoothstep(duty - aa, duty + aa, phase));

  vec3 color = vec3(0.0);
  float alpha = 0.0;
  if (tex.a >= 0.5) {
    float lum = pow(clamp(dot(tex.rgb, vec3(0.2126, 0.7152, 0.0722)), 0.0, 1.0), 0.4545);
    lum += (0.5 - uBalance) * 0.35 + sweep * 0.25;
    vec3 tone = lum < 0.2 ? RED_DARK : lum < 0.4 ? RED_MID : lum < 0.65 ? RED : lum < 0.85 ? RED_LIGHT : RED_PALE;
    float gap = (1.0 - smoothstep(duty - aa, duty + aa, phase)) * (1.0 - sweep * 0.7);
    float o = max(1.0, uOutline * 0.4) * uDpr;
    float z = viewDepth(px);
    float contour = max(max(contourAt(px, z, vec2(o, 0.0)), contourAt(px, z, vec2(-o, 0.0))),
      max(contourAt(px, z, vec2(0.0, o)), contourAt(px, z, vec2(0.0, -o))));
    color = mix(tone, vec3(0.0), max(gap, contour));
    alpha = 1.0;
  } else {
    float w = uOutline * uDpr;
    if (w > 0.0 && ring(px, w) > 0.5) {
      float inner = ring(px, w * 0.5);
      float gap = 1.0 - smoothstep(duty * 0.5 - aa, duty * 0.5 + aa, phase);
      vec3 line = inner > 0.5 ? mix(RED_LIGHT, RED_PALE, sweep) : mix(RED, RED_LIGHT, sweep);
      color = mix(line, vec3(0.0), gap);
      alpha = 1.0;
    } else {
      color = bg.rgb;
      alpha = bg.a;
      if (uStreakOpacity > 0.0 && uStreakLength > 0.0) {
        for (int i = 0; i < 12; i++) {
          float fi = float(i);
          if (fi >= uStreakCount) break;
          float rowY = (mix(0.2, 0.78, (fi + 0.5) / uStreakCount) + (hash(fi + 1.0) - 0.5) * 0.5 / uStreakCount) * uResolution.y;
          float thick = (1.0 + 1.2 * hash(fi + 7.0)) * uDpr;
          float dy = abs(px.y - rowY);
          if (dy > thick) continue;
          float len = uStreakLength * uDpr * (0.55 + 0.45 * hash(fi + 3.0)) * (0.88 + 0.12 * sin(uTime * 1.1 + fi * 2.3));
          float stepPx = len / 24.0;
          float hit = -1.0;
          for (int k = 1; k <= 24; k++) {
            float d = float(k) * stepPx;
            if (alphaAt(vec2(px.x + uDir * d, rowY)) >= 0.5) { hit = d; break; }
          }
          if (hit < 0.0) continue;
          float lo = hit - stepPx;
          for (int k = 0; k < 3; k++) {
            float mid = 0.5 * (lo + hit);
            if (alphaAt(vec2(px.x + uDir * mid, rowY)) >= 0.5) hit = mid; else lo = mid;
          }
          float fade = clamp(1.0 - hit / len, 0.0, 1.0);
          if (dy > thick * (0.35 + 0.65 * fade)) continue;
          float segLen = len * (0.28 + 0.2 * hash(fi + 11.0));
          float dash = max(step(0.22, fract((uDir * px.x + uTime * 38.0 * uDpr) / segLen + hash(fi + 5.0))), step(hit, len * 0.35));
          vec3 tint = hash(fi + 13.0) < 0.3 ? mix(GREY_DARK, GREY, fade) : mix(RED_MID, RED_LIGHT, fade);
          float a = uStreakOpacity * fade * dash;
          color = color * (1.0 - a) + tint * a;
          alpha = alpha * (1.0 - a) + a;
        }
      }
    }
  }
  gl_FragColor = vec4(color, alpha);
}`;function U(e,t){let n=new r;return n.setAttribute(`position`,new T([-1,-1,0,3,-1,0,-1,3,0],3)),{geometry:n,material:new M({uniforms:{tColor:{value:e},tDepth:{value:t},uTime:{value:0},uResolution:{value:new s(1,1)},uDpr:{value:1},uCamNear:{value:.1},uCamFar:{value:1e3},uOutline:{value:0},uDensity:{value:1},uScanSpeed:{value:0},uBalance:{value:0},uStreakLength:{value:0},uStreakCount:{value:0},uStreakOpacity:{value:0},uDir:{value:1},uInvProj:{value:new a},uCamWorld:{value:new a},uHorizon:{value:.5},uForward:{value:new s(0,1)},uBgOpacity:{value:0},uScroll:{value:0}},vertexShader:V,fragmentShader:H,depthTest:!1,depthWrite:!1})}}var W=h(),G=`(prefers-reduced-motion: reduce)`;function K(e){e&&e.minFilter!==1003&&(e.magFilter=e.minFilter=u,e.generateMipmaps=!1,e.needsUpdate=!0)}function q(e){let t=e.tracks.map(e=>{if(!e.name.endsWith(`root.position`))return e;let t=Array.from(e.values);for(let e=0;e<t.length;e+=3)t[e]=t[0],t[e+2]=t[2];return new v(e.name,Array.from(e.times),t)});return new g(e.name,e.duration,t,e.blendMode)}function J(e){let t=matchMedia(G);return t.addEventListener(`change`,e),()=>t.removeEventListener(`change`,e)}function Y(){return(0,N.useSyncExternalStore)(J,()=>matchMedia(G).matches)}function X({active:e,reduced:n}){let r=x(b,C),a=x(b,P),l=A(e=>e.invalidate),u=(0,N.useRef)(null),h=(0,N.useRef)(0),g=(0,N.useMemo)(()=>{let e=O(r.scene);e.name=`about-facet`;let t=E();t.show(`run`);let n=[];e.traverse(e=>{if(!(e instanceof c))return;let r=e.material;if(r.name===`face`)e.material=t.material;else{let t=r.clone();K(t.map),K(t.metalnessMap),e.material=t,n.push(t)}});let a=r.animations.find(e=>e.name===`sprint`);if(!a)throw Error(`mascot.glb has no sprint clip`);let o=q(a),s=new i(e),l=s.clipAction(o);return l.setLoop(d,1/0),{root:e,face:t,materials:n,mixer:s,action:l,duration:o.duration}},[r]),v=(0,N.useMemo)(()=>B(a.map(e=>e.scene)),[a]),y=(0,N.useMemo)(()=>{let e=new f(1,1),t=new o(1,1,{depthBuffer:!0,stencilBuffer:!1,depthTexture:e});return{target:t,filter:U(t.texture,e),size:new s,horizon:new _}},[]);return(0,N.useEffect)(()=>()=>v.dispose(),[v]),(0,N.useEffect)(()=>{l()},[l,e,n]),(0,N.useEffect)(()=>(g.action.play(),()=>{g.action.stop(),g.materials.forEach(e=>e.dispose()),g.face.material.dispose(),g.face.cells.dispose(),g.root.traverse(e=>{e instanceof t&&e.skeleton.dispose()}),y.target.dispose(),y.filter.material.dispose(),y.filter.geometry.dispose()}),[g,y]),j((e,t)=>{let r=p.degToRad(D.angle);g.root.rotation.y=r,v.group.rotation.y=r,g.action.timeScale=D.speed,n?(g.action.time=g.duration*.5,g.mixer.update(0)):(h.current+=t,g.mixer.update(t)),v.scroll(h.current*D.scroll),v.material.uniforms.uDensity.value=D.buildings,v.material.uniforms.uParallax.value=D.parallax,e.camera.lookAt(0,.77,0),e.camera.updateMatrixWorld();let{gl:i,scene:a,camera:o}=e;i.getDrawingBufferSize(y.size);let s=Math.max(1,Math.floor(y.size.x)),c=Math.max(1,Math.floor(y.size.y));(y.target.width!==s||y.target.height!==c)&&y.target.setSize(s,c);let l=y.filter.material.uniforms;l.uTime.value=h.current,l.uResolution.value.set(s,c),l.uDpr.value=s/Math.max(1,e.size.width),o instanceof m&&(l.uCamNear.value=o.near,l.uCamFar.value=o.far),l.uOutline.value=D.outline,l.uDensity.value=D.scanDensity,l.uScanSpeed.value=D.scanSpeed,l.uBalance.value=D.balance,l.uStreakLength.value=D.streakLength,l.uStreakCount.value=D.streakCount,l.uStreakOpacity.value=n?0:D.streakOpacity,l.uDir.value=D.angle<0?-1:1,l.uForward.value.set(Math.sin(r),Math.cos(r)),l.uInvProj.value.copy(o.projectionMatrixInverse),l.uCamWorld.value.copy(o.matrixWorld),o.getWorldDirection(y.horizon).setY(0).normalize().multiplyScalar(1e3).add(o.position).project(o),l.uHorizon.value=y.horizon.y*.5+.5,l.uBgOpacity.value=D.bgOpacity,l.uScroll.value=D.scroll;let d=i.getRenderTarget(),f=i.autoClear;i.autoClear=!0,u.current&&(u.current.visible=!1),g.root.visible=v.group.visible=!0,i.setRenderTarget(y.target),i.clear(),i.render(a,o),g.root.visible=v.group.visible=!1,u.current&&(u.current.visible=!0),i.setRenderTarget(null),i.clear(),i.render(a,o),g.root.visible=v.group.visible=!0,i.setRenderTarget(d),i.autoClear=f},1),(0,W.jsxs)(W.Fragment,{children:[(0,W.jsx)(`hemisphereLight`,{args:[`#FFFFFF`,`#000000`,1.15]}),(0,W.jsx)(`directionalLight`,{color:`#FFFFFF`,position:[2.5,3.5,4],intensity:1.4}),(0,W.jsx)(`primitive`,{object:g.root,dispose:null}),(0,W.jsx)(`primitive`,{object:v.group,dispose:null}),(0,W.jsx)(`mesh`,{ref:u,geometry:y.filter.geometry,material:y.filter.material,frustumCulled:!1,dispose:null})]})}function Z(){let e=y(),t=Y(),n=e===`about`;return(0,W.jsx)(k,{style:{position:`absolute`,inset:0},dpr:[1,1.5],gl:{alpha:!0,antialias:!1},frameloop:n?t?`demand`:`always`:`never`,camera:{fov:35,position:[0,1.18,3.55]},onCreated:({gl:e})=>e.setClearColor(0,0),children:(0,W.jsx)(X,{active:n,reduced:t})})}export{Z as default};