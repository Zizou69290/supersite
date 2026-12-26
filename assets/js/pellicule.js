const root=document.getElementById('pellicule').attachShadow({mode:'open'});
root.append(document.getElementById('collection-template').content.cloneNode(true));
const skin=root.querySelector('.skin');
try{skin.classList.toggle('light',localStorage.getItem('pellicule-theme')==='light')}catch{};
(()=>{const el=root.getElementById('theme'),c=skin.classList;function label(){el.title=c.contains('light')?'Activer le thème sombre':'Activer le thème clair';el.setAttribute('aria-label',el.title)}label();el.onclick=()=>{let light=c.toggle('light');label();try{localStorage.setItem('pellicule-theme',light?'light':'dark')}catch{}}})();


const $=id=>root.getElementById(id), esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const paths={stack:'M3 4v16M8 4v16M13 4v16M17 5l4 14',heart:'M12 21 3 12C-3 4 7 0 12 7c5-7 15-3 9 5Z',plus:'M12 4v16M4 12h16',x:'M5 5l14 14M19 5 5 19',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',search:'M17 17l5 5M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',gear:'M10 2h4l1 3 2 1 3-.4 2 3.5-2 2v2l2 2-2 3.5-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5-2-3.5 2-2v-2l-2-2 2-3.5 3 .4 2-1zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0'}
const icon=k=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
root.querySelectorAll('[data-i]').forEach(e=>e.insertAdjacentHTML('afterbegin',icon(e.dataset.i)))
const meta=id=>'https://images.metahub.space/poster/medium/'+id+'/img'
const examples=[
['Mulholland Drive',2001,'David Lynch','tt0166924','x7A59t6ySylr1L7aubOQEA480vM'],
['In the Mood for Love',2000,'Wong Kar-wai','tt0118694','iYypPT4bhqXfq1b6EnmxvRt6b2Y'],
['Le Voyage de Chihiro',2001,'Hayao Miyazaki','tt0245429','39wmItIWsg5sZMyRUHLkWBcuVCM'],
['Pulp Fiction',1994,'Quentin Tarantino','tt0110912','d5iIlFn5s0ImszYzBPb8JPIfbXD'],
['Interstellar',2014,'Christopher Nolan','tt0816692','gEU2QniE6E77NI6lCU6MxlNBvIx'],
['Parasite',2019,'Bong Joon-ho','tt6751668','7IiTTgloJzvGI1TAYymCfbfl3vT'],
['Stalker',1979,'Andreï Tarkovski','tt0079944'],
['The Big Lebowski',1998,'Joel Coen','tt0118715'],
['Blade Runner 2049',2017,'Denis Villeneuve','tt1856101','gajva2L0rPYkEWjzgFlBXCAVBE5'],
['Princesse Mononoké',1997,'Hayao Miyazaki','tt0119698','cMYCDADoLKLbB83g4WnJegaZimC']
].map(([title,year,director,id,p])=>({title,year,director,id,poster:p?'https://image.tmdb.org/t/p/w500/'+p+'.jpg':meta(id)}))
root.addEventListener('error',e=>{let i=e.target;if(i.tagName!='IMG')return;if(i.dataset.alt&&i.src!=i.dataset.alt)i.src=i.dataset.alt;else i.style.visibility='hidden'},true)
let films=[],wish=false,lines=false,timer,sequence=0
const modal=$('modal'),body=$('body'),norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function say(msg){clearTimeout(timer);$('toast').textContent=msg;timer=setTimeout(()=>$('toast').textContent='',2900)}
function show(html){sequence++;body.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
$('close').onclick=()=>modal.close()
modal.onclose=()=>sequence++
function cover(f){let url=f.photo||f.poster||(f.id&&meta(f.id));return url?'<img loading="lazy" alt="" referrerpolicy="no-referrer" src="'+esc(url)+'" data-alt="'+esc(f.photo?(f.poster||(f.id&&meta(f.id))):f.id?'https://images.metahub.space/poster/small/'+f.id+'/img':'')+'">':''}
function info(f){return '<div class="info"><b>'+esc(f.title)+'</b><small>'+[f.year,f.director,f.edition].filter(Boolean).map(esc).join(' · ')+'</small>'+stars(f)+'</div>'}
function render(){
if(!ready)return
let all=films.filter(f=>f.wish===wish),demo=false,query=norm($('q').value.trim()),fmt=$('format').value
let data=(demo?examples:all).filter(f=>(demo||!fmt||fmt===f.format)&&norm([f.title,f.director,f.year,f.edition,f.kind].join(' ')).includes(query))
let by=$('sort').selectedIndex
data.sort((a,b)=>by===4?(b.rating||0)-(a.rating||0):by===1?a.title.localeCompare(b.title,'fr'):by===2?b.year-a.year:by===3?a.director.localeCompare(b.director,'fr'):0)
$('owned-total').textContent=films.filter(f=>!f.wish).length
$('wish-total').textContent=films.filter(f=>f.wish).length
for(let [id,on] of Object.entries({wish,owned:!wish,list:lines,grid:!lines})){$(id).classList.toggle('active',on);$(id).setAttribute('aria-pressed',on)}
$('format').disabled=demo
$('intro').innerHTML=demo?'<b>À découvrir</b>Choisis un film pour commencer '+(wish?'ta liste.':'ta collection.'):''
let cards=$('cards');cards.className=lines?'lines':''
cards.innerHTML=data.map(f=>'<button class="card"><div class="cover"><em>'+esc(f.title)+'</em>'+cover(f)+(demo?'<span class="quick">'+icon('plus')+'</span>':'<span class="badge '+(f.format==='DVD'?'dvd':f.format==='4K UHD'?'uhd':'')+'">'+esc(f.format)+'</span>')+'</div>'+info(f)+'</button>').join('')
Array.from(cards.children).forEach((el,i)=>el.onclick=()=>canEdit?edit({...data[i]}):details(data[i]))
if(!data.length){
  cards.style.gridTemplateColumns='1fr'
  cards.innerHTML='<p>'+(query||fmt?'Aucun titre ne correspond à ces filtres.':wish?'Aucun souhait pour le moment.':'Aucun film dans la collection.')+'</p>'
  if(query||fmt){
    cards.insertAdjacentHTML('beforeend','<button class=outline id=clear>Effacer les filtres</button>')
    $('clear').onclick=()=>tab(wish)
  }
  if(canEdit&&query){
    cards.insertAdjacentHTML('beforeend','<button class=outline id=more>Chercher en ligne</button>')
    $('more').onclick=()=>search($('q').value)
  }
}else cards.style.gridTemplateColumns=''
}
function tab(v){wish=v;$('q').value=$('format').value='';render()}
$('owned').onclick=()=>tab(false);$('wish').onclick=()=>tab(true)
$('grid').onclick=()=>{lines=false;render()};$('list').onclick=()=>{lines=true;render()}
for(let id of ['format','q','sort'])$(id).oninput=render
$('q').onkeydown=e=>{if(e.key==='Enter'&&canEdit&&ready&&e.target.value.trim())search(e.target.value)}
const editors = new Set(['xU6ZSnOEdoZvYCUWXZnHm8YqJQ32'])
let authReady=false,canEdit=false, ready=false, busy=false, shared=null, personal=null, stopPrivate=null, session=0
let cloud, publicRef, privateRef
const status=$('sync')
const localCopy=()=>new Promise((resolve,reject)=>{
  const req=indexedDB.open('supersite-pellicule',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('films')
  req.onerror=()=>reject(req.error)
  req.onsuccess=()=>{
    const db=req.result
    const read=db.transaction('films').objectStore('films').get('all')
    read.onsuccess=()=>{resolve(read.result||[]);db.close()}
    read.onerror=()=>reject(read.error)
  }
})
function syncPage(){
  if(!authReady||!shared || (canEdit&&!personal))return
  const notes=new Map((personal||[]).filter(f=>!f.wish).map(f=>[f.key,f.notes]))
  films=shared.map(f=>({...f,wish:false,notes:notes.get(f.key)||''})).concat((personal||[]).filter(f=>f.wish))
  films.sort((a,b)=>b.added-a.added)
  ready=true
  $('settings').hidden=$('add').hidden=$('wish').hidden=$('transfer').hidden=!canEdit

  status.textContent=canEdit?'Collection partagée · Les souhaits et les commentaires personnels sont réservés aux gestionnaires.':'Collection partagée · Lecture seule'
  render()
  if(!films.length&&canEdit&&!busy)localCopy().then(a=>{
    if(a.length&&canEdit&&!films.length&&!busy){
      $('intro').innerHTML='<button class="red" id="startImport">Importer mes '+a.length+' titres locaux</button>'
      $('startImport').onclick=()=>$('settings').click()
    }
  }).catch(()=>{})
  if(!modal.open)openSelection()
}
function disconnected(){
  ready=false
  status.textContent='Synchronisation indisponible. Recharge la page pour réessayer.'
  $('intro').textContent=status.textContent
}
function subscribe(){
  window.ReviewsStore.getCurrentUser()
  cloud=firebase.firestore()
  publicRef=cloud.collection('dvdLibrary')
  privateRef=cloud.collection('dvdPrivate')
  const rows=s=>s.docs.map(doc=>({...doc.data(),key:doc.id}))
  publicRef.onSnapshot(snapshot=>{shared=rows(snapshot);syncPage()},disconnected)
  window.ReviewsStore.onAuthChanged(user=>{
    authReady=true
    const current=++session
    if(stopPrivate)stopPrivate()
    modal.close()
    canEdit=editors.has(user?.uid)
    personal=null;films=[];wish=false;ready=false
    $('settings').hidden=$('add').hidden=$('wish').hidden=$('transfer').hidden=true
    $('cards').replaceChildren()
    $('intro').textContent='Chargement…'
    $('q').value=''
    $('wish-total').textContent=''
    if(canEdit){
      stopPrivate=privateRef.onSnapshot(snapshot=>{
        if(current!==session)return
        personal=rows(snapshot);syncPage()
      },disconnected)
    }else syncPage()
  })
}
async function smallPhoto(data){
  if(!data)return ''
  if(!/^data:image\/jpeg;base64,/.test(data))throw Error('Image non prise en charge.')
  const img=new Image()
  img.src=data
  await img.decode()
  const canvas=document.createElement('canvas')
  let size=560
  for(let i=0;i<8;i++){
    const scale=Math.min(1,size/Math.max(img.naturalWidth,img.naturalHeight))
    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale))
    canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
    const result=canvas.toDataURL('image/jpeg',.84)
    if(result.length<=60000)return result
    size*=.8
  }
  throw Error('Photo trop volumineuse.')
}
async function commit(next,v,msg){
  if(!canEdit||!ready||busy)return
  const current=session
  busy=true
  const before=new Map(films.map(f=>[f.key,f]))
  const keep=new Set(next.map(f=>f.key))
  const batch=cloud.batch()
  let writes=0,bytes=0
  const write=(ref,value)=>{
    writes++
    if(value){bytes+=new TextEncoder().encode(JSON.stringify(value)).length;batch.set(ref,value)}
    else batch.delete(ref)
  }
  try{
    if(keep.size!==next.length)throw Error('Identifiants en double.')
    const now=Date.now()
    for(const [key,f] of before)if(!keep.has(key)){
      if(!f.wish)write(publicRef.doc(key))
      if(f.wish||f.notes)write(privateRef.doc(key))
    }
    for(const [idx,f] of next.entries()){
      if(!/^[a-zA-Z0-9_-]{1,120}$/.test(f.key))throw Error('Identifiant invalide.')
      const prev=before.get(f.key)
      if(prev===f)continue
      if(current!==session)throw Error('Compte modifié.')
      status.textContent='Enregistrement… '+(idx+1)+' / '+next.length
      if(next.length>5&&modal.open)$('progress')&&($('progress').textContent=status.textContent)
      const photo=prev&&prev.photo===f.photo?f.photo||'':await smallPhoto(f.photo)
      const data={title:String(f.title),year:String(f.year||''),director:String(f.director||''),kind:String(f.kind||''),rating:Number(f.rating)||0,format:f.format,edition:String(f.edition||''),id:/^tt\d+$/.test(f.id)?f.id:'',poster:/^https:\/\//.test(f.poster)?f.poster:'',photo,added:prev?.added||now-idx}
      const notes=String(f.notes||'')
      if(f.wish){
        write(privateRef.doc(f.key),{...data,wish:true,notes})
        if(prev&&!prev.wish)write(publicRef.doc(f.key))
      }else{
        write(publicRef.doc(f.key),data)
        if(notes)write(privateRef.doc(f.key),{notes,wish:false})
        else if(prev?.wish||prev?.notes)write(privateRef.doc(f.key))
      }
    }
    if(bytes>8000000||writes>480)throw Error('Import trop volumineux. Aucune modification appliquée.')
    if(current!==session)throw Error('Compte modifié.')
    await batch.commit()
    if(current===session){modal.close();tab(v);say(msg)}
  }catch(err){
    const message=err.code?'Échec de la synchronisation. Vérifie ta connexion et tes droits.':err.message
    alert(message)
  }finally{busy=false;syncPage();if($('progress'))$('progress').textContent=''}
}
function details(f){
  show('<h2>'+esc(f.title)+'</h2><div class="row"><div id="preview">'+cover(f)+'</div><div><b>'+esc(f.format)+'</b><p>'+[f.edition,f.year,f.director].filter(Boolean).map(esc).join(' · ')+'</p>'+stars(f)+'</div></div><div class="row links"><a id="letter" target="_blank" rel="noopener noreferrer">Letterboxd</a><a id="trailer" target="_blank" rel="noopener noreferrer">Trailer</a></div>')
  const img=$('preview').querySelector('img');if(img)img.id='pic'
  $('letter').href=/^tt[0-9]+$/.test(f.id)&&f.kind!=='Série'&&!f.title.includes('Quadrilogy')?'https://letterboxd.com/imdb/'+f.id+'/':'https://letterboxd.com/search/films/'+encodeURIComponent(f.title+' '+f.year)+'/'
  $('trailer').href='https://www.youtube.com/results?search_query='+encodeURIComponent(f.title+' trailer vostfr')
}

$('add').onclick=()=>search()
function search(initial=''){
if(!canEdit||!ready)return
show('<h2>Ajouter un film</h2><input id=term type=search placeholder="Titre du film…" aria-label="Titre du film"><button id=manual class=outline>Saisie manuelle</button><div id=results></div>')
let term=$('term'),results=$('results'),delay
term.value=initial;term.focus()
$('manual').onclick=()=>edit({title:term.value})
term.oninput=()=>{
clearTimeout(delay);let s=term.value.trim(),n=++sequence
results.innerHTML=s?'<p>Recherche en cours…</p>':''
if(!s)return
delay=setTimeout(async()=>{
let local=examples.filter(f=>norm(f.title).includes(norm(s)))
let get=async url=>{let r=await fetch(url,{signal:AbortSignal.timeout(6500)});if(!r.ok)throw Error();return r.json()}
let found=[],ok=false
function draw(){
if(n!==sequence)return
let a=[...local,...found.slice().sort((a,b)=>Number(!!b.id)-Number(!!a.id))].filter((f,i,arr)=>arr.findIndex(g=>norm(g.title)===norm(f.title)&&String(g.year)===String(f.year))===i).slice(0,20)
results.innerHTML=a.map(f=>'<button>'+cover(f)+info(f)+'</button>').join('')+(ok?'':'<p>Recherche en ligne indisponible. Tu peux saisir le film manuellement.</p>')+(!a.length&&ok?'<p>Aucun résultat. Essaie le titre original.</p>':'')
Array.from(results.querySelectorAll('button')).forEach((b,i)=>b.onclick=()=>edit({...a[i]}))
}
await Promise.allSettled([
get('https://itunes.apple.com/search?country=fr&entity=movie&limit=12&term='+encodeURIComponent(s)).then(r=>{found.push(...r.results.filter(m=>m.trackName).map(m=>({title:m.trackName,year:m.releaseDate?.slice(0,4),director:m.artistName||'',poster:m.artworkUrl100?.replace('100x100bb','600x900bb')})));ok=true;draw()}),
get('https://v3-cinemeta.strem.io/catalog/movie/top/search='+encodeURIComponent(s)+'.json').then(r=>{found.push(...r.metas.map(m=>({title:m.name,id:m.id,year:parseInt(m.releaseInfo||m.year)||'',director:[m.director].flat().filter(Boolean).join(', '),poster:m.poster||meta(m.id)})));ok=true;draw()})
]);draw()
},350)}
if(initial)term.oninput()
}
function edit(f){
if(!canEdit||!ready)return
const originalTitle=f.title||'',originalYear=String(f.year||'');let existing=!!f.key;f.wish??=wish
show('<h2>'+(existing?'Mon exemplaire':'Ajouter un film')+'</h2><form id=editor><div class=row><div id=preview></div><div><button type=button class=outline id=upload>Importer une image</button><button type=button id=camera>Prendre une photo</button><button type=button id=reset>Retirer la photo</button><input type=file hidden accept="image/*" id=file></div></div><div class="row links"><a id="letter" target="_blank" rel="noopener noreferrer">Letterboxd</a><a id="trailer" target="_blank" rel="noopener noreferrer">Trailer</a></div><div class="rating">Beauté de l’édition<div id="stars"></div></div><label>Titre<input required maxlength=200 id=title></label><div class=row><label style="flex:2">Réalisation<input id=director></label><label>Année<input type=number min=1870 max=2200 id=year></label></div><div class=row><label>Destination<select id=dest><option>Collection</option><option>Liste de souhaits</option></select></label><label>Format<select id=medium><option>DVD</option><option>Blu-ray</option><option>4K UHD</option><option>HD DVD</option></select></label></div><label>Édition<input id=edition placeholder="Steelbook, Criterion, coffret…"></label><label>Notes<textarea id=notes placeholder="État, emplacement, prêt…"></textarea></label><div class=row><button class=red id=save>'+(existing?'Enregistrer':'Ajouter')+'</button><button type=button id=remove class=danger>'+(existing?'Supprimer':'Retour')+'</button></div></form>')
let image=()=>{$('preview').innerHTML=cover(f)||'<img alt="Sans affiche">';$('preview').firstChild.id='pic';$('reset').hidden=!f.photo}
image();for(let k of ['title','year','director','edition','notes'])$(k).value=f[k]||''
$('medium').value=f.format||'DVD';$('dest').selectedIndex=Number(f.wish)
bindExtras(f);let file=$('file'),save=$('save'),director=$('director')
if(!existing&&f.id&&!f.director)fetch('https://v3-cinemeta.strem.io/meta/movie/'+encodeURIComponent(f.id)+'.json').then(r=>r.json()).then(r=>director.value||=([r.meta.director].flat().filter(Boolean).join(', '))).catch(()=>{})
$('upload').onclick=()=>{file.removeAttribute('capture');file.click()}
$('camera').onclick=()=>{file.setAttribute('capture','environment');file.click()}
$('reset').onclick=()=>{delete f.photo;image()}
file.onchange=async()=>{if(!file.files[0])return;save.disabled=true
try{let bitmap=await createImageBitmap(file.files[0]),canvas=document.createElement('canvas'),ratio=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));canvas.width=bitmap.width*ratio;canvas.height=bitmap.height*ratio;canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();f.photo=canvas.toDataURL('image/jpeg',.86);if(file.isConnected)image()}catch{alert('Image illisible. Essaie un fichier JPEG ou PNG.')}finally{save.disabled=false;file.value=''}}
$('remove').onclick=()=>{if(!existing)return search(f.title);if(confirm('Supprimer cet exemplaire de « '+f.title+' » ?'))commit(films.filter(g=>g.key!==f.key),wish,'Exemplaire supprimé')}
$('editor').onsubmit=e=>{e.preventDefault();for(let k of ['title','year','director','edition','notes'])f[k]=$(k).value.trim()
if(f.title!==originalTitle||String(f.year)!==originalYear){delete f.id;delete f.keyHint}if(!f.title)return $('title').focus()
f.wish=!!$('dest').selectedIndex;f.format=$('medium').value;f.key||=crypto.randomUUID()
commit(existing?films.map(g=>g.key===f.key?f:g):[f,...films],f.wish,'Film enregistré')}
}
$('settings').onclick=()=>{
if(!canEdit||!ready)return
show('<h2>Collection partagée</h2><p>Les films, leurs photos et leurs étoiles sont publics. Les notes personnelles et la liste de souhaits restent réservées aux gestionnaires.</p><button class=red id=out>Exporter les deux listes</button><p>Une restauration remplace les deux listes partagées. Garde une copie avant de continuer.</p><input type=file accept=".json" id=backup hidden><button class=outline id=restore>Importer une sauvegarde</button><p id=progress role=status></p><button id=migrate hidden class=red></button>')
const migrate=$('migrate')
if(!films.length)localCopy().then(arr=>{
 if(arr.length&&migrate.isConnected){
  migrate.hidden=false
  migrate.textContent='Publier la collection locale ('+arr.length+' titres)'
  migrate.onclick=()=>{
   if(!films.length&&confirm('Publier les films possédés et leurs photos sur le site ?'))commit(arr,false,'Collection publiée')
  }
 }
}).catch(()=>{})
$('out').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({pellicule:films})],{type:'application/json'}));a.download='Collection-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
$('restore').onclick=()=>$('backup').click()
$('backup').onchange=async e=>{try{let arr=JSON.parse(await e.target.files[0].text()).pellicule
if(!Array.isArray(arr)||!arr.every(f=>typeof f.title==='string'&&typeof f.wish==='boolean'&&typeof f.key==='string'&&typeof f.director==='string'&&['DVD','Blu-ray','4K UHD','HD DVD'].includes(f.format)&&(!f.photo||/^data:image\/jpeg;base64,/.test(f.photo))&&(!f.poster||/^https:\/\//.test(f.poster)))||new Set(arr.map(f=>f.key)).size!==arr.length)throw Error()
if(confirm('Publier les films et photos et remplacer les deux listes partagées avec cette sauvegarde de '+arr.length+' films ?'))commit(arr,false,'Sauvegarde restaurée')}catch{alert('Sauvegarde invalide.')}}
}

function stars(f){
 const n=Number(f.rating)
 if(!Number.isInteger(n)||n<1||n>5)return ''
 return '<span class="rated" aria-label="Beauté : '+n+' sur 5">'+'★'.repeat(n)+'<i>'+'★'.repeat(5-n)+'</i></span>'
}
function bindExtras(f){
 const title=$('title'),year=$('year'),letter=$('letter'),trailer=$('trailer'),box=$('stars')
 function update(){
 let t=title.value.trim(),same=t===f.title&&year.value===String(f.year||'')
 let direct=same&&/^tt[0-9]+$/.test(f.id)&&f.kind!=='Série'&&!f.title.includes('Quadrilogy')
 letter.href='https://letterboxd.com/'+(direct?'imdb/'+f.id+'/':'search/films/'+encodeURIComponent((t+' '+year.value).trim())+'/')
 letter.title=direct?'Voir la fiche':'Chercher sur Letterboxd'
 trailer.href='https://www.youtube.com/results?search_query='+encodeURIComponent(t+' trailer vostfr')
 letter.parentNode.hidden=!t
 }
 title.oninput=year.oninput=update;update()
 for(let n=1;n<=5;n++){
 let b=document.createElement('button');b.type='button';b.textContent='★'
 b.setAttribute('aria-label',n+' sur 5');b.onclick=()=>{f.rating=f.rating===n?0:n;paint()}
 box.append(b)
 }
 function paint(){Array.from(box.children).forEach((b,i)=>{b.classList.toggle('lit',i<f.rating);b.setAttribute('aria-pressed',i+1===f.rating)})}
 paint()
}

$('transfer').onclick=()=>$('settings').click();

function openSelection(){
  const requested = new URLSearchParams(location.hash.slice(1)).get('ajout')?.trim().slice(0,200)
  if (!requested||!ready) return
  history.replaceState(null,'',location.pathname+location.search)
  const existing = films.find(f=>norm(f.title)===norm(requested))
  if (existing) { tab(existing.wish); canEdit?edit({...existing}):details(existing); return }
  if(!canEdit){$('q').value=requested;render();return}
  show('<h2>Ajouter un film</h2><p>'+esc(requested)+'</p><div class="row"><button id="toLibrary" class="red">Collection</button><button id="toWish" class="outline">Souhaits</button></div>')
  $('toLibrary').onclick=()=>{tab(false); search(requested)}
  $('toWish').onclick=()=>{tab(true); search(requested)}
}
window.addEventListener('hashchange',openSelection)

try{subscribe()}catch{disconnected()}
