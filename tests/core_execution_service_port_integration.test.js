const test = require('node:test');
const assert = require('node:assert/strict');
const domain = require('../CoreExecutionDomain.gs');
const coordinatorModule = require('../CoreExecutionSheetsAdapter.gs');
const repositoryModule = require('../CoreExecutionPortRepository.gs');
const serviceModule = require('../CoreExecutionService.gs');

function stable(value) {
  if (Array.isArray(value)) return '['+value.map(stable).join(',')+']';
  if (value && typeof value==='object') return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+stable(value[k])).join(',')+'}';
  return JSON.stringify(value);
}
const clone=value=>value==null?value:JSON.parse(JSON.stringify(value));
function fixture(options={}) {
  const state={
    entities:{
      Project:[{Project_ID:'PRJ-1',Project_Name:'Project',Lifecycle_State:'ACTIVE',Record_Version:1}],
      Module:[{Module_ID:'MOD-1',Project_ID:'PRJ-1',Module_Name:'Module',Lifecycle_State:'ACTIVE',Record_Version:1}],
      Activity:[{Activity_ID:'ACT-1',Project_ID:'PRJ-1',Module_ID:'MOD-1',Activity_Name:'Activity',Lifecycle_State:'ACTIVE',Record_Version:1}],
      Task:[{Task_ID:'TSK-1',Project_ID:'PRJ-1',Activity_ID:'ACT-1',Task_Name:'Task',Lifecycle_State:'ACTIVE',Record_Version:1}],
      Sub_Task:[]
    },requests:[],operations:[],audits:[],locked:false,seq:0,authorizationCalls:[]
  };
  const port={
    acquireLock(){if(state.locked)throw Error('LOCK_BUSY');state.locked=true;return 'L';},
    releaseLock(){state.locked=false;},
    authorize(actor,project,resource,action){state.authorizationCalls.push({actor,project,resource,action});if(options.denyLockedAuthorization)throw Error('LOCKED_AUTH_REVOKED');},
    readHierarchy(){return clone(state.entities);},
    readEntity(entity,id){const key=domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity].idField;return clone(state.entities[entity].find(r=>r[key]===id)||null);},
    writeEntity(entity,id,before,after){const key=domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity].idField;const rows=state.entities[entity];const ix=rows.findIndex(r=>r[key]===id);const current=ix<0?null:rows[ix];if(stable(current)!==stable(before))throw Error('CAS_CONFLICT');if(ix<0)rows.push(clone(after));else rows[ix]=clone(after);},
    deleteEntity(entity,id,before){const key=domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity].idField;const rows=state.entities[entity];const ix=rows.findIndex(r=>r[key]===id);if(ix<0||stable(rows[ix])!==stable(before))throw Error('CAS_CONFLICT');rows.splice(ix,1);},
    findRequestByScope(scope){return clone(state.requests.find(r=>r.Scope_Key===scope)||null);},
    insertRequest(row){if(state.requests.some(r=>r.Scope_Key===row.Scope_Key))throw Error('DUPLICATE_SCOPE');state.requests.push(clone(row));},
    updateRequest(id,before,after){const ix=state.requests.findIndex(r=>r.Request_ID===id);if(ix<0||stable(state.requests[ix])!==stable(before))throw Error('REQUEST_CAS');state.requests[ix]=clone(after);},
    findOperation(id){return clone(state.operations.find(r=>r.Operation_ID===id)||null);},
    insertOperation(row){state.operations.push(clone(row));},
    updateOperation(id,before,after){const ix=state.operations.findIndex(r=>r.Operation_ID===id);if(ix<0||stable(state.operations[ix])!==stable(before))throw Error('OP_CAS');state.operations[ix]=clone(after);},
    appendAudit(event){const id='AUD-'+(++state.seq);state.audits.push({Audit_ID:id,Event:clone(event)});return id;},
    readAudit(id){return clone(state.audits.find(a=>a.Audit_ID===id)||null);},
    newId(prefix){return prefix+'-'+(++state.seq);},
    now(){return '2026-12-16T00:00:00.000Z';},
    expiryAt(stamp){return new Date(new Date(stamp).getTime()+90*86400000).toISOString();},
    fingerprint(value){return stable(value);},
    makeScopeKey(actor,endpoint,project,key){return [actor,endpoint,project,key].join('|');}
  };
  const coordinator=coordinatorModule.pmsCreateCoreExecutionPortAdapter({port,validateHierarchy:domain.pmsCoreExecutionValidateHierarchy,entityContract:domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT});
  const repository=repositoryModule.pmsCreateCoreExecutionPortRepository({port,coordinator,validateHierarchy:domain.pmsCoreExecutionValidateHierarchy,entityContract:domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT,canArchive:domain.pmsCoreExecutionCanArchive,canRestore:domain.pmsCoreExecutionCanRestore});
  const actor=options.actor||{authenticated:true,userId:'USR-1',email:'member@example.invalid',isTrustedAdministrator:false,role:'Project Manager'};
  const grants=['Projects','Modules','Activities','Tasks','Sub_Tasks'].flatMap(resource=>['view','create','edit','archive','restore'].map(action=>({assignmentId:'ASN-1',resource,action,allowed:true})));
  const service=serviceModule.pmsCreateCoreExecutionService({
    entityContract:domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT,
    authorize:domain.pmsCoreExecutionAuthorize,
    repository,
    resolveActor:()=>actor,
    listAssignments:()=>[{assignmentId:'ASN-1',projectId:'PRJ-1',userId:'USR-1',email:'member@example.invalid',active:true}],
    listGrants:()=>grants,
    isActionApplicable:(resource,action)=>['Projects','Modules','Activities','Tasks','Sub_Tasks'].includes(resource)&&['view','create','edit','archive','restore'].includes(action)
  });
  return {state,port,coordinator,repository,service,actor};
}

test('service create composes with port repository and repeats canonical authorization under lock',()=>{
  const x=fixture();
  const result=x.service.create('Sub_Task',{Sub_Task_ID:'SUB-1',Project_ID:'PRJ-1',Task_ID:'TSK-1',Sub_Task_Name:'Sub-task'},{requestKey:'create-subtask-0001'});
  assert.equal(result.replayed,false);
  assert.equal(x.repository.get('Sub_Task','SUB-1').Sub_Task_Name,'Sub-task');
  assert.equal(x.state.requests[0].Status,'COMPLETED');
  assert.equal(x.state.operations[0].Status,'COMMITTED');
  assert.equal(x.state.audits.length,1);
  assert.equal(x.state.authorizationCalls.length,1);
  assert.equal(x.state.authorizationCalls[0].resource,'Sub_Tasks');
  assert.equal(x.state.authorizationCalls[0].action,'create');
  assert.equal(x.state.locked,false);
});

test('service retries replay without a duplicate entity or audit',()=>{
  const x=fixture();
  const payload={Sub_Task_ID:'SUB-2',Project_ID:'PRJ-1',Task_ID:'TSK-1',Sub_Task_Name:'Retry'};
  const first=x.service.create('Sub_Task',payload,{requestKey:'create-subtask-0002'});
  const second=x.service.create('Sub_Task',payload,{requestKey:'create-subtask-0002'});
  assert.equal(first.replayed,false);assert.equal(second.replayed,true);
  assert.equal(x.state.entities.Sub_Task.length,1);assert.equal(x.state.audits.length,1);
});

test('locked authorization revocation stops mutation after the service pre-check',()=>{
  const x=fixture({denyLockedAuthorization:true});
  assert.throws(()=>x.service.create('Sub_Task',{Sub_Task_ID:'SUB-3',Project_ID:'PRJ-1',Task_ID:'TSK-1',Sub_Task_Name:'Denied'},{requestKey:'create-subtask-0003'}),/LOCKED_AUTH_REVOKED/);
  assert.equal(x.state.entities.Sub_Task.length,0);
  assert.equal(x.state.requests.length,0);
  assert.equal(x.state.locked,false);
});

test('update, archive and restore remain separate authorized operations',()=>{
  const x=fixture();
  const edited=x.service.update('Task','TSK-1',{Task_Name:'Edited'},1,{requestKey:'update-task-0001'});
  assert.equal(edited.record.Record_Version,2);
  const archived=x.service.archive('Task','TSK-1',2,{requestKey:'archive-task-0001'});
  assert.equal(archived.record.Lifecycle_State,'ARCHIVED');
  const restored=x.service.restore('Task','TSK-1',3,{requestKey:'restore-task-0001'});
  assert.equal(restored.record.Lifecycle_State,'ACTIVE');
  assert.deepEqual(x.state.authorizationCalls.map(c=>c.action),['edit','archive','restore']);
});

test('non-Administrator Project create is denied before reaching the port',()=>{
  const x=fixture();
  assert.throws(()=>x.service.create('Project',{Project_ID:'PRJ-2',Project_Name:'Second'},{requestKey:'create-project-0001'}),/PROJECT_CREATION_REQUIRES_TRUSTED_ADMINISTRATOR/);
  assert.equal(x.state.entities.Project.length,1);
  assert.equal(x.state.requests.length,0);
});
