/* Character animation for the 7-second prologue. The cast shares illustrated features
   with the project artwork; paper transfer, limbs, hands, faces and pen marks are
   independently staged. All poses are pure samples of the transport clock. */
(function(host){
'use strict';
const art={
 chairs:"<path d=\"M61 143q-2-9 6-11l20-4q8-1 11 9l11 53-31 9Z\" fill=\"#fff\" /><path d=\"m68 140 12 52m2 5-5 42 4 1 10-43m15-8 10 36 4-1-7-38\" stroke-width=\"1.8\" /><path d=\"M73 195q-1-5 5-7l39-9 18 7-50 15q-8 2-12-6Z\" fill=\"#ebe9ed\" /><path d=\"M406 124q2-8 10-7l14 4q7 2 5 10l-12 52-32 5Z\" fill=\"#fff\" /><path d=\"m430 127-11 51m-17 12-1 28 4 1 4-29m12-11 11 35 4-1-8-38\" stroke-width=\"1.7\" /><g stroke-width=\"1.65\">\n        <path d=\"M96 166c-5 7-8 15-5 21 3 8 14 9 23 9l-5 20 8 3 11-29 8-9-12-14Z\" fill=\"#ecebf0\" />\n        <path d=\"m108 216-3 5q-1 3 3 4l17 1q4-1 2-4l-9-5Z\" fill=\"#fff\" />\n        <path d=\"M105 170c-7 6-9 14-4 19 5 4 16 5 26 5l11-1-3 20 10 2 9-29q2-5-4-8l-23-8Z\" fill=\"#f5f4f6\" />\n        <path d=\"m135 212-2 6q-1 3 3 4l19 1q5 0 2-4l-12-6Z\" fill=\"#fff\" />\n        <path d=\"m138 218 6 1m-39 3 5 1\" stroke=\"#827e87\" stroke-width=\"1\" />\n        <path d=\"M239 161c2 12 3 25 2 37l-2 17 9 1 7-29 9 23 9-2-3-35-4-15Z\" fill=\"#eeedf0\" />\n        <path d=\"m239 214-7 5q-3 2 0 4l14 1q4 0 4-3l-2-6Zm24-5-4 4q-2 3 3 4h15q3-1 1-4l-6-4Z\" fill=\"#fff\" />\n        <path d=\"M394 155c10 8 13 16 10 23-3 8-13 12-25 14l-8 19-10-2 7-28-10-8Z\" fill=\"#eeedf0\" />\n        <path d=\"m360 207-9 2q-5 2-3 5l18 3q4 0 5-3l1-4Z\" fill=\"#fff\" />\n        <path d=\"m406 166-4 22-6 18-8-1 1-20m-2 20-7 2q-3 2 1 4l14 2 2-5\" fill=\"#f7f7f8\" />\n        <path d=\"m352 212 11 2m17-5 7 1\" stroke=\"#827e87\" stroke-width=\"1\" />\n      </g>",
 guBody:"<path d=\"M213 92c-7 2-12 9-13 19l5 21 1 17 58 1 4-25-2-18c-1-7-5-11-11-14l-19-7Z\" fill=\"#fff\" /><path d=\"M223 91c5 10 13 12 20 10l6-8 12 3-8 27-5 27-34-1 3-31-7-20Z\" fill=\"#f0ebff\" stroke-width=\"1.8\" /><path d=\"M215 122c2 5 3 11 2 17m37-35-7 25m-3 6-2 8\" stroke=\"#82758d\" stroke-width=\"1.25\" /><path d=\"m228 79-1 12 8 9 10-7-1-15Z\" fill=\"#fff\" /><path d=\"m228 86 7 6 9-8\" stroke-width=\"1.25\" /><path d=\"m224 91 11 9-6 6-9-11m26-5-11 10 4 5 10-11\" fill=\"#fff\" stroke-width=\"1.45\" />",
 guHead:"<path d=\"M221 44c7-9 25-10 32 0 5 7 3 20-1 27-2 7-7 14-13 17-5 2-11-1-14-5l-5-8-4-2q-2-1 0-5l3-6Z\" fill=\"#fff\" /><path d=\"M218 55c-3-4-1-10 3-12-1-5 3-10 9-10 3-5 10-5 14-2 5-2 11 0 12 5 6-1 10 5 8 10 5 4 2 10-1 12 1 6-4 9-7 9l-5 6-2-5 1-12-4-1-2-10c-3 3-8 4-12 3-4 4-8 5-12 4Z\" fill=\"#28252e\" /><path d=\"M228 38c3-3 7-3 9-2m11 1q6-1 8 4m0 3q3 2 2 5\" stroke=\"#77717b\" stroke-width=\"1\" /><path d=\"M248 62c4-6 10-4 9 2s-4 10-9 9\" fill=\"#fff\" stroke-width=\"1.7\" /><path d=\"M250 68q4-5 5-4\" stroke-width=\"1.1\" /><g stroke-width=\"1.55\"><path d=\"M216 58q3-2 8-1m3 0q5-2 11-1m2 5 9-2\" /><path d=\"M215 61c0-3 8-4 9-1 1 4-1 7-5 7-3 0-4-3-4-6Zm12-1c0-4 10-5 11-1 0 5-3 8-7 7-3 0-4-2-4-6Zm-3 0 3-1\" /></g><path d=\"m223 68-1 4 4 1\" stroke-width=\"1.25\"/>",
 shenBody:"<path d=\"M106 104c1 8-3 13-9 17l8 13 20-13-4-13 2-10Z\" fill=\"#fff\" /><path d=\"M107 111q4 6 13 8\" stroke-width=\"1.1\" /><path d=\"M98 117c-12 4-19 10-20 25l1 26 23 19 41-11-4-19c-2-12-8-25-17-32l-4-5c-5 4-12 5-20-3Z\" fill=\"#fff\" /><path d=\"m96 119 12 12 8-9m-38 29 8 13m-5-6 1 9\" stroke-width=\"1.35\" />",
 shenHead:"<path d=\"M89 111c-8-8-10-25-4-37 5-12 15-19 27-19 14-1 25 5 28 16l-3 25-7 24-24 13-21-6Z\" fill=\"#29262e\" /><path d=\"M92 82c1-8 8-16 17-19m-20 34c0 8 3 14 7 19m9-50c-9 5-13 12-14 19m17-18q6-4 12-4\" stroke=\"#726b77\" stroke-width=\"1.1\" /><path d=\"M107 101c0 6-1 11-6 17l8 7 13-7-3-16Z\" fill=\"#fff\" stroke-width=\"1.5\"/><path d=\"M110 88c5-4 10-10 14-17 3 0 8 3 13 8l-1 9 5 7q2 3 0 4l-5 2c-1 7-5 13-12 13-7 0-13-5-16-11-4 0-8-4-8-9s5-8 9-4Z\" fill=\"#fff\" /><path d=\"M127 85q4-2 7 0m-31 8q4-1 4 4\" stroke-width=\"1.45\"/>",
 linBody:"<path d=\"M388 105c-1 6 2 13 8 16l-12 9-15-9 4-7\" fill=\"#fff\" /><path d=\"M371 118c-8 2-16 6-20 13l-10 29 49 21 23-15-2-28c-2-10-7-17-17-21-5 5-15 6-23 1Z\" fill=\"#fff\" /><path d=\"m369 120 10 10 13-11 7 1c-5 11-4 22 5 29l-1 19-12 7-42-14 4-28c7-3 10-8 11-12Z\" fill=\"#c0f7d8\" /><path d=\"m367 124 12 12 14-12m-17 28-1 10m23-25q1 6 6 10\" stroke=\"#43745d\" stroke-width=\"1.25\" />",
 linHead:"<path d=\"M396 68c0-7 5-12 12-12 10-1 18 7 15 17-2 7-10 13-17 10l-11-7Z\" fill=\"#29262e\" /><path d=\"M408 61q8 2 9 8m-14 7q3 4 8 3\" stroke=\"#807785\" stroke-width=\"1.1\" /><path d=\"m396 72 8 5-3 5-8-5Z\" fill=\"#9670f7\" stroke-width=\"1.2\" /><path d=\"M370 68c-9 4-14 12-13 23l-3 10c-1 2 0 4 3 4l3 1c2 7 6 13 13 12 7-1 12-6 17-12l6-15-9-18Z\" fill=\"#fff\" /><path d=\"M363 83c5-2 9-7 11-11 3 6 8 12 18 17l-2 10 5-1c10-9 12-24 4-34-7-11-26-12-37-1-6 7-6 14-3 21Z\" fill=\"#29262e\" /><path d=\"M373 65c5-3 12-3 17 0m-6 1q5 1 9 5m-8 0c3 5 7 8 12 11\" stroke=\"#7f7685\" stroke-width=\"1.1\" /><path d=\"M387 94c4-6 10-4 10 1-1 6-4 9-9 9\" fill=\"#fff\" stroke-width=\"1.6\" /><path d=\"M390 99q2-4 4-3m-35-7q4-2 7 0\" stroke-width=\"1.35\"/>",
 table:"<path d=\"m93 169 191-37q6-1 12 1l125 39q7 2 7 6l-1 4-211 43q-7 1-13-1L81 184q-5-2-4-6l1-2Z\" fill=\"#fff\" /><path d=\"m78 176 124 41q7 2 14 1l210-42m-213 44v4\" stroke-width=\"1.55\" /><path d=\"m91 187 5 44 5-1-1-40m92 30 1 27 5 2 3-26m-4 2-1 21m204-57-2 30 5-1 5-31\" fill=\"#fff\" stroke-width=\"1.8\" /><path d=\"m100 194 1 24m299-30 6-1\" stroke=\"#a29da8\" stroke-width=\"1\" />",
 laptop:"<path d=\"m285 146 44-8 20 8-44 10Z\" fill=\"#ddd9e3\" stroke-width=\"1.7\" /><path d=\"m287 145-6-34q0-2 2-2l40-6q2 0 3 2l6 32Z\" fill=\"#eeeef0\" stroke-width=\"1.8\" /><path d=\"m284 108 41-6q2 0 3 3l6 32-2 1m-27 16 41-8\" stroke-width=\"1.15\" /><path d=\"m303 126 4-3 4 2-4 3Z\" fill=\"#9c83ee\" stroke-width=\"1\" />",
 agent:"<path d=\"M252 181v4l4 1 2-3m9-4v4l-4 1-1-3\" fill=\"#29262e\" stroke-width=\"1.5\" /><path d=\"M247 169q0-4 4-5l14-2q4-1 6 3l1 12q0 4-4 5l-13 2q-4 1-6-2Z\" fill=\"#c4f8d9\" stroke-width=\"1.7\" /><path d=\"M247 169q-1-3 3-4l12-2q3-1 4 3l1 11q0 3-3 4l-12 1q-3 0-4-3Z\" fill=\"#fff\" stroke-width=\"1.6\" /><path d=\"m254 164-1-5m-7 16-3-2m29 0 3-3\" stroke-width=\"1.5\" /><circle cx=\"252.6\" cy=\"157.8\" r=\"1.8\" fill=\"#54eb9b\" stroke-width=\"1.15\" /><path d=\"M251 173c0-1 1-2 2-2l8-1q2 0 2 2v2q0 2-2 2l-8 1q-2 0-2-2Z\" fill=\"#b5f6d1\" stroke-width=\"1.1\" /><path d=\"M254.5 173.2v.8m5-1.5v.9\" stroke-width=\"1.65\" />"
};
const ink='#2c2931',paper='#fff',ids=['shen','gu','lin'],limbs=['shen','gu-receive','gu-point','lin'];
function actor(id){
 const pupils={shen:'M131 90.2v.9',gu:'M219.1 61.3v1.1m12-2v1.1',lin:'M361 93v1'}[id];
 return '<g data-cast-actor="'+id+'">'+art[id+'Body']+'<g data-cast-head="'+id+'">'+art[id+'Head']+'<path d="'+pupils+'" data-cast-eyes="'+id+'" stroke-width="1.85"/><path data-cast-mouth="'+id+'" fill="'+ink+'" stroke-width="1.15"/></g></g>';
}
const grips={
 shen:'M-3-4C1-5 4-6 8-5l5 1c2 1 2 3 0 3L8-2l7 1c2 1 2 3 0 3l-6-1 5 2c1 1 0 2-2 2l-8-2-6 1Z',
 lin:'M-3-4 2-5l6-1 5 4c1 1 0 3-1 3l-5-3-2 2 5 2c2 1 2 3-1 3L4 3l-5 1Z'
};
function hand(id){
 if(id==='gu-receive')return '<g data-cast-hand="gu-receive"><path data-palm="gu-receive" data-cast-contact="thumb" fill="#fff" stroke-width="1.4"/><path data-finger="gu-receive" stroke-width=".88"/></g>';
 if(id==='gu-point')return '<g data-cast-hand="gu-point"><path data-palm="gu-point" data-cast-index="gu-point" fill="#fff" stroke-width="1.4"/><path data-finger="gu-point" stroke-width=".9"/></g>';
 return '<g data-cast-hand="'+id+'"><path data-palm="'+id+'" d="'+grips[id]+'" fill="#fff" stroke-width="1.45"/><path data-finger="'+id+'" fill="none" stroke-width="1"/></g>';}
function limb(id){return '<g data-cast-rig="'+id+'"><path data-cast-limb="'+id+'" fill="#fff" stroke-width="1.95"/><path data-cuff="'+id+'" stroke-width="1.35"/><path data-crease="'+id+'" stroke="#89838f" stroke-width="1.05"/></g>';}
const marks={one:[[331,167],[335,170],[341,163]],two:[[339,172],[343,175],[349,168]]};
const pathString=pts=>'M'+pts.map(p=>p.join(' ')).join('L');
function stage(){return '<svg data-film-cast viewBox="37 15 430 236" aria-hidden="true" focusable="false" style="width:100%;height:auto;display:block;overflow:visible" xmlns="http://www.w3.org/2000/svg"><g fill="#f3f2f4"><path d="M67 240q21-10 72-13 10 1 2 4l-67 15q-19 3-7-6ZM191 249q30-7 64-7 7 1-2 3l-50 10q-20 2-12-6ZM370 221q25-6 55-6 11 0 6 3l-51 9q-17 2-10-6Z"/></g>'+
 '<g fill="none" stroke="'+ink+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+art.chairs+actor('gu')+actor('shen')+actor('lin')+art.table+
 '<g transform="translate(42 14) scale(.86)">'+art.laptop+'</g>'+
 '<g data-cast-prop="range"><path d="m249 168 33-7 23 9-34 9Z" fill="#c7f0d8" stroke-width="1.4"/><path d="m247 165 34-7 23 9-34 9Z" fill="#fff" stroke-width="1.45"/><path d="m251 164 7-1.5 4 1.6-7 1.4Z" fill="#5bd798" stroke="none"/><path d="m261 164 13-2.8m-9 6 18-4m-14 6 9-2" stroke="#908894" stroke-width="1.05"/></g>'+
 '<g data-cast-prop="checklist"><path d="m312 166 35-10 24 14-36 11Z" fill="#edf6ef" stroke-width="1.4"/><path d="m311 164 35-10 24 14-36 11Z" fill="#fff" stroke-width="1.5"/><path d="m318 163 8-2m0 7 6-1.8m1 6 7-1.9" stroke="#a49ca7" stroke-width="1.15"/><path data-cast-mark="one" d="'+pathString(marks.one)+'" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1" stroke="#097b51" stroke-width="2.1"/><path data-cast-mark="two" d="'+pathString(marks.two)+'" pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1" stroke="#097b51" stroke-width="2.1"/></g>'+
 '<g transform="translate(14 42) scale(.86)">'+art.agent+'</g>'+
 limb('shen')+limb('lin')+'<g data-cast-behind="gu-receive"><path data-cast-support="fingers" fill="#f0edf3" stroke-width="1.3"/></g>'+
 '<g data-cast-prop="sheet"><path data-sheet-shadow d="M1-10 41-14 45 10 4 17Z" fill="#c9b2ff" stroke-width="1.55"/><path data-sheet-surface d="M0-12 39-16 44 8 3 15Z" fill="#fff" stroke-width="1.7"/><path data-cast-paper-edge="receiver" d="M7-12.72 22-14.26" fill="none" stroke-width="1.3"/><path d="m3-11 11-1 1 4-11 1Z" fill="#a278fa" stroke="none"/><path d="m8-3 20-3m-19 7 24-4m-23 8 11-2" stroke="#7d7585" stroke-width="1.2"/><path d="m34 2 1.9 1.5 4-5" stroke="#6b48a9" stroke-width="1.35"/></g>'+
 '<g data-cast-prop="pen"><path d="M0 0 1.6-6.7 10.9-24l3.1 1.8L5-5.4Z" fill="#a87bf7" stroke-width="1.3"/><path d="M0 0 1.6-6.7 5-5.4Z" fill="#fff" stroke-width="1"/><path d="m9.8-21.7 3 1.7" stroke-width="1"/></g>'+
 limb('gu-receive')+limb('gu-point')+limbs.map(hand).join('')+'</g></svg>';}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,x)=>a.map(y=>y*x);
const len=a=>Math.hypot(a[0],a[1]),norm=a=>mul(a,1/(len(a)||1)),normal=a=>[-a[1],a[0]],rad=x=>x*Math.PI/180,round=x=>Math.round(x*100)/100;
const at=(a,b,t)=>clamp((t-a)/(b-a)),rot=(a,ang)=>[a[0]*Math.cos(rad(ang))-a[1]*Math.sin(rad(ang)),a[0]*Math.sin(rad(ang))+a[1]*Math.cos(rad(ang))];
function keys(ks,t){
 if(t<=ks[0][0])return ks[0].slice(1);const ix=ks.findIndex(k=>t<=k[0]);if(ix<0)return ks.at(-1).slice(1);
 const a=ks[ix-1],b=ks[ix],prev=ks[ix-2],after=ks[ix+1],dt=b[0]-a[0],p=(t-a[0])/dt,p2=p*p,p3=p2*p;
 const slope=(m,n)=>m*n>0?2*m*n/(m+n):0;
 return a.slice(1).map((v,i)=>{const j=i+1,d=(b[j]-v)/dt,l=prev?slope((v-prev[j])/(a[0]-prev[0]),d):0,r=after?slope(d,(after[j]-b[j])/(after[0]-b[0])):0;return (2*p3-3*p2+1)*v+(p3-2*p2+p)*dt*l+(-2*p3+3*p2)*b[j]+(p3-p2)*dt*r;});
}
const pages=[[0,131,163,-5],[.22,135,156,-11],[.7,150,147,-13],[1.28,168,143,-8],[1.54,171,144,-6],[1.8,174,145,-4],[2.35,184,151,-3],[2.71,190,158,0],[2.88,191,160,1],[7,191,160,1]];
const shenPalm=[[0,118,164,-5],[1.7,159,128,-5],[1.93,153,130,-9],[2.34,139,148,-6],[2.86,128,162,0],[3.7,132,162,3],[5,130,163,2],[7,130,163,2]];
// Film-space fingertips and their elbow landmarks. Both palms are drawn along
// the same elbow-to-contact ray as the sleeve that supports them.
const guReceiveRest=[[0,198,148],[.44,192,145],[.84,185,139],[1.4,183,133],[2.8,205,154],[3.25,198,156],[3.85,191,153],[5.05,193,149],[7,193,149]];
const guReceiveElbow=[[0,215,123],[.75,211,119],[1.51,212,119],[1.95,216,123],[2.86,225,130],[3.58,219,130],[5.05,214,128],[7,214,128]];
const guIndicativeTip=[[0,255,148],[1.6,255,148],[2.5,254,148],[2.85,248,148],[3.18,235,150],[3.4,224,156],[3.62,224,156],[3.92,239,151],[4.19,255,155],[4.38,267,164],[4.57,267,164],[4.91,266,155],[5.36,258,149],[7,258,149]];
const guPointElbow=[[0,280,136],[1.7,280,136],[2.7,277,135],[3.4,270,136],[3.7,272,136],[4.38,285,138],[4.8,282,136],[5.4,280,135],[7,280,135]];
const penAir=[[0,348,149,-13],[.95,347,145,-17],[1.6,346,146,-17],[2.8,344,152,-10],[3.38,344,149,-11],[4.25,343,149,-8],[4.75,331,156,-6],[5.14,331,167,-4]];
const bodyKeys={shen:[[0,-2],[.75,5],[1.45,8],[2.15,4.2],[2.85,-1],[4,-.2],[5.4,1],[7,1]],gu:[[0,0],[.7,-1],[1.48,-5],[2.18,-2.5],[3.38,-2],[4.42,3.5],[5.55,2.1],[7,2.1]],lin:[[0,1],[1.05,-1],[2.8,-2],[3.42,-3.7],[4.52,-2],[5.4,-5],[6.38,-3.6],[6.85,0],[7,0]]};
const heads={shen:[[0,2,0,0],[.55,-4,1,0],[1.15,-10,1.8,-.5],[1.65,-8,1.6,0],[2.75,-.5,1,1],[3.48,2,0,1],[4.45,-1,1.3,.7],[6.05,2,1.1,.8],[6.8,-1,1.2,0]],gu:[[0,4,-.2,.4],[.85,-7,-1,1],[1.48,-12,-1,1],[2.7,-6,.6,1.5],[3.4,-4,-1,.8],[4.19,8,1.5,.8],[4.63,11,1.7,1],[5.9,5,1,1],[6.65,3,.8,0]],lin:[[0,2,-.8,.1],[1.05,-2,-1.5,-.35],[2.55,1,-1,0],[3.5,-3,-1.1,.7],[4.36,-6,-1.5,1],[5.25,-12,-.4,1.7],[6.18,-10,.25,1.5],[6.76,1,-1,-.3]]};
// Elbow landmarks describe out-of-plane foreshortening (the receiver turns his
// palm in, the writer rests her elbow). They keep the arm from flipping at a short reach.
const elbowGuide={shen:[[0,101,161],[.7,112,155],[1.5,132,149],[2,130,151],[2.9,106,163],[7,106,163]],
 lin:[[0,399,161],[2.8,398,165],[4.35,397,160],[5.48,391,169],[6.35,396,171],[6.85,400,160],[7,400,160]]};
const hips={shen:[107,164],gu:[237,148],lin:[379,166]},necks={shen:[115,112],gu:[235,85],lin:[383,113]};
const shoulder={shen:[104,133],'gu-receive':[209,107],'gu-point':[259,109],lin:[397,131]};
const around=(p,c,r)=>add(c,rot(sub(p,c),r));
function strokeAt(vertices,p){
 const a=len(sub(vertices[1],vertices[0])),b=len(sub(vertices[2],vertices[1])),d=(a+b)*p;
 return d<a?mix(vertices[0],vertices[1],d/a):mix(vertices[1],vertices[2],(d-a)/b);
}
const markTime=(t,a,b)=>{const v=at(a,b,t);return v*v*(3-2*v);};
function penPose(t){
 if(t<5.14)return keys(penAir,t);
 if(t<=5.57)return [...strokeAt(marks.one,markTime(t,5.14,5.57)),-4+markTime(t,5.14,5.57)*3];
 if(t<5.94)return keys([[5.57,341,163,-1],[5.71,343,159,-7],[5.84,338,166,-5],[5.94,339,172,-4]],t);
 if(t<=6.33)return [...strokeAt(marks.two,markTime(t,5.94,6.33)),-4+markTime(t,5.94,6.33)*3];
 return keys([[6.33,349,168,-1],[6.5,351,158,-7],[6.82,351,149,-15],[7,351,149,-15]],t);
}
// Two connected bone lengths are solved in the drawing plane, so an elbow bends
// as a hand approaches a sheet, while the fingers stay on the page's edge.
function sleeve(start,end,a,b,side,guide){
 const d=sub(end,start),distance=Math.max(.01,len(d)),dir=norm(d),n=normal(dir),reach=Math.min(distance,a+b-.02);
 const off=(a*a-b*b+reach*reach)/(2*reach),height=Math.sqrt(Math.max(0,a*a-off*off));
 const solved=add(add(start,mul(dir,off)),mul(n,height*side));
 const elbow=mix(solved,guide,.78),v=norm(sub(elbow,start)),w=norm(sub(end,elbow));
 const ns=normal(v),nw=normal(w),ne=norm(add(ns,nw)),atN=(p,n,x)=>add(p,mul(n,x));
 const fmt=p=>p.map(round).join(' '),s1=atN(start,ns,7.7),s2=atN(start,ns,-7.7),e1=atN(elbow,ne,6.4),e2=atN(elbow,ne,-6.4),w1=atN(end,nw,4.7),w2=atN(end,nw,-4.7);
 const shape='M'+fmt(s1)+'Q'+fmt(sub(start,mul(v,7.5)))+' '+fmt(s2)+'L'+fmt(mix(s2,e2,.75))+'Q'+fmt(e2)+' '+fmt(mix(e2,w2,.23))+'L'+fmt(w2)+'L'+fmt(w1)+'L'+fmt(mix(e1,w1,.22))+'Q'+fmt(e1)+' '+fmt(mix(s1,e1,.74))+'Z';
 const cuffPosition=sub(end,mul(w,4.4)),seam='M'+fmt(atN(cuffPosition,nw,4.9))+'L'+fmt(atN(cuffPosition,nw,-4.9));
 const ec=atN(elbow,ne,-1.5);
 return [shape,seam,'M'+fmt(sub(ec,mul(v,3)))+'Q'+fmt(ec)+' '+fmt(add(ec,mul(w,4)))];
}
// Gu's sleeves and hands are posed together. One pencil line runs from the
// resting elbow through the cuff, knuckles and indicated paper edge.
function guArm(start,elbow,tip,reach){
 const forward=norm(sub(tip,elbow)),wrist=sub(tip,mul(forward,reach)),upper=norm(sub(elbow,start)),upNormal=normal(upper),foreNormal=normal(forward);
 const side=norm(add(upNormal,foreNormal)),f=p=>p.map(round).join(' '),off=(p,n,r)=>add(p,mul(n,r));
 const cuff=sub(wrist,mul(forward,1.1)),seam=sub(wrist,mul(forward,5.3));
 const edges=sign=>{
   const s=off(start,upNormal,sign*7.3),bend=off(elbow,side,sign*6.7),end=off(cuff,foreNormal,sign*3.8);
   return {s,bend,end,before:mix(s,bend,.68),after:mix(bend,end,.3)};
 };
 const hi=edges(1),lo=edges(-1);
 const sleeve='M'+f(hi.s)+'Q'+f(sub(start,mul(upper,6.6)))+' '+f(lo.s)+'L'+f(lo.before)+'Q'+f(lo.bend)+' '+f(lo.after)+'L'+f(lo.end)+'L'+f(hi.end)+'L'+f(hi.after)+'Q'+f(hi.bend)+' '+f(hi.before)+'Z';
 const creased=off(elbow,side,-2.4);
 return {elbow,wrist,forward,tip,angle:Math.atan2(forward[1],forward[0])*180/Math.PI,sleeve,
  seam:'M'+f(off(seam,foreNormal,4.2))+'L'+f(off(seam,foreNormal,-4.2)),
  fold:'M'+f(sub(creased,mul(upper,2.7)))+'Q'+f(creased)+' '+f(add(creased,mul(forward,3.3)))};
}
function pinchOutline(close){
 // This right hand approaches the near rim from the receiver's side. Its
 // thumb lies on the face; its index/middle pads sit on the reverse layer.
 const f=round,k=close;
 return {
  face:'M13.7 0C13.9 -.9 13.2 -1.6 12.1 -1.9L'+f(9.4-.8*k)+' '+f(-3-.7*k)+'Q6 -4.7 3.7 -3.7L.4 -2.8 -2.8 -2.9 -2.8 2.8Q.5 2.5 3.3 3.4Q6.1 4.6 8.5 3.3L'+f(10.2-.8*k)+' '+f(2.2-.45*k)+'Q10.3 1.5 9.3 .85Q11.5 1.6 12.7 1.05Q13.65 .7 13.7 0Z',
  crease:'M5 -1.2Q7.2 -1.6 9 -1.05M4 2.25q1.5 .5 2.6 .2',
  under:'M3 -.5Q6.4 -1 9 -.05L'+f(15.7+2*k)+' '+f(.6+.25*k)+'Q'+f(17.1+2*k)+' 1.2 '+f(16.7+2*k)+' 2.2Q'+f(16.1+2*k)+' 3 '+f(13.6+2*k)+' 2.7L9.4 2.4 14.8 3.35Q16.2 4.1 14.7 4.8Q12.7 5.4 9.2 4.8L4 3.2Z'
 };
}
function indicatingOutline(extension){
 // Anatomical left hand, back uppermost. Four relaxed fingers share a
 // silhouette at rest; only the index lengthens during the two cues.
 const k=extension,f=round,reach=f(15+4.6*k);
 // Lay the thumb alongside the palm in the resting pose; tuck the other fingers
 // as the index extends. A softly rounded web avoids a deep V at the thumb.
 const m=f(14.6-3.6*k),r=f(13.25-2.85*k),l=f(11.45-2.2*k);
 const p=(x,y)=>f(x)+' '+f(y);
 return {reach,face:'M'+p(reach,0)+'Q'+p(reach+.05,-.95)+' '+p(reach-1,-1.15)
   +'L'+p(m-.9,-1.4)+'Q'+p(m+.15,-1.72)+' '+p(m-.25,-2.25)+'Q'+p(m-.45,-2.85)+' '+p(m-1.55,-2.7)
   +'L'+p(r-.7,-2.82)+'Q'+p(r-.05,-3.26)+' '+p(r-.44,-3.75)+'Q'+p(r-.9,-4.16)+' '+p(r-2,-3.96)
   +'L'+p(l-.25,-4.12)+'Q'+p(l-.6,-4.68)+' '+p(l-1.6,-4.66)+'Q6.5 -4.96 4.3 -4.04Q1.45 -2.64 -2.8 -2.8'
   +'L-2.8 2.66Q.6 2.55 3.55 3.52Q6.45 5.36 9.04 5.24Q10.56 5.19 11.02 4.5'
   +'Q11.45 3.82 10.57 3.41L9.0 3.05Q9.5 2.6 10.35 2.4'
   +'L'+p(reach-1.17,.94)+'Q'+p(reach,.73)+' '+p(reach,0)+'Z',
  crease:'M5.3 2.0Q7.3 2.43 9.03 3.03M'+p(l-.8,-3.71)+'l-2.25 .4M'+p(m-1.1,-1.42)+'l-2.7 .47'};
}
function mouth(id,strength){
 const place={shen:[130,104,7.2],gu:[227,76.4,8.1],lin:[364,109.4,7]}[id],x=place[0],y=place[1],w=place[2],open=strength*3.5;
 return 'M'+x+' '+y+'q'+round(w*.44)+' '+round(1.7-open*.4)+' '+w+' -1q-'+round(w*.46)+' '+round(3+open)+' -'+w+' 1Z';
}
function phonemes(t,a,b,phase){
 if(t<a||t>b)return 0;
 return Math.min(at(a,a+.08,t),1-at(b-.13,b,t))*(.2+.8*Math.pow(.5+.5*Math.sin((t-a)*16.2+phase),1.35));
}
const reducedPoses=[.44,1.56,2.86,3.43,4.39,5.58,6.77];
function sampleReduced(t){return t<1.28?reducedPoses[0]:t<2.4?reducedPoses[1]:t<3.2?reducedPoses[2]:t<4.05?reducedPoses[3]:t<5.15?reducedPoses[4]:t<6.34?reducedPoses[5]:reducedPoses[6];}
function mount(target){
 if(!target?.ownerDocument)throw new TypeError('片头需要插画容器');
 target.innerHTML=stage();const root=target.firstElementChild;
 const pick=(key,v)=>root.querySelector('[data-'+key+(v?'="'+v+'"':'')+']');
 const refs={};for(const id of ids)refs[id]={actor:pick('cast-actor',id),head:pick('cast-head',id),eyes:pick('cast-eyes',id),mouth:pick('cast-mouth',id)};
 const bones={};for(const id of limbs)bones[id]={arm:pick('cast-limb',id),hand:pick('cast-hand',id),cuff:pick('cuff',id),crease:pick('crease',id),finger:pick('finger',id)};
 const sheet=pick('cast-prop','sheet'),pen=pick('cast-prop','pen'),first=pick('cast-mark','one'),second=pick('cast-mark','two'),receiveBack=pick('cast-behind','gu-receive'),support=pick('cast-support','fingers'),receiveFace=pick('cast-contact','thumb'),pointFace=pick('cast-index','gu-point');
 const attr=(el,n,v)=>el.setAttribute(n,v);
 const trs=(node,p,r)=>attr(node,'transform','translate('+round(p[0])+' '+round(p[1])+') rotate('+round(r)+')');
 let previous=-1,dead=false;
 function render(seconds,state={}){
  if(dead)return;const real=clamp(Number(seconds)||0,0,7),t=state.reduced?sampleReduced(real):real;if(previous===t)return;previous=t;
  root.dataset.castBeat=t<1.5?'offer':t<2.85?'receive':t<4.03?'first-sheet':t<5.14?'second-sheet':t<6.34?'check':'agree';
  const angles={};for(const id of ids){
   const ref=refs[id],lean=keys(bodyKeys[id],t)[0],head=keys(heads[id],t);angles[id]=lean;
   attr(ref.actor,'transform','rotate('+round(lean)+' '+hips[id].join(' ')+')');
   attr(ref.head,'transform','rotate('+round(head[0])+' '+necks[id].join(' ')+')');
   attr(ref.eyes,'transform','translate('+round(head[1])+' '+round(head[2])+')');
   const speaking=id==='shen'?phonemes(t,.1,1.32,0):id==='gu'?phonemes(t,2.93,4.59,1):phonemes(t,6.4,6.92,.6);attr(ref.mouth,'d',mouth(id,speaking));
  }
  const page=keys(pages,t),flat=keys([[0,.53],[.62,.95],[1.54,1],[2.19,.9],[2.71,.52],[2.88,.49],[7,.49]],t)[0];
  attr(sheet,'transform','translate('+round(page[0])+' '+round(page[1])+') rotate('+round(page[2])+') scale(1 '+round(flat)+')');
  const penPos=penPose(t);trs(pen,penPos,penPos[2]);
  attr(first,'stroke-dashoffset',round(1-markTime(t,5.14,5.57)));attr(second,'stroke-dashoffset',round(1-markTime(t,5.94,6.33)));
  const L=add(page.slice(0,2),rot([.2,-1.6*flat],page[2]));
  // Both grips share the same sheet transform during the handover.
  const leftHold=add(L,rot([-9,1.5],page[2])),leftRelease=at(1.68,2.18,t),ls=keys(shenPalm,t);
  const shen=[...mix(leftHold,ls,leftRelease),page[2]*(1-leftRelease)+ls[2]*leftRelease];
  const nearRim=add(page.slice(0,2),rot([14,-13.44*flat],page[2])),held=markTime(t,.8,1.53)*(1-markTime(t,2.86,3.34));
  const receivingTip=mix(keys(guReceiveRest,t),nearRim,held);
  const extension=markTime(t,2.76,3.3)*(1-markTime(t,4.64,5.21)),pointer=indicatingOutline(extension),grip=pinchOutline(held);
  const guPose={
   'gu-receive':guArm(around(shoulder['gu-receive'],hips.gu,angles.gu),keys(guReceiveElbow,t),receivingTip,13.7),
   'gu-point':guArm(around(shoulder['gu-point'],hips.gu,angles.gu),keys(guPointElbow,t),keys(guIndicativeTip,t),pointer.reach)
  };
  for(const [id,q] of Object.entries(guPose)){
   const ref=bones[id];attr(ref.arm,'d',q.sleeve);attr(ref.cuff,'d',q.seam);attr(ref.crease,'d',q.fold);trs(ref.hand,q.wrist,q.angle);
   ref.arm.dataset.elbow=q.elbow.map(round).join(' ');ref.arm.dataset.wrist=q.wrist.map(round).join(' ');ref.hand.dataset.fingertip=q.tip.map(round).join(' ');
  }
  receiveFace.setAttribute('d',grip.face);pointFace.setAttribute('d',pointer.face);attr(bones['gu-receive'].finger,'d',grip.crease);attr(bones['gu-point'].finger,'d',pointer.crease);
  trs(receiveBack,guPose['gu-receive'].wrist,guPose['gu-receive'].angle);attr(support,'d',grip.under);
  receiveFace.dataset.grip=held===1?'holding':held>0?'moving':'free';pointFace.dataset.pose=extension>.9?'indicating':extension>0?'moving':'rest';
  const penGrip=add(penPos.slice(0,2),rot([5.6,-10.7],penPos[2])),linAngle=159+penPos[2]*.35,lin=[...sub(penGrip,rot([8.5,-1.4],linAngle)),linAngle];
  const poses={shen,lin},measure={shen:[39,38,1],lin:[36,37,-1]};
  for(const id of ['shen','lin']){
   const ref=bones[id],a=around(shoulder[id],hips[id],angles[id]),p=poses[id],mesh=sleeve(a,p,...measure[id],keys(elbowGuide[id],t));
   attr(ref.arm,'d',mesh[0]);attr(ref.cuff,'d',mesh[1]);attr(ref.crease,'d',mesh[2]);trs(ref.hand,p,p[2]);
   const curl=id==='shen'?1-leftRelease:1;
   attr(ref.finger,'d',id==='lin'?'M3 0q2-2 4-2m-3 5 3 .3':'M4 -2q'+round(2+curl)+' '+round(-2-curl)+' '+round(5+curl)+' '+round(-2.5-curl)+'M5 1l3 1');
  }
 }
 render(0);return {render,destroy(){dead=true;root.remove();}};
}
host.LimuFilmCast=Object.freeze({mount});
})(window);

