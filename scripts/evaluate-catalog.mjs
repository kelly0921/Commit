import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {ProductDatabase} from '../src/product/db.ts';
import {ProductService} from '../src/product/service.ts';
import {OpenAiProvider} from '../src/product/ai.ts';
import {CatalogResearchContext} from '../src/product/catalog-research.ts';
import {catalogForGroup} from '../src/product/catalog.ts';
const output=process.argv[2];if(!output||!/^docs\/assets\/grounded-catalog-2026-11-08\/[a-z0-9-]+\.json$/.test(output))throw Error('Use the current synthetic evidence directory.');
if(existsSync(output))throw Error('Preserve the existing receipt; choose a new filename.');
if(!process.env.OPENAI_API_KEY)throw Error('Local OpenAI configuration is required.');
const data=JSON.parse(readFileSync('evals/catalog-questions.json','utf8')),results=[];let externalCalls=0;
const provider=new OpenAiProvider(process.env.OPENAI_API_KEY,process.env.OPENAI_MODEL||'gpt-5.6-terra',async(url,init)=>{externalCalls++;return fetch(url,init);});
const db=new ProductDatabase(':memory:'),service=new ProductService(db,provider,'openai'),session=db.createSession();service.create(session,'Synthetic research evaluation','Read fictional package facts for four participants.',true);
try{
 for(const row of data.cases){
  const c=new CatalogResearchContext(catalogForGroup(db,db.session(session.id).group_id),service.priceGuide(session)),start=Date.now(),before=externalCalls;let result;
  try{const r=await provider.research(row.question,c),answer=c.render(r.selection),ids=answer.facts.map(f=>f.id),missing=row.required.filter(id=>!ids.includes(id));result={id:row.id,passed:missing.length===0,required:row.required,missing,factIds:ids,facts:answer.facts,source:answer.source,trace:c.trace,elapsedMs:Date.now()-start,externalCalls:externalCalls-before};}
  catch(e){result={id:row.id,passed:false,error:/^[A-Z_]+$/.test(e.message)?e.message:'SANITIZED_PROVIDER_FAILURE',trace:c.trace,elapsedMs:Date.now()-start,externalCalls:externalCalls-before};}
  results.push(result);console.log(JSON.stringify({case:row.id,passed:result.passed,calls:result.externalCalls}));
 }
 mkdirSync('docs/assets/grounded-catalog-2026-11-08',{recursive:true});
 const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
 const receipt={at:new Date().toISOString(),dataset:data.version,datasetHash:hash('evals/catalog-questions.json'),model:process.env.OPENAI_MODEL||'gpt-5.6-terra',tests:results.length,passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,externalCalls,sourceHashes:Object.fromEntries(['src/product/catalog-research.ts','src/product/research-agent.ts'].map(p=>[p,hash(p)])),qualification:data.qualification,financialOperations:0,supplierOperations:0,results};
 writeFileSync(output,JSON.stringify(receipt,null,2));console.log(JSON.stringify({tests:receipt.tests,passed:receipt.passed,failed:receipt.failed,externalCalls}));if(receipt.failed)process.exitCode=1;
}finally{db.close();}
