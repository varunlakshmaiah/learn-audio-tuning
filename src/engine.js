const $=i=>document.getElementById(i),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),db=x=>10*Math.log10(Math.max(x,1e-20)),amp=d=>10**(d/20);
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('tune.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('tune.'+k,JSON.stringify(v))}catch{}}};
const hz=f=>f>=1000?(f/1000).toFixed(f<9950?1:0).replace(/\.0$/,'')+' kHz':Math.round(f)+' Hz',sgn=g=>(g>0?'+':g<0?'\u2212':'')+Math.abs(g).toFixed(1);
/* zones of hearing */
const Z=[
{n:'Sub bass',lo:20,hi:60,c:45,h:52,feel:'Felt more than heard',is:'Rumble, deep drops, the lowest organ and synth notes.',much:'Everything shakes and small speakers distort.',little:'Music feels light, but voices stay clear.'},
{n:'Bass',lo:60,hi:120,c:85,h:92,feel:'Punch and weight',is:'Kick drum thump and most bass guitar notes.',much:'Heavy, slow and tiring.',little:'Thin, with no punch.'},
{n:'Boom and mud',lo:120,hi:300,c:200,h:84,feel:'Warmth, or mud',is:'The warm part of voices, guitars and drums. Cars usually have too much here.',much:'Boomy, as if the singer is in a box.',little:'Cold and hollow.'},
{n:'Body',lo:300,hi:800,c:500,h:74,feel:'The heart of a voice',is:'The main energy of singing and speech, piano and guitar.',much:'Boxy, like a telephone.',little:'Voices sound far away.'},
{n:'Nasal',lo:800,hi:2000,c:1300,h:60,feel:'Edge of a voice',is:'The part that makes a voice sound nasal or a horn sound honky.',much:'Honky and shouty.',little:'Soft and distant.'},
{n:'Presence',lo:2000,hi:5000,c:3200,h:48,feel:'Clarity of words',is:'Consonants, guitar attack, snare crack. Your ear is most sensitive here.',much:'Harsh and tiring.',little:'Dull, words are hard to follow.'},
{n:'Sharpness',lo:5000,hi:9000,c:6800,h:36,feel:'S and T sounds',is:'The hiss of S sounds and the bite of cymbals.',much:'S sounds spit and sting.',little:'Smooth but veiled.'},
{n:'Air',lo:9000,hi:20000,c:12500,h:24,feel:'Sparkle and space',is:'Shimmer, room sound and breath. This fades with age, so you may hear less of it.',much:'Hissy and brittle.',little:'Closed in.'}];
const zoneOf=f=>Math.max(0,Z.findIndex(z=>f<z.hi));
/* filter maths: the same formulas real equalisers use */
const N=220,FR=Array.from({length:N},(_,i)=>20*1000**(i/(N-1)));
function resp(b,f){const A=10**(b.g/40),w=2*Math.PI*f/48000,q=b.t==='PK'||b.t==='LP'||b.t==='HP'?b.q:.7071,a=Math.sin(2*Math.PI*b.f/48000)/2/q,c=Math.cos(2*Math.PI*b.f/48000),s=2*Math.sqrt(A)*a;let B,D;
 if(b.t==='PK'){B=[1+a*A,-2*c,1-a*A];D=[1+a/A,-2*c,1-a/A]}
 else if(b.t==='LP'||b.t==='HP'){const k=b.t==='LP'?1-c:1+c;B=[k/2,b.t==='LP'?k:-k,k/2];D=[1+a,-2*c,1-a]}
 else{const z=b.t==='LS'?1:-1;B=[A*((A+1)-z*(A-1)*c+s),2*z*A*((A-1)-z*(A+1)*c),A*((A+1)-z*(A-1)*c-s)];D=[(A+1)+z*(A-1)*c+s,-2*z*((A-1)+z*(A+1)*c),(A+1)+z*(A-1)*c-s]}
 const m=v=>{const r=v[0]+v[1]*Math.cos(w)+v[2]*Math.cos(2*w),i=v[1]*Math.sin(w)+v[2]*Math.sin(2*w);return r*r+i*i};return db(m(B)/m(D))}
const curve=bs=>FR.map(f=>bs.reduce((s,b)=>s+(b.on===false?0:resp(b,f)),0));
const mean=(y,lo,hi)=>{let s=0,n=0;FR.forEach((f,i)=>{if(f>=lo&&f<=hi){s+=y[i];n++}});return s/n};
const rms=(y,ok)=>{let s=0,n=0;FR.forEach((f,i)=>{if(ok(f)){s+=y[i]**2;n++}});return Math.sqrt(s/n)};
const smooth=(y,oct)=>{const h=Math.round(oct/2*(N-1)/Math.log2(1000));return y.map((_,i)=>{let s=0,n=0;for(let j=Math.max(0,i-h);j<=Math.min(N-1,i+h);j++){s+=y[j];n++}return s/n})};
const interp=pts=>FR.map(f=>{let i=pts.findIndex(p=>p[0]>=f);if(i<0)return pts.at(-1)[1];if(!i)return pts[0][1];const[a,b]=[pts[i-1],pts[i]],k=Math.log(f/a[0])/Math.log(b[0]/a[0]);return a[1]+(b[1]-a[1])*k});
const pk=(f,g,q=1)=>({t:'PK',f,g,q}),ls=(f,g)=>({t:'LS',f,g,q:.71}),hs=(f,g)=>({t:'HS',f,g,q:.71});
const autopre=bs=>-Math.max(0,Math.max(...curve(bs)));

/* sound engine */
const A={ctx:null,buf:{},an:{},src:null,kind:'song',at:0,t0:0,cur:{},vol:.35};
const TY={PK:'peaking',LS:'lowshelf',HS:'highshelf',LP:'lowpass',HP:'highpass'};
let booting=null;
function ensure(){if(booting){A.ctx.resume();return booting}
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return Promise.reject(Error('This browser cannot play Web Audio.'));
 const x=A.ctx=new C(),G=v=>{const g=x.createGain();g.gain.value=v;return g},bq=()=>{const b=x.createBiquadFilter();b.type='peaking';b.gain.value=0;return b};
 A.inp=G(1);A.inp.channelCount=2;A.inp.channelCountMode='explicit';A.F=Array.from({length:6},bq);A.E=Array.from({length:10},bq);
 let p=A.inp;for(const b of A.F){p.connect(b);p=b}
 A.mix=G(1);A.dl=x.createDelay(.05);A.dg=G(0);p.connect(A.mix);p.connect(A.dl);A.dl.connect(A.dg);A.dg.connect(A.mix);p=A.mix;for(const b of A.E){p.connect(b);p=b}
 A.pre=G(1);p.connect(A.pre);const sp=x.createChannelSplitter(2),mg=x.createChannelMerger(2);A.L=x.createDelay(.05);A.R=x.createDelay(.05);A.pre.connect(sp);sp.connect(A.L,0);sp.connect(A.R,1);A.L.connect(mg,0,0);A.R.connect(mg,0,1);
 A.mat=G(1);mg.connect(A.mat);A.meter=x.createAnalyser();A.meter.fftSize=8192;A.meter.smoothingTimeConstant=.82;A.mat.connect(A.meter);A.out=G(A.vol**2);A.mat.connect(A.out);A.out.connect(x.destination);
 x.resume();return booting=makeSong(x.sampleRate).then(b=>{A.buf.song=b;A.buf.pink=pink(x);A.an.song=analyse(b);A.an.pink=analyse(A.buf.pink);A.set(A.cur)})}
/* p: f=fault filters, e=eq filters, pre dB, comb ms, l/r ms delay, match */
A.set=p=>{A.cur=p;if(!A.ctx||!A.F)return;const t=A.ctx.currentTime,go=(a,v)=>a.setTargetAtTime(v,t,.012);
 const put=(slot,b)=>{const on=b&&b.on!==false,ty=TY[on?b.t:'PK'];if(slot.type!==ty)slot.type=ty;go(slot.frequency,on?clamp(b.f,10,A.ctx.sampleRate/2-50):1000);go(slot.gain,on?b.g:0);go(slot.Q,!on?1:b.t==='LP'||b.t==='HP'?20*Math.log10(b.q):b.q)};
 A.F.forEach((s,i)=>put(s,p.f?.[i]));A.E.forEach((s,i)=>put(s,p.e?.[i]));go(A.pre.gain,amp(p.pre||0));A.dl.delayTime.setValueAtTime((p.comb||0)/1000,t);go(A.dg.gain,p.comb?1:0);go(A.mix.gain,p.comb?.6:1);
 A.L.delayTime.setValueAtTime((p.l||0)/1000,t);A.R.delayTime.setValueAtTime((p.r||0)/1000,t);go(A.mat.gain,p.match?amp(-(loudDelta([...(p.f||[]),...(p.e||[])])+(p.pre||0))):1)};
const KW=()=>KW.v||=curve([hs(1682,4),{t:'HP',f:38,g:0,q:.5}]);
function loudDelta(bs){const sp=(A.an[A.kind]||A.an.song)?.band;if(!sp||!bs.length)return 0;const c=curve(bs),k=KW();let a=0,b=0;sp.forEach((d,i)=>{const w=10**((d+k[i])/10);a+=w;b+=w*10**(c[i]/10)});return clamp(db(b/a),-24,24)}
A.now=()=>{const b=A.buf[A.kind];return b?(A.src?(A.at+A.ctx.currentTime-A.t0)%b.duration:A.at):0};
A.stop=()=>{if(A.tone)A.toneOff();if(!A.src)return;A.at=A.now();A.src.onended=null;A.src.stop();A.src=null;ui()};
A.play=async()=>{$('msg').textContent=booting?'':'Preparing the practice song\u2026';try{await ensure()}catch(e){$('msg').textContent=e.message;return}$('msg').textContent='';if(A.tone)A.toneOff();if(A.src)return;const b=A.buf[A.kind];A.src=A.ctx.createBufferSource();A.src.buffer=b;A.src.loop=true;A.src.connect(A.inp);A.at%=b.duration;A.src.start(0,A.at);A.t0=A.ctx.currentTime;ui()};
A.use=k=>{const was=!!A.src;A.stop();A.kind=k;A.at=0;$('src').value=k;A.set(A.cur);if(was)A.play()};
A.toneOn=async f=>{await ensure();A.stop();A.set({});const o=A.ctx.createOscillator(),g=A.ctx.createGain();g.gain.value=0;o.frequency.value=f;o.connect(g);g.connect(A.mat);o.start();g.gain.setTargetAtTime(.22,A.ctx.currentTime,.03);A.tone={o,g};ui()};
A.toneOff=()=>{const{o,g}=A.tone;g.gain.setTargetAtTime(0,A.ctx.currentTime,.02);o.stop(A.ctx.currentTime+.15);A.tone=null;ui()};
function ui(){$('play').textContent=A.src?'Stop':'Play';document.dispatchEvent(new Event('playstate'))}

function pink(x){const n=x.sampleRate*8,b=x.createBuffer(2,n,x.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let a=[0,0,0,0,0,0,0];for(let i=0;i<n;i++){const w=Math.random()*2-1;a[0]=.99886*a[0]+w*.0555179;a[1]=.99332*a[1]+w*.0750759;a[2]=.969*a[2]+w*.153852;a[3]=.8665*a[3]+w*.3104856;a[4]=.55*a[4]+w*.5329522;a[5]=-.7616*a[5]-w*.016898;d[i]=(a[0]+a[1]+a[2]+a[3]+a[4]+a[5]+a[6]+w*.5362)*.055;a[6]=w*.115926}}return b}
/* an original eight-bar groove, drawn note by note so nothing has to be downloaded */
async function makeSong(sr){const bpm=96,bt=60/bpm,bars=8,len=bars*4*bt,x=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,Math.ceil(len*sr),sr),bus=x.createGain();bus.gain.value=.5;bus.connect(x.destination);
 const nb=x.createBuffer(1,sr,sr),nd=nb.getChannelData(0);let seed=7;for(let i=0;i<sr;i++){seed=(seed*16807)%2147483647;nd[i]=seed/1073741823-1}
 const env=(t,a,pk,d)=>{const g=x.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+d);return g};
 const flt=(ty,f,q=.7,g=0)=>{const b=x.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;b.gain.value=g;return b};
 const pan=p=>{const s=x.createStereoPanner?x.createStereoPanner():x.createGain();if(s.pan)s.pan.value=p;s.connect(bus);return s},P={c:pan(0),l:pan(-.45),r:pan(.45)};
 const osc=(ty,f,t,d,out,det=0)=>{const o=x.createOscillator();o.type=ty;o.frequency.value=f;o.detune.value=det;o.connect(out);o.start(t);o.stop(Math.min(len,t+d));return o};
 const noise=(t,d,out)=>{const s=x.createBufferSource();s.buffer=nb;s.connect(out);s.start(t,(t*.37)%.5,d)};
 const roots=[55,43.65,65.41,49],ch=[[220,261.6,329.6],[174.6,220,261.6],[196,261.6,329.6],[196,246.9,293.7]],mel=[[659,1.5],[587,.5],[523,1],[440,1],[523,1.5],[440,.5],[392,2],[659,1],[784,1],[659,1],[587,1],[587,1.5],[494,.5],[440,2]];
 for(let b=0;b<bars;b++){const t=b*4*bt,r=roots[b%4];
  for(const k of[0,1.5,2,3.5].slice(0,b%2?4:3)){const g=env(t+k*bt,.002,.95,.32);g.connect(P.c);const o=osc('sine',130,t+k*bt,.4,g);o.frequency.setValueAtTime(130,t+k*bt);o.frequency.exponentialRampToValueAtTime(48,t+k*bt+.09);const c=env(t+k*bt,.001,.16,.02),h=flt('highpass',1800);h.connect(c);c.connect(P.c);noise(t+k*bt,.03,h)}
  for(const s of[1,3]){const g=env(t+s*bt,.001,.42,.17),h=flt('bandpass',2300,.5);h.connect(g);g.connect(P.c);noise(t+s*bt,.2,h);const g2=env(t+s*bt,.001,.3,.1);g2.connect(P.c);osc('triangle',196,t+s*bt,.14,g2)}
  for(let i=0;i<8;i++){const g=env(t+i*bt/2,.001,i%2?.2:.13,i===7?.22:.055),h=flt('highpass',7800);h.connect(g);g.connect(i%2?P.r:P.l);noise(t+i*bt/2,.24,h)}
  for(const[k,d,m]of[[0,1.3,1],[1.5,.45,1],[2,.9,1],[3,.45,1.5],[3.5,.45,2]]){const g=env(t+k*bt,.008,.5,d*bt),f=flt('lowpass',620,1);f.connect(g);g.connect(P.c);osc('sawtooth',r*m,t+k*bt,d*bt+.1,f)}
  ch[b%4].forEach((f,i)=>{for(const[p,d]of[[P.l,-7],[P.r,7]]){const g=env(t+.01,.05,.085,3.7*bt),l=flt('lowpass',2600);l.connect(g);g.connect(p);osc('sawtooth',f*(i?1:.5),t+.01,3.9*bt,l,d)}})}
 let t=0;for(let rep=0;rep<2;rep++)for(const[f,d]of mel){const L=d*bt,g=x.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.05);g.gain.setValueAtTime(.3,t+L*.75);g.gain.linearRampToValueAtTime(0,t+L*.97);g.connect(P.c);const s=x.createGain();s.gain.value=.5;for(const[c,q,a]of[[640,2,1],[1150,4,.55],[2750,5,.5],[3600,5,.3]]){const b=flt('bandpass',c,q),v=x.createGain();v.gain.value=a;s.connect(b);b.connect(v);v.connect(g)}const o=osc('sawtooth',f/2,t,L,s),vg=x.createGain();vg.gain.value=4;osc('sine',5.4,t,L,vg);vg.connect(o.frequency);const br=env(t,.004,.09,.07),h=flt('highpass',5200);h.connect(br);br.connect(P.c);noise(t,.08,h);t+=L}
 const out=await x.startRendering();let m=0;for(let c=0;c<2;c++)for(const v of out.getChannelData(c))m=Math.max(m,Math.abs(v));for(let c=0;c<2;c++){const d=out.getChannelData(c);for(let i=0;i<d.length;i++)d[i]*=.7/m}return out}

/* analysis */
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let l=2;l<=n;l<<=1){const h=l>>1,wr=Math.cos(2*Math.PI/l),wi=-Math.sin(2*Math.PI/l);for(let i=0;i<n;i+=l){let cr=1,ci=0;for(let k=0;k<h;k++){const a=i+k,b=a+h,xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;const q=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=q}}}}
function analyse(buf){const n=8192,sr=buf.sampleRate,L=buf.getChannelData(0),R=buf.numberOfChannels>1?buf.getChannelData(1):L,len=L.length,fr=Math.max(1,Math.min(260,Math.floor(len/n*2)-1)),hop=fr>1?(len-n)/(fr-1):0,w=Float64Array.from({length:n},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/n)),W=w.reduce((s,v)=>s+v*v,0),P=new Float64Array(n/2),kw=new Float64Array(n/2);
 for(let k=1;k<n/2;k++){const f=k*sr/n;kw[k]=10**((resp(hs(1682,4),Math.min(f,20000))+resp({t:'HP',f:38,g:0,q:.5},f))/10)}
 const fl=[];let ll=0,rr=0,lr=0;for(let j=0;j<fr;j++){const o=Math.max(0,Math.floor(j*hop)),a=new Float64Array(n),b=new Float64Array(n);for(let i=0;i<n;i++){const l=L[o+i]||0,r=R[o+i]||0;a[i]=l*w[i];b[i]=r*w[i];ll+=l*l;rr+=r*r;lr+=l*r}
  fft(a,b);let e=0;for(let k=1;k<n/2;k++){const p=(a[k]**2+b[k]**2+a[n-k]**2+b[n-k]**2)/(n*W);P[k]+=p;e+=p*kw[k]}fl.push(e)}
 const band=FR.map(f=>{const lo=f*2**(-1/6),hi=f*2**(1/6),a=Math.max(1,Math.round(lo*n/sr)),b=Math.min(n/2-1,Math.max(a,Math.round(hi*n/sr)));let s=0;for(let k=a;k<=b;k++)s+=P[k];return db(s/(b-a+1)*(hi-lo)*n/sr/fr)});
 const lu=v=>-.691+db(v),g1=fl.filter(v=>lu(v)>-70),avg=v=>v.reduce((s,q)=>s+q,0)/Math.max(1,v.length),g2=g1.filter(v=>lu(v)>lu(avg(g1))-10);
 let peak=0,clip=0,sq=0,run=0;for(let i=0;i<len;i++){const v=Math.max(Math.abs(L[i]),Math.abs(R[i]));if(v>peak)peak=v;sq+=(L[i]**2+R[i]**2)/2;if(v>=.999){run++;if(run===3)clip++}else run=0}
 return{band,peak:20*Math.log10(peak||1e-9),lufs:lu(avg(g2)),crest:20*Math.log10((peak||1e-9)/Math.sqrt(sq/len||1e-18)),clip,corr:lr/Math.sqrt(ll*rr||1),dur:len/sr}}
/* rough average balance of finished pop and rock, in third-octave bands */
const POP=interp([[20,-20],[31,-9],[40,-3],[50,0],[63,1.5],[80,1.5],[100,1],[125,0],[160,-1],[200,-2],[250,-2.5],[315,-3],[400,-3.5],[500,-4],[630,-4.5],[800,-5.5],[1000,-6.5],[1250,-7.5],[1600,-8.5],[2000,-9.5],[2500,-10.5],[3150,-11.5],[4000,-12.5],[5000,-14],[6300,-15.5],[8000,-17],[10000,-19],[12500,-22],[16000,-28],[20000,-38]]);
