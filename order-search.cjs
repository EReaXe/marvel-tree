const fs=require('fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
new Function(code)
const {queue,edges,catalog,levels}=new Function(fs.readFileSync('stories.js','utf8')+code.slice(code.indexOf('function layout'),code.indexOf('function render'))+';return {...layout(stories),catalog,levels}')()

const rows=levels.map((keys,i)=>keys.map(key=>edges.flatMap(e=>e.points).find(n=>n.key===key&&n.level===i)))
const gaps=rows.map(()=>[])
for(const e of edges)for(let j=1;j<e.points.length;j++){
 const p=e.points[j-1],q=e.points[j]
 if(rows[p.level].includes(p))gaps[p.level].push({p,q,w:p.title||q.title?20:1})
}
function place(row){
 let x=-row.reduce((s,n)=>s+n.half,0)
 for(const n of row){n.u=x+n.half;x+=n.half*2}
}
rows.forEach(place)
function score(i){
 if(!gaps[i])return 0
 const g=gaps[i].sort((a,b)=>a.p.u-b.p.u||a.q.u-b.q.u)
 let penalty=0,best=0
 for(let j=0;j<g.length;j++){
   const e=g[j]
   let v=0
   for(let k=0;k<j;k++)if(g[k].q.u<=e.q.u&&g[k].v>v)v=g[k].v
   e.v=v+e.w;best=Math.max(best,e.v)
   penalty+=e.w+.000017*Math.abs(e.p.u-e.q.u)
 }
 return penalty-best
}
function cost(i){return score(i-1)+score(i)}
let seed=8512
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
let result=rows.map(r=>r.slice()),min=Infinity
for(let pass=0;pass<6;pass++){
 for(let i=0;i<rows.length;i++){rows[i]=result[i].slice();place(rows[i])}
 for(let t=0;t<105000;t++){
 const i=Math.floor(rand()*rows.length),r=rows[i],j=Math.floor(rand()*r.length),k=rand()<.5?j+1:Math.floor(rand()*r.length)
 if(k>=r.length||j===k)continue
 const temp=(pass===0?.04:.64)*Math.pow(.001,t/105000),old=cost(i)
 r.splice(k,0,r.splice(j,1)[0]);place(r)
 if(cost(i)-old>-temp*Math.log(rand())){r.splice(j,0,r.splice(k,1)[0]);place(r)}
 }
 const now=rows.reduce((s,r,i)=>s+score(i),0)
 console.log(now)
 if(now<min){min=now;result=rows.map(r=>r.slice())}
}
const js=fs.readFileSync('stories.js','utf8')
fs.writeFileSync('stories.js',js.slice(0,js.indexOf('const levels=['))+'const levels=[\n'+result.map(r=>" '"+r.map(n=>n.key).join(' ')+"',").join('\n')+'\n'+js.slice(js.indexOf('].map(row=>row.split')))

