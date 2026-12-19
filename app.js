const $=id=>document.getElementById(id), fmt=(v,d=3)=>v.toFixed(d).replace('.',','),genres={'Gizem':'Mystery','Suç':'Crime','Komedi':'Comedy','Dram':'Drama','Bilim Kurgu':'Sci-Fi','Fantastik':'Fantasy','Korku':'Horror','Aksiyon':'Action','Gerilim':'Thriller','Romantik':'Romance','Macera':'Adventure','Tarih':'History','Tüm türler':''}
for(let [k,v] of Object.entries(genres))$('genre').add(new Option(k,v))
const data=shows.map(([name,g,p,id],i)=>{let a=Object.values(p),n=a.length,m=a.reduce((x,y)=>x+y)/n,sd=Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/n);return {i,name,g:g.split(','),p,a,n,m,sd,id}})
let hidden,limit
function resetAll(){
 $('genre').value='Mystery';$('rating').value=8;$('seasons').value=3;$('weight').value=1
 hidden=new Set(data.filter(d=>['Sherlock','Lost'].includes(d.name)).map(d=>d.i));update()
}
function update(){limit=5;$('search').value='';$('matches').innerHTML='';render()}
function toggle(i){if(hidden.has(i))hidden.delete(i);else hidden.add(i);update()}
$('search').oninput=()=>{let t=$('search').value.trim().toLowerCase()
 $('matches').innerHTML=t?data.filter(d=>!hidden.has(d.i)&&d.name.toLowerCase().includes(t)).slice(0,20).map(d=>'<button onclick="toggle('+d.i+')">+ '+d.name+'</button>').join('')||'<small>Eşleşme yok</small>':''}
function graph(d){let a=d.a,lo=Math.min(...a),range=Math.max(.25,Math.max(...a)-lo),pts=a.map((v,i)=>[3+92*i/(a.length-1),30-26*(v-lo)/range])
return '<svg width="98" height="34" aria-label="Sezon puanları '+a.map(x=>fmt(x,2)).join(' ')+'"><polyline fill="none" stroke="#54e3cc" stroke-width="2" points="'+pts.join(' ')+'"/>'+pts.map(([x,y])=>'<circle fill="#54e3cc" cx="'+x+'" cy="'+y+'" r="2.5"/>').join('')+'</svg>'}
function render(){
let k=+$('weight').value,g=$('genre').value,n=+$('seasons').value,m=+$('rating').value
$('w').value=fmt(k,1);$('r').value=fmt(m,1);$('s').value=n
$('watched').innerHTML=[...hidden].map(i=>'<button class="chip" onclick="toggle('+i+')" title="Önerilere geri al">'+data[i].name+' ×</button>').join('')
let rows=data.filter(d=>!hidden.has(d.i)&&(!g||d.g.includes(g))&&d.n>=n&&d.m>=m)
rows.forEach(d=>d.score=d.m-k*d.sd);rows.sort((a,b)=>b.score-a.score)
$('count').textContent=rows.length+' dizi eşleşti'
$('list').innerHTML=rows.slice(0,limit).map((d,j)=>`<div class="row"><span class="rank">${j+1}</span><button class="name" onclick="show(${d.i})">${d.name}<small>${d.n} sezon</small></button>${graph(d)}<span>${fmt(d.m,2)}</span><span class="score">${fmt(d.score)}</span><button class="eye" aria-label="${d.name} izlediklerime ekle" title="İzlediklerime ekle" onclick="toggle(${d.i})"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 12 Q12 -4 22 12 Q12 28 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button></div>`).join('')||'<p style="padding:25px">Bu koşullara uyan dizi yok. Puanı veya sezon sınırını düşürmeyi dene.</p>'
$('more').innerHTML=rows.length>limit?'<button class="reset" onclick="limit+=10;render()">Daha fazla göster</button>':''
}
function openBox(t,h){$('title').textContent=t;$('detail').innerHTML=h;$('modal').showModal()}
function show(i){let d=data[i];openBox(d.name,'<p>Arşivdeki sezon puanları · 10 üzerinden</p>'+Object.entries(d.p).map(([n,v])=>`<p class="flex">${n}. sezon<span class="bar"><div style="width:${v*10}%"></div></span><b>${fmt(v)}</b></p>`).join('')+`<p>Ortalama ${fmt(d.m)} · Standart sapma ${fmt(d.sd)}</p><p>Öneri puanı = ${fmt(d.m)} − ${$('w').value} × ${fmt(d.sd)} ≈ <b>${fmt(d.score)}</b></p><p><a target="_blank" rel="noopener" href="https://www.imdb.com/title/${d.id}/">IMDb’de aç</a></p>`)}
function info(){openBox('Nasıl çalışır?','<p>Öneri puanı = sezon ortalaması − istikrar katsayısı × standart sapma.</p><p>Katsayı 0 iken yalnızca ortalama belirleyicidir. Katsayı arttıkça puanları daha az dalgalanan diziler avantaj kazanır. Bu puan beğenme olasılığını ölçmez.</p><p>1990–2018 arşivindeki dram etiketli dizilerden en az iki farklı sezon kaydı bulunan 417 dizi yer alır. Aynı sezonun belirsiz kayıtları dışarıda bırakıldı. Her sezona eşit ağırlık verildi. Küçük grafikler her dizi için ayrı ölçeklenir.</p><p>Sıfırla düğmesi sunumdaki Gizem örneğine döner. Sherlock ve Lost başlangıçta izlenmiş sayılır. Seçimlerin sayfa yenilenince sıfırlanır.</p>')}
for(let id of ['genre','weight','seasons','rating'])$(id).oninput=update
resetAll()
