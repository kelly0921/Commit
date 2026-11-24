// Read-only local input. No environment loading, database, network, AI or payment integration.
import {readFileSync} from 'node:fs';
import {previewAllocationAgreement,groupAllocationProjection} from '../src/product/allocation-agreement.ts';
const [path,...extra]=process.argv.slice(2);
if(!path||extra.length){console.error('Usage: npm run preview:allocation -- <agreement.json>');process.exitCode=1;}
else{
  try{
    let value;try{value=JSON.parse(readFileSync(path,'utf8'));}catch{throw {code:'INVALID_ALLOCATION_JSON'};}
    const projection=groupAllocationProjection(previewAllocationAgreement(value));
    console.log(JSON.stringify({notice:'Draft allocation only; not an approval, payable quote, reservation or payment. Quote provenance and all commercial boundaries require independent validation.',...projection},null,2));
  }catch(error){console.error(JSON.stringify({error:typeof error?.code==='string'?error.code:'INVALID_ALLOCATION_INPUT'}));process.exitCode=1;}
}
