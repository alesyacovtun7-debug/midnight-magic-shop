"use strict";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], range=n=>Array.from({length:n},(_,i)=>i),shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const {titles,rooms,intro,train,trainA,phrases,patterns,build,alex,gallery,hat,hatPics,bonus,bonusPics,trade,why,gift,tasks,extra,letters,letterText}=Q,{prices,budget,giftBudget}=Shop
const key='guru-midnight-2027-v1', main=$('main'), dialog=$('dialog')
const user=name=>({name,bag:[],sent:null,choices:[0,0,0,0,0],draft:null,stage:0,checks:[]})
function fresh(){return {c:0,done:[],pages:titles.map(()=>({})),group:[user('Guest')],who:0,quick:true,hints:true,motion:matchMedia('(prefers-reduced-motion: reduce)').matches,music:28,sound:55,muted:false}}
let s=fresh(),p,u,tab='',feedback='',timer,serial=0,busy=false
try{s=JSON.parse(localStorage.getItem(key))||s}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{notice('Storage is off. Keep this page open.')}}
function notice(t){$('#notice').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#notice').textContent='',2500)}
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const img=(n,c='',a='')=>`<img class="${c}" src="assets/images/${n}.webp" alt="${esc(a)}" draggable="false">`,object=(i,c='item')=>img('o'+i,c,W[i].name),life=(i,c='life')=>img('l'+i,c)
function btn(t,act,cl='',attrs=''){return `<button type="button" class="${cl}" data-a="${act}" ${attrs}>${t}</button>`}
const primary=(t,a)=>btn(t,a,'primary'),row=(...a)=>`<div class="row">${a.join('')}</div>`,stack=(...a)=>`<div class="stack">${a.join('')}</div>`,split=(a,b)=>`<div class="split"><div>${a}</div><div>${b}</div></div>`,hint=t=>s.hints?`<div class="hint">${t}</div>`:'',label=t=>`<div class="label">${t}</div>`,on=v=>v?'selected':'',head=t=>`<h3>${t}</h3>`,coin=n=>`<span class="price">${img('coin')}${n}</span>`,balance=(i=s.who)=>budget-s.group[i].bag.reduce((a,b)=>a+b.cost,0)
const speaker=`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg>`
const line=t=>`<span class="textline">${t}</span>`,phr=i=>line(phrases[i])
let ctx,master,musicBus,beat=0,nextBeat=0,noiseBuffer
function startAudio(){
if(!ctx&&window.AudioContext){ctx=new AudioContext();master=ctx.createGain();musicBus=ctx.createGain();master.connect(ctx.destination);musicBus.connect(ctx.destination);noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);let q=noiseBuffer.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1;mix()}
if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
}
function mix(){
if(ctx){master.gain.setTargetAtTime(s.muted?0:s.sound/100,ctx.currentTime,.04);musicBus.gain.setTargetAtTime(s.muted?0:s.music/100,ctx.currentTime,.12)}
}
function note(freq,dur,vol,delay=0,bus=master,type='sine',rise=.014,end=0){
if(!ctx||ctx.state!=='running')return
let a=ctx.currentTime+delay,g=ctx.createGain(),o
if(type==='noise'){o=ctx.createBufferSource();o.buffer=noiseBuffer;o.loop=true;let f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=.7;o.connect(f);f.connect(g)}
else{o=ctx.createOscillator();o.type=type;o.frequency.value=freq;if(end)o.frequency.exponentialRampToValueAtTime(end,a+dur);o.connect(g)}
g.connect(bus);g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(vol,a+rise);g.gain.exponentialRampToValueAtTime(.0001,a+dur);o.start(a);o.stop(a+dur+.02)
}
setInterval(()=>{
if(!ctx||ctx.state!=='running'||s.muted||!s.music||document.hidden)return
if(ctx.currentTime<nextBeat)return
let n=beat++%64,base=[146.83,116.54,174.61,130.81,146.83,98,116.54,110][n>>3],m=[1,1.5,2,2.38,3,2,1.5,2][n%8]
if(n%8===0){for(let r of [1,1.5,2.001])note(base*r,6,.053,0,musicBus,'sine',1.25)}
if(n%3!==1){note(base*m*2,3.8,.047,0,musicBus,'sine',.065);note(base*m*4.01,1.6,.009,0,musicBus)}
nextBeat=ctx.currentTime+.63
},100)
function fx(f='magic'){
if(s.muted||!s.sound)return
const hiss=(hz,dur,vol,t=0)=>note(hz,dur,vol,t,master,'noise',.048)
if(f==='train'){hiss(160,4,.65);for(let i=0;i<10;i++){hiss(320,.28,.26,i*.32);hiss(185,.22,.33,i*.32+.12)}note(415,2,.08,.23,master,'sine',.32,361);note(622,2,.05,.23,master,'sine',.32,542);return}
if(f==='paper'||f==='wing'){for(let i=0;i<(f==='wing'?7:3);i++)hiss(f==='wing'?410:2900,.38,.16,i*(f==='wing'?.24:.103));return}
if(f==='pop'){[410,610,820].forEach((v,i)=>note(v,.23,.12,i*.076,master,'sine',.025,v*2));return}
if(f==='chest'||f==='bid'){note(173,.32,.5,0,master,'triangle',.005,48);hiss(700,.25,.23);if(f==='bid')return}
if(f==='wrong'){hiss(580,.42,.13);return}
if(f==='flame')hiss(1350,.72,.24)
if(f==='final'){for(let i=0;i<12;i++)for(let r of [1,1.49,2.01,2.62])note(220*r,3.4,.09/r,i*1.12);[587,880,1175,1397,1760,2093,2349].forEach((v,i)=>note(v,4,.12,i*.31));return}
;(f==='cash'?[1770,2340,2890,2200]:[784,1175,1568]).forEach((v,i)=>note(v,f==='cash'?.52:1.55,.085,i*(f==='cash'?.065:.095)))
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){ctx?.suspend()}else ctx?.resume()})
function participants(name='person',exclude=-1,who=s.who){return `<select aria-label="${name==='person'?'Participant':'Recipient'}" data-field="${name}">${s.group.map((g,i)=>i===exclude?'':`<option value="${i}" ${i===who?'selected':''}>${esc(g.name)}</option>`).join('')}</select>`}
function person(){return row(participants(),btn('+','add','plus','aria-label="Add participant"'),s.c===7?coin(balance()):'')}
function updateHeader(){
$('#stars').innerHTML=titles.map((t,i)=>btn('★','jump '+i,(s.done.includes(i)?'done ':'')+(s.c===i?'current':''),`title="${i+1}. ${t}" aria-label="${t}" ${s.c===i?'aria-current="step"':''}`)).join('')
$('#sound').innerHTML=speaker+(s.muted?'<i></i>':'')
$('#sound').title=s.muted?'Unmute':'Mute'
document.body.classList.toggle('still',s.motion)
}
function render(animate=false){
let focus=document.activeElement?.dataset.a
p=s.pages[s.c];u=s.group[s.who];serial++;updateHeader()
let c=s.c,open=c===0,final=c===10&&u.stage===4
let [content,instruction=tasks[c],nav=true]=[invitation,express,potions,wand,book,paintings,sorting,shop,gifts,spark,future][c]()
main.className=(open||final?'cover':'page')+(animate?' enter':'')
main.dataset.chapter=c
main.innerHTML=open||final?content:`<section class="paper"><div class="heading">${label('Chapter '+(c+1))}<h2>${titles[c]}</h2>${instruction?`<div class="inst">${line(instruction)}</div>`:''}</div>${content}</section>${nav?row(btn('‹ &nbsp; Back','prev','dark'),primary('Next chapter &nbsp; ›','next')):''}`
if(animate){window.scrollTo(0,0);main.scrollTop=0}
else if(focus&&!dialog.open)$$('main [data-a]').find(x=>x.dataset.a===focus)?.focus({preventScroll:true})
if(s.c===9&&p.count>0&&p.count<5){$('.spark')?.focus({preventScroll:true})}
save();if(!document.hidden){let file=["train","room0","wand","book","art0","hat","shop","presents","spark","desk"][c];if(file){let im=new Image();im.src="assets/images/"+file+".webp"}}
}
function go(n,finish=false){
if(n<0||n>10)return
if(dialog.open)dialog.close();tab='';feedback=''
if(finish&&!s.done.includes(s.c))s.done.push(s.c)
if(n!==s.c&&finish)fx(n===1?'train':'paper')
s.c=n;render(true)
}
function later(f,ms){let a=serial;setTimeout(()=>{if(a===serial)f()},s.motion?0:ms)}
function modal(t,body){
dialog.innerHTML=`<div class="modalhead">${head(t)}${btn('×','close','close','aria-label="Close"')}</div>${body}`
if(!dialog.open){dialog.showModal()}
dialog.scrollTop=0
}
function panel(which){
tab=which
if(which==='words'||which==='phrases'){
modal('Magic Help',row(btn('Magic Words','words',on(which==='words')),btn('Magic Phrases','phrases',on(which==='phrases')))+
(which==='words'?`<div class="glossary">${W.map((w,i)=>`<article>${life(i)}<div><b>${line(w.name)}</b>${line(w.example)}</div></article>`).join('')}</div>`:stack(...phrases.map((t,i)=>row(phr(i),i<5?line(build[i][0]):i===8?line(extra[7]):i===9?line(hat[4]):i===10?line(hat[3]):'')))))
return
}
modal('Teacher controls',stack(
row(btn('Previous chapter','prev'),btn('Next chapter','jump '+Math.min(10,s.c+1)),btn('Skip activity','skip')),
`<select data-field="jump" aria-label="Jump to chapter">${titles.map((t,i)=>`<option value="${i}" ${i===s.c?'selected':''}>${i+1}. ${t}</option>`).join('')}</select>`,
row(participants(),btn('Add participant','add'),btn('Edit name','edit'),btn('Undo purchase','undo')),
row(btn('Quick Challenge','mode 1',on(s.quick)),btn('Full Challenge','mode 0',on(!s.quick))),
row(btn(s.hints?'Hide hints':'Show hints','hints'),btn('Replay animation','replay'),btn('Fullscreen','full'),btn('Reduced motion','motion',on(s.motion))),
...['music','sound'].map((k,i)=>`<label class="volume">${btn(['Music','Sound effects'][i],'toggle '+k,on(s[k]>0))}<input type="range" min="0" max="100" data-field="${k}" value="${s[k]}" aria-label="${k}"><output>${s[k]}</output></label>`),
row(btn('Reset activity','confirm activity'),btn('Reset game','confirm game'))))
}
function nameDialog(edit){
tab=edit?'edit':'add'
modal(edit?'Edit name':'Add participant',`<form id="namer" class="stack"><input maxlength="32" aria-label="Name" placeholder="Name" value="${edit?esc(u.name):''}"><button class="primary">Save</button><small id="validation"></small></form>`)
$('#namer input').focus()
}
document.addEventListener('submit',e=>{
e.preventDefault();let name=$('#namer input').value.trim()
if(!name||s.group.some((x,i)=>x.name.toLowerCase()===name.toLowerCase()&&(tab!=='edit'||i!==s.who))){$('#validation').textContent='Enter a new name.';return}
if(tab==='edit')u.name=name
else{s.who=s.group.push(user(name))-1}
dialog.close();render();if(s.c<7)panel('settings')
})
function invitation(){
if(!p.open)return [`<div class="hero"><div class="ornament">✧ &nbsp; ✦ &nbsp; ✧</div><h1>The Midnight<br>Magic Shop</h1><div class="subtitle">Create Your 2027</div>${btn(img('envelope')+'<span>Open your invitation</span>','open','envelope')}</div>`]
return [`<section class="paper letter">${row(img('clock','mini'),img('coin','mini'),img('o0','mini'),img('wand','mini'))}${head(intro[0])}${intro.slice(1,-1).map(t=>`<div>${t}</div>`).join('')}<em>${intro.at(-1)}</em>${row(primary('Begin your journey','next'))}</section>`]
}
function express(){
p.lit??=[];let i=p.i
return [split(`<div class="train frame">${img('train')}<div class="window"></div><i class="steam"></i>${img('lamp','lamp')}${img('cup','cup')}</div>`,
stack(`<div class="candles">${train.map((t,j)=>btn(`<i></i>${img('candle')}<span>${j+1}</span>`,'light '+j,`candle ${p.lit.includes(j)?'lit':''} ${on(i===j)}`,`aria-label="Candle ${j+1}"`)).join('')}</div>`,
i==null?row(img('candle','mini'),'→',head('?'),'→',life(12,'thumb')):`<div class="question">${img('q'+i,'thumb')}${head(line(train[i]))}${hint([line(extra[32]),line(extra[33]),row(phr(11),phr(12)),row(phr(11),phr(12)),line(extra[34]),line(extra[34])][i])}${i===2||i===3?'':line(trainA[i])}</div>`))]
}
function tabs(){return row(...rooms.map((t,i)=>btn(t,'room '+i,on(p.r===i))))}
const five=()=>range(5).map(j=>p.r*5+j)
function shelf(hide=-1){
return `<div class="shelf r${p.r}">${five().map(i=>`<div class="slot">${i===hide?'<span>?</span>':btn(`${object(i)}<i></i>`,
p.quiz?'guess '+i:'learn '+i,'potion '+on(!p.quiz&&p.i===i||p.solved&&p.order[p.step]===i),`aria-label="${p.quiz?'Object '+(i%5+1):W[i].name}" style="--h:${i*73}deg"`)}${!p.quiz&&p.seen.includes(i)?'<b>★</b>':''}</div>`).join('')}</div>`
}
function potions(){
p.r??=0;p.seen??=[];p.passed??=[]
let r=p.r,i=p.i,all=five().every(v=>p.seen.includes(v))
if(!p.quiz)return [stack(tabs(),split(stack(shelf(),label(`The Room of ${rooms[r]} · ${five().filter(v=>p.seen.includes(v)).length} / 5`),all?primary(p.passed.includes(r)?'Play again':'Start challenge','quiz'):''),
i==null?stack(img('room'+r,'wide frame'),head('The Room of '+rooms[r])):stack(life(i,'scene frame'),head(line(W[i].name)),line(W[i].example)))),tasks[2],p.passed.length===4]
let n=p.order[p.step],sol=p.solved
return [stack(row(btn('‹ Shelf','shelf'),head(['The Magic Mirror','The Secret Objects',"What’s Missing?",'The Lost Labels'][r]),label(`${p.step+1} / 5`)),
r===3?stack(head(line(W[n].name)),row(...p.options.map((x,j)=>btn(life(x,'thumb'),'guess '+x,'photo '+on(sol&&n===x),`aria-label="Picture ${j+1}"`)))):r===0?life(n,'mirror'):r===1?stack(head(W[n].name),shelf()):stack(shelf(p.hide&&!sol?n:-1),!p.hide&&!sol?primary('Lights out','hide'):''),
sol?row(head(line(W[n].name)),primary(p.step<4?'Next':r===3?'Finish':'Next room','quiznext')):r===0||r===2&&p.hide?primary('Reveal','reveal'):'',feedback),extra[r],false]
}
function startRound(){
p.solved=p.hide=false;feedback='';p.options=shuffle(five());render()
}
function wand(){
let n=s.quick?10:20
if(!p.pool||p.pool.length!==n){p.pool=shuffle(range(20)).slice(0,n);p.step=0;p.score=0;p.active=p.solved=false}
let j=p.step,i=p.pool[j],type=j%3,w=W[i]
if(j===n)return [stack(img('wand','large'),head('★ '+p.score+' / '+n),btn('Play again','retry'),row(btn('Quick Challenge','mode 1',on(s.quick)),btn('Full Challenge','mode 0',on(!s.quick)))),null]
let controls=row(btn('Quick Challenge','mode 1',on(s.quick)),btn('Full Challenge','mode 0',on(!s.quick))),status=label(`Spell ${j+1} of ${n} &nbsp; ◆ &nbsp; Correct: ${p.score}`)
let stick=btn(img('wand')+'<i></i>','cast','wand','aria-label="Tap the wand"')
let word=x=>W[x].name.toLowerCase().split(' ').at(-1),gap=w.example.replace(word(i),'_____')
return [stack(controls,status,p.active?split(stack(type===1?head(w.name):life(i,'scene frame'),type===2?head(gap):''),
stack(row(...p.opts.map((x,k)=>btn(type===1?life(x,'thumb'):type===2?word(x):W[x].name,'answer '+x,(type===1?'photo ':'')+on(p.solved&&i===x),`aria-label="Option ${k+1}"`))),feedback,p.solved?row(head('★ '+w.name),primary(j===n-1?'Results':'Next spell','cast')):'')):stick),p.active?extra[25+type]:tasks[3],false]
}
function displayCase(i){
const objects=W.map(({name},id)=>`<div class="slot">${btn(
object(id)+`<span class="product">${name}</span>`+coin(prices[id]),
'select '+id,'stock '+on(id===i),`aria-pressed="${id===i}" aria-label="${name}, ${prices[id]} coins"`)}</div>`).join('')
return `<div class="market">
<div class="till">${person()}${row(btn('Numbers','numbers'),btn('Undo purchase','undo'),btn('Magic auction','auction'))}</div>
<div class="cabinet" aria-label="All items">${objects}</div>
<div class="counter">
<div class="basket">${img('register','mini')}${head(W[i].name)}${coin(prices[i])}</div>
${hint(row(line(W[i].example),phr(13),phr(14),phr(16)))}
${primary('Buy','buy')}
</div>
<div class="bag">${img('chest','tiny')}${u.bag.map(x=>object(x.id,'tiny')).join('')}<span role="status">${feedback}</span></div>
</div>`
}
function sentencePage(k,j){
if(k===5){k=0;j=0}
const start=phrases.slice(0,5).map((t,x)=>btn(t,'form '+x,on(k===x),`aria-pressed="${k===x}"`))
const fixed=[6,7].map(x=>btn(phrases[x],'form '+x,on(k===x),`aria-pressed="${k===x}"`))
const options=patterns[k],id=options[j],sentence=build[k][j]
const left=stack(label('1 · Choose a phrase'),row(...start),`<div class="orSay">Or use a full sentence</div>`,stack(...fixed))
const pictures=options.map((v,x)=>btn(object(v,'mini')+`<span>${W[v].name}</span>`,'build '+x,'wordpic '+on(j===x),`aria-label="${W[v].name}" aria-pressed="${j===x}"`)).join('')
const right=k<5?stack(label('2 · Choose a picture'),`<div class="picturebank">${pictures}</div>`):stack(label('2 · Look at the picture'),life(id,'readyPicture'),head(W[id].name))
return [stack(`<div class="spread practice">${split(left,right)}</div>`,
`<div class="readback" aria-live="polite">${life(id,'examplePhoto')}${stack(label('3 · Say it to your partner'),head(`${sentence} <em>What about you?</em>`))}</div>`,
primary('Meet Alex ›','book 2')),extra[4],false]
}
function book(){
let k=p.form??0,j=p.idx??0,stage=p.stage||0
if(!stage)return [btn(img('book','large bookcover'),'book 1','bare','aria-label="Open book"'),tasks[4],false]
if(stage===1)return sentencePage(k,j)
if(stage===2){let a=p.story??0;return [stack(split(img(['q0','l20','l23','l13','l17','airport'][a],'scene frame'),stack(...alex.map((t,x)=>btn(t,'story '+x,on(x===a))))),row(btn('‹ Phrases','book 1'),primary('Choose for Alex','book 3'))),extra[5],false]}
p.picks??=[]
return [stack(row(...[17,5,13,9,10,4].map(v=>btn(object(v,'thumb')+'<br>'+W[v].name,'alex '+v,on(p.picks.includes(v))))),hint(row(line(alex[4]),line(alex[3]))),feedback,p.picks.length===3?head('★ '+alex[5]):label(p.picks.length+' / 3'),btn('‹ Story','book 2')),extra[6],p.picks.length===3]
}
function painting(i){return `<div class="art a${i}" style="background-image:url(assets/images/art${i}.webp)"><i></i></div>`}
function paintings(){
let i=p.i,g=gallery[i]
return [stack(hint(row(...[0,1,2,4,5].map(phr))),i==null?`<div class="gallery">${gallery.map(([t],x)=>btn(painting(x)+t,'picture '+x,'frame')).join('')}</div>`:split(`<div class="frame animate">${painting(i)}</div>`,stack(head(g[0]),...g.slice(1,4).map(line),hint(g[4]),btn('‹ All pictures','all'))))]
}
function promptBox(t,pics){
return stack(row(...pics.map(x=>life(x,'thumb'))),head(line(t)),hint(row(...(t.startsWith('Do')?[11,12,0,1,5]:[0,1,8,5]).map(phr))),primary('New question','draw'))
}
function sorting(){
let n=p.ask,h=[0,3,1,3,2,1,0,2,1,0,0,1,2,3,0,1][n]
return [split(btn(`<div class="hat">${img('hat')}</div>`,'draw','bare','aria-label="Tap the hat"'),n==null?stack(img('q0','thumb'),row(object(0,'chosen thumb'),object(5,'thumb')),head(line(extra[7]))):stack(row(object([1,6,11,15][h],'mini'),label('The '+['Dreamers','Achievers','Explorers','Healers'][h])),promptBox(hat[n],hatPics[n])))]
}
function talk(text,male,action,title){
return stack(head(title),`<div class="lines">${text.map((t,i)=>line(`<b>${male(i)?'B':'A'}</b> &nbsp; ${t}`)).join('')}</div>`,primary(action,'trade'))
}
const merchant=i=>[0,2,5,7].includes(i),friend=i=>i%2===1
const numbers='Ten|Fifteen|Twenty|Twenty-five|Thirty|Thirty-five|Forty|Forty-five|Fifty|Fifty-five|Sixty|Sixty-five|Seventy|Seventy-five|Eighty|Eighty-five|Ninety|Ninety-five|One hundred'.split('|')
function shop(){
p.stage??=0;p.i??=0
if(p.stage===0)return [split(btn(`<div class="door">${img('shop')}<i></i><i></i></div>`,'door','bare','aria-label="Open the door"'),stack(img('wallet','medium'),person(),primary('Enter the shop','door'))),tasks[7],false]
if(p.stage===1)return [split(img('shop','wide frame'),stack(person(),row(...range(19).map(j=>btn(coin(j*5+10),'number '+j,on(j===p.num)))),head(p.num==null?'':numbers[p.num]+' coins'),primary('Meet the shop assistant','meet'))),extra[8],false]
if(p.stage===2)return [split(stack(img('shop','wide frame'),row(object(16,'thumb'),coin(20),img('gift','thumb'))),talk(trade,merchant,'Start shopping','A · Customer &nbsp; B · Shop assistant')),extra[9],false]
if(p.auction){
let a=p.auction,b=a.bid,i=a.items[a.at]
return [stack(person(),split(stack(row(img('hammer','thumb'),head('The Magic Auction')),i!=null?stack(object(i,'medium'),head(W[i].name),label(`Lot ${a.at+1} / 3`)):head('Sold out')),
stack(i!=null?stack(b?head(esc(s.group[b.who].name)+' · '+b.cost+' coins'):label('Start · 10 coins'),row(...range(10).filter(x=>10*x>=(b?.cost||0)).map(x=>btn(coin((x+1)*10),'bid '+(x+1)*10))),b?primary('Sold!','sold'):'',feedback):'',hint(row(...why.map(line))))),btn('Back to the shop','leave')) ,extra[11],false]
}
let i=p.i
return [displayCase(i),extra[10]]
}
function transaction(i,cost,who,auction=false){
const buyer=s.group[who]
if(cost>balance(who)){wrong('Not enough coins.');return}
if(busy)return
busy=true;fx('cash')
let from=$('.slot .selected img')||$('.medium'),to=$('.bag img')||$('.price'),wallet=$('.price'),cash=$('img[src*="register"]')||to
if(!s.motion&&from&&to){
const fly=(file,a,b,d,ms,cl)=>{if(!a||!b)return;let el=document.createElement('img');el.src='assets/images/'+file+'.webp';el.className='flight '+cl;document.body.append(el)
let loc=x=>{let r=x.getBoundingClientRect();return `translate(${r.x+r.width/2}px,${r.y+r.height/2}px) translate(-50%,-50%)`}
let anim=el.animate([{transform:loc(a)},{transform:loc(a)+' translateY(-45px) scale(1.25)',offset:.4},{transform:loc(b)}],{delay:d,duration:ms,easing:'ease-in-out'})
anim.onfinish=()=>el.remove()}
for(let j=0;j<4;j++)fly('coin',wallet,cash,80*j,470,'small')
fly('o'+i,from,cash,0,600,'');fly('gift',cash,to,600,520,'')
}
buyer.bag.push({id:i,cost,auction})
if(auction){p.auction.at++;delete p.auction.bid;if(p.auction.at===3)p.auction.finished=true}
save()
setTimeout(()=>{busy=false;fx(auction?'bid':'chest');feedback=head('★ '+esc(buyer.name)+' · '+W[i].name);render()},s.motion?0:1150)
}
function undo(){
let j=u.bag.map(x=>x.cost).findLastIndex(v=>v>0)
if(j<0){if(dialog.open)$('#noticePanel')?.remove();return false}
let x=u.bag.splice(j,1)[0];fx('cash');render();return true
}
function gifts(){
if(!p.talked)return [split(img('presents','wide frame'),talk(gift,friend,'Choose a gift','A & B · Partners')),extra[12],false]
let g=u.sent
let options=s.group.map((x,i)=>i).filter(i=>i!==s.who)
if(!g&&!options.includes(p.to))p.to=options[0]
let dest=g?.to??p.to,i=g?.id??p.pick
let phase=g?.phase||0
let tag=dest==null?'':head('To '+esc(s.group[dest].name)+'<br>From '+esc(u.name))
return [stack(row(person(),label('Gift coins'),coin(giftBudget-(phase>=2?prices[i]:0))),split(stack(`<div class="giftstage ${phase===3?'unwrapped':''}">${img('presents','wide')}${phase?`<div class="parcel">${object(i)}${img('gift','lid')}${img('gift','box')}</div>`:''}</div>`,hint(row(phr(15),phr(16),phr(17)))),
phase?stack(tag,phase===3?head(line(W[i].name)):primary(phase===1?'Send the gift':'Open the gift',phase===1?'send':'unwrap'),phase===1?btn('Change gift','change'):''):
dest==null?stack(head('Add a partner'),primary('Add participant','add')):stack(row('To',participants('dest',s.who,dest)),`<div class="choices">${W.map((w,x)=>prices[x]<=giftBudget?btn(object(x,'mini')+w.name+' · '+prices[x],'pick '+x,on(i===x)):'').join('')}</div>`,i!=null?primary('Wrap the gift','wrap'):'',btn('Read dialogue','dialog')))),phase?extra[12+phase]:tasks[8]]
}
function spark(){
p.count??=0
return [p.count===5?stack(promptBox(bonus[p.ask],bonusPics[p.ask]),btn('Play Again','again')):stack(`<div class="sky frame">${btn(img('spark'),'catch','spark','aria-label="Catch the spark"')}</div>`,row(...range(5).map(i=>`<b class="point ${i<p.count?'gold':''}">★</b>`))),p.count===5?null:tasks[9],p.count===5]
}
function letterLines(){return [extra[21],...u.choices.map((j,k)=>letterText[k][j]),extra[22]]}
function letterBody(){return u.draft??letterLines().join('\n')+'\n'+u.name}
function future(){
let stage=u.stage
if(stage===4)return [stack(img('flying','large'),`<h1>Your magic<br>is on its way</h1><div class="subtitle">Happy New Year, 2027!</div>`,row(btn('My letter','write','dark'),btn('Save my letter','save','dark'),btn('Play again','confirm game','dark')))]
if(stage<=1)return [stack(person(),split(`<div class="desk">${img('desk','wide frame')}<div class="owl">${img('owl')}<i></i></div></div>`,stack(head('My Magic 2027'),btn(img('chest','medium'),'collect','bare','aria-label="Open your chest"'),stage===1?stack(row(...u.bag.map(({id},j)=>btn(object(id,'mini')+' '+W[id].name,'example '+id,'reveal',`style="--delay:${j*.18}s"`))),feedback,hint(row(phr(2),phr(0))),primary('Write a letter','write')):primary('Open your chest','collect')))),tasks[10],false]
let k=p.line??0,selection=letters[k],i=selection[u.choices[k]]
return [stack(person(),split(stack(`<textarea aria-label="My letter" maxlength="800" spellcheck="false">${esc(letterBody())}</textarea>`,row(btn('Copy text','copy'),btn('Save my letter','save'))),stack(row(...['I want','I need','I want more','I have','My word'].map((t,x)=>btn(t,'line '+x,on(k===x)))),row(object(i,'mini'),`<select data-field="wish" aria-label="Wish">${selection.map((v,x)=>`<option value="${x}" ${u.choices[k]===x?'selected':''}>${W[v].name}</option>`).join('')}</select>`),row(...extra.slice(16,21).map((t,x)=>btn((u.checks.includes(x)?'✓ ':'○ ')+t,'check '+x,'check'))),primary('Seal and send','seal')))),extra[16],false]
}
async function postcard(){
let canvas=document.createElement('canvas'),c=canvas.getContext('2d')
c.font='42px Georgia';let lines=[]
for(let paragraph of letterBody().split('\n')){
let a='';for(let word of paragraph.split(' ')){if(c.measureText(a+word).width>1000&&a){lines.push(a);a=''}
for(let ch of word){if(c.measureText(a+ch).width>1000){lines.push(a);a=''}a+=ch}a+=' '}lines.push(a)}
canvas.width=1200;canvas.height=Math.max(1400,lines.length*64+650)
c.fillStyle='#0b1020';c.fillRect(0,0,1200,canvas.height);c.fillStyle='#f6e8c9';c.fillRect(38,38,1124,canvas.height-76)
c.strokeStyle='#ad813a';c.lineWidth=4;c.strokeRect(56,56,1088,canvas.height-112)
c.lineWidth=1.6;c.strokeRect(66,66,1068,canvas.height-132)
function star(x,y,r){
c.beginPath()
for(let n=0;n<8;n++){let a=Math.PI*n/4,t=n%2?r*.27:r;c.lineTo(x+Math.cos(a)*t,y+Math.sin(a)*t)}
c.closePath();c.fill()
}
c.fillStyle='#ad813a'
for(let x of [61,1139])for(let y of [61,canvas.height-61])star(x,y,31)
for(let y of [302,canvas.height-257]){
for(let i=-2;i<=2;i++)star(600+44*i,y,20-5*Math.abs(i))
for(let a of [109,722]){c.beginPath();c.moveTo(a,y);c.lineTo(a+369,y);c.stroke()}
}
c.textAlign='center';c.fillStyle='#521f2e';c.font='bold 62px Georgia';c.fillText('The Midnight Magic Shop',600,167)
c.font='italic 52px Georgia';c.fillText('Create Your 2027',600,250)
c.textAlign='left';c.fillStyle='#302016';c.font='42px Georgia';lines.forEach((v,j)=>c.fillText(v,106,410+j*64))
await $('#logo').decode();c.drawImage($('#logo'),480,canvas.height-180,240,59)
let a=document.createElement('a');a.download='Magic-2027-'+u.name.replace(/[^\w-]/g,'_')+'.png';a.href=canvas.toDataURL();a.click()
}
function wrong(t='Try again.'){feedback=`<div class="mist">${t}</div>`;fx('wrong');render()}
function draw(){
let n=s.c===6?hat.length:bonus.length
if(!p.deck?.length)p.deck=shuffle(range(n))
p.ask=p.deck.pop();fx();render();burst($('.hat')||$('h3'))
}
function run(a,n,b){
if(busy)return
startAudio()
let v=Number(n),i=p.i,show=dialog.open
if(a==='mute'){s.muted=!s.muted;mix();save();updateHeader();return}
if(a!=='answer'&&a!=='guess')feedback=''
switch(a){
case 'close':dialog.close();tab='';return
case 'settings':case 'words':case 'phrases':panel(a);return
case 'add':case 'edit':nameDialog(a==='edit');return
case 'next':if(s.c===0&&!s.motion){busy=true;main.classList.add('fold');fx('paper');setTimeout(()=>{busy=false;go(1,true)},620);return}go(s.c+1,true);return
case 'prev':go(s.c-1);return
case 'skip':go(Math.min(10,s.c+1));return
case 'jump':go(v);return
case 'motion':case 'hints':s[a]=!s[a];render();panel('settings');return
case 'toggle':s[n]=s[n]?0:55;mix();save();panel('settings');return
case 'mode':if(s.quick!==Boolean(v)){s.quick=!!v;s.pages[3]={}}render();if(show)panel('settings');return
case 'full':dialog.close();(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>notice('Use F11 for fullscreen.'));return
case 'replay':dialog.close();render(true);if(u.stage===4&&s.c===10)finale();else{fx();burst($('main'))}return
case 'confirm':modal('Reset '+n+'?',row(btn('Cancel','close'),primary('Reset','reset '+n)));return
case 'reset':if(n==='game'){s=fresh();mix()}else{s.pages[s.c]={};s.done=s.done.filter(x=>x!==s.c);if(s.c===10){u.stage=0;u.checks=[];u.draft=null;u.choices=[0,0,0,0,0]}if(s.c===8){for(let g of s.group){g.sent=null;g.bag=g.bag.filter(x=>!x.gift)}}if(s.c===7){for(let g of s.group)g.bag=g.bag.filter(x=>x.gift)}}go(s.c);return
case 'open':fx('paper');burst(b);busy=true;b.classList.add('breaking');setTimeout(()=>{busy=false;p.open=true;render(true);fx()},s.motion?0:840);return
case 'light':p.i=v;if(!p.lit.includes(v))p.lit.push(v);fx('flame');break
case 'room':p.r=v;p.i=null;p.quiz=false;p.solved=false;fx('paper');break
case 'learn':p.i=v;if(!p.seen.includes(v))p.seen.push(v);fx('pop');render();burst($('.potion.selected'));return
case 'shelf':p.quiz=false;p.solved=false;break
case 'quiz':p.quiz=true;p.order=shuffle(five());p.step=0;startRound();return
case 'example':feedback=head(W[v].example);break
case 'number':p.num=v;fx('cash');break
case 'hide':p.hide=true;fx('wrong');render();$('.shelf').classList.add('blackout');return
case 'guess':case 'reveal':
if(p.solved||p.r===2&&a==='guess')return
if(a==='guess'&&p.r!==2&&v!==p.order[p.step]){wrong();return}
p.solved=true;feedback='';fx();break
case 'quiznext':if(++p.step<5){startRound();return}
if(!p.passed.includes(p.r))p.passed.push(p.r)
if(p.r===3){p.quiz=false;p.solved=false;p.step=0;go(3,true);return}
p.quiz=false;p.i=null;p.r++;p.solved=false;break
case 'retry':s.pages[s.c]={};break
case 'cast':{
if(p.solved)p.step++
if(p.step===p.pool.length){fx();break}
let x=p.pool[p.step],rest=range(20).filter(j=>j!==x)
if(p.step%3===2){let seen=new Set([W[x].name.toLowerCase().split(' ').at(-1)]);rest=shuffle(rest).filter(j=>{let t=W[j].name.toLowerCase().split(' ').at(-1);if(seen.has(t))return false;seen.add(t);return true})}
p.opts=shuffle([x,...shuffle(rest).slice(0,2)]);p.active=true;p.solved=false;burst(b);fx();render();return}
case 'answer':if(p.solved)return
if(v!==p.pool[p.step]){wrong();return}
feedback='';p.solved=true;p.score++;fx();burst(b);break
case 'book':p.stage=v;fx('paper');break
case 'form':p.form=v;fx('paper');p.idx=0;break
case 'build':p.idx=v;render();if(innerWidth<=860)$('.readback').scrollIntoView({block:'nearest',behavior:s.motion?'instant':'smooth'});return
case 'story':p.story=v;fx('paper');break
case 'alex':if(![10,13,17].includes(v)){wrong();return}if(!p.picks.includes(v))p.picks.push(v);fx();break
case 'picture':p.i=v;fx();break
case 'all':p.i=null;break
case 'draw':draw();return
case 'door':busy=true;b=$('.door');b.classList.add('opened');fx('chest');setTimeout(()=>{busy=false;p.stage=1;render(true)},s.motion?0:900);return
case 'numbers':p.stage=1;break
case 'meet':p.stage=2;render();return
case 'dialog':p.talked=false;break
case 'trade':if(s.c===7)p.stage=3;else p.talked=true;break
case 'select':p.i=v;render();if(innerWidth<=860)$('.counter').scrollIntoView({block:'nearest',behavior:s.motion?'instant':'smooth'});return
case 'buy':transaction(i,prices[i],s.who);return
case 'undo':{let ok=undo();if(show){dialog.close();tab=''}notice(ok?'Purchase undone.':'No purchases.');return}
case 'auction':p.auction=p.last&&!p.last.finished?p.last:{items:shuffle(range(20)).slice(0,3),at:0};break
case 'leave':p.last=p.auction;p.auction=null;break
case 'bid':if(v>balance()){wrong('Not enough coins.');return}if(v<=(p.auction.bid?.cost||0))return;p.auction.bid={who:s.who,cost:v};break
case 'sold':{let a=p.auction;if(a.bid)transaction(a.items[a.at],a.bid.cost,a.bid.who,true);return}
case 'pick':p.pick=v;break
case 'wrap':if(u.sent||p.to===s.who||prices[p.pick]>giftBudget)return;u.sent={id:p.pick,to:p.to,phase:1};fx('paper');break
case 'change':if(u.sent.phase===1)u.sent=null;break
case 'send':if(u.sent.phase===1){u.sent.phase=2;fx();}break
case 'unwrap':if(u.sent.phase===2){u.sent.phase=3;s.group[u.sent.to].bag.push({id:u.sent.id,cost:0,gift:true});fx('chest');}break
case 'catch':if(p.count>=5)return;burst(b);p.count++;if(p.count===5){draw();return}fx();break
case 'again':p.count=0;break
case 'collect':u.stage=1;fx('chest');break
case 'write':u.stage=2;fx('paper');break
case 'line':p.line=v;break
case 'check':if(u.checks.includes(v))u.checks=u.checks.filter(x=>x!==v);else u.checks.push(v);break
case 'save':postcard().catch(()=>notice('Use Copy text.'));return
case 'copy':{const fallback=()=>{$('textarea').select();notice(document.execCommand('copy')?'Copied!':'Press Ctrl+C.')}
if(navigator.clipboard)navigator.clipboard.writeText(letterBody()).then(()=>notice('Copied!')).catch(fallback);else fallback();return}
case 'seal':if(!letterBody().trim()){notice('Write your letter.');return}busy=true;fx('paper');main.classList.add('fold');u.checks=[0,1,2,3,4];if(!s.done.includes(10))s.done.push(10)
$('#send').innerHTML=img('envelope')+'<div class="wings">'+img('flying').repeat(3)+'</div>';$('#send').className='sending';setTimeout(()=>{if(!s.motion)fx('wing')},1050)
setTimeout(()=>{busy=false;$('#send').innerHTML='';$('#send').className='';u.stage=4;render(true);finale()},s.motion?0:3500);return
}
render()
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-a]');if(!b)return;let [a,n]=b.dataset.a.split(' ');run(a,n,b)})
document.addEventListener('input',e=>{
let t=e.target,k=t.dataset.field
if(t.matches('textarea')){u.draft=t.value;save()}
if(t.type==='range'){s[k]=+t.value;t.nextElementSibling.textContent=t.value;mix();save()}
})
document.addEventListener('change',e=>{
let t=e.target,k=t.dataset.field,v=+t.value
if(!k||!t.matches('select'))return
feedback=''
if(k==='jump'){go(v);return}
if(k==='person'){s.who=v;render();if(dialog.open)panel('settings');return}
if(k==='dest')p.to=v
if(k==='wish'){
let j=p.line||0,prev=letterLines()[j+1]
u.choices[j]=v;let next=letterLines()[j+1]
if(u.draft!==null)u.draft=u.draft.includes(prev)?u.draft.replace(prev,next):u.draft+'\n'+next
}
render()
})
const cvs=$('#sky'),pen=cvs.getContext('2d')
let w,h,dust=[],bits=[],last=0
function resize(){w=cvs.width=innerWidth;h=cvs.height=innerHeight;dust=range(Math.min(165,Math.ceil(w*.12))).map(()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.7+.3}))}
addEventListener('resize',resize);resize()
function burst(el,x,y,num=34){
if(s.motion)return
if(el){let r=el.getBoundingClientRect();x=r.x+r.width/2;y=r.y+r.height/2}
for(let i=0;i<num;i++){let a=Math.random()*6.28,d=Math.random()*(num>40?5:3)+.5;bits.push({x,y,vx:Math.cos(a)*d,vy:Math.sin(a)*d-1,l:1})}
}
function finale(){fx('final');for(let i=0;i<16;i++)later(()=>burst(null,(i%2?.18:.82)*w+Math.random()*100-50,h*(.12+Math.random()*.55),95),i*560)}
function tick(t){
requestAnimationFrame(tick)
if(t-last<16)return
let dt=Math.min(2.4,(t-last)/16.67);last=t
pen.clearRect(0,0,w,h)
if(s.motion)return
dust.forEach((v,i)=>{
v.y+=dt*(i%4?v.r*.28:-.3);v.x+=Math.sin(t*.00065+i)*dt*.21
if(v.y>h)v.y=0;if(v.y<0)v.y=h
if(main.classList.contains('page')&&v.x>.09*w&&v.x<.91*w)return
pen.fillStyle=i%4?'#fff':'#ffd072';pen.globalAlpha=.5+.3*Math.sin(t*.002+i)
pen.beginPath();pen.arc(v.x,v.y,v.r,0,Math.PI*2);pen.fill()
})
let spark=$('.spark')
if(spark){
let area=spark.parentElement.getBoundingClientRect(),a=t/1000+p.count*5.2,x=(area.width-90)*(.5+.45*Math.sin(a*.84)),y=(area.height-90)*(.5+.43*Math.cos(a*1.83))
spark.style.transform=`translate(${x}px,${y}px)`
bits.push({x:area.x+x+42,y:area.y+y+42,vx:Math.random()-.5,vy:0,l:.65})
}
pen.fillStyle='#ffcf63';bits=bits.filter(z=>{z.x+=z.vx*dt;z.y+=z.vy*dt;z.vy+=.044*dt;z.l-=.015*dt;pen.globalAlpha=Math.max(0,z.l);pen.fillRect(z.x,z.y,3,3);return z.l>0});pen.globalAlpha=1
}
$('#float').innerHTML=range(6).map(i=>`<div class="floating" style="--j:${i}"><i></i>${img('candle')}</div>`).join('')
render();requestAnimationFrame(tick)