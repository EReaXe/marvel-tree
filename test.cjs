const fs=require('fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
new Function(code)
const {queue,edges,catalog,posters,meta}=new Function(fs.readFileSync('stories.js','utf8')+code.slice(code.indexOf('function layout'),code.indexOf('function render'))+';return {...layout(stories),catalog,posters,meta}')()
assert.equal(queue.length,catalog.length)
for(const n of queue){
 assert(fs.existsSync(posters[n.title]))
 assert(!queue.some(m=>m!==n&&m.y===n.y&&m.x===n.x))
 assert.equal(n.level,meta.get(n.title).row,n.title)
}
const positions=queue
for(const p of positions){
 assert(Number.isFinite(p.x)&&Number.isFinite(p.y))
 assert(positions.every(q=>q===p||p.level!==q.level||Math.abs(p.x-q.x)>=160))
}
for(const {a,b,points} of edges){
 assert(a.level<b.level)
 for(const p of points.slice(1,-1))assert(positions.every(n=>n.level!==p.level||Math.abs(p.x-n.x)>90),a.title)
}
console.log(queue.length,edges.length,'cards and links')
class Element {
 style={setProperty(){}}
 children=[]
 value=''
 set innerHTML(v){this.children=[];this.firstChild=new Element()}
 append(...items){this.children.push(...items)}
 replaceChildren(){this.children=[]}
 get childElementCount(){return this.children.length}
 setAttribute(){}
 addEventListener(){}
 click(){this.onclick()}
}
const elements={nav:{children:[new Element(),new Element(),new Element()]}}
const document={querySelector:key=>elements[key]??=new Element(),createElement:()=>new Element(),createElementNS:()=>new Element()}
new Function('document','Image','innerWidth','innerHeight',fs.readFileSync('stories.js','utf8')+'\n'+code)(document,Element,1400,900)
const input=elements['#find']
input.value='WandaVision'
input.oninput()
assert.equal(elements['#results'].children.length,1)
elements['#results'].children[0].click()
assert.equal(elements['#world'].children.find(c=>c.title==='Agatha All Along').style.opacity,'1')
elements['#center'].click()
assert.equal(elements.aside.children.length,0)
assert.equal(elements['#world'].children.length,positions.length)
const routes=new Function(code.slice(code.indexOf('function routes'),code.indexOf('function render'))+';return routes')()
const tracks=routes(edges)
assert.equal(edges.length,170)
for(const pair of ['civil>bp','end>hawk','widow>tb','wv>marvels']){
 assert(edges.some(e=>e.a.key+'>'+e.b.key===pair),pair)
}
// Both ends of each pruned link must still belong to the same tree.
const neighbors=new Map(queue.map(n=>[n.key,new Set()]))
for(const {a,b} of edges){
 neighbors.get(a.key).add(b.key)
 neighbors.get(b.key).add(a.key)
}
for(const pair of 'bp>inf hawk>doom no>mad l1>dp kill>brand cm>end'.split(' ')){
 const [a,b]=pair.split('>')
 assert(!neighbors.get(a).has(b))
 const seen=new Set([a])
 for(const key of seen)for(const other of neighbors.get(key))seen.add(other)
 assert(seen.has(b),pair)
}
assert.equal(new Set(elements['#world'].children.map(c=>c.title)).size,220)
// Read back the SVG commands and check continuity and ordering in each strip.
const strips=new Map()
for(const track of tracks){
 const tokens=track.d.match(/[MCV]|-?[0-9.]+/g)
 assert.equal(tokens.shift(),'M')
 let x=+tokens.shift(),y=+tokens.shift()
 track.start=[x,y]
 while(tokens.length){
   const op=tokens.shift()
   let u=x,v
   if(op==='C'){
     assert.equal(+tokens.shift(),x)
     const y1=+tokens.shift()
     u=+tokens.shift()
     const y2=+tokens.shift()
     assert.equal(+tokens.shift(),u)
     v=+tokens.shift()
     assert(y1===y-155&&y2===v+155&&y-v===360)
   }else{
     assert.equal(op,'V')
     v=+tokens.shift()
   }
   const row=strips.get(y)||[]
   for(const [a,b,c] of row){
     assert.equal(c,v)
     assert((x-a)*(u-b)>0,'crossing')
     assert(x!==a||u!==b,'overlap')
   }
   row.push([x,u,v])
   strips.set(y,row)
   x=u;y=v
 }
 track.end=[x,y]
}
assert.equal(tracks.length,edges.length)
for(const edge of edges){
 assert.deepEqual(edge.start,[edge.aX,edge.a.y])
 assert.deepEqual(edge.end,[edge.bX,edge.b.y+276])
}
console.log('One continuous, separate path per edge')
for(const n of queue){
 input.value=n.title
 input.oninput()
 const result=elements['#results'].children.find(b=>b.textContent.startsWith(n.title+' · '))
 result.click()
 assert.equal(elements['#world'].firstChild.children.length,tracks.length,n.title)
 const world=elements['#world']
 const card=world.children.find(c=>c.title===n.title)
 const clear=()=>elements.main.onclick({target:{closest:()=>null}})
 clear()
 const state=()=>[world.style.transform,...world.children.map(c=>c.style.opacity),...world.firstChild.children.map(p=>p.style.opacity)]
 card.onpointerenter({pointerType:'mouse'})
 const before=state()
 card.click()
 card.onpointerleave()
 world.children[0].onpointerenter({pointerType:'mouse'})
 assert.deepEqual(state(),before)
 clear()
 assert(world.children.every(c=>c.style.opacity==='1'))
 elements['#center'].click()
}
console.log(edges.length,'visible, all focus views tested')

const watch=new Function(fs.readFileSync('stories.js','utf8')+code.slice(code.indexOf('function watchOrder'),code.indexOf('function render'))+';return watchOrder')()
for(const n of queue){
 const sorted=watch(n,edges)
 assert(!sorted.includes(n))
 assert.equal(sorted.length,new Set(sorted).size)
 for(const {a,b} of edges)if(b===n||sorted.includes(b)){
   assert(sorted.includes(a))
   if(b!==n)assert(sorted.indexOf(a)<sorted.indexOf(b))
 }
}
for(const n of queue){
 const next=watch(n,edges,true)
 const reachable=new Set([n])
 for(const v of reachable)for(const child of v.out)reachable.add(child)
 reachable.delete(n)
 assert.equal(next.length,reachable.size)
 assert.deepEqual(new Set(next),reachable)
 for(const v of next)for(const child of v.out)assert(next.indexOf(v)<next.indexOf(child))
}

const findNode=title=>queue.find(n=>n.title===title)
for(const [title,expected] of [
 ['Spider-Man: No Way Home',['Spider-Man','Spider-Man 2','Spider-Man 3','The Amazing Spider-Man','The Amazing Spider-Man 2','Spider-Man: Far From Home']],
 ['Deadpool & Wolverine',['Deadpool','Deadpool 2','Logan']],
 ['Venom: The Last Dance',['Venom','Venom: Let There Be Carnage']],
 ['Spider-Man: Beyond the Spider-Verse',['Spider-Man: Into the Spider-Verse','Spider-Man: Across the Spider-Verse']]
]){
 const prior=watch(findNode(title),edges).map(n=>n.title)
 for(const item of expected)assert(prior.includes(item))
}
const groups=new Function(fs.readFileSync('stories.js','utf8')+';return {collections,titles}')()
assert.equal(new Set(groups.collections['X-Men']).size,13)
assert.equal(groups.collections['Fantastic Four · Fox'].length,3)
for(const [id,expected] of Object.entries({days:['origins','xm','xm2','xm3','wolverine','firstclass'],ff07:['ff05'],ff15:[],noir:[],mutants:[]})){
 const prior=watch(findNode(groups.titles[id]),edges)
 assert.deepEqual(new Set(prior.map(n=>n.title)),new Set(expected.map(k=>groups.titles[k])))
}
assert.equal(new Set(queue.map(n=>n.title)).size,catalog.length)

for(const [id,expected] of Object.entries({blade3:['blade98','blade2'],elektra:['dd03'],pun89:[],pun04:[],pun08:[],hulk03:[],wars:['doom','dp','brand','marvels','blade3','elektra','ff07','quant','bp2']})){
 const prior=watch(findNode(groups.titles[id]),edges)
 for(const p of expected)assert(prior.includes(findNode(groups.titles[p])),p)
 if(!expected.length)assert.equal(prior.length,0)
 if(id==='wars')for(const p of ['miles','beyond','hulk03','pun04','pun08','pun89'])assert(!prior.includes(findNode(groups.titles[p])))
}
assert.equal(edges.filter(e=>e.context).length,20)
assert.equal(new Set(catalog.map(c=>c[1]+','+c[2])).size,catalog.length)




const extras=new Function(fs.readFileSync('stories.js','utf8')+';return {relatedStories,crossovers}')()
for(const ids of Object.values(groups.collections))for(const id of ids)assert(groups.titles[id],id)
for(const [a,b,label] of [...extras.relatedStories,...extras.crossovers]){
 assert(groups.titles[a]&&groups.titles[b]&&label)
}
for(const pair of ['x92>x','im3>king','king>shang','shortcarter>carter','todo>far','sp67>miles','spect>across','h77>hulk88','whih>civil','assemble>guard']){
 assert(edges.some(e=>e.a.key+'>'+e.b.key===pair),pair)
}
input.value='X-Men 1992'
input.oninput()
assert.equal(elements['#results'].children.length,1)
elements['#results'].children[0].click()
const watchButton=()=>elements.aside.children.find(n=>n.className==='watch')
watchButton().click()
assert(elements['#stats'].textContent.endsWith('1 izlendi'))
watchButton().click()
assert(elements['#stats'].textContent.endsWith('0 izlendi'))
console.log('Collections, optional links, year search and progress verified')
