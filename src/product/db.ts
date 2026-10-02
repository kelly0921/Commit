import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { randomUUID, randomBytes } from 'node:crypto';
import { PACKAGES, SEED_CONSTRAINTS, SEED_STATEMENTS } from './seed.js';
import { PERSONAS, invariant, type ParsedConstraint, type PlanState } from './domain.js';
export type Session = {id:string;group_id:string|null;persona:string;csrf_token:string;expires_at:string};
export type Goal = {id:string;group_id:string;description:string;revision:number;state:PlanState};
export type ConstraintRow = {group_id:string;user_id:string;statement:string;parsed_json:string;confirmed:number;version:number;source:string;updated_at:string;name:string};
export type ProposalRow = {id:string;goal_id:string;revision:number;package_id:string|null;state:string;result_json:string;explanation:string;explanation_source:string;created_at:string};
export class ProductDatabase {
  readonly db: DatabaseSync;
  constructor(path: string) {
    if(path !== ':memory:') mkdirSync(dirname(path),{recursive:true});
    this.db = new DatabaseSync(path);
    this.db.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
    const version=this.get<{version:number}>('SELECT MAX(version) AS version FROM schema_migrations')?.version ?? 0;
    invariant(version<=1,'UNSUPPORTED_DATABASE_VERSION',500);
    this.transaction(()=>{
      this.run('INSERT OR IGNORE INTO schema_migrations VALUES(1,?)',new Date().toISOString());
      this.run('INSERT OR IGNORE INTO merchants VALUES(?,?,1)','summit-weekend','Summit Weekend');
      for(const user of PERSONAS) this.run('INSERT OR IGNORE INTO users VALUES(?,?,?)',user.id,user.name,user.color);
      for(const pkg of PACKAGES) this.run('INSERT OR IGNORE INTO merchant_packages VALUES(?,?,?)',pkg.id,'summit-weekend',JSON.stringify(pkg));
    });
  }
  get<T>(sql:string,...values:SQLInputValue[]):T|undefined { return this.db.prepare(sql).get(...values) as T|undefined; }
  all<T>(sql:string,...values:SQLInputValue[]):T[] { return this.db.prepare(sql).all(...values) as T[]; }
  run(sql:string,...values:SQLInputValue[]) { return this.db.prepare(sql).run(...values); }
  transaction<T>(work:()=>T):T { this.db.exec('BEGIN IMMEDIATE');try {const result=work();this.db.exec('COMMIT');return result;}catch(error){this.db.exec('ROLLBACK');throw error;} }
  close(){this.db.close();}
  session(id:string|undefined):Session|undefined { return id ? this.get<Session>('SELECT * FROM demo_sessions WHERE id=? AND expires_at>?',id,new Date().toISOString()) : undefined; }
  createSession():Session {const session={id:randomBytes(32).toString('hex'),group_id:null,persona:'kelly',csrf_token:randomBytes(32).toString('hex'),expires_at:new Date(Date.now()+86400000).toISOString()};this.run('INSERT INTO demo_sessions VALUES(?,?,?,?,?)',session.id,session.group_id,session.persona,session.csrf_token,session.expires_at);return session;}
  audit(actor:string,action:string,entity:string,revision:number|null){this.run('INSERT INTO audit_events VALUES(?,?,?,?,?,?)',randomUUID(),actor,action,entity,revision,new Date().toISOString());}
  createGroup(session:Session,name:string,description:string,seeded:boolean) {
    return this.transaction(()=>{
      const groupId=randomUUID();const goalId=randomUUID();const now=new Date().toISOString();
      this.run('INSERT INTO groups VALUES(?,?,?,?)',groupId,name,'summit-weekend',now);
      for(const user of PERSONAS){
        this.run('INSERT INTO group_members VALUES(?,?,?)',groupId,user.id,user.id==='kelly'?'ORGANIZER':'MEMBER');
        const parsed:ParsedConstraint=seeded?SEED_CONSTRAINTS[user.id]!:{hardMax:null,preferredMax:null,requirements:[],preferences:[],confidence:0,clarifications:[]};
        this.run('INSERT INTO constraints VALUES(?,?,?,?,?,?,?,?)',groupId,user.id,seeded?SEED_STATEMENTS[user.id]!:'',JSON.stringify(parsed),seeded?1:0,1,'SEED',now);
      }
      this.run('INSERT INTO purchase_goals VALUES(?,?,?,?,?)',goalId,groupId,description,1,'COLLECTING_CONSTRAINTS');
      this.run('UPDATE demo_sessions SET group_id=?,persona=? WHERE id=?',groupId,'kelly',session.id);
      this.audit('kelly','GROUP_CREATED',groupId,1);return groupId;
    });
  }
  goal(groupId:string){const row=this.get<Goal>('SELECT * FROM purchase_goals WHERE group_id=?',groupId);invariant(row,'GROUP_NOT_FOUND',404);return row;}
  constraintRows(groupId:string){return this.all<ConstraintRow>("SELECT c.*,u.name FROM constraints c JOIN users u ON u.id=c.user_id WHERE group_id=? ORDER BY CASE c.user_id WHEN 'kelly' THEN 0 WHEN 'lawrence' THEN 1 WHEN 'sarah' THEN 2 ELSE 3 END",groupId);}
  latestProposal(goalId:string){return this.get<ProposalRow>('SELECT * FROM proposals WHERE goal_id=? ORDER BY revision DESC LIMIT 1',goalId);}
}
