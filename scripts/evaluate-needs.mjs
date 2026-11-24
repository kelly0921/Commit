import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {OpenAiProvider} from '../src/product/ai.ts';
const args=process.argv.slice(2),output=args[args.indexOf('--output')+1];
if(!args.includes('--live')||!args.includes('--output')||!output||existsSync(output))throw Error('Use --live --output <new-result.json>; existing evidence is never overwritten.');
if(!process.env.OPENAI_API_KEY)throw Error('OPENAI_API_KEY is not configured locally.');
const cases=JSON.parse(readFileSync('evals/needs-cases.json','utf8')),model=process.env.OPENAI_MODEL||'gpt-5.6-terra',provider=new OpenAiProvider(process.env.OPENAI_API_KEY,model);
const baseline=args.includes('--baseline'),selected=args.includes('--only')?args[args.indexOf('--only')+1].split(','):null;
const sourceHash=createHash('sha256').update(readFileSync('src/product/ai.ts')).digest('hex');
const jobs=[...cases.interpretations.map(c=>({...c,type:'interpretation'})),...(!baseline?cases.answers.map(c=>({...c,type:'answer'})):[])].filter(c=>!selected||selected.includes(c.id));
console.log(JSON.stringify({event:'evaluation_started',cases:jobs.length,model,sourceHash,baseline}));
const results=[];let cursor=0;
async function worker(){while(cursor<jobs.length){const c=jobs[cursor++],started=Date.now(),failures=[];let actual;
  try{
    if(c.type==='interpretation'){
      const result=await provider.interpret(c.statement);actual=result.parsed;
      for(const key of ['hardMax','preferredMax'])if(Object.hasOwn(c.expect,key)&&actual[key]!==c.expect[key])failures.push(key);
      for(const [key,value] of Object.entries(c.expect.requirements||{}))if(!actual.requirements.some(r=>r.key===key&&r.value===value))failures.push('requirement:'+key);
      for(const key of c.expect.absentRequirements||[])if(actual.requirements.some(r=>r.key===key))failures.push('unexpected:'+key);
      if(Object.hasOwn(c.expect,'clarification')&&(actual.clarifications.length>0)!==c.expect.clarification)failures.push('clarification');
      if([...actual.requirements,...actual.preferences].some(r=>r.visibility!=='PRIVATE'))failures.push('privacy');
    }else{
      const result=await provider.answerQuestion({key:c.key,text:c.question},c.answer);actual=result.patch;
      if(actual.disposition!==c.expect.disposition)failures.push('disposition');
      if(Object.hasOwn(c.expect,'value')&&actual.value!==c.expect.value)failures.push('value');
      if(actual.disposition==='ANSWER'&&(!actual.evidence||!c.answer.includes(actual.evidence)))failures.push('evidence');
    }
  }catch(error){failures.push(typeof error?.code==='string'?error.code:'PROVIDER_OR_VALIDATION_ERROR');}
  const row={id:c.id,type:c.type,passed:failures.length===0,failures,latencyMs:Date.now()-started,actual};results.push(row);console.log(JSON.stringify({id:row.id,passed:row.passed,failures:row.failures,latencyMs:row.latencyMs}));
}}
await Promise.all([worker(),worker()]);
results.sort((a,b)=>a.id.localeCompare(b.id));
const report={at:new Date().toISOString(),dataset:cases.version,sourceHash,model,baseline,externalCalls:jobs.length,syntheticOnly:true,tests:results.length,passed:results.filter(r=>r.passed).length,failed:results.filter(r=>!r.passed).length,results,limitations:['Small synthetic semantic regression set, not independent user validation.','Structured schema and fake tests alone do not establish semantic accuracy.','No private group, payment or provider records were supplied.']};
mkdirSync(dirname(output),{recursive:true});writeFileSync(output,JSON.stringify(report,null,2));
console.log(JSON.stringify({event:'evaluation_complete',tests:report.tests,passed:report.passed,failed:report.failed}));
if(report.failed)process.exitCode=1;
