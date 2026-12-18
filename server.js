const http = require('http');
const fs = require('fs');
const path = require('path');
const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const DATA = path.join(ROOT, 'data', 'workspace.json');
const PORT = Number(process.env.PORT || 3030);
fs.mkdirSync(path.dirname(DATA), { recursive: true });
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml'};
function readData(){ try { return fs.readFileSync(DATA,'utf8'); } catch { return JSON.stringify({goals:[],tasks:[],entries:[],rules:[],settings:{}}); } }
const server = http.createServer((req,res)=>{
  if(req.url === '/api/data' && req.method === 'GET'){ res.writeHead(200,{'Content-Type':types['.json']}); return res.end(readData()); }
  if(req.url === '/api/data' && req.method === 'PUT'){
    let body=''; req.on('data',c=>{body+=c; if(body.length>2e6) req.destroy();});
    req.on('end',()=>{ try { const parsed=JSON.parse(body); fs.writeFileSync(DATA,JSON.stringify(parsed,null,2)); res.writeHead(200,{'Content-Type':types['.json']}); res.end('{"saved":true}'); } catch { res.writeHead(400); res.end('{"error":"Invalid data"}'); } }); return;
  }
  let pathname = decodeURIComponent((req.url||'/').split('?')[0]); if(pathname==='/') pathname='/index.html';
  const file = path.normalize(path.join(PUBLIC,pathname));
  if(!file.startsWith(PUBLIC)){res.writeHead(403);return res.end('Forbidden');}
  fs.readFile(file,(err,buf)=>{ if(err){res.writeHead(404);return res.end('Not found');} res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(buf); });
});
server.listen(PORT,'127.0.0.1',()=>console.log(`Northstar is running at http://127.0.0.1:${PORT}`));
