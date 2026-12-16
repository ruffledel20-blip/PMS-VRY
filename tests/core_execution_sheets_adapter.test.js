const test = require('node:test');
const assert = require('node:assert/strict');
const adapterModule = require('../CoreExecutionSheetsAdapter.gs');
const domain = require('../CoreExecutionDomain.gs');
// Apps Script shares top-level .gs globals; Node modules do not.
globalThis.PMS_CORE_EXECUTION_ENTITY_CONTRACT = domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT;

function stable(value) {
  if (Array.isArray(value)) return '[' + value.map(stable).join(',') + ']';
  if (value && typeof value === 'object') return '{' + Object.keys(value).sort().map(k => JSON.stringify(k)+':'+stable(value[k])).join(',') + '}';
  return JSON.stringify(value);
}
function clone(value) { return value == null ? value : JSON.parse(JSON.stringify(value)); }

function makePort(options={}) {
  const state = {
    entities: { Project: [], Module: [], Activity: [], Task: [], Sub_Task: [] },
    requests: [], operations: [], audits: [], locked: false,
    writes: 0, requestWrites: 0, operationWrites: 0, auditWrites: 0
  };
  Object.keys(options.seed || {}).forEach(k => state.entities[k] = clone(options.seed[k]));
  let seq = 0, failEntityWriteAfterPersist = false, failAudit = false;
  const port = {
    acquireLock() { if (state.locked) throw Error('LOCK_BUSY'); state.locked=true; return 'LOCK'; },
    releaseLock(token) { assert.equal(token,'LOCK'); state.locked=false; },
    authorize(actorId, projectId, entity, action) {
      if (options.denyAuthorization) throw Error('AUTHORIZATION_REVOKED');
      if (!actorId) throw Error('ACTOR_REQUIRED');
    },
    readEntity(entity,id) { return clone(state.entities[entity].find(r => r[PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity].idField]===id) || null); },
    readHierarchy() { return clone(state.entities); },
    writeEntity(entity,id,expected,after) {
      const idField=PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity].idField;
      const rows=state.entities[entity], ix=rows.findIndex(r=>r[idField]===id), current=ix<0?null:rows[ix];
      if (stable(current)!==stable(expected)) throw Error('CAS_CONFLICT');
      if (current===null) rows.push(clone(after)); else rows[ix]=clone(after);
      state.writes++;
      if (failEntityWriteAfterPersist) { failEntityWriteAfterPersist=false; throw Error('WRITE_RESPONSE_LOST'); }
      if (options.externalChangeAfterWrite) rows[ix<0?rows.length-1:ix].External_Change=true;
    },
    deleteEntity(entity,id,expected) {
      const idField=PMS_CORE_EXECUTION_ENTITY_CONTRACT[entity].idField;
      const rows=state.entities[entity], ix=rows.findIndex(r=>r[idField]===id);
      if(ix<0 || stable(rows[ix])!==stable(expected)) throw Error('DELETE_CAS_CONFLICT');
      rows.splice(ix,1); state.writes++;
    },
    findRequestByScope(scope) { return clone(state.requests.find(r=>r.Scope_Key===scope)||null); },
    insertRequest(row) { if(state.requests.some(r=>r.Scope_Key===row.Scope_Key)) throw Error('DUPLICATE_SCOPE'); state.requests.push(clone(row));state.requestWrites++; },
    updateRequest(id,expected,next) {
      const ix=state.requests.findIndex(r=>r.Request_ID===id);
      if(ix<0 || stable(state.requests[ix])!==stable(expected)) throw Error('REQUEST_CAS_CONFLICT');
      state.requests[ix]=clone(next);state.requestWrites++;
    },
    findOperation(id) { return clone(state.operations.find(r=>r.Operation_ID===id)||null); },
    insertOperation(row) { if(state.operations.some(r=>r.Operation_ID===row.Operation_ID)) throw Error('DUPLICATE_OPERATION');state.operations.push(clone(row));state.operationWrites++; },
    updateOperation(id,expected,next) {
      const ix=state.operations.findIndex(r=>r.Operation_ID===id);
      if(ix<0 || stable(state.operations[ix])!==stable(expected)) throw Error('OPERATION_CAS_CONFLICT');
      state.operations[ix]=clone(next);state.operationWrites++;
    },
    appendAudit(event) {
      if(failAudit) throw Error('AUDIT_WRITE_FAILED');
      const id='AUD-'+(++seq);state.audits.push({Audit_ID:id,Event:clone(event)});state.auditWrites++;return id;
    },
    readAudit(id) { return clone(state.audits.find(a=>a.Audit_ID===id)||null); },
    newId(prefix) { return prefix+'-'+(++seq); },
    now() { return '2026-12-16T00:00:00.000Z'; },
    expiryAt(stamp) { return new Date(new Date(stamp).getTime()+90*86400000).toISOString(); },
    fingerprint(value) { return stable(value); },
    makeScopeKey(actor,endpoint,project,key) { return [actor,endpoint,project,key].join('|'); }
  };
  return {
    port,state,
    failNextEntityWriteAfterPersist(){failEntityWriteAfterPersist=true;},
    failAuditWrite(){failAudit=true;},
    setAuditFailure(v){failAudit=v;}
  };
}
const project = {Project_ID:'PRJ-1',Project_Name:'Project',Lifecycle_State:'ACTIVE',Record_Version:1};
function input(overrides={}) {
  return Object.assign({
    actorId:'USR-1',requestKey:'request-key-0001',endpoint:'apiCreateModule',
    entity:'Module',entityId:'MOD-1',projectId:'PRJ-1',action:'create',
    before:null,after:{Module_ID:'MOD-1',Project_ID:'PRJ-1',Module_Name:'Module',Lifecycle_State:'ACTIVE',Record_Version:1}
  },overrides);
}
function setup(options={}) {
  const fake=makePort(Object.assign({seed:{Project:[project]}},options));
  const adapter=adapterModule.pmsCreateCoreExecutionPortAdapter({port:fake.port,validateHierarchy:domain.pmsCoreExecutionValidateHierarchy});
  return {fake,adapter};
}

test('commits in order with verified request, operation and audit evidence',()=>{
  const x=setup(); const result=x.adapter.executeMutation(input());
  assert.equal(result.replayed,false);
  assert.equal(x.fake.state.entities.Module.length,1);
  assert.equal(x.fake.state.requests[0].Status,'COMPLETED');
  assert.ok(x.fake.state.requests[0].Expires_At);
  assert.equal(x.fake.state.operations[0].Status,'COMMITTED');
  assert.equal(x.fake.state.audits.length,1);
  assert.equal(x.fake.state.locked,false);
});

test('matching completed request replays without another entity write or audit',()=>{
  const x=setup(); const first=x.adapter.executeMutation(input());
  const second=x.adapter.executeMutation(input());
  assert.equal(second.replayed,true);
  assert.deepEqual(second.result,first.result);
  assert.equal(x.fake.state.writes,1);
  assert.equal(x.fake.state.audits.length,1);
});

test('same idempotency scope with a different payload is rejected',()=>{
  const x=setup(); x.adapter.executeMutation(input());
  assert.throws(()=>x.adapter.executeMutation(input({after:{Module_ID:'MOD-1',Project_ID:'PRJ-1',Module_Name:'Changed',Lifecycle_State:'ACTIVE',Record_Version:1}})),/IDEMPOTENCY_KEY_REUSE_CONFLICT/);
  assert.equal(x.fake.state.writes,1);
});

test('non-completed reservation blocks automatic replay',()=>{
  const x=setup();x.fake.failAuditWrite();
  assert.throws(()=>x.adapter.executeMutation(input()),/EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  assert.equal(x.fake.state.requests[0].Status,'INDETERMINATE');
  assert.throws(()=>x.adapter.executeMutation(input()),/IDEMPOTENCY_RECONCILIATION_REQUIRED/);
  assert.equal(x.fake.state.writes,2); // original write plus verified compensation
});

test('stale before-image is rejected before the entity write',()=>{
  const x=setup({seed:{Project:[project],Module:[{Module_ID:'MOD-1',Project_ID:'PRJ-1',Module_Name:'Concurrent',Lifecycle_State:'ACTIVE',Record_Version:1}]}});
  assert.throws(()=>x.adapter.executeMutation(input()),/STALE_BEFORE_IMAGE/);
  assert.equal(x.fake.state.writes,0);
  assert.equal(x.fake.state.requests[0].Status,'INDETERMINATE');
  assert.equal(x.fake.state.operations[0].Status,'ROLLED_BACK');
});

test('write that persists then throws is detected by read-back and committed once',()=>{
  const x=setup();x.fake.failNextEntityWriteAfterPersist();
  const result=x.adapter.executeMutation(input());
  assert.equal(result.replayed,false);
  assert.equal(x.fake.state.entities.Module.length,1);
  assert.equal(x.fake.state.requests[0].Status,'COMPLETED');
  assert.equal(x.fake.state.operations[0].Status,'COMMITTED');
  assert.equal(x.fake.state.writes,1);
  assert.equal(x.fake.state.locked,false);
});

test('audit failure compensates only while the exact after-image remains',()=>{
  const x=setup();x.fake.failAuditWrite();
  assert.throws(()=>x.adapter.executeMutation(input()),/EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  assert.equal(x.fake.state.entities.Module.length,0);
  assert.equal(x.fake.state.operations[0].Status,'ROLLED_BACK');
});

test('changed after-image prevents destructive compensation and records failure',()=>{
  const x=setup({externalChangeAfterWrite:true});x.fake.failAuditWrite();
  assert.throws(()=>x.adapter.executeMutation(input()),/EXECUTION_OUTCOME_REQUIRES_RECONCILIATION/);
  assert.equal(x.fake.state.entities.Module[0].External_Change,true);
  assert.equal(x.fake.state.operations[0].Status,'ROLLBACK_FAILED');
  assert.equal(x.fake.state.requests[0].Status,'INDETERMINATE');
});

test('authorization is revalidated under lock before request reservation',()=>{
  const x=setup({denyAuthorization:true});
  assert.throws(()=>x.adapter.executeMutation(input()),/AUTHORIZATION_REVOKED/);
  assert.equal(x.fake.state.requests.length,0);
  assert.equal(x.fake.state.operations.length,0);
  assert.equal(x.fake.state.locked,false);
});

test('lock is released after an invalid input and on all error paths',()=>{
  const x=setup();
  assert.throws(()=>x.adapter.executeMutation(input({action:'delete'})),/INVALID_ACTION/);
  assert.equal(x.fake.state.locked,false);
});


test('rejects a child whose parent is missing from the locked hierarchy snapshot',()=>{
  const x=setup();
  assert.throws(()=>x.adapter.executeMutation(input({
    after:{Module_ID:'MOD-1',Project_ID:'PRJ-MISSING',Module_Name:'Invalid',Lifecycle_State:'ACTIVE',Record_Version:1},
    projectId:'PRJ-MISSING'
  })),/HIERARCHY_VALIDATION_FAILED/);
  assert.equal(x.fake.state.writes,0);
  assert.equal(x.fake.state.entities.Module.length,0);
});
