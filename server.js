const http=require('http'),fs=require('fs'),path=require('path');
const FILE=path.join(process.env.DATA_DIR||'/data','stato.json');
let usciti=[];try{usciti=JSON.parse(fs.readFileSync(FILE))}catch{}
const clients=new Set(),msg=()=>`data: ${JSON.stringify(usciti)}\n\n`;
function salva(){try{fs.writeFileSync(FILE,JSON.stringify(usciti))}catch(e){console.error(e.message)}
  clients.forEach(c=>c.write(msg()))}
setInterval(()=>clients.forEach(c=>c.write(': ping\n\n')),20000);
http.createServer((req,res)=>{
  const url=req.url.split('?')[0];
  if(url==='/eventi'){res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache'});
    res.write(msg());clients.add(res);req.on('close',()=>clients.delete(res));return}
  if(url==='/api'&&req.method==='POST'){let b='';
    req.on('data',d=>{b+=d;if(b.length>200)req.destroy()});
    req.on('end',()=>{try{const{a,n}=JSON.parse(b);
      if(a==='segna'&&Number.isInteger(n)&&n>=1&&n<=90&&!usciti.includes(n))usciti.push(n);
      else if(a==='togli')usciti=usciti.filter(x=>x!==n);
      else if(a==='annulla')usciti.pop();
      else if(a==='nuova')usciti=[];
      salva();res.writeHead(204).end()}catch{res.writeHead(400).end()}});return}
  if(url==='/'||url==='/tabellone'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
    return res.end(fs.readFileSync(path.join(__dirname,'index.html')))}
  res.writeHead(404).end();
}).listen(8080);
