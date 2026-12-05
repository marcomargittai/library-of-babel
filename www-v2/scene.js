/*
  FINITE ORACLE . scene.js
  the basement. handwritten raw webgl, no library, no models, no textures.
  everything you see is maths: signed distance functions, marched per pixel.
  the live terminal (html) is projected onto the crt glass with a css matrix3d,
  computed from the same camera the shader uses, so text stays sharp and clickable.

  the cinema costs energy. it renders at half resolution and 24 fps (like film).
  /scene in the terminal turns it off and the oracle goes flat and cheaper.
*/
"use strict";
(function () {
const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FS = `
precision highp float;
uniform vec2 uRes; uniform float uT;
uniform vec3 uPos, uR, uU, uF; uniform float uFocal;
uniform float uScreen, uSun, uCrank, uExp, uTally, uBulb, uLamp;
uniform vec4 uItems;   // x battery on the floor . y memory still in the server . z book on the shelf . w the panel, home
uniform float uDoor;   // K's service door, 0 shut, 1 open
uniform vec4 uFall, uPuff;   // a piece of the roof on its way down . the dust where it landed (w = age)
uniform vec4 uRig;           // the scrap computer: x battery in . y memory in . z drive in . w running
uniform float uCharge;       // how full the battery is, 0 to 1. the gauge on the generator shows it
uniform vec4 uSearch;        // a searchlight from the roof: xyz where it points, w how bright
#define MAXD 70.0
#define PI 3.14159265
const vec3 SC = vec3(0., 1.10, 0.035);
const vec2 SH = vec2(0.32, 0.225);
const vec3 L = vec3(0.32, 1., 0.2);        // the sun comes in steep and diagonal through the broken roof
const vec2 OCC = vec2(6.5, 3.5);           // the oculus sits off centre, so the beam lands behind the desk
const float RS = 11.0;                      // shaft radius, metres
const float HT = 30.0;                      // shaft height
const float OC = 3.6;                       // oculus radius
// where things are. game.js uses the same numbers
const vec2 BAT  = vec2(-2.45,1.75);          // the cell ilse carried from delft, spilled from her pack
const vec2 BODY = vec2(-3.0,1.0);            // where she stopped crawling
const vec2 BDIR = vec2(.934,-.358);          // she was crawling toward the desk
const vec2 FALLP= vec2(-6.0,2.4);            // where she landed
const vec2 RAMP = vec2(1.0, 5.8);            // the open server
const vec2 NEWS = vec2(-2.5, 2.3);           // the last printed newspaper
const vec2 LOGP = vec2(-4.07,-4.54);         // the cooling log
const vec2 WAKE = vec2(-2.6,-1.9);           // where you land
const vec2 DD = vec2(-.17364,-.98481);       // the direction of K's door
const float DA = -1.745;
const vec3 GEN = vec3(1.85,0.,.35);          // the generator
const vec3 RIG = vec3(.68,.752,-.3);         // the scrap computer, an open frame on the desk
float sdFrame(vec3 p,vec3 b,float e){p=abs(p)-b;vec3 q=abs(p+e)-e;
  return min(min(length(max(vec3(p.x,q.y,q.z),0.))+min(max(p.x,max(q.y,q.z)),0.),length(max(vec3(q.x,p.y,q.z),0.))+min(max(q.x,max(p.y,q.z)),0.)),length(max(vec3(q.x,q.y,p.z),0.))+min(max(q.x,max(q.y,p.z)),0.));}

float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p,float t){p+=t*vec2(37.1,17.3);vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p*=2.03;a*=.5;}return s;}
float sdBox(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float sdB2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float sdRBox(vec3 p,vec3 b,float r){return sdBox(p,b-r)-r;}
float sdCap(vec3 p,vec3 a,vec3 b,float r){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-r;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
vec2 opU(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec3 bulbPos(){return vec3(-0.45+0.06*sin(uT*.42),1.98,0.18+0.04*cos(uT*.31));}
// polar repetition: returns (radius, tangential offset) inside sector, and the sector id
vec3 polar(vec3 p,float n){float a=atan(p.z,p.x),s=2.*PI/n,id=floor((a+s*.5)/s);float b=a-id*s;float r=length(p.xz);return vec3(r*cos(b),r*sin(b),id);}

// 1 concrete . 2 desk/wood . 3 crt plastic . 5 keyboard . 6 metal . 7 bulb . 8 cable . 9 book . 10 server rack . 11 steel
vec2 map(vec3 p){
  float r = length(p.xz);
  // the shaft: wall, ceiling with the oculus, floor
  float sh = abs(r-RS-0.4)-0.4;
  float du=dot(p.xz,DD), dv=dot(p.xz,vec2(-DD.y,DD.x));
  sh = max(sh, -sdBox(vec3(dv,p.y-1.25,du-11.4),vec3(.85,1.25,.7)));                  // the doorway
  if(du>10.) sh=min(sh, max(sdBox(vec3(dv,p.y-1.5,du-14.5),vec3(1.25,1.7,3.)), -sdBox(vec3(dv,p.y-1.25,du-14.4),vec3(.85,1.25,2.7))));   // a corridor behind it
  sh = min(sh, max(abs(p.y-HT-0.5)-0.5, OC+.5*(noise(vec3(atan(p.z-OCC.y,p.x-OCC.x)*2.,0.,0.))-.5)-length(p.xz-OCC)));
  vec2 res = vec2(min(p.y, sh), 1.);
  // ring galleries every 4 m with a rail
  float gy = mod(p.y-2.,4.)-2.;
  float gal = sdB2(vec2(r-(RS-0.7),gy), vec2(0.7,0.07));
  gal = min(gal, length(vec2(r-(RS-1.35),gy-0.95))-0.03);
  gal = max(gal, max(2.5-p.y, p.y-HT+1.));
  res = opU(res, vec2(gal,11.));
  // cooling pipes up the wall
  vec3 pp = polar(p,9.);
  float pip = length(vec2(pp.x-(RS-0.45), pp.y))-0.32;
  pip = min(pip, length(vec2(pp.x-(RS-0.45), pp.y-0.8))-0.18);
  res = opU(res, vec2(pip,11.));
  // monolith blocks up the wall, and lit cages behind glass, like a city seen from inside
  if(r>9.4&&p.y>2.6&&p.y<28.5){ vec3 pq=polar(p,24.); float cy=floor((p.y-4.)/4.+.5), yc=4.+cy*4.; float hb=hash(vec3(pq.z+30.,cy,5.));
    if(abs(pp.y)>1.5&&abs(dv)+step(0.,du)*9.>3.){
      if(hb>.42){ float dep=.25+.55*fract(hb*7.13); res=opU(res,vec2(sdBox(vec3(pq.x-(RS-dep*.5),p.y-yc,pq.y),vec3(dep*.5+.04,1.25,1.2)),1.)); }
      else if(hb<.2) res=opU(res,vec2(sdBox(vec3(pq.x-(RS-.01),p.y-yc,pq.y),vec3(.03,1.05,1.15)),21.)); } }
  // the gantry crane beam, and a girder that fell
  float gan = sdBox(p-vec3(0.,19.,0.18), vec3(RS,0.55,0.4));
  gan = max(gan, -sdBox(vec3(p.x,p.y-19.,abs(p.z-0.18)-0.45), vec3(RS,0.4,0.12)));
  gan = min(gan, sdBox(p-vec3(-0.45,18.35,0.18),vec3(0.35,0.1,0.25)));     // trolley
  vec3 fa = p-vec3(-6.8,4.6,-5.2); float ca=.55, cc=cos(ca), cs=sin(ca);
  fa.xy = mat2(cc,-cs,cs,cc)*fa.xy;
  gan = min(gan, sdBox(fa, vec3(5.6,0.3,0.25)));
  res = opU(res,vec2(gan,11.));
  // a service lift, stuck halfway, on four cables
  { vec3 c=p-vec3(4.5+.05*sin(uT*.4),11.1,.18);
    float lf=min(sdFrame(c,vec3(.75,1.1,.75),.035),sdBox(c+vec3(0.,1.08,0.),vec3(.75,.02,.75)));
    lf=min(lf,max(length(vec2(abs(c.x)-.6,abs(c.z)-.6))-.012,abs(p.y-15.3)-3.2));
    res=opU(res,vec2(lf,11.));
    res=opU(res,vec2(sdBox(c-vec3(0.,1.02,0.),vec3(.25,.02,.05)),15.)); }
  // server racks, two rings. most dark. some fell over.
  for(int k=0;k<2;k++){
    float rr = k==0 ? 4.6 : 7.4, nn = k==0 ? 18. : 28.;
    vec3 q = polar(p,nn);
    float fk=float(k), rk;
    if(mod(q.z*7.+fk*3.,9.)<.5)       rk = 1e5;                                               // gone
    else if(mod(q.z*5.+fk*2.,7.)<.5)  rk = sdBox(vec3(q.x-rr,p.y-0.32,q.y), vec3(0.5,0.32,1.05));   // fallen
    else                              rk = sdBox(vec3(q.x-rr,p.y-1.1,q.y), vec3(0.5,1.1,0.31));
    res = opU(res, vec2(rk,10.));
  }
  // cables hanging from the gantry, swaying a little
  { float cell=.5, cx=floor(p.x/cell), hc=h1(cx*3.1+1.);
    if(hc>.3&&abs((cx+.5)*cell)>1.3){ float bot=1.2+h1(cx*7.7)*13., x0=(cx+.5)*cell+(hc-.5)*.25, z0=.18+(h1(cx*5.3)-.5)*.7;
      x0+=sin(uT*.35+hc*6.)*.06*(18.4-p.y)/10.;
      float cbl=max(length(vec2(p.x-x0,p.z-z0))-.014, max(bot-p.y,p.y-18.4));
      res=opU(res,vec2(cbl*.8,8.)); } }
  // heavy cables sagging across the hall
  for(int i=0;i<5;i++){
    float fi=float(i); vec3 a=vec3(-10.2*cos(fi*1.3+.4),6.+fi*2.6,-10.2*sin(fi*1.3+.4)); vec3 bb=vec3(-0.45+fi*.9,18.4,.18+(fi-2.)*.25);
    if(i>2){ a=vec3(10.2*cos(fi*.9),8.+fi*1.5,10.2*sin(fi*.9)); bb=vec3(-10.2*cos(fi*2.1),9.+fi,-10.2*sin(fi*2.1)); }
    vec3 ab=bb-a; float tt=clamp(dot(p-a,ab)/dot(ab,ab),0.,1.);
    vec3 cc=a+ab*tt-vec3(0.,(3.+fi)*4.*tt*(1.-tt),0.);
    res=opU(res,vec2((length(p-cc)-.035)*.6,8.));
  }
  // rubble. the floor around the desk was swept, once
  { vec2 id=floor(p.xz/1.3); float hr=hash(vec3(id,3.)); vec2 ce=(id+.5)*1.3+(vec2(hash(vec3(id,5.)),hash(vec3(id,9.)))-.5)*.5;
    if(hr>.42&&length(ce)>2.6&&length(ce)<RS-1.2&&length(ce-BAT)>1.3&&length(ce-RAMP)>1.3&&length(ce-NEWS)>1.1&&length(ce-LOGP)>1.1&&length(ce-WAKE)>1.4&&length(ce-BODY)>1.8&&length(ce-FALLP)>1.2){
      vec3 rp=p-vec3(ce.x,0.,ce.y); float an=hr*19., c3=cos(an), s3=sin(an); rp.xz=mat2(c3,-s3,s3,c3)*rp.xz;
      vec3 sz=vec3(.12+.35*hr,.06+.22*hash(vec3(id,7.)),.1+.3*hash(vec3(id,11.)));
      rp.xy=mat2(cos(.3*hr),-sin(.3*hr),sin(.3*hr),cos(.3*hr))*rp.xy;
      res=opU(res,vec2(sdRBox(rp-vec3(0.,sz.y*.7,0.),sz,.02)*.8,1.)); } }
  // slabs that fell from the roof
  { vec3 s1=p-vec3(-4.5,.5,3.8); s1.xy=mat2(.92,-.38,.38,.92)*s1.xy; res=opU(res,vec2(sdBox(s1,vec3(1.6,.12,1.1)),1.));
    vec3 s4=p-vec3(5.2,.9,-2.6); s4.yz=mat2(.8,-.6,.6,.8)*s4.yz; res=opU(res,vec2(sdBox(s4,vec3(1.2,.1,1.5)),1.)); }
  // ilse. she fell through the roof weeks before you did, broke her leg, and crawled toward the desk
  { vec3 q=p-vec3(BODY.x,0.,BODY.y);
    if(dot(q.xz,q.xz)<2.2&&p.y<.7){
      vec3 l=vec3(dot(q.xz,BDIR),q.y,dot(q.xz,vec2(-BDIR.y,BDIR.x)));
      float b=sdCap(l,vec3(-.05,.13,0.),vec3(.42,.14,0.),.15);                       // torso
      b=smin(b,sdCap(l,vec3(-.2,.12,-.08),vec3(-.2,.12,.08),.13),.06);              // hips
      b=min(b,sdCap(l,vec3(.45,.08,-.17),vec3(.95,.05,-.25),.05));                  // the arm that reached for the desk
      b=min(b,sdCap(l,vec3(.42,.08,.18),vec3(.2,.05,.38),.048));
      b=min(b,sdCap(l,vec3(.2,.05,.38),vec3(.36,.04,.5),.042));
      b=min(b,sdCap(l,vec3(-.28,.1,.08),vec3(-1.05,.07,.12),.075));                 // the good leg
      b=min(b,sdCap(l,vec3(-.28,.1,-.08),vec3(-.64,.08,-.2),.08));                  // the other one, bent where it should not bend
      b=min(b,sdCap(l,vec3(-.64,.08,-.2),vec3(-.68,.07,.26),.066));
      res=opU(res,vec2(b,29.));
      res=opU(res,vec2(min(length(l-vec3(.62,.12,.02))-.105,length(l-vec3(1.0,.04,-.26))-.045),31.));   // head, a hand
      res=opU(res,vec2(sdRBox(l-vec3(.12,.33,.02),vec3(.2,.1,.16),.04),30.));       // her pack, red canvas, open
    } }
  // dead server chassis, stacked into a stair toward the fallen girder. K climbed this
  if(p.x<-2.6&&p.x>-7.8&&p.z<-5.8&&p.z>-7.6&&p.y<4.2){
    float st=sdBox(p-vec3(-3.2,.4,-6.4),vec3(.45,.4,.45));
    st=min(st,sdBox(p-vec3(-4.2,.8,-6.75),vec3(.45,.8,.45)));
    st=min(st,sdBox(p-vec3(-5.2,1.2,-6.95),vec3(.45,1.2,.45)));
    st=min(st,sdBox(p-vec3(-6.2,1.6,-7.0),vec3(.45,1.6,.45)));
    st=min(st,sdBox(p-vec3(-7.2,2.0,-6.85),vec3(.45,2.0,.45)));
    res=opU(res,vec2(st,10.)); }
  // K's tin, wired to the top end of the girder
  { vec3 tq=p-vec3(-2.35,7.62,-5.2); if(dot(tq,tq)<1.){ res=opU(res,vec2(sdRBox(tq,vec3(.09,.06,.07),.01),20.));
    res=opU(res,vec2(sdCap(tq,vec3(-.1,-.02,0.),vec3(-.3,-.12,0.),.004),8.)); } }
  // the desk
  float desk = sdRBox(p-vec3(0.,0.73,-0.15),vec3(0.95,0.022,0.48),.006);
  vec3 q = vec3(abs(p.x)-0.88,p.y-0.355,abs(p.z+0.15)-0.42);
  desk = min(desk, sdBox(q,vec3(0.025,0.355,0.025)));
  res = opU(res,vec2(desk,2.));
  // the crt
  float mon = sdRBox(p-vec3(0.,1.09,-0.12),vec3(0.40,0.31,0.17),.035);
  mon = smin(mon, sdRBox(p-vec3(0.,1.07,-0.43),vec3(0.29,0.23,0.18),.07),.06);
  mon = min(mon, sdRBox(p-vec3(0.,0.785,-0.2),vec3(0.2,0.035,0.17),.01));
  mon = max(mon, -sdBox(p-vec3(0.,1.10,0.07),vec3(SH.x+0.02,SH.y+0.02,0.035)));
  mon = min(mon, sdBox(p-vec3(0.,1.10,0.015),vec3(SH,0.01)));
  res = opU(res,vec2(mon,3.));
  res = opU(res,vec2(sdRBox(p-vec3(-0.02,0.768,0.25),vec3(0.25,0.016,0.085),.008),5.));
  // the generator K built: a dynamo from a cooling pump, a flywheel off a truck, a crank. the gauge shows the battery
  { vec3 q=p-GEN;
    float sk=sdBox(q-vec3(0.,.06,0.),vec3(.6,.06,.38));
    sk=min(sk,sdBox(q-vec3(-.17,.27,0.),vec3(.24,.2,.2)));
    res=opU(res,vec2(sk,6.));
    float bo=sdCap(q,vec3(-.48,.52,0.),vec3(.1,.52,0.),.29);
    bo=max(bo,-sdBox(vec3(mod(q.x+.48,.09)-.045,q.y-.52,q.z),vec3(.012,.4,.4))+.0);
    bo=min(bo,sdCap(q,vec3(-.52,.52,0.),vec3(-.62,.52,0.),.18));
    res=opU(res,vec2(bo,11.));
    res=opU(res,vec2(max(length(vec2(length(q.yz-vec2(.52,0.))-.3,mod(q.x+.4,.1)-.05))-.022,abs(q.x+.18)-.27),22.));     // copper windings
    vec3 w=q-vec3(.38,.62,0.); float wa=-uCrank; w.yz=mat2(cos(wa),-sin(wa),sin(wa),cos(wa))*w.yz;
    float fw=length(vec2(length(w.yz)-.5,w.x))-.04;
    fw=min(fw,max(min(sdBox(w,vec3(.018,.5,.03)),sdBox(w,vec3(.018,.03,.5))),length(w.yz)-.5));
    fw=min(fw,sdCap(w,vec3(-.26,0.,0.),vec3(.06,0.,0.),.06));
    res=opU(res,vec2(fw,6.));
    res=opU(res,vec2(sdCap(w,vec3(0.,.42,0.),vec3(.22,.42,0.),.028),20.));                                  // the handle, red, worn to metal
    res=opU(res,vec2(sdBox(q-vec3(-.5,.62,.31),vec3(.045,.5,.045)),6.));                                    // the gauge column
    res=opU(res,vec2(sdBox(q-vec3(-.5,.62,.355),vec3(.022,.44,.004)),23.)); }                              // the gauge: pink, fills as you crank
  // the scrap computer: an open frame on the desk. battery at the bottom, memory in the middle, the drive on top
  { vec3 q=p-RIG;
    res=opU(res,vec2(sdFrame(q-vec3(0.,.26,0.),vec3(.17,.26,.22),.011),6.));
    res=opU(res,vec2(min(sdBox(q-vec3(0.,.2,0.),vec3(.165,.005,.215)),sdBox(q-vec3(0.,.37,0.),vec3(.165,.005,.215))),6.));
    if(uRig.x>.5) res=opU(res,vec2(sdRBox(q-vec3(0.,.095,0.),vec3(.15,.09,.1),.01),6.));
    if(uRig.y>.5){ res=opU(res,vec2(sdBox(q-vec3(0.,.212,0.),vec3(.15,.006,.2)),24.));
      res=opU(res,vec2(max(sdBox(vec3(q.x,q.y-.245,mod(q.z,.05)-.025),vec3(.12,.03,.003)),abs(q.z)-.14),24.)); }
    if(uRig.z>.5) res=opU(res,vec2(sdRBox(q-vec3(0.,.39,0.),vec3(.07,.012,.1),.004),3.));
    float ly=min(min(abs(q.y-.05),abs(q.y-.26)),abs(q.y-.43));
    res=opU(res,vec2(max(sdBox(vec3(mod(q.x+.15,.05)-.025,ly,q.z-.222),vec3(.006,.006,.004)),abs(q.x)-.13),25.)); }
  // cables: generator to the battery, the rig to the screen, and the long line from the gantry down to the bulb
  vec3 bp = bulbPos();
  float cb = sdCap(p,GEN+vec3(-.62,.45,0.),GEN+vec3(-.7,.04,0.),.04);
  cb = min(cb, sdCap(p,GEN+vec3(-.7,.04,0.),vec3(1.,.04,-.3),.04));
  cb = min(cb, sdCap(p,vec3(1.,.04,-.3),vec3(.95,.76,-.3),.035));
  cb = min(cb, sdCap(p,vec3(.95,.76,-.3),RIG+vec3(.1,.08,0.),.03));
  cb = min(cb, sdCap(p,RIG+vec3(-.12,.4,-.1),vec3(.38,.95,-.5),.014));
  cb = min(cb, sdCap(p,vec3(.38,.95,-.5),vec3(.18,.97,-.56),.014));
  cb = min(cb, sdCap(p,vec3(-0.45,18.3,0.18),bp+vec3(0.,0.04,0.),0.006));
  cb = min(cb, sdCap(p,vec3(-0.9,0.01,-0.6),vec3(-3.15,0.01,-2.55),0.02));    // K laid a cable to where the light lands
  cb = min(cb, min(sdCap(p,vec3(-.55,2.3,-.75),vec3(-.62,3.4,-.75),.006),sdCap(p,vec3(.55,2.3,-.75),vec3(.62,3.4,-.75),.006)));
  cb = min(cb, min(sdCap(p,vec3(1.42,2.17,.35),vec3(1.4,3.4,.35),.006),sdCap(p,vec3(2.28,2.17,.35),vec3(2.3,3.4,.35),.006)));
  res = opU(res,vec2(cb,8.));
  res = opU(res,vec2(length(p-bp)-0.032,7.));
  res = opU(res,vec2(sdCap(p,vec3(1.38,2.15,.35),vec3(2.32,2.15,.35),.02),28.));     // a second tube over the generator. it wakes up as the battery fills
  res = opU(res,vec2(sdCap(p,vec3(-.58,2.28,-.75),vec3(.58,2.28,-.75),.022),26.));   // a pink tube K hung over the desk. it lights when the machine runs
  { vec2 pd=vec2(cos(DA-.145),sin(DA-.145)); float pu=dot(p.xz,pd), pv=dot(p.xz,vec2(-pd.y,pd.x));   // a notice on the wall, from before
    res=opU(res,vec2(sdBox(vec3(pu-10.985,p.y-1.55,pv),vec3(.012,.32,.22)),27.)); }
  // K's door: frame, the slab that climbs, the wheel, the lamp above it
  res = opU(res,vec2(max(sdBox(vec3(dv,p.y-1.3,du-10.98),vec3(1.05,1.42,.08)),-sdBox(vec3(dv,p.y-1.25,du-10.98),vec3(.85,1.25,.3))),11.));
  res = opU(res,vec2(sdBox(vec3(dv,p.y-1.25-uDoor*2.4,du-11.3),vec3(.88,1.27,.06)),19.));
  { vec3 q=vec3(dv-1.35,p.y-1.2,du-10.95); float aw=uDoor*14.; q.xy=mat2(cos(aw),-sin(aw),sin(aw),cos(aw))*q.xy;
    float wh=length(vec2(length(q.xy)-.2,q.z))-.022;
    wh=min(wh,min(sdBox(q,vec3(.2,.015,.015)),sdBox(q,vec3(.015,.2,.015))));
    wh=min(wh,sdCap(q,vec3(0.),vec3(0.,0.,.09),.04));
    res=opU(res,vec2(wh,20.));
    res=opU(res,vec2(sdBox(vec3(dv,p.y-2.82,du-10.95),vec3(.09,.05,.05)),14.)); }
  // where K slept
  { vec3 k=p-vec3(-2.3,.0,1.55); k.xz=mat2(.92,-.39,.39,.92)*k.xz;
    res=opU(res,vec2(min(sdRBox(k-vec3(0.,.07,0.),vec3(.42,.07,.95),.05),sdRBox(k-vec3(.05,.16,.25),vec3(.4,.035,.55),.03)),17.)); }
  res = opU(res,vec2(max(length(p.xz-vec2(1.55,-1.15))-.28,abs(p.y-.45)-.45),20.));    // water barrel
  if(uItems.w>.5){ vec3 q=p-vec3(-3.3,.5,-2.9); q.xy=mat2(.88,.47,-.47,.88)*q.xy;          // K's panel, home, in the light
    res=opU(res,vec2(sdBox(q,vec3(.55,.02,.38)),18.));
    res=opU(res,vec2(sdCap(p,vec3(-3.3,0.,-2.9),vec3(-3.3,.48,-2.9),.025),6.)); }
  if(uFall.w>.5){ vec3 q=p-uFall.xyz; float a=uT*5.; q.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xy; q.yz=mat2(cos(a*.7),-sin(a*.7),sin(a*.7),cos(a*.7))*q.yz;
    res=opU(res,vec2(sdRBox(q,vec3(.45,.18,.35),.05)*.8,1.)); }
  // the empty bookshelf. one book left.
  vec3 b = p-vec3(-1.62,0.9,-0.45);
  float bs = sdBox(vec3(b.x,b.y,abs(b.z)-0.42),vec3(0.16,0.9,0.015));
  bs = min(bs, max(sdBox(vec3(b.x,mod(b.y+0.9,0.42)-0.01,b.z),vec3(0.16,0.012,0.43)), abs(b.y)-0.9));
  bs = min(bs, sdBox(b-vec3(-0.15,0.,0.),vec3(0.01,0.9,0.43)));
  res = opU(res,vec2(bs,2.));
  if(uItems.z>.5) res = opU(res,vec2(sdRBox(b-vec3(0.02,-0.06,0.12),vec3(0.11,0.018,0.075),.004),9.));
  // the chair, pushed back
  vec3 c = p-vec3(0.18,0.,0.78); float a2=0.35, c2=cos(a2), s2=sin(a2); c.xz=mat2(c2,-s2,s2,c2)*c.xz;
  float ch = sdRBox(c-vec3(0.,0.46,0.),vec3(0.21,0.025,0.2),.01);
  ch = min(ch, sdRBox(c-vec3(0.,0.78,0.19),vec3(0.2,0.17,0.02),.015));
  ch = min(ch, sdCap(vec3(abs(c.x)-0.18,c.y,abs(c.z)-0.17),vec3(0.),vec3(0.,0.45,0.),0.014));
  res = opU(res,vec2(ch,6.));
  // the radio on the desk, antenna up
  res = opU(res,vec2(min(sdRBox(p-vec3(-.72,.81,-.3),vec3(.12,.06,.06),.01), sdCap(p,vec3(-.64,.87,-.3),vec3(-.58,1.25,-.36),.004)),6.));
  // the ups cell, the open server, paper
  if(uItems.x>.5) res = opU(res,vec2(sdRBox(p-vec3(BAT.x,.13,BAT.y),vec3(.17,.13,.1),.01),6.));
  res = opU(res,vec2(sdBox(p-vec3(RAMP.x,.05,RAMP.y),vec3(.24,.045,.36)),10.));
  res = opU(res,vec2(sdBox(p-vec3(.42,.754,.3),vec3(.075,.0015,.1)),12.));                    // K's note
  res = opU(res,vec2(sdBox(p-vec3(NEWS.x,.004,NEWS.y),vec3(.22,.003,.16)),12.));             // newspaper
  res = opU(res,vec2(sdBox(p-vec3(LOGP.x,.01,LOGP.y),vec3(.12,.008,.17)),12.));              // clipboard
  return res;
}
vec3 nrm(vec3 p){vec2 e=vec2(.0008,-.0008);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float JIT=0.;
float shadow(vec3 ro,vec3 rd,float maxt,float k){
  float res=1.,t=.015+.03*JIT,ph=1e10;
  for(int i=0;i<44;i++){ if(t>maxt)break; float h=map(ro+rd*t).x; if(h<.0004)return 0.;
    float y=h*h/(2.*ph), d=sqrt(max(h*h-y*y,0.)); res=min(res,k*d/max(.0001,t-y)); ph=h; t+=clamp(h,.01,1.2); }
  res=clamp(res,0.,1.); return res*res*(3.-2.*res);
}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=0;i<5;i++){float hh=.01+.07*float(i);o+=(hh-map(p+n*hh).x)*s;s*=.72;}return clamp(1.-2.*o,0.,1.);}
// the broken geodesic roof: some panes gone, some filthy, some blocked by debris
float pane(vec2 w){
  vec2 q=w-OCC; float r=length(q); float rad=OC+.5*(noise(vec3(atan(q.y,q.x)*2.,0.,0.))-.5);
  if(r>rad)return 0.;
  vec2 d1=vec2(1.,0.),d2=vec2(.5,.866),d3=vec2(-.5,.866); float s=.9;
  vec3 u=vec3(dot(q,d1),dot(q,d2),dot(q,d3))/s;
  float g=min(min(abs(fract(u.x)-.5),abs(fract(u.y)-.5)),abs(fract(u.z)-.5));
  float hc=hash(floor(u)+vec3(.3));
  float tr=hc<.22?1.:hc<.55?.45:hc<.8?.2:0.;
  return tr*smoothstep(.025,.06,g)*smoothstep(rad,rad-.2,r);
}
float oculus(vec3 p){vec3 l=normalize(L);float k=(HT-p.y)/l.y;return pane(p.xz+l.xz*k);}
// the sky, seen through a geodesic grid of glass
float sky(vec3 ro,vec3 rd){
  if(rd.y<=0.)return 0.; float k=(HT-ro.y)/rd.y; vec2 w=ro.xz+rd.xz*k;
  float tr=pane(w); if(tr<=0.)return 0.;
  float sun=pow(max(dot(rd,normalize(L)),0.),60.)*6.;
  return (.05+1.4*uSun)*(.6+.4*noise(vec3(w*.6,uT*.02)))*tr*(1.+sun*uSun);
}
float tally(vec2 uv,float n){
  if(uv.x<0.||uv.y<0.||uv.x>1.0||uv.y>0.52)return 0.;
  float row=floor(uv.y/.13),g=floor(uv.x/.1);
  float k=clamp(n-(row*10.+g)*5.,0.,5.); if(k<=0.)return 0.;
  vec2 l=vec2(uv.x-g*.1,uv.y-row*.13); float d=1.;
  for(int i=0;i<4;i++){ if(float(i)<min(k,4.)){ float x=.012+float(i)*.016+.002*sin(l.y*40.+float(i)); if(l.y>.012&&l.y<.1)d=min(d,abs(l.x-x)); } }
  if(k>4.5){ vec2 a=vec2(.0,.085),b=vec2(.075,.025),pa=l-a,ba=b-a; d=min(d,length(pa-ba*clamp(dot(pa,ba)/dot(ba,ba),0.,1.))); }
  return smoothstep(.0032,.0012,d)*(.6+.4*noise(vec3(uv*220.,1.)));
}
// dried blood: where she landed, and the trail she left crawling
float blood(vec2 w){
  vec2 a=FALLP,b=BODY-BDIR*.35,pa=w-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);
  float d=length(pa-ba*h), n=noise(vec3(w*7.,2.)), wid=.11+.07*noise(vec3(h*9.,5.,1.));
  float trail=smoothstep(wid,wid*.3,d)*(.45+.55*smoothstep(.35,.7,noise(vec3(h*26.,d*30.,3.))));
  float pool=smoothstep(.62,.25,length(w-a)+.25*(n-.5))+smoothstep(.45,.15,length(w-BODY-BDIR*.1)+.2*(n-.5));
  return clamp(max(trail,pool)*(.75+.25*n),0.,1.);
}
float albedo(vec3 p,float m){
  if(m>28.5&&m<29.5) return .13*(.8+.3*fbm(p*18.));                                  // her coat
  if(m>29.5&&m<30.5) return .3*(.8+.3*fbm(p*25.));                                   // her pack
  if(m>30.5&&m<31.5) return .07;                                                      // hair, a glove
  if(m>17.5&&m<18.5){ vec2 g=fract(vec2(p.x*7.,p.z*7.)); return .06+.25*step(.9,max(g.x,g.y)); }
  if(m>16.5&&m<17.5) return .32*(.8+.3*fbm(p*12.));
  if(m>18.5&&m<19.5){ float dv=dot(p.xz,vec2(-DD.y,DD.x)); return (p.y<.35||p.y>2.2)?.04+.4*step(.5,fract((dv+p.y)*2.5)):.24*(.7+.5*fbm(p*3.)); }
  if(m>19.5&&m<20.5) return .4;
  if(m>21.5&&m<22.5) return .42*(.8+.3*fbm(p*20.));                                   // copper
  if(m>23.5&&m<24.5){ vec2 g=fract(p.xz*60.); return .1+.1*step(.8,max(g.x,g.y)); }     // circuit board
  if(m>26.5&&m<27.5){                                                                   // the notice: a header, then lines of small print
    vec2 pd=vec2(cos(DA-.145),sin(DA-.145)); float pv=dot(p.xz,vec2(-pd.y,pd.x)), y=p.y-1.55;
    float ln=step(.5,fract(y*24.))*step(abs(pv),.17)*step(-.26,y)*step(y,.17)*step(fract(pv*9.+floor(y*24.)*.37),.8);
    return (y>.2?.45:.62)*(1.-.65*ln)*(.7+.4*fbm(p*7.)); }
  if(m>11.5) return .78;
  if(m<1.5){ float c=.30*(.6+.55*fbm(p*vec3(.9,.25,.9)))*(.85+.15*noise(p*30.));
    if(p.y>.02){ c*=1.-.3*smoothstep(.5,.85,fbm(vec3(atan(p.z,p.x)*8.,p.y*.35,0.))); c*=.75+.25*smoothstep(0.,.08,abs(fract(p.y/2.)-.5)); }  // streaks and pour lines
    else { c=mix(c,.85,tally(vec2(p.x+1.9,p.z-0.35),uTally)); c=mix(c,.1,blood(p.xz)); }   // chalk, one mark per question . and her blood
    return c; }
  if(m<2.5) return .2+.06*sin(p.x*55.+fbm(p*7.)*7.)+.05*fbm(p*30.);
  if(m<3.5) return .5*(.78+.3*fbm(p*14.));
  if(m<5.5){ vec2 k=fract(vec2(p.x,p.z)/.019); return .45*(1.-.55*(step(.86,k.x)+step(.84,k.y))); }
  if(m<6.5) return .28;
  if(m<8.5) return .04;
  if(m<9.5) return .32*(.8+.3*fbm(p*25.));
  if(m<10.5){ float r=length(p.xz); vec2 g=vec2(fract(p.y/.045),fract(atan(p.z,p.x)*r/.03)); return .1*(.7+.6*step(.5,g.x))*(.8+.4*fbm(p*3.)); }
  return .17*(.7+.5*fbm(p*2.));
}
// a few server leds still blink. nobody knows why.
float leds(vec3 p,float m){
  if(m<9.5||m>10.5)return 0.;
  vec3 c=floor(vec3(p.y/.09,atan(p.z,p.x)*length(p.xz)/.07,length(p.xz)*2.));
  float h=hash(c); if(h<.99)return 0.;
  vec2 f=vec2(fract(p.y/.09),fract(atan(p.z,p.x)*length(p.xz)/.07))-.5;
  return smoothstep(.18,.04,length(f))*step(.5,fract(uT*(.3+h*2.)+h*7.))*2.;
}

// light colours. the terminal stays black and white. the world around it does not.
const vec3 SUNC=vec3(1.,.87,.66), SKYC=vec3(.62,.8,1.), AMBC=vec3(.32,.52,.62), SCRC=vec3(.86,.94,1.), BULBC=vec3(1.,.8,.55), LAMPC=vec3(.62,.82,1.), LEDC=vec3(1.,.22,.42);
vec3 tint(vec3 p,float m){
  if(m>28.5&&m<29.5) return vec3(.5,.56,.46);                         // olive coat
  if(m>29.5&&m<30.5) return vec3(.72,.18,.2);                         // faded red pack
  if(m>30.5&&m<31.5) return vec3(.45,.33,.28);
  if(m>17.5&&m<18.5) return vec3(.35,.45,.8);                         // solar cells
  if(m>16.5&&m<17.5) return vec3(.62,.38,.4);                         // K's blanket
  if(m>18.5&&m<19.5) return vec3(.9,.9,.86);
  if(m>19.5&&m<20.5) return vec3(.75,.16,.22);                        // red paint: the wheel, the barrel
  if(m>21.5&&m<22.5) return vec3(.82,.5,.38);                         // copper
  if(m>23.5&&m<24.5) return vec3(.3,.55,.42);                         // green board
  if(m>26.5&&m<27.5) return p.y>1.75?vec3(.85,.2,.3):vec3(1.,.96,.88);   // the notice has a red band
  if(m>11.5) return vec3(1.,.97,.9);                                // paper
  if(m<1.5) return p.y<.03?mix(vec3(.95,.94,.9),vec3(.5,.07,.07),blood(p.xz)):vec3(.95,.94,.9);   // concrete, stained where she bled
  if(m<2.5) return vec3(1.,.8,.6);                                    // wood
  if(m<5.5) return vec3(.96,.91,.8);                                  // old beige plastic
  if(m<6.5) return vec3(.78,.8,.84);                                  // metal
  if(m<8.5) return vec3(1.);
  if(m<9.5) return vec3(.75,.22,.2);                                  // the last book has a red cover
  if(m<10.5) return vec3(.55,.66,.82);                                // rack steel
  return mix(vec3(.7,.76,.8),vec3(.85,.55,.38),smoothstep(.45,.75,fbm(p*1.3)));   // steel with rust
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/(.5*uRes.y);
  JIT=h2(gl_FragCoord.xy,fract(uT*.7));
  vec3 ro=uPos, rd=normalize(uv.x*uR+uv.y*uU+uFocal*uF);
  float t=0., m=-1.;
  for(int i=0;i<150;i++){vec2 hh=map(ro+rd*t); if(hh.x<.0005*t+.0002){m=hh.y;break;} t+=hh.x*.9; if(t>MAXD)break;}
  // the glass is an exact plane, intersected analytically. marching a thin pane leaks rays and makes rings
  if(rd.z<0.){ float tg=(SC.z-ro.z)/rd.z; vec3 pg=ro+rd*tg;
    if(tg>0.&&abs(pg.x)<SH.x&&abs(pg.y-SC.y)<SH.y&&(m<0.||tg<t+.01)){ t=tg; m=4.; } }
  vec3 bp=bulbPos();
  float bulb=uBulb*(.94+.06*noise(vec3(uT*6.,0.,0.)));
  vec3 Ls=SC+vec3(0.,0.,.03), Ld=normalize(L);
  vec3 col=vec3(0.); float alpha=1.;
  vec3 SKYT=mix(SKYC,SUNC,.35);
  if(m>0.){
    vec3 p=ro+rd*t, n=(m>3.5&&m<4.5)?vec3(0.,0.,1.):nrm(p);
    if(m>6.5&&m<7.5){ col=BULBC*(4.*bulb+.05); }
    else if(m>13.5&&m<14.5){ col=LEDC*(2.+2.*step(.5,fract(uT*.8))); }
    else if(m>14.5&&m<15.5){ col=LAMPC*1.6*step(.25,noise(vec3(uT*5.,3.,0.))); }
    else if(m>22.5&&m<23.5){ float fill=step(p.y-.18,.88*uCharge); col=LEDC*(fill*(2.2+.4*sin(uT*3.))+.02); }          // the gauge
    else if(m>24.5&&m<25.5){ col=uRig.w>.5?LEDC*2.6*step(.45,fract(uT*(1.1+.5*h1(floor(p.y*10.)))+p.y*3.)):vec3(.008); }   // activity leds on the rig
    else if(m>27.5&&m<28.5){ float on=max(uRig.w,uCharge); float fl=on*(.7+.3*step(.12+.5*(1.-on),noise(vec3(uT*11.,7.,0.)))); col=LEDC*(.03+fl*3.5); }
    else if(m>25.5&&m<26.5){ float fl=uRig.w*(.8+.2*step(.06,noise(vec3(uT*9.,1.,0.)))); col=LEDC*(.03+fl*4.); }         // the pink tube
    else if(m>20.5&&m<21.5){                                                           // a lit cage behind glass. the room inside is faked: look through and you see depth
      vec3 o=normalize(vec3(p.x,0.,p.z)); float tb=.9/max(dot(rd,o),.2); vec3 b=p+rd*tb;
      float ang=atan(b.z,b.x)*RS, hc=hash(vec3(floor(ang/2.88),floor((p.y-2.)/4.),3.));
      float rack=step(.35,fract(ang/.55)), led=step(.985,hash(vec3(floor(ang/.05),floor(b.y/.06),1.)))*step(.5,fract(uT*(.5+hc)+hc*9.));
      float top=smoothstep(.15,.0,abs(fract((b.y-2.)/4.)-.8));
      col=(AMBC*.08+LAMPC*(.1+.6*top)*step(.3,hc))*(.35+.65*rack)+LEDC*led*2.5;
      col*=.45+.55*smoothstep(.0,.12,min(abs(fract(ang/2.88+.5)-.5),.5));
      float mull=step(.97,max(abs(fract(dot(p.xz,vec2(-o.z,o.x))/.72)-.5)*2.,abs(fract((p.y-2.)/2.)-.5)*2.));
      col=mix(col,vec3(.01),mull)+SKYT*.03*pow(1.-abs(dot(rd,o)),4.); }
    else if(m>3.5&&m<4.5){
      vec2 su=(p.xy-SC.xy)/SH;
      float edge=smoothstep(.92,1.03,max(abs(su.x),abs(su.y)))+.22*smoothstep(.9,1.45,length(su));
      vec3 rr=reflect(rd,n);
      col=BULBC*pow(max(dot(rr,normalize(bp-p)),0.),180.)*bulb*1.4 + SKYT*sky(p,rr)*.12;
      alpha=clamp(edge*.85+(1.-smoothstep(.0,.3,uScreen))*.97,0.,1.);
    } else {
      float a=albedo(p,m), oc=ao(p,n); vec3 lit=vec3(0.);
      vec3 v=Ls-p; float d=length(v); vec3 l=v/d;
      float face=max(dot(-l,vec3(0.,0.,1.)),0.);
      if(d<6.){ float shs=(m>2.5&&m<3.5&&p.z<0.)?0.:shadow(p+n*.003,l,d-.04,5.); lit+=SCRC*uScreen*2.3*face*max(dot(n,l),0.)/(1.+d*d*7.)*shs; }
      vec3 vb=bp-p; float db=length(vb); vec3 lb=vb/db;
      if(db<9.) lit+=BULBC*bulb*1.9*max(dot(n,lb),0.)/(1.+db*db*5.5)*shadow(p+n*.003,lb,db-.04,14.);
      float sd=max(dot(n,Ld),0.), oc2=oculus(p);
      if(sd>0.&&oc2>0.) lit+=SUNC*(.06+uSun*2.8)*sd*oc2*shadow(p+n*.003,Ld,24.,24.);
      lit+=AMBC*(.006+.03*uSun)*oc*(.4+.6*max(n.y,0.));                        // sky bounce, cool
      if(uLamp>0.){ vec3 lv=uPos-p; float dl=length(lv); float spot=smoothstep(.86,.97,dot(-lv/dl,uF));
        lit+=vec3(1.,.97,.9)*uLamp*1.6*spot*max(dot(n,lv/dl),0.)/(1.+dl*dl*.45); }          // your flashlight
      { vec3 lv=vec3(DD.x*10.75,2.68,DD.y*10.75)-p; float d2=dot(lv,lv); lit+=LEDC*1.4*(.75+.25*step(.5,fract(uT*.8)))*max(dot(n,lv*inversesqrt(d2)),0.)/(1.+d2*1.2); }   // the pink lamp over the door
      if(length(p.xz)>7.5&&p.y>1.){ vec3 lp=polar(p,16.); float k0=floor((p.y-2.)/4.);                                   // the gallery lamps that still work light the wall around them
        for(int i=0;i<2;i++){ float k=k0+float(i); if(h1(lp.z+k*7.)>.45&&k>=0.&&k<7.){ vec3 lv=vec3(RS-.3-lp.x,2.+k*4.+.35-p.y,-lp.y); float d2=dot(lv,lv);
          lit+=LAMPC*.5*(.4+.6*max(dot(n,normalize(vec3(0.,lv.y,0.))+vec3(0.)),.0)+.3)/(1.+d2*1.4); } } }
      { vec3 lv=vec3(DD.x*15.,2.3,DD.y*15.)-p; float d2=dot(lv,lv); lit+=LAMPC*uDoor*.9*max(dot(n,lv*inversesqrt(d2)),0.)/(1.+d2*.5); }
      if(uRig.w>0.){ vec3 a=vec3(-.58,2.28,-.75), c=a+vec3(1.16,0.,0.)*clamp((p.x+.58)/1.16,0.,1.), lv=c-p; float d2=dot(lv,lv);       // the pink tube lights the desk
        lit+=LEDC*uRig.w*1.5*max(dot(n,lv*inversesqrt(d2)),0.)/(1.+d2*2.); }
      { vec3 lv=GEN+vec3(-.5,.6,.4)-p; float d2=dot(lv,lv); lit+=LEDC*uCharge*.25*max(dot(n,lv*inversesqrt(d2)),0.)/(1.+d2*9.); }   // the gauge glows a little
      { float on=max(uRig.w,uCharge); if(on>0.){ vec3 c=vec3(1.38+.94*clamp((p.x-1.38)/.94,0.,1.),2.15,.35), lv=c-p; float d2=dot(lv,lv); lit+=LEDC*on*1.2*max(dot(n,lv*inversesqrt(d2)),0.)/(1.+d2*2.); } }
      if(uSearch.w>0.){ vec3 S0=vec3(OCC.x,HT+3.,OCC.y), sd0=normalize(uSearch.xyz-S0), sl=S0-p; float sdl=length(sl); vec3 sln=sl/sdl;   // the searchlight from the roof
        float cone=smoothstep(.9974,.9988,dot(-sln,sd0));
        if(cone>0.) lit+=vec3(.85,.93,1.)*uSearch.w*6.*cone*max(dot(n,sln),0.)*shadow(p+n*.003,sln,min(sdl,26.),24.); }
      col=a*tint(p,m)*lit*mix(.35,1.,oc);
      col+=LEDC*leds(p,m);
      float spec=(m>2.5&&m<3.5)?.25:(m>5.5&&m<6.5)?.6:(m>10.5)?.15:.05;
      vec3 hb=normalize(lb-rd); col+=BULBC*spec*pow(max(dot(n,hb),0.),40.)*bulb*.5/(1.+db*db*5.5);
      if(m<1.5&&p.y<.01){                                                         // wet floor: puddles mirror the roof
        float wet=smoothstep(.52,.62,fbm(vec3(p.xz*.45,3.)));
        vec3 rr=reflect(rd,vec3(0.,1.,0.));
        col=mix(col,col*.4+SKYT*sky(p,rr)*.55+BULBC*pow(max(dot(rr,normalize(bp-p)),0.),300.)*bulb*2.,wet);
      }
    }
  } else { t=MAXD; col=SKYT*sky(ro,rd); }
  // the air: the column of light, haze that gives the hall its depth, glow around lamps and the screen
  float tm=min(t,46.), st=tm/24., j=(.5+.5*JIT)*st; vec3 fog=vec3(0.); float fogS=0.;
  for(int i=0;i<24;i++){
    vec3 s=ro+rd*(j+st*float(i));
    float beam=oculus(s)*smoothstep(HT,HT-3.,s.y);
    float glint=pow(noise(s*vec3(3.,1.2,3.)+vec3(0.,uT*.35,0.)),30.)*8.;   // glass and dust falling through the light
    float dust=.75+.9*pow(noise(s*.8+vec3(0.,uT*.04,uT*.02)),2.)+2.*pow(noise(s*9.+vec3(uT*.03,-uT*.06,0.)),26.);
    vec3 lp=polar(s,16.); float gy=mod(s.y-2.,4.)-2.+.35;
    float lamp=(s.y>3.&&s.y<HT-1.&&h1(lp.z+floor((s.y-2.)/4.)*7.)>.45)?1./(1.+(pow(lp.x-(RS-.3),2.)+lp.y*lp.y+gy*gy)*16.):0.;
    float ds=length(s-SC); float sf=s.z>SC.z?1.:.15; float db2=length(s-bp);
    fog+=(SUNC*beam*(.002+uSun*.024)*(dust+glint) + LAMPC*lamp*.04 + BULBC*bulb*.035/(1.+db2*db2*28.) + AMBC*(.0003+uSun*.0009)*(1.+3.*exp(-s.y*.5)))*st;
    fogS+=uScreen*.045*sf/(1.+ds*ds*30.)*(.6+.4*dust)*st;
    float bl=step(.5,fract(uT*.7));
    if(uItems.x>.5){ float d1=length(s-vec3(BAT.x+.12,.27,BAT.y)); fog+=LEDC*bl*.06/(1.+d1*d1*500.)*st; }
    if(uItems.y>.5){ float d2=length(s-vec3(RAMP.x+.2,.1,RAMP.y+.3)); fog+=LEDC*(1.-bl)*.06/(1.+d2*d2*500.)*st; }
    if(uLamp>0.){ vec3 lv=s-uPos; float dl=length(lv); fog+=vec3(1.,.97,.9)*uLamp*.006*smoothstep(.88,.98,dot(lv/dl,uF))*dust/(1.+dl*dl*.3)*st; }
    vec3 dl2=s-vec3(DD.x*10.85,2.82,DD.y*10.85); fog+=LEDC*.05*(.5+.5*step(.5,fract(uT*.8)))/(1.+dot(dl2,dl2)*5.)*st;
    vec3 dc=s-vec3(DD.x*16.,2.4,DD.y*16.); fog+=LAMPC*uDoor*.06/(1.+dot(dc,dc)*.8)*st;
    if(uRig.w>0.){ vec3 c=vec3(-.58+1.16*clamp((s.x+.58)/1.16,0.,1.),2.28,-.75), dd=s-c; fog+=LEDC*uRig.w*.06/(1.+dot(dd,dd)*10.)*st; }
    { float on=max(uRig.w,uCharge); if(on>0.){ vec3 c=vec3(1.38+.94*clamp((s.x-1.38)/.94,0.,1.),2.15,.35), dd=s-c; fog+=LEDC*on*.05/(1.+dot(dd,dd)*10.)*st; } }
    if(uSearch.w>0.){ vec3 S0=vec3(OCC.x,HT+3.,OCC.y); float c=smoothstep(.9974,.9988,dot(normalize(s-S0),normalize(uSearch.xyz-S0))); fog+=vec3(.85,.93,1.)*uSearch.w*.006*c*(.4+.6*dust)*st; }
    fog+=SUNC*beam*uSun*pow(noise(vec3(s.x*30.,s.y*.9+uT*11.,s.z*30.)),34.)*1.2*st;
    vec3 lc=s-vec3(4.5,12.,.18); fog+=LAMPC*.02*step(.25,noise(vec3(uT*5.,3.,0.)))/(1.+dot(lc,lc)*3.)*st;
    if(uPuff.w<4.){ float rr=.6+uPuff.w*1.4; vec3 dp=s-uPuff.xyz; dp.y*=1.6; float dd=length(dp);
      fog+=(AMBC*.08+SUNC*beam*uSun*.3+BULBC*bulb*.05)*smoothstep(rr,0.,dd)*(1.-uPuff.w/4.)*(.5+noise(s*3.))*st*6.; }
  }
  if(alpha<1.){
    vec3 gv=1.-exp(-col*uExp*2.); gv=dot(gv,vec3(.333))<.012?vec3(0.):gv;
    float off=1.-smoothstep(0.,.3,uScreen);
    gv+=off*alpha*AMBC*(.16+.1*dot(fog,vec3(.333))/(dot(fog,vec3(.333))+.05));   // a dead tube is dark glass, not a hole
    gl_FragColor=vec4(max(gv,0.),alpha);
    return;
  }
  col+=fog+SCRC*fogS;
  col=1.-exp(-col*uExp*2.);
  col=pow(col,vec3(1./2.2));
  // the grade: teal in the shadows, warmth in the light
  float lum=dot(col,vec3(.299,.587,.114));
  col=mix(col*vec3(.86,1.02,1.08),col*vec3(1.06,1.,.9),smoothstep(.15,.7,lum));
  col=mix(vec3(lum),col,1.15);
  vec2 q=gl_FragCoord.xy/uRes;
  col*=.62+.38*pow(16.*q.x*q.y*(1.-q.x)*(1.-q.y),.25);
  col+=(h2(gl_FragCoord.xy,floor(uT*24.)*.37)-.5)*.018;
  gl_FragColor=vec4(max(col,0.),1.);
}
`;

const SCENE = window.SCENE = {
  ok: false, on: false, fps: 0, scale: 0.5,
  s: {screen: 0, sun: 0, bulb: 0, crank: 0, exposure: 0, tally: 0, lamp: 0, door: 0, items: [1, 1, 1, 0], rig: [0, 0, 0, 0], charge: 0, search: [0, 0, 0, 0], fall: [0, 0, 0, 0], puff: [0, 0, 0, 9]},
  level: 0,
  fp: null,          // first person camera from game.js: {pos, at, focal}. when set, it wins over the poses
  target: {screen: 0, sun: 0, bulb: 0, exposure: 0},
  pose: "far", speed: .35, frames: 0,
};
const SCR = {w: 1280, h: 900};
const SC = [0, 1.10, 0.045], SH = [0.32, 0.225];
const POSES = {
  up:    {pos: [3.2, 1.3, 6.8],   at: [-0.6, 14.0, -2.0], focal: 1.15, shake: 1},    // low, looking up the shaft at the oculus
  crane: {pos: [2.6, 6.5, 5.2],   at: [0.0, 1.0, 0.0],    focal: 1.5,  shake: .8},   // coming down toward the desk
  far:   {pos: [1.9, 1.75, 3.4],  at: [-0.05, 1.0, -0.25], focal: 1.6, shake: 1},
  scan:  {pos: [0.42, 1.24, 1.05], at: [0.0, 1.07, 0.0],   focal: 1.9, shake: .6},
  dry:   {pos: [4.2, 5.2, 7.4],   at: [0.0, 1.2, 0.0],    focal: 1.45, shake: .8},   // pulled back: one dim screen in a dead cathedral
  work:  null,   // computed from the window size so the screen fills the view
};
let gl, prog, U = {}, PR = [], cv, el, cam = {pos: [1.9, 1.7, 3.3], at: [-0.05, 1.0, -0.25], focal: 1.75}, last = 0, acc = 0;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

function workPose() {
  const W = innerWidth, H = innerHeight, asp = W / H, sa = SCR.w / SCR.h, f = 1.9, fill = .93;
  const dist = asp > sa ? SH[1] * f / fill : SH[0] * f / (fill * asp);
  return {pos: [SC[0] + .018, SC[1] + .012, SC[2] + dist], at: [SC[0], SC[1], SC[2]], focal: f, shake: 0};
}

function compile(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }

SCENE.init = function (canvas, screenEl) {
  cv = canvas; el = screenEl;
  try {
    gl = cv.getContext("webgl", {premultipliedAlpha: true, antialias: false, alpha: true});
    if (!gl) throw new Error("no webgl");
    const names = ["uRes", "uT", "uPos", "uR", "uU", "uF", "uFocal", "uScreen", "uSun", "uCrank", "uExp", "uTally", "uBulb", "uLamp", "uItems", "uDoor", "uFall", "uPuff", "uRig", "uCharge", "uSearch"];
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    for (const src of [FS]) {
      const pg = gl.createProgram();
      gl.attachShader(pg, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, compile(gl.FRAGMENT_SHADER, src));
      gl.linkProgram(pg); if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pg));
      const u = {}; names.forEach(k => u[k] = gl.getUniformLocation(pg, k));
      PR.push({pg, u, a: gl.getAttribLocation(pg, "a")});
    }
    SCENE.use(0);
    SCENE.ok = true;
  } catch (e) { console.warn("scene off:", e.message); SCENE.ok = false; }
  return SCENE.ok;
};

SCENE.use = function (n) {
  SCENE.level = n; prog = PR[n].pg; U = PR[n].u; gl.useProgram(prog);
  gl.enableVertexAttribArray(PR[n].a); gl.vertexAttribPointer(PR[n].a, 2, gl.FLOAT, false, 0, 0);
};
function resize() {
  const s = SCENE.scale, w = Math.round(innerWidth * s), h = Math.round(innerHeight * s);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
}

// project a world point to css pixels of the viewport, using the exact camera the shader uses
function project(p, R, Uu, F) {
  const d = sub(p, cam.pos), z = dot(d, F), x = dot(d, R) / z * cam.focal, y = dot(d, Uu) / z * cam.focal;
  return [x * .5 * innerHeight + .5 * innerWidth, .5 * innerHeight - y * .5 * innerHeight];
}
// classic square to quad homography, written out as a css matrix3d
function quad(el, w, h, P) {
  const [x0, y0] = P[0], [x1, y1] = P[1], [x2, y2] = P[2], [x3, y3] = P[3];
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1, g = (dx3 * dy2 - dx2 * dy3) / den, hh = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + hh * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + hh * y3, f = y0;
  el.style.transform = `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${hh / h},0,0,1,0,${c},${f},0,1)`;
}

SCENE.frame = function (now) {
  if (!SCENE.on || !SCENE.ok) return;
  const dt = Math.min(.1, Math.max(0, (now - last) / 1000) || 0); last = now; acc += dt;
  const s = SCENE.s, T = SCENE.target, k = 1 - Math.exp(-dt * 2.2);
  for (const key of ["screen", "sun", "bulb", "exposure"]) s[key] += (T[key] - s[key]) * k;
  const P = SCENE.fp ? {pos: SCENE.fp.pos, at: SCENE.fp.at, focal: SCENE.fp.focal, shake: 0} : SCENE.pose === "work" ? workPose() : POSES[SCENE.pose];
  if (SCENE.fp) cam = {pos: P.pos.slice(), at: P.at.slice(), focal: P.focal};
  else { const kc = 1 - Math.exp(-dt * SCENE.speed);
    cam.pos = mix(cam.pos, P.pos, kc); cam.at = mix(cam.at, P.at, kc); cam.focal += (P.focal - cam.focal) * kc; }
  const tt = now / 1000, sh = (P.shake || 0) * .006;
  const pos = [cam.pos[0] + Math.sin(tt * .31) * sh + Math.sin(tt * .83) * sh * .3, cam.pos[1] + Math.sin(tt * .23 + 1) * sh * .7, cam.pos[2] + Math.sin(tt * .17) * sh * .5];
  const F = norm(sub(cam.at, pos)), R = norm(cross(F, [0, 1, 0])), Uu = cross(R, F);
  // 24 frames per second while the camera moves, like film. 30 while you walk. 12 while you read: the room barely changes, why repaint it
  const settled = !SCENE.fp && SCENE.pose === "work" && Math.hypot(...sub(cam.pos, P.pos)) < .002;
  SCENE.cap = settled ? 12 : SCENE.fp ? 30 : 24;
  if (acc < 1 / SCENE.cap && !SCENE.force) return; SCENE.force = false; acc = Math.max(acc, 1 / 60);
  // the terminal is placed on the glass in the same frame the glass is painted, so they never drift apart
  const save = cam.pos; cam.pos = pos; SCENE.basis = {pos, R, U: Uu, F, focal: cam.focal};
  const z = SC[2], C = [[-SH[0], SC[1] + SH[1], z], [SH[0], SC[1] + SH[1], z], [SH[0], SC[1] - SH[1], z], [-SH[0], SC[1] - SH[1], z]];
  const behind = SCENE.level !== 0 || pos[2] < z + .01 || C.some(c => dot(sub(c, pos), F) < .05);
  el.style.visibility = behind ? "hidden" : "";
  if (!behind) quad(el, SCR.w, SCR.h, C.map(c => project(c, R, Uu, F)));
  cam.pos = save;
  SCENE.fps = SCENE.fps * .9 + (1 / acc) * .1; acc = 0; SCENE.frames++;
  // adaptive resolution: if the machine cannot keep up, paint fewer pixels instead of burning more
  if (SCENE.frames % 24 === 0 && !SCENE.fixed) {
    if (SCENE.fps < SCENE.cap * .8 && SCENE.scale > .25) SCENE.scale = Math.max(.25, SCENE.scale - .05);
    else if (SCENE.fps > SCENE.cap * .95 && SCENE.scale < .5) SCENE.scale = Math.min(.5, SCENE.scale + .05);
  }
  resize(); gl.viewport(0, 0, cv.width, cv.height);
  gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uT, tt);
  gl.uniform3fv(U.uPos, pos); gl.uniform3fv(U.uR, R); gl.uniform3fv(U.uU, Uu); gl.uniform3fv(U.uF, F); gl.uniform1f(U.uFocal, cam.focal);
  const f1 = (k, v) => U[k] && gl.uniform1f(U[k], v), f4 = (k, v) => U[k] && gl.uniform4fv(U[k], v);
  f1("uScreen", s.screen); f1("uSun", s.sun); f1("uCrank", s.crank); f1("uExp", s.exposure); f1("uTally", s.tally); f1("uBulb", s.bulb); f1("uLamp", s.lamp);
  f1("uDoor", s.door); f4("uItems", s.items); f4("uFall", s.fall); f4("uPuff", s.puff); f4("uRig", s.rig); f1("uCharge", s.charge); f4("uSearch", s.search);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
};
// world point to viewport css pixels, with depth. used for quest markers
SCENE.project = function (p) {
  const B = SCENE.basis; if (!B) return null;
  const d = sub(p, B.pos), z = dot(d, B.F), x = dot(d, B.R) / z * B.focal, y = dot(d, B.U) / z * B.focal;
  return [x * .5 * innerHeight + .5 * innerWidth, .5 * innerHeight - y * .5 * innerHeight, z];
};
SCENE.getCam = function () { return {pos: cam.pos.slice(), at: cam.at.slice(), focal: cam.focal}; };
SCENE.workPose = workPose;
SCENE.dist = function (name) { const P = name === "work" ? workPose() : POSES[name]; return Math.hypot(...sub(cam.pos, P.pos)); };
SCENE.snap = function (name) { SCENE.pose = name; const P = name === "work" ? workPose() : POSES[name]; cam = {pos: P.pos.slice(), at: P.at.slice(), focal: P.focal}; };
SCENE.start = function (pose) { SCENE.on = true; SCENE.snap(pose || "far"); cam.pos = [cam.pos[0] + .35, cam.pos[1] + .15, cam.pos[2] + .6]; };
})();
