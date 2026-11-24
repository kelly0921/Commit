import {HARD_KEYS,ITEM_ROOM_KEYS,invariant,validateParsed,type ParsedConstraint} from './domain.js';

export type QuestionSpec={kind:'SUPPORTED'|'UNSUPPORTED'|'CONFLICT';key:string|null;text:string};
export type NeedsQuestion=QuestionSpec&{id:string};
export type AnswerPatch={disposition:'ANSWER'|'UNRESOLVED'|'NEEDS_EDIT';value:boolean|number|null;evidence:string};
export type NeedsDraft={draftFormat:'needs-conversation-v1';parsed:ParsedConstraint;questions:NeedsQuestion[];turnCount:number;quoteScope?:string};
export const quickNeedsKeys=['rentalsRequired','ownBed','parkingIncluded','flexibleCancellationRequired','wifiRequired','breakfastRequired',...ITEM_ROOM_KEYS];
const conflictKeys=['hardMax',...ITEM_ROOM_KEYS];
const budgetQuestion='What is your firm maximum for your individual share?';
function record(value:unknown,keys:string[]):Record<string,unknown>{
  invariant(value!==null&&typeof value==='object'&&!Array.isArray(value),'INVALID_AI_SCHEMA');const row=value as Record<string,unknown>;
  invariant(keys.every(k=>Object.hasOwn(row,k))&&Object.keys(row).every(k=>keys.includes(k)),'INVALID_AI_SCHEMA');return row;
}
export function questionSpecs(value:unknown):QuestionSpec[]{
  invariant(Array.isArray(value)&&value.length<=5,'INVALID_AI_SCHEMA');
  const result=value.map(v=>{
    const q=record(v,['kind','key','text']);invariant(q.kind==='SUPPORTED'||q.kind==='UNSUPPORTED'||q.kind==='CONFLICT','INVALID_AI_SCHEMA');
    invariant(typeof q.text==='string'&&q.text.trim().length>0&&q.text.length<=200,'INVALID_AI_SCHEMA');
    const key=typeof q.key==='string'?q.key:null;
    invariant(q.kind==='SUPPORTED'?key!==null&&['hardMax',...HARD_KEYS,...ITEM_ROOM_KEYS].includes(key):
      q.key===null||q.kind==='CONFLICT'&&key!==null&&conflictKeys.includes(key),'INVALID_AI_SCHEMA');
    return {kind:q.kind,key:q.key,text:q.text.trim()} as QuestionSpec;
  });
  const targets=result.filter(q=>q.key!==null).map(q=>q.kind+':'+q.key);invariant(new Set(targets).size===targets.length,'INVALID_AI_SCHEMA');return result;
}
export function createNeedsDraft(parsed:ParsedConstraint,specs?:QuestionSpec[],quoteScope?:string):NeedsDraft{
  let safe=validateParsed(parsed,true);
  let questions=specs?questionSpecs(specs):safe.clarifications.map(text=>({kind:'UNSUPPORTED' as const,key:null,text}));
  if(specs)invariant(JSON.stringify(questions.map(q=>q.text))===JSON.stringify(safe.clarifications),'INVALID_AI_SCHEMA');
  const disputed=new Set(questions.filter(q=>q.kind==='CONFLICT'&&q.key!==null).map(q=>q.key));
  safe={...safe,hardMax:disputed.has('hardMax')?null:safe.hardMax,requirements:safe.requirements.filter(rule=>!disputed.has(rule.key))};
  questions=questions.filter(q=>q.kind!=='SUPPORTED'||!disputed.has(q.key))
    .map(q=>q.kind==='SUPPORTED'&&(q.key==='hardMax'?safe.hardMax!==null:safe.requirements.some(r=>r.key===q.key))?{kind:'CONFLICT',key:null,text:q.text}:q);
  if(safe.hardMax===null&&!questions.some(q=>q.key==='hardMax'))questions.unshift({kind:'SUPPORTED',key:'hardMax',text:budgetQuestion});
  invariant(questions.length<=5,'INVALID_AI_SCHEMA');
  return {draftFormat:'needs-conversation-v1',parsed:{...safe,clarifications:questions.map(q=>q.text)},questions:questions.map((q,i)=>({...q,id:'q'+(i+1)})),turnCount:0,...(quoteScope?{quoteScope}:{})};
}
export function decodeNeedsDraft(serialized:string):NeedsDraft{
  const raw=JSON.parse(serialized);
  invariant(raw!==null&&typeof raw==='object'&&!Array.isArray(raw),'INVALID_NEEDS_DRAFT');
  if(!Object.hasOwn(raw,'draftFormat'))return createNeedsDraft(validateParsed(raw));
  const row=record(raw,['draftFormat','parsed','questions','turnCount',...(Object.hasOwn(raw,'quoteScope')?['quoteScope']:[])]);invariant(row.draftFormat==='needs-conversation-v1','INVALID_NEEDS_DRAFT');
  const quoteScope=row.quoteScope;
  invariant(quoteScope===undefined||typeof quoteScope==='string'&&/^[a-f0-9]{64}$/.test(quoteScope),'INVALID_NEEDS_DRAFT');
  invariant(typeof row.turnCount==='number'&&Number.isInteger(row.turnCount)&&row.turnCount>=0&&row.turnCount<=5,'INVALID_NEEDS_DRAFT');
  invariant(Array.isArray(row.questions)&&row.questions.length<=5,'INVALID_NEEDS_DRAFT');
  const questions=row.questions.map(v=>{
    const q=record(v,['id','kind','key','text']);invariant(typeof q.id==='string'&&/^q[1-9]\d?$/.test(q.id),'INVALID_NEEDS_DRAFT');
    return {...questionSpecs([{kind:q.kind,key:q.key,text:q.text}])[0]!,id:q.id};
  });
  questionSpecs(questions.map(({kind,key,text})=>({kind,key,text})));
  invariant(new Set(questions.map(q=>q.id)).size===questions.length,'INVALID_NEEDS_DRAFT');
  const parsed=validateParsed(row.parsed,true);invariant(JSON.stringify(parsed.clarifications)===JSON.stringify(questions.map(q=>q.text)),'INVALID_NEEDS_DRAFT');
  return {draftFormat:'needs-conversation-v1',parsed,questions,turnCount:row.turnCount,...(quoteScope?{quoteScope}:{})};
}
export function validateAnswerPatch(value:unknown,answer:string):AnswerPatch{
  const row=record(value,['disposition','value','evidence']);invariant(row.disposition==='ANSWER'||row.disposition==='UNRESOLVED'||row.disposition==='NEEDS_EDIT','INVALID_AI_SCHEMA');
  invariant(typeof row.evidence==='string'&&row.evidence.length<=600,'INVALID_AI_SCHEMA');
  if(row.disposition==='ANSWER')invariant((typeof row.value==='boolean'||typeof row.value==='number')&&row.evidence.trim().length>0&&answer.includes(row.evidence),'INVALID_ANSWER_EVIDENCE');
  else invariant(row.value===null,'INVALID_AI_SCHEMA');
  return row as AnswerPatch;
}
function updated(draft:NeedsDraft,parsed:ParsedConstraint,questions:NeedsQuestion[]):NeedsDraft{
  invariant(draft.turnCount<5,'NEEDS_FOLLOWUP_LIMIT');
  return {...draft,parsed:validateParsed({...parsed,clarifications:questions.map(q=>q.text)},true),questions,turnCount:draft.turnCount+1};
}
export function setDraftBudget(draft:NeedsDraft,hardMax:unknown,preferredMax:unknown):NeedsDraft{
  invariant(typeof hardMax==='number'&&(preferredMax===null||typeof preferredMax==='number'),'INVALID_AI_SCHEMA');
  invariant(draft.parsed.hardMax===null&&draft.questions.some(q=>q.key==='hardMax'),'EDIT_BOUNDARIES_TO_CHANGE');
  return updated(draft,{...draft.parsed,hardMax,preferredMax},draft.questions.filter(q=>q.key!=='hardMax'));
}
export function applyQuestionAnswer(draft:NeedsDraft,questionId:unknown,answer:unknown,value:unknown):NeedsDraft{
  invariant(typeof questionId==='string'&&typeof answer==='string'&&answer.trim().length>0&&answer.length<=600,'INVALID_NEEDS_ANSWER');
  const question=draft.questions.find(q=>q.id===questionId);
  const roomConflict=question?.kind==='CONFLICT'&&question.key!==null&&ITEM_ROOM_KEYS.includes(question.key);
  invariant(question&&(roomConflict||question.kind==='SUPPORTED'&&question.key!=='hardMax'),'NEEDS_EDIT_REQUIRED');
  const patch=validateAnswerPatch(value,answer);
  if(roomConflict)invariant(draft.quoteScope&&['Yes','No'].includes(answer)&&patch.value===(answer==='Yes'),'NEEDS_EDIT_REQUIRED');
  invariant(patch.disposition!=='NEEDS_EDIT','NEEDS_EDIT_REQUIRED');invariant(patch.disposition==='ANSWER','NEEDS_ANSWER_UNCLEAR');
  invariant(!draft.parsed.requirements.some(r=>r.key===question.key),'EDIT_BOUNDARIES_TO_CHANGE');
  const parsed={...draft.parsed,requirements:[...draft.parsed.requirements,{key:question.key!,value:patch.value as boolean|number,visibility:'PRIVATE' as const}]};
  return updated(draft,parsed,draft.questions.filter(q=>q.id!==questionId));
}
