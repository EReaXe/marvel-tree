const fs=require('fs')
require('http').createServer((req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1)
 if(!/^(index\.html|stories\.js|posters\/[\w.-]+\.(webp|jpg))$/.test(file)||!fs.existsSync(file)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':'image/'+(file.endsWith('webp')?'webp':'jpeg'))
 res.setHeader('Cache-Control','no-store')
 fs.createReadStream(file).pipe(res)
}).listen(4582,'127.0.0.1')
