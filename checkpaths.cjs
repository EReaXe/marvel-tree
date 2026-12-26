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

for(const e of shown){
 for(const {from,to,y} of e.steps){
   const gap=gaps.get(y)||[]
   const key=e.a.key+'>'+e.b.key
   for(const [u,v,k] of gap)if((from-u)*(to-v)<0)console.log(16-y/430,k,key)
   gaps.set(y,[...gap,[from,to,key]])
 }
}
