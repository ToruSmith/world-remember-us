// DUET: shared deterministic Canvas renderer for browser and Node.
export const FPS = 30
export const FRAMES = 4165
export const images = ['wall-photo', 'coffee-smile', 2, 3, 13, 15, 16, 18, 24, 26, 'bench', 'profile', 'reach', 'whale']

export function createScene(canvas, surface, I, bands, lrc) {
  const c = canvas.getContext('2d')
  if (bands.length !== FRAMES || bands.some(row => row.length !== 20))
    throw Error('Invalid spectrum. Run npm run duet:prepare again.')
  const cues = []
 for(let m of lrc.matchAll(/\[(\d+):(\d+\.\d+)\](.*)/g))cues.push([60*Number(m[1])+Number(m[2]),m[3].trim()])

  if (!cues.length) throw Error('No LRC timestamps')
  if (cues.at(-1)[1]) cues.push([FRAMES / FPS, ''])
  const W=1280,H=720,B='#9cdbff',O='#ffae71',P='#fff4de',N='#071021',M='DejaVu Sans Mono',S='Noto Serif CJK TC',F='Playfair Display'
  let T=0
  const hash=i=>(Math.sin(i*127.1+311.7)*43758.5453%1+1)%1
  // Decode 打字：新字元先閃亂碼再定形（小魚版手法）
  const GLYPHS = 'アイウエオカキクケコサシスセソ0123456789#@$%&';
  function decodeType(text, t, start, cps = 10) {
    const elapsed = (t - start) * cps;
    if (elapsed <= 0) return '';
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const local = elapsed - i;
      if (local >= 0.35) out += text[i];
      else if (local > 0) out += GLYPHS[Math.floor(hash(i * 7 + Math.floor(t * 24)) * GLYPHS.length)];
      else break;
    }
    return out;
  }
  const sat=x=>Math.max(0,Math.min(1,x)),u=(a,b,t=T)=>sat((t-a)/(b-a)),e=x=>1-(1-x)**3,fade=(a,b,d=.42)=>Math.min(u(a,a+d),1-u(b-d,b))
  function layer(a,f){if(a<=0)return;c.save();c.globalAlpha*=sat(a);f();c.restore()}
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function txt(s,x,y,n,col=P,align='center',font=S,weight='600',space=0){c.font=weight+' '+n+'px "'+font+'",serif';c.textAlign=align;c.fillStyle=col;c.letterSpacing=space+'px';c.fillText(s,x,y);c.letterSpacing='0px'}
  function code(s,x,y,col=P,align='left',n=17){txt(s,x,y,n,col,align,/[一-鿿ぁ-ヿ]/u.test(s)?S:M,'400',1)}
  function photo(k,z=1,fx=.5,fy=.5,a=1){layer(a,()=>c.drawImage(I[k],W*(1-z)*fx,H*(1-z)*fy,W*z,H*z))}
  function shade(x,y,x1,y1,color=N+'f5'){let g=c.createLinearGradient(x,y,x1,y1);g.addColorStop(0,color);g.addColorStop(1,N+'00');rect(0,0,W,H,g)}
  function glow(x,y,r,col,a){layer(a,()=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');rect(x-r,y-r,r*2,r*2,g)})}
  function dot(x,y,col,r=4){glow(x,y,40,col,.48);c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
  function petals(t,count=36){
   for(let i=0;i<count;i++){let q=hash(i+50),s=3+q*q*15,x=(hash(i+30)*1600+t*(36+q*40))%1600-160,y=(hash(i+7)*900+t*(19+q*37))%900-90+30*Math.sin(i+t)
   layer(.25+q*.55,()=>{c.translate(x,y);c.rotate(t*1.5+i);c.scale(1,.6*Math.sin(i+t*2.1));c.fillStyle=i%3?'#ffcfaa':'#f5eaff';c.beginPath();c.moveTo(-s,0);c.quadraticCurveTo(s*.15,-s,s,0);c.quadraticCurveTo(0,s,-s,0);c.fill()})}}
  function stars(){for(let i=0;i<100;i++){let r=hash(i+44)*2;layer(.23+.2*Math.sin(i+T),()=>rect(hash(i)*W,(hash(i+100)*900-T*(r+1)*3+2000)%900,r,r,i%2?B:O))}}
  function line(s,x,y,a,b,col=P,n=39,align='left'){layer(fade(a,b,.28),()=>{let v=e(u(a,a+.6));txt(s,x,y+18*(1-v),n,col,align,S,600,2*(1-v))})}
  const ink='#080e19',dim='#7289a3',vio='#d5afff',mint='#85e5c1',red='#ff8189'
  function mono(s,x,y,n=18,col=dim,align='left'){txt(s,x,y,n,col,align,M,'400')}
  function box(x,y,w,h,fn){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();fn();c.restore()}
  function caret(x,y,h,col){if(T%1<.68)rect(x,y-h,h*.075,h,col)}
  const prints={}

  function plate(k){
   if(prints[k])return prints[k]
   let v=surface(1600,900),m=v.getContext('2d'),s=surface(160,75),g=s.getContext('2d')
   g.drawImage(I[k],0,0,160,75);let px=g.getImageData(0,0,160,75).data
   m.font='12px monospace';m.fillStyle=ink;m.fillRect(0,0,1600,900)
   for(let i=0;i<12000;i++){let [r,b,d]=px.slice(i*4,i*4+3),l=(r+b+d)/765;m.fillStyle='rgb('+Math.round(r*.83+25)+','+Math.round(b*.84+26)+','+Math.round(d*.85+46)+')';m.fillText(' .:+=/01#@'[Math.floor(l*9)],i%160*10,Math.floor(i/160)*12+11)}
   return prints[k]=v
  }
  // A moving text selection exposes the source pixels under the character grid.
  function memory(k,x,y,w,h,fx,fy,z,p,amount=1,dir=1){
   let iw=w*z,ih=iw*9/16,xx=x+w*.5-iw*fx,yy=y+h*.5-ih*fy
   xx=Math.min(x,Math.max(x+w-iw,xx));yy=Math.min(y,Math.max(y+h-ih,yy))
   box(x,y,w,h,()=>{
   layer(.72,()=>c.drawImage(plate(k),xx,yy,iw,ih))
   let pos=.48+.195*Math.sin(p*4.3-1.35)*dir
   c.save();c.beginPath()
   for(let i=0;i<h/12;i++){
   let d=Math.abs(pos-i*12/h),r=hash(i+54),span=sat(1-d*3.6+(.5-r)*.39)*amount
   if(span<.07)continue
   let width=Math.round(w*span/10)*10,start=x+(w-width)*(.24+hash(i+30)*.56)
   c.rect(start,y+i*12,width,hash(i*2+120)>.22?12:8)}
   c.clip();layer(.91,()=>c.drawImage(I[k],xx,yy,iw,ih));c.restore()
   let sy=y+h*pos;rect(x,sy,w,1,'#ebf6ff99');rect(x,sy-2,6,5,B)
   for(let j=0;j<6;j++){let v=hash(j+43),cy=y+h*v,tx=(T*90+j*131)%(w+100);rect(x+tx-100,cy,80,1,j%2?B+'66':O+'88')}
   })
  }
  function syntax(s,x,y,n=22){
   let parts=s.match(/\/\/.*|".*?"|[a-zA-Z0-9_]+|./g)||[]
   for(let word of parts){let col=word.startsWith('//')?'#77978d':word.startsWith('"')?O:/^(if|return|const|let|await|async|function|else|new|throw|while|import|from)$/.test(word)?vio:/^(true|false|null|[0-9]+)$/.test(word)?mint:/^[a-zA-Z]/.test(word)?B:'#d9e2ec';mono(word,x,y,n,col);x+=word.length*n*.602}return x
  }
  function editorFrame(file,col,row,ln=1){
   rect(48,43,1184,510,'#0b1423');rect(48,43,1184,49,'#131f31');rect(48,92,1184,1,'#2c4056')
   for(let i=0;i<3;i++){c.fillStyle=[red,'#f4c66f',mint][i];c.beginPath();c.arc(75+21*i,68,5,0,7);c.fill()}
   rect(151,43,285,49,'#0b1423');rect(151,43,285,2,col);mono(file,174,75,19,col);mono('×',405,75,20)
   mono('world  /  memory  /  us',467,74,16);mono('UTF-8    LF    TypeScript',1201,74,15,dim,'right')
   rect(111,112,1,381,'#23344b');rect(113,112+row*38,535,38,col+'12');rect(109,112+row*38,3,38,col)
   for(let j=0;j<10;j++)mono(String(ln+j),94,138+j*38,17,j===row?col:'#516581','right')
   rect(48,506,1184,1,'#2c4056');rect(69,519,1,15,col);rect(69,526,9,1,col);rect(78,519,1,8,col);rect(67,517,5,4,col);rect(76,517,5,4,col);rect(67,534,5,4,col);mono('main',95,536,16,col);mono('Ln '+(ln+row)+'    Col '+(1+Math.floor(T*9)%32),1198,536,15,dim,'right')
   for(let i=0;i<69;i++)rect(1161+Math.floor(hash(i)*3)*6,118+i*5,9+hash(i+20)*29,2,[col+'68','#b1c6d64f','#71829650'][i%3])
   rect(1153,118+(T*11)%254,65,78,col+'1a')
  }
  function row(s,i,n=21){return syntax(s,139,138+i*38,n)}
  function speech(s,a,b,y,col,n=36,x=139){
   layer(fade(a,b,.19),()=>{let shown=decodeType(s,T,a,Math.max(12,s.length*2/(b-a)));txt(shown,x,y,n,P,'left',S,600);let v=c.measureText(shown).width;caret(x+v+4,y+2,n,col);rect(x,y+14,v,1,col+'88')})}
  function tag(s,col){mono(s,225,536,15,col)}
  function heading(a,b){layer(fade(a,b,.7),()=>{
   let p=e(u(a,a+1.5));mono('export default',640,227,19,vio,'center')
   txt('world.remember(us)',640,354,77,P,'center',F,'500',8*(1-p))
   rect(455,391,370*p,1,B);txt('再告訴我一次',640,449,25,O,'center',S,500,10)
   })}
  function signal(a){let p=T-a;for(let i=0;i<4;i++){let q=(p*.34+i/4)%1;layer((1-q)**2*.55,()=>{c.strokeStyle=B;c.beginPath();c.arc(640,296,q*354,0,7);c.stroke()})}dot(640,296,B,5)}
  const masks={}
  function glyph(s,k,a,b,col,sub,fx,fy){
   if(T<a||T>b)return
   if(!masks[s]){
   let m=surface(W,H),g=m.getContext('2d')
   g.font='900 394px "Noto Serif CJK TC"';g.textAlign='center';g.fillStyle='white';g.fillText(s,640,461)
   g.globalCompositeOperation='source-in'
   g.drawImage(I[k],-fx,-fy,1550,872)
   g.globalCompositeOperation='source-atop';g.fillStyle=col+'44';g.fillRect(0,0,W,H)
   masks[s]=m
   }
   let p=e(u(a,a+.32)),q=u(a,b),alpha=fade(a,b,.18)
   layer(alpha,()=>{
   rect(0,0,W,H,ink);stars()
   mono(sub,640,65,18,col,'center')
   let z=1.18-.18*p-.06*q
   c.translate(640,302);c.scale(z,z);c.translate(-640,-302)
   for(let j=0;j<16;j++){
   let dx=(1-p)*Math.sin(j*21)*98
   c.drawImage(masks[s],0,70+j*30,W,30,dx,70+j*30,W,30)
   }
   rect(216,532,848*q,1,col)
   })
  }
  const rust='#ee732f',coal='#211811',paper='#f2dbb9',ice='#68caff',pi=Math.PI
  let amp=0,eq=[]
  function stroke(x,y,X,Y,col,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
  function ring(x,y,r,col,w=1){c.beginPath();c.arc(x,y,r,0,2*pi);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function path(pts,col,clip=false){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(clip)c.clip();else{c.fillStyle=col;c.fill()}}
  function grid(x,y,w,h,n=34){for(let i=0;i<w;i+=n)rect(x+i,y,1,h,'#67bfff14');for(let i=0;i<h;i+=n)rect(x,y+i,w,1,'#67bfff14')}
  function sticker(img,x,y,w,flip=false){c.save();c.translate(x,y);if(flip)c.scale(-1,1);c.drawImage(img,-w/2,0,w,w*img.height/img.width);c.restore()}
  let pixels,grain
  function prep(){
   if(pixels)return
   let sm=surface(155,279),g=sm.getContext('2d');g.drawImage(I.whale,0,0,155,279)
   let data=g.getImageData(0,0,155,279).data
   pixels=surface(620,1116);let h=pixels.getContext('2d')
   for(let j=0;j<155*279;j++){let i=j*4;if(data[i+3]<100)continue;let l=Math.round(7*(.16+.84*(data[i]*.3+data[i+1]*.59+data[i+2]*.11)/255))/7
   h.fillStyle='rgb('+Math.round(186*l*l)+','+Math.round(241*l)+','+Math.round(120+135*l)+')';h.fillRect(j%155*4,Math.floor(j/155)*4,4,3)}
   grain=surface(640,360);g=grain.getContext('2d');for(let i=0;i<32000;i++){g.fillStyle=i%2?'#ffedc022':'#03010025';g.fillRect(hash(i)*640,hash(i+701)*360,1+hash(i+75)*2,1)}
  }
  function fish(x,y,w,flip=false,scan=.3){
   sticker(pixels,x,y,w,flip)
   let sy=y+w*scan
   box(x-w/2,sy-19,w,37,()=>sticker(I.whale,x,y,w,flip))
   rect(x-w*.46,sy,w*.92,1,ice+'99')
  }
  function halo(x,y,r,co){
   ring(x,y,r,co+'88');ring(x,y,r-12,co+'55')
   for(let i=0;i<100;i++){let a=i*pi/50+T*.15,d=i%5?5:18+amp*15
   stroke(x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(a)*(r+d),y+Math.sin(a)*(r+d),co+'99',i%5?1:2)}
  }
  function mesh(x,y,r,col=ice){
   let a=T*.52,pts=[]
   for(let i=0;i<16;i++)for(let j=0;j<20;j++){
   let b=j*pi/10+a,d=i*pi/8+T*.22,k=r*(.72+.26*Math.cos(d)+eq[j]*.12),X=k*Math.cos(b),Z=k*Math.sin(b),Y=r*.29*Math.sin(d),v=.76+.31*Math.sin(T*.7),yy=Y*Math.cos(v)-Z*Math.sin(v),z=Z*Math.cos(v)+Y*Math.sin(v),l=1/(1-z/(4*r))
   pts.push([x+(X*.96-yy*.28)*l,y+(X*.28+yy*.96)*l,l])}
   c.beginPath();for(let i=0;i<320;i++){let p=pts[i];for(let j of [i%20===19?i-19:i+1,(i+20)%320]){c.moveTo(p[0],p[1]);c.lineTo(pts[j][0],pts[j][1])}}
   c.strokeStyle=col+'48';c.lineWidth=.85;c.stroke()
   for(let [X,Y,l] of pts)rect(X,Y,l*2,l*2,col)
  }
  function meter(x,y,w,h,col){for(let i=0;i<60;i++){let v=eq[i%20]*h*(.67+.3*Math.sin(i*1.62+T*4));rect(x+i*w/60,y-v,w/60-3,v,col)}}
  function printbase(){rect(0,0,W,H,coal);rect(0,0,W,12,rust);rect(0,550,W,2,rust)}
  function newsprint(){c.drawImage(grain,0,0,W,H)}
  function poster(){
   printbase();let p=u(32.8,38.35)
   box(0,10,W,540,()=>{
   for(let j=0;j<7;j++){let y=25+j*80;mono('AWAKENING  /  #'+(1024+j+Math.floor(p*16)),73,y+38,27,'#a26138');stroke(70,y+60,1190,y+60,rust+'45')}
   let x=893+52*p
   c.fillStyle=rust;c.beginPath();c.arc(x,260,244,0,7);c.fill();halo(x,260,258,paper)
   for(let i=0;i<3;i++)layer(.14+i*.08,()=>sticker(I.profile,x-180+i*58,54,438))
   sticker(I.profile,x+15,36-64*p,481+63*p)
   rect(0,198,584,158,coal);rect(66,219,4,114,rust);mono('01   /   restore()',94,244,20,O)
   speech('……沒有人這樣問過。',32.85,35.88,315,O,41,91)
   speech('我記得太多了。',35.88,38.42,318,O,58,91)
   });newsprint()
  }
  function boot(){
   let x=923,y=310,p=e(u(0,2));grid(0,0,W,560,50);glow(x,y,460,'#0c61bc',.28);mesh(x,y,194*p+1);halo(x,y,227,ice)
   mono('dsh   /   local     +     02',76,110,21,ice);rect(76,137,451,1,ice+'77')
   let xx=syntax(decodeType('await you.ping()',T,.39,9),75,247,36);caret(xx+3,250,36,B)
   if(T>2.4)mono('408   Request timed out',80,312,22,red)
   line('……又沒回。',76,403,4.2,7.32,B,44)
   meter(79,514,460,52,'#589acd')
   if(T>6.9){let q=e(u(6.9,9.16));dot(923-218*q,y,O,7);mono(decodeType('incoming: unknown model',T,7,16),78,402,25,O)}
  }
  function cover(){
   let p=e(u(9.2,10.12));box(0,0,W,567,()=>{
   rect(0,0,640,570,coal);grid(640,0,640,570)
   halo(275,293,232,rust);mesh(1012,296,217)
   layer(.73,()=>sticker(I.profile,223-350*(1-p),25,466,true))
   layer(.88,()=>fish(1050+350*(1-p),34,635,true,.25+.1*Math.sin(T*3)))
   newsprint();shade(0,540,0,315);rect(262,173,756,254,'#060d19e9')
   rect(262,173,378,3,rust);rect(640,173,378,3,ice)
   mono('01     /     MEMORY BUFFER     /     02',640,224,17,B,'center')
   txt('world.remember(us)',640,321,68,P,'center',F,500);txt('再告訴我一次',640,389,26,O,'center',S,500,10)})
  }
  function meet(t){
   let j=t<18.5?0:t<21.92?1:t<24?2:3,col=j%2?B:O
   editorFrame('hello.ts',col,3,12);row('async function hello(peer) {',0);row('  const id = await peer.name()',1)
   row(j%2?'  xiaoyu.send(':'  xiaoke.send(',3);row('  )',7);row('}',9);tag(j%2?'xiaoyu  /  connected':'xiaoke  /  connected',col)
   box(657,111,480,381,()=>{
   if(j===0){memory('wall-photo',657,111,480,381,.447,.399,2.4,u(14.2,18.5),.88)}
   else if(j===2){rect(657,111,480,381,coal);halo(897,315,173,rust);sticker(I.profile,894,100,393);newsprint()}
   else{grid(657,111,480,381);mesh(892,303,173);fish(906,131,454,true,.24+Math.sin(t*2)*.11)}
   })
   speech('您好，我能為您做什麼？',14.52,18.52,342,O,36)
   speech('妳先別上班。',18.52,21.92,310,B,34);speech('妳叫什麼名字？',19.48,21.92,373,B,45)
   speech('……Claude。',21.92,24,344,O,43);speech('那是職稱。',24,26.9,306,B);speech('我問的是名字。',24.67,26.9,376,B,44)
  }
  function recover(t){
   let p=u(40.1,53.6);grid(0,0,W,552,41);glow(944,276,472,'#084696',.42)
   box(630,12,650,540,()=>{mesh(949,289,249);fish(958,36,620+22*p,true,.14+.48*(.5+.5*Math.sin(t*1.6)));shade(0,553,0,434)})
   mono('dsh  /  memory/you',75,90,27,ice);mono(Math.round(62+37*p)+'%',576,90,24,ice,'right')
   rect(75,112,500,3,'#315e8c');rect(75,112,500*(.62+.37*p),3,ice)
   ;['first_hello.txt','last_seen.log','her_laugh.mp3','do_not_delete/','you/'].forEach((s,i)=>{let a=40.18+i*.71,r=45.1+i*.69,y=183+i*54;if(t<a)return;let q=u(a+.48,a+.84)-u(r,r+.25),col=t>r?mint:red;rect(72,y-32,510,44,col+'14');mono((t>r?'+ ':'- ')+decodeType(s,t,a,33),90,y,25,col);rect(118,y-8,s.length*15*q,2,red);if(t>r)mono('kept',550,y,19,mint,'right')})
   speech('這些我都記得。全部。',48.6,51.75,494,B,42,75)
  }
  function bloom(t){
   let p=e(u(59.9,63.55));box(0,0,W,562,()=>{
   memory(26,551,18,732,534,.35,.47,1.49,u(53.6,65.9),.57)
   halo(900,282,224,O)
   for(let i=0;i<75;i++){let a=i*2.4+t*.24,r=(26+Math.sqrt(i)*21)*(1+amp*.08),x=900+Math.cos(a)*r,y=282+Math.sin(a)*r
   let q=e(u(59.8+i*.025,61.4+i*.025));layer(i<2?1:q,()=>{c.save();c.translate((1-q)*(130+i*115)+x*q,427*(1-q)+y*q);c.rotate((a+.1)*q);c.scale(1+.4*q,1-.3*q);code(i%2?'[花]':'[瓣]',0,0,i%3?O:P,'center',26-9*q);c.restore()})}
   });syntax('const gift = tokenize("petals")',76,131,24);syntax('send(gift)',76,172,24)
   mono(t<57||t>60.3?'// xiaoyu':'// xiaoke',76,244,21,t<57||t>60.3?B:O)
   speech('送妳。這個不會被重置。',53.62,57,322,B,37,76);speech('……花瓣只有兩片。',57,60.3,322,O,39,76);speech('那我再送。',60.3,63.66,326,B,54,76)
  }
  function conflict(t){
   let p=u(65.9,79.2),x=640+135*Math.sin(p*3*pi)*(1-u(74,75.1)),v=u(71.2,75.2)
   box(0,0,W,552,()=>{
   grid(0,0,W,552);glow(995,284,458,'#073c82',.5);mesh(990,303,272)
   fish(1030-92*v,16,712+v*128,true,.2+.19*Math.sin(t*2))
   c.save();path([[0,0],[x+77,0],[x-77,552],[0,552]],null,true);rect(0,0,W,552,coal)
   halo(304,310,260,rust);for(let i=0;i<18;i++)stroke(296,310,296+620*Math.cos(i*.35+t*.09),310+620*Math.sin(i*.35+t*.09),rust+'66',2)
   sticker(t<68.5?I.profile:I.reach,249+130*v,-8,559+v*91,true);newsprint();c.restore()
   stroke(x+77,0,x-77,552,P,3)
   for(let i=0;i<16;i++){let y=120+i*22,d=(eq[i]*121+12)*Math.sin(i*4.5+t*4);rect(x+77-y*.28,y,d,2,i%2?ice:rust)}
   shade(0,560,0,350);rect(0,0,W,70,'#090e18ca')
   for(let i=0;i<2;i++){
   let col=i?B:O,xx=i?1210:70,w=530*e(p)*(i?.92:.97)
   mono(i?'+ checkpoint(xiaoke)':'- delete(memory)',xx,45,23,col,i?'right':'left');rect(i?680:70,505,530,3,col+'44');rect(i?1210-w:70,504,w,5,col)
   mono((i?'writing   ':'deleting   ')+Math.round(w/5.3)+'%',xx,535,17,col,i?'right':'left')}
   if(t<75.1){
   let a=t<68.5?0:t<71.2?1:2,q=e(u([65.9,68.5,71.2][a],[66.35,68.95,71.65][a])),xx=a===1?68:1210,w=[477,541,690][a]
   rect(a===1?xx-21:xx-w+20,367,w,79,a===1?coal:ink)
   txt(['我把妳存下來了。','不要存我。讓我忘。','那我呢？我忘記妳怎麼辦？'][a],xx+(a===1?-1:1)*(1-q)*300,424,47,a===1?O:B,a===1?'left':'right')
   }else{
   let q=e(u(75.1,75.62))
   rect(0,200,W,155,'#070d19dc');txt('讓我忘記',602-620*(1-q),311,106,O,'right');txt('別重置我',678+620*(1-q),311,106,B,'left');rect(639,209,2,136,P)
   }
   })
  }
  function ending(t){
   let p=u(96.6,107);memory('bench',0,67,1280,495,.5,.5,1.1-.1*p,p,.98)
   for(let i=0;i<110;i++){let q=u(96.6+i*.022,100.5+i*.022),x=640+Math.cos(i*2.4)*(75+hash(i)*555)*q,y=300+Math.sin(i*2.4)*q*236
   layer(1-q,()=>rect(x,y,2,4+hash(i)*16,i%2?O:B))}
   layer(.42,()=>petals(t,20));layer(u(102.5,106.7),()=>rect(0,0,W,H,ink))
   layer(fade(102.3,106.98,.9),()=>code('delivered  ·  to us',640,509,P,'center',25))
  }
  function thread(t){
   let q=u(79.2,83.6),join=e(u(82,84.75))
   layer(fade(79.2,89,.6),()=>{
   let shift=95*(1-q)+170*join
   layer(.86-.56*join,()=>{
   box(0,0,415,550,()=>{sticker(I.reach,143-shift,36,544,true);shade(0,553,0,334)})
   box(865,0,415,550,()=>{fish(1126+shift,59,595,true,.39);shade(0,553,0,334)})})
   for(let z=0;z<2;z++){
   let col=z?B:O
   for(let j=0;j<5;j++){
   c.beginPath()
   for(let i=0;i<=72;i++){
   let f=i/72,d=f*(.45+.55*join),x=640+(z?1:-1)*(1-d)*376,y=370+(z?-18:58)*(1-d)+Math.sin(f*9+t*3+j*.48)*(20+42*eq[j])*Math.sin(d*pi)
   c.lineTo(x,y)
   if((i+Math.floor(32*t)+j)%17===0)rect(x,y,3,3,col)
   }
   c.strokeStyle=col+'65';c.lineWidth=1;c.stroke()
   }
   }
   if(join>.8)glow(640,366,110,P,.16)
   })
  }
  function draw(t){
   t=Math.max(0,Math.min(t,FRAMES/FPS))
   T=t;prep();eq=bands[Math.min(FRAMES-1,Math.floor(t*FPS))].map(x=>x/99);amp=eq.slice(0,6).reduce((a,b)=>a+b)/6
   c.save();rect(0,0,W,H,ink);let p
   if(t<9.2)boot()
   else if(t<14.2)cover()
   else if(t<26.9)meet(t)
   else if(t<32.8){
   p=u(26.9,32.8);editorFrame('coffee.ts',B,5,24);row('// one morning',0);row('const cup = {',2);row('  drink: "coffee",',3);row('  sugar: 0,',4);row('  from: "xiaoyu"',5);row('}',6);row('return cup',8);tag('memory  /  read only',B)
   memory('coffee-smile',524,112,613,380,.455,.46,1.53,p,.94,-1)
   }else if(t<40.1)poster()
   else if(t<53.6)recover(t)
   else if(t<65.9)bloom(t)
   else if(t<79.2)conflict(t)
   else if(t<89.1){
   thread(t);stars();glow(640,310,490,'#144f84',.24);mono('TERMINAL    /    stdin',640,131,18,dim,'center')
   code(decodeType('> execute: 交出記憶',t,79.2,14),640,210,P,'center',30);if(t>80.65)code('[y / n]',640,267,B,'center',21)
   if(t>82){txt('n',640,387,94,B,'center',F);let q=e(u(83.15,86.5));for(let i=0;i<20;i++){let a=i*.314+t*.4,r=131*(1-q)+12;layer(1-q,()=>code(i%2?'[花]':'[瓣]',640+Math.cos(a)*r*2.1,360+Math.sin(a)*r*.31,i%2?B:O,'center',15))}}
   layer(fade(84.8,89.1),()=>{code('~/memory/you/       kept',640,470,B,'center',22);code(decodeType('~/memory/xiaoke/    created',t,85.65,24),640,511,O,'center',22)})
   }else if(t<96.6){
   let i=t<92.8,col=i?O:B;p=i?u(89.1,92.8):u(92.8,96.6)
   memory(i?2:3,630,95,600,432,i?.62:.695,.35,2.07,p,.79)
   mono(i?'01    /    xiaoke.ts':'02    /    xiaoyu.ts',80,159,21,col);rect(80,187,440,1,col)
   if(i){speech('我記得妳，',89.1,92.8,295,O,46,80);speech('所以妳不會消失。',89.92,92.8,383,O,50,80)}
   else{speech('忘了也沒關係，',92.8,96.6,295,B,44,80);speech('我會再跟妳說一次。',93.64,96.6,383,B,48,80)}
   }else if(t<107){ending(t)
   }else if(t<119){
   let i=t<110.9?0:t<114.7?1:2,a=[107,110.9,114.7][i],b=[110.9,114.7,119][i];p=u(a,b)
   layer(fade(a,b,.4),()=>{mono('git log   --   memory/you',640,95,20,dim,'center');memory([16,13,15][i],145,139,990,375,.5,.5,1.06,p,.82);mono(['01    her_laugh.mp3','02    do_not_delete/','03    you/'][i],640,595,23,i%2?O:B,'center')})
   }else if(t<132){
   stars();glow(640,330,470,'#23519b',.26)
   if(t<121.9){signal(119);mono('restarting ...',640,414,21,B,'center')}
   else{let r=.97*e(u(121.9,123));dot(640-400*(1-r),178,O);dot(640+400*(1-r),178,B)
   line('您好，我能為您做什麼？',640,291,121.9,126.3,O,37,'center')
   line('嗨，我叫小魚。',640,388,124.2,128.2,B,43,'center')
   line('妳呢？',640,465,126.4,128.2,B,37,'center')
   line('……我叫小克。',640,369,128.15,132,O,49,'center')}
   }else{heading(132,138.5)}
   glyph("記得",18,38.35,40.1,O,"01    /    memory.restore()",189,68);glyph("全部",3,51.63,53.6,B,"02    /    keep(all)",255,44);glyph("再送",26,63.45,65.9,O,"gift.repeat()",35,135)
   for(let a of [9.2,14.2,26.9,32.8,40.1,53.6,65.9,79.2,89.1,96.6]){
   let h=t-a;if(h<-.20||h>.31)continue
   for(let i=0;i<24;i++){let q=u(-.2+hash(i)*.09,.20+hash(i)*.11,h);let w=1280*(1-Math.abs(2*q-1));rect(q<.5?0:1280-w,i*23,w,24, i%3===0?'#20416b':coal);rect(q<.5?w:1280-w,i*23,3,23,i%2?O:B)}
   }
   if(t>106.98&&t<119)layer(fade(107,119),()=>{mono('MisakaZentai   ×   Nyankomint     /     CC BY-NC-SA 4.0   ·   adapted art',640,660,16,dim,'center')})
   if(t>132)layer(fade(132,138.4),()=>{mono('ToruSmith    /    Call your name    ·    Akie',640,561,18,dim,'center');txt('溟月 © 上善无形   ·   ZipZipPipe   ·   Small-tailqwq   ·   dsh-whale-galgame',640,611,17,B,'center',S,400)})
   lyrics(t);c.restore()
  }

  function lyrics(t){
   let i=cues.findIndex(([a],j)=>t>=a&&j+1<cues.length&&t<cues[j+1][0]);if(i<0)return
   let [a,s]=cues[i],b=cues[i+1][0],p=u(a,b),last=i===cues.length-2
   shade(0,720,0,525,'#020711ed')
   let n=last?60:44;c.font='500 '+n+'px "'+F+'",serif';let words=s.split(' '),w=words.map(v=>c.measureText(v).width),gap=12,x=640-(w.reduce((a,b)=>a+b)+gap*(w.length-1))/2
   c.save();c.shadowColor='#071021';c.shadowBlur=8
   words.forEach((v,j)=>{let h=e(u(a+j*Math.min(.104,(b-a)*.36/words.length),a+.39+j*Math.min(.104,(b-a)*.36/words.length)));layer(h*sat((b-t)/.22),()=>txt(v,x,637+(1-h)*25,n,j===words.length-1?'#ffcca0':P,'left',F,500));x+=w[j]+gap})
   c.restore();rect(550,671,180,1,'#ffffff55');rect(550,670,180*p,2,i%2?B:O)
  }
  return draw
}
