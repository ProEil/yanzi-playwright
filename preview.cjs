const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = __dirname;
const types = {'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
const files = ['/index.html','/style.css','/adventure.css','/data.js','/writing.js','/core.js','/pdf.js','/game.js'];
const port = Number(process.argv[2] || 8080);
http.createServer((req,res) => {
  const route = (req.url || '/').split('?')[0];
  const file = route === '/' ? '/index.html' : route;
  if (!files.includes(file) && !/^\/assets\/[a-z0-9-]+\.(?:png|jpg|svg)$/.test(file)) { res.writeHead(404).end(); return; }
  const stream = fs.createReadStream(path.join(root,file));
  stream.once('error',() => res.writeHead(404).end());
  stream.once('open',() => {
    res.writeHead(200,{'Content-Type':types[path.extname(file)],'Cache-Control':'no-cache'});
    stream.pipe(res);
  });
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'));

