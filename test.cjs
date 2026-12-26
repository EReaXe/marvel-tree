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
for(const {a,b,points} of edges){
 assert(a.level<b.level)
 for(const p of points.slice(1,-1))assert(queue.every(n=>n.level!==p.level||Math.abs(p.x-n.x)>90),a.title)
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
assert.equal(elements['#world'].children.length,catalog.length)

const route=new Function(code.slice(code.indexOf('function routes'),code.indexOf('function render'))+';return routes')()
const shown=route(edges)
assert.equal(shown.length,edges.length);const gaps=new Map()
let crossings=0
for(const e of shown){
 for(const {from,to,y} of e.steps){
   const gap=gaps.get(y)||[]
   for(const [u,v] of gap){
     assert(Math.abs(from-u)>7&&Math.abs(to-v)>7)
     if((from-u)*(to-v)<0)crossings++
   }
   gaps.set(y,[...gap,[from,to]])
 }
}
console.log({crossings})
for(const n of queue){
 input.value=n.title
 input.oninput()
 const result=elements['#results'].children.find(b=>b.textContent.startsWith(n.title+' · '))
 result.click()
 assert.equal(elements['#world'].firstChild.children.length/2,edges.length,n.title)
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
console.log(shown.length,'visible, all focus views tested')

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

for(const [id,expected] of Object.entries({blade3:['blade98','blade2'],elektra:['dd03'],pun89:[],pun04:[],pun08:[],hulk03:[],wars:['doom','dp','brand','marvels','blade3','elektra','ff07','hawk','quant','bp2']})){
 const prior=watch(findNode(groups.titles[id]),edges)
 for(const p of expected)assert(prior.includes(findNode(groups.titles[p])),p)
 if(!expected.length)assert.equal(prior.length,0)
 if(id==='wars')for(const p of ['miles','beyond','hulk03','pun04','pun08','pun89'])assert(!prior.includes(findNode(groups.titles[p])))
}
assert.equal(edges.filter(e=>e.context).length,8)
assert.equal(new Set(catalog.map(c=>c[1]+','+c[2])).size,catalog.length)

