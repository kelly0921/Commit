import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { ProductDatabase } from './db.js';
import { ProductService } from './service.js';
import { OpenAiProvider, OfflineDemoProvider } from './ai.js';
import { invariant, ProductError } from './domain.js';

const pages=new Set(['/','/create','/group','/constraints','/proposal','/merchant']);
async function body(request:IncomingMessage) {
  invariant(request.headers['content-type']?.split(';')[0]==='application/json','JSON_REQUIRED',415);
  let size=0;const chunks:Buffer[]=[];for await(const chunk of request){size+=chunk.length;invariant(size<=12000,'BODY_TOO_LARGE',413);chunks.push(chunk);}
  try {const value=JSON.parse(Buffer.concat(chunks).toString('utf8'));invariant(value && typeof value==='object' && !Array.isArray(value),'INVALID_JSON');return value as Record<string,unknown>;}catch {throw new ProductError('INVALID_JSON');}
}
export function createProductServer(service:ProductService, assetRoot=fileURLToPath(new URL('../../product-public/',import.meta.url))) {
  return createServer(async(request:IncomingMessage,response:ServerResponse)=>{
    response.setHeader('X-Content-Type-Options','nosniff');response.setHeader('Referrer-Policy','no-referrer');response.setHeader('Cache-Control','no-store');response.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
    const json=(value:unknown,status=200)=>{response.writeHead(status,{'content-type':'application/json; charset=utf-8'});response.end(JSON.stringify(value));};
    try {
      const host=request.headers.host ?? '';invariant(/^(?:127\.0\.0\.1|localhost):\d+$/.test(host),'INVALID_HOST',403);
      const url=new URL(request.url ?? '/',`http://${host}`);const path=url.pathname;
      if(!path.startsWith('/api/')) {
        invariant(request.method==='GET','METHOD_NOT_ALLOWED',405);
        const file=pages.has(path)?'index.html':path==='/app.js'?'app.js':path==='/styles.css'?'styles.css':null;invariant(file,'NOT_FOUND',404);
        const data=await readFile(resolve(assetRoot,file));response.writeHead(200,{'content-type':file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.js')?'text/javascript; charset=utf-8':'text/css; charset=utf-8'});response.end(data);return;
      }
      const cookie=/\bcommit_demo=([a-f0-9]{64})\b/.exec(request.headers.cookie ?? '')?.[1];let session=service.database.session(cookie);
      if(path==='/api/session' && request.method==='GET') {
        if(!session){session=service.database.createSession();response.setHeader('Set-Cookie',`commit_demo=${session.id}; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400`);}
        json(service.sessionView(session));return;
      }
      invariant(session,'SESSION_REQUIRED',401);
      if(request.method==='GET') {
        if(path==='/api/group') json(service.group(session));else if(path==='/api/constraints/me') json(service.ownConstraint(session));else if(path==='/api/catalog') json(service.catalog());else throw new ProductError('NOT_FOUND',404);return;
      }
      invariant(request.method==='POST','METHOD_NOT_ALLOWED',405);
      invariant(request.headers.origin===`http://${host}`,'INVALID_ORIGIN',403);invariant(request.headers['x-csrf-token']===session.csrf_token,'INVALID_CSRF',403);
      const data=await body(request);
      if(path==='/api/demo') json(service.create(session,'Vermont Ski Weekend','Book a ski weekend in Vermont with our four friends.',true));
      else if(path==='/api/groups') json(service.create(session,data.name,data.goal));
      else if(path==='/api/persona') json(service.switchPersona(session,data.persona));
      else if(path==='/api/constraints/interpret') json(await service.interpret(session,data.statement));
      else if(path==='/api/constraints/confirm') json(service.confirm(session,data.draftId,data.parsed));
      else if(path==='/api/solve') json(await service.solve(session));
      else throw new ProductError('NOT_FOUND',404);
    }catch(error) {if(error instanceof ProductError) json({error:error.code},error.status);else json({error:'INTERNAL_ERROR'},500);}
  });
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const mode=process.env.AI_MODE ?? 'openai';invariant(mode==='openai'||mode==='offline-demo','INVALID_AI_MODE',500);
  const database=new ProductDatabase(process.env.PRODUCT_DATABASE_PATH ?? resolve('data/commit.sqlite'));
  const ai=mode==='offline-demo'?new OfflineDemoProvider():new OpenAiProvider(process.env.OPENAI_API_KEY ?? '',process.env.OPENAI_MODEL ?? 'gpt-5.6-terra');
  const service=new ProductService(database,ai,mode);const server=createProductServer(service);const port=Number(process.env.PRODUCT_PORT ?? 3002);invariant(Number.isInteger(port)&&port>0&&port<65536,'INVALID_PORT',500);
  server.listen(port,'127.0.0.1',()=>console.log(`Commit Phase 1: http://127.0.0.1:${port} | AI: ${mode} | provider key: ${process.env.OPENAI_API_KEY?'configured':'missing'}`));
  for(const signal of ['SIGINT','SIGTERM'] as const) process.on(signal,()=>server.close(()=>{database.close();process.exit(0);}));
}
