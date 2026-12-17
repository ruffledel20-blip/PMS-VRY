const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const moduleUnderTest = require('../MutationRequestCoordinator.gs');
const physical = require('../CoreExecutionPhysicalContract.gs');

function canonical(value) { return physical.pmsCorePhysicalCanonicalJson(value); }
function clone(value) { return value == null ? value : JSON.parse(JSON.stringify(value)); }
function sha256(value) { return crypto.createHash('sha256').update(String(value), 'utf8').digest('hex'); }

function setup(options = {}) {
  const state = {locked:false, requests:[], events:[], evidence:[], lockAcquires:0, lockReleases:0, flushes:0};
  let seq = 0;
  const port = {
    acquireLock() {
      if (state.locked) throw Error('LOCK_BUSY');
      state.locked = true; state.lockAcquires++; return 'COORD-LOCK';
    },
    releaseLock(token) { assert.equal(token, 'COORD-LOCK'); state.locked = false; state.lockReleases++; },
    isLockHeld() { return state.locked; },
    flush() { state.flushes++; },
    resolveActor() { return {userId:'UsEr-Exact-01',identitySnapshot:'{"email":"actor@example.invalid"}'}; },
    findRequestByScope(scope) { return clone(state.requests.find(r => r.Scope_Key === scope) || null); },
    appendRequestRow(row) {
      if (options.failRequestAppend) { state.requests.push(clone(row)); throw Error('REQUEST_APPEND_RESPONSE_LOST'); }
      state.requests.push(clone(row));
    },
    appendRequestEvent(row) {
      if (options.failEventReadback) return;
      state.events.push(clone(row));
    },
    findRequestEventById(id) { return clone(state.events.find(r => r.Request_Event_ID === id) || null); },
    appendEvidenceChunks(rows) { state.evidence.push(...clone(rows)); },
    listEvidenceChunks(id) { return clone(state.evidence.filter(r => r.Evidence_ID === id)); },
    newId(prefix) { return prefix + '-' + (++seq); },
    now() { return '2026-12-17T00:00:00.000Z'; },
    expiryAt(stamp) { return new Date(Date.parse(stamp) + 90 * 86400000).toISOString(); },
    fingerprint(value) { return sha256(canonical(value)); },
    makeScopeKey(actor, endpoint, project, key, requestId) {
      return sha256([actor,endpoint,project,key,requestId || ''].join('|'));
    },
    sha256
  };
  const coordinator = moduleUnderTest.pmsCreateMutationRequestCoordinator({
    port, physical,
    preflight({actor,endpoint,payload}) {
      if (options.deny) return {valid:false};
      assert.equal(actor.userId, 'UsEr-Exact-01');
      return {valid:true,projectId:payload.projectId || ''};
    },
    inlineEventDetailsLimit: options.inlineEventDetailsLimit || 20000,
    evidenceChunkSize: options.evidenceChunkSize || 5,
    auditIntentContract: {resources:['Activities','Portfolio'],actions:['create','edit'],entityKeys:['Activities','Projects']}
  });
  return {state,port,coordinator};
}
const payload = {projectId:'PRJ-1',action:'create',record:{name:'Module'}};
const keyed = {endpoint:'apiCreateModule',idempotent:true,idempotencyKey:'request-key-000001',payload};
function makeIntent(sequence, overrides = {}) {
  const base = {
    auditId:'AUD-' + sequence, sequence, descriptorFingerprint:'',
    resourceKey:'Activities', actionKey:'edit', entityKey:'Activities',
    entityId:'ACT-' + sequence, projectId:'PRJ-1',
    occurredAt:'2026-12-17T00:00:00.000Z', reason:'Approved mutation',
    beforeImageEvidenceId:'', afterImageEvidenceId:''
  };
  const item = {...base,...overrides};
  const descriptor = {
    Audit_ID:item.auditId, Occurred_At:item.occurredAt, Resource_Key:item.resourceKey,
    Entity_Key:item.entityKey, Entity_ID:item.entityId, Project_ID:item.projectId,
    Action_Key:item.actionKey, Before_Image_Evidence_ID:item.beforeImageEvidenceId,
    After_Image_Evidence_ID:item.afterImageEvidenceId, Reason:item.reason
  };
  item.descriptorFingerprint = sha256(canonical(descriptor));
  return item;
}


test('coordinator reserves a keyed request and immutable context before returning', () => {
  const x = setup();
  const result = x.coordinator.reserve(keyed);
  assert.equal(result.replayed,false);
  assert.equal(x.state.requests.length,1);
  assert.equal(x.state.requests[0].Status,'IN_PROGRESS');
  assert.equal(x.state.events.length,1);
  assert.equal(x.state.events[0].Event_Type,'REQUEST_RESERVED');
  assert.equal(x.state.events[0].Request_ID,result.context.Request_ID);
  assert.equal(result.context.Actor_User_ID,'UsEr-Exact-01');
  assert.equal(result.context.Project_ID,'PRJ-1');
  assert.equal(Object.isFrozen(result.context),true);
  assert.equal(x.state.locked,false);
  assert.equal(x.state.lockAcquires,1);
  assert.equal(x.state.lockReleases,1);
});

test('same keyed request replays only a completed response after preflight', () => {
  const x = setup();
  const first = x.coordinator.reserve(keyed);
  const row = x.state.requests[0];
  row.Status = 'COMPLETED';
  row.Response_JSON = '{"ok":true}';
  row.Updated_At = '2026-12-17T00:01:00.000Z';
  const replay = x.coordinator.reserve(keyed);
  assert.equal(replay.replayed,true);
  assert.deepEqual(replay.response,{ok:true});
  assert.equal(replay.requestId,first.requestId);
  assert.equal(x.state.requests.length,1);
  assert.equal(x.state.events.length,1);
});

test('changed payload and non-completed keyed requests fail closed', () => {
  const x = setup();
  x.coordinator.reserve(keyed);
  assert.throws(() => x.coordinator.reserve({...keyed,payload:{...payload,action:'edit'}}),
    /IDEMPOTENCY_KEY_REUSE_CONFLICT/);
  assert.throws(() => x.coordinator.reserve(keyed), /IDEMPOTENCY_RECONCILIATION_REQUIRED:IN_PROGRESS/);
  assert.equal(x.state.requests.length,1);
});

test('blank-key non-idempotent intents always receive distinct request IDs and scopes', () => {
  const x = setup();
  const request = {endpoint:'apiExportScopedDatasetCsv',idempotent:false,idempotencyKey:'',payload};
  const a = x.coordinator.reserve(request);
  const b = x.coordinator.reserve(request);
  assert.notEqual(a.context.Request_ID,b.context.Request_ID);
  assert.notEqual(a.context.Scope_Key,b.context.Scope_Key);
  assert.equal(x.state.requests.length,2);
  assert.equal(x.state.requests[0].Idempotency_Key,'');
  assert.equal(x.state.requests[1].Idempotency_Key,'');
});

test('coordinator lock mode acquires and releases exactly one lock', () => {
  const x = setup();
  x.coordinator.reserve(keyed);
  assert.equal(x.state.lockAcquires,1);
  assert.equal(x.state.lockReleases,1);
});

test('caller-owned and top-level-transfer modes require an issued held-lock capability and never nest', () => {
  for (const mode of ['CALLER_OWNS_LOCK','TOP_LEVEL_TRANSFER']) {
    const x = setup();
    assert.throws(() => x.coordinator.reserve({...keyed,lockOwnerMode:mode}), /LOCK_OWNERSHIP_CAPABILITY_REQUIRED/);
    x.state.locked = true; // Simulate the existing endpoint's lock boundary.
    const capability = x.coordinator.createLockCapability(mode);
    const result = x.coordinator.reserve({...keyed,lockOwnerMode:mode,lockCapability:capability});
    assert.equal(result.context.Lock_Owner_Mode,mode);
    assert.equal(x.state.lockAcquires,0);
    assert.equal(x.state.lockReleases,0);
    assert.equal(x.state.locked,true);
  }
});

test('caller lock capability cannot be used after its lock is released', () => {
  const x = setup();
  x.state.locked = true;
  const capability = x.coordinator.createLockCapability('CALLER_OWNS_LOCK');
  x.state.locked = false;
  assert.throws(() => x.coordinator.reserve({...keyed,lockOwnerMode:'CALLER_OWNS_LOCK',lockCapability:capability}),
    /LOCK_OWNERSHIP_CAPABILITY_REQUIRED/);
});

test('reservation append ambiguity is accepted only after exact request-row read-back', () => {
  const x = setup({failRequestAppend:true});
  const result = x.coordinator.reserve(keyed);
  assert.equal(x.state.requests.length,1);
  assert.equal(result.context.Request_ID,x.state.requests[0].Request_ID);
});

test('missing REQUEST_RESERVED event read-back prevents a usable context', () => {
  const x = setup({failEventReadback:true});
  assert.throws(() => x.coordinator.reserve(keyed), /REQUEST_RESERVED_EVENT_READBACK_MISMATCH/);
  assert.equal(x.state.requests.length,1);
  assert.equal(x.state.locked,false);
});

test('large REQUEST_RESERVED details are chunked and reconstructed before context is returned', () => {
  const x = setup({inlineEventDetailsLimit:1,evidenceChunkSize:4});
  const result = x.coordinator.reserve({...keyed, payload:{...payload,large:'😀漢字-long-event-detail'}});
  const event = x.state.events[0];
  assert.match(event.Event_Details,/^EVD-/);
  const evidence = physical.pmsCorePhysicalReconstructEvidence(
    x.state.evidence.filter(r => r.Evidence_ID === event.Event_Details),{sha256});
  assert.equal(evidence.ownerType,'REQUEST');
  assert.equal(evidence.ownerId,result.context.Request_ID);
  assert.equal(evidence.payloadKind,'EVENT_DETAILS');
  assert.equal(JSON.parse(evidence.payload).endpoint,keyed.endpoint);
});

test('explicit global endpoints retain blank Project scope', () => {
  const x = setup();
  const result = x.coordinator.reserve({
    endpoint:'apiExportPortfolioCsv',idempotent:false,idempotencyKey:'',
    payload:{projectId:'',dataset:'portfolio'}
  });
  assert.equal(result.context.Project_ID,'');
  assert.equal(x.state.requests[0].Project_ID,'');
});

test('lock capability is single-use', () => {
  const x = setup();
  x.state.locked = true;
  const capability = x.coordinator.createLockCapability('CALLER_OWNS_LOCK');
  x.coordinator.reserve({...keyed,lockOwnerMode:'CALLER_OWNS_LOCK',lockCapability:capability});
  assert.throws(() => x.coordinator.reserve({...keyed,lockOwnerMode:'CALLER_OWNS_LOCK',lockCapability:capability}),
    /LOCK_OWNERSHIP_CAPABILITY_REQUIRED/);
});

test('authorization/preflight denial reserves no request', () => {
  const x = setup({deny:true});
  assert.throws(() => x.coordinator.reserve(keyed),/REQUEST_PREFLIGHT_DENIED/);
  assert.equal(x.state.requests.length,0);
  assert.equal(x.state.events.length,0);
  assert.equal(x.state.locked,false);
});

test('non-idempotent request rejects a supplied key and keyed request rejects a blank key', () => {
  const x = setup();
  assert.throws(() => x.coordinator.reserve({...keyed,idempotencyKey:''}),/IDEMPOTENCY_KEY_REQUIRED/);
  assert.throws(() => x.coordinator.reserve({
    endpoint:'apiExportScopedDatasetCsv',idempotent:false,idempotencyKey:'not-blank',payload
  }),/NON_IDEMPOTENT_KEY_MUST_BE_BLANK/);
});


test('ordered audit intents persist under one Request_ID and bind multiple operation contexts', () => {
  const x = setup();
  const intents = [makeIntent(1), makeIntent(2,{auditId:'AUD-2',entityId:'ACT-2'})];
  const result = x.coordinator.reserve({...keyed,auditIntents:intents});
  assert.equal(x.state.requests.length,1);
  assert.equal(x.state.events.length,1);
  const details = JSON.parse(x.state.events[0].Event_Details);
  assert.deepEqual(details.auditIntents.map(i => i.sequence),[1,2]);
  assert.deepEqual(result.context.Audit_Intents.map(i => i.auditId),['AUD-1','AUD-2']);
  const op1 = x.coordinator.forOperation(result.context,1,'OP-1');
  const op2 = x.coordinator.forOperation(result.context,2,'OP-2');
  assert.equal(op1.Request_ID,result.context.Request_ID);
  assert.equal(op2.Request_ID,result.context.Request_ID);
  assert.equal(op1.Request_ID,op2.Request_ID);
  assert.equal(op1.Operation_Sequence,1);
  assert.equal(op2.Operation_Sequence,2);
  assert.equal(op1.Audit_ID,'AUD-1');
  assert.equal(op2.Audit_ID,'AUD-2');
  assert.equal(op1.auditId,'AUD-1');
  assert.equal(op1.descriptorFingerprint,intents[0].descriptorFingerprint);
  assert.equal(op1.Audit_Descriptor_Fingerprint,intents[0].descriptorFingerprint);
  assert.equal(Object.isFrozen(op1),true);
  assert.equal(x.state.requests.length,1);
});

test('audit intent list accepts the schema bounds of one and 101 entries', () => {
  for (const count of [1,101]) {
    const x = setup({inlineEventDetailsLimit:1000000});
    const intents = Array.from({length:count},(_,i)=>makeIntent(i+1,{auditId:'AUD-'+(i+1),entityId:'ACT-'+(i+1)}));
    const result = x.coordinator.reserve({...keyed,auditIntents:intents});
    assert.equal(result.context.Audit_Intents.length,count);
    assert.equal(x.state.requests.length,1);
    assert.equal(x.coordinator.forOperation(result.context,count,'OP-LAST').Audit_ID,'AUD-'+count);
  }
});

test('audit intent cardinality, duplicate IDs, sequence gaps and unknown fields fail before reservation', () => {
  const empty = setup();
  assert.throws(()=>empty.coordinator.reserve({...keyed,auditIntents:[]}),/AUDIT_INTENT_CARDINALITY_INVALID/);
  const tooMany = setup();
  const over = Array.from({length:102},(_,i)=>makeIntent(i+1,{auditId:'AUD-'+(i+1),entityId:'ACT-'+(i+1)}));
  assert.throws(()=>tooMany.coordinator.reserve({...keyed,auditIntents:over}),/AUDIT_INTENT_CARDINALITY_INVALID/);
  const duplicate = setup();
  assert.throws(()=>duplicate.coordinator.reserve({...keyed,auditIntents:[makeIntent(1),makeIntent(2,{auditId:'AUD-1'})]}),
    /AUDIT_INTENT_ID_INVALID_OR_DUPLICATE/);
  const sequence = setup();
  assert.throws(()=>sequence.coordinator.reserve({...keyed,auditIntents:[makeIntent(1),makeIntent(2,{sequence:3})]}),
    /AUDIT_INTENT_SEQUENCE_INVALID/);
  const extra = setup();
  assert.throws(()=>extra.coordinator.reserve({...keyed,auditIntents:[makeIntent(1,{unexpected:true})]}),
    /AUDIT_INTENT_FIELD_NOT_ALLOWED/);
  for (const x of [empty,tooMany,duplicate,sequence,extra]) assert.equal(x.state.requests.length,0);
});

test('audit descriptor tampering and malformed typed entity/time/evidence are rejected', () => {
  const tampered = setup();
  const altered = makeIntent(1);
  altered.reason = 'Tampered after fingerprint';
  assert.throws(()=>tampered.coordinator.reserve({...keyed,auditIntents:[altered]}),/AUDIT_INTENT_DESCRIPTOR_TAMPERED/);
  const typed = setup();
  assert.throws(()=>typed.coordinator.reserve({...keyed,auditIntents:[makeIntent(1,{entityKey:''})]}),
    /AUDIT_INTENT_TYPED_ENTITY_INVALID/);
  const timestamp = setup();
  assert.throws(()=>timestamp.coordinator.reserve({...keyed,auditIntents:[makeIntent(1,{occurredAt:'yesterday'})]}),
    /AUDIT_INTENT_TIMESTAMP_INVALID/);
  const evidence = setup();
  assert.throws(()=>evidence.coordinator.reserve({...keyed,auditIntents:[makeIntent(1,{beforeImageEvidenceId:'bad id'})]}),
    /AUDIT_INTENT_EVIDENCE_ID_INVALID/);
  for (const x of [tampered,typed,timestamp,evidence]) assert.equal(x.state.requests.length,0);
});

test('large audit intent arrays are stored as REQUEST-owned evidence and reconstructed exactly', () => {
  const x = setup({inlineEventDetailsLimit:1,evidenceChunkSize:11});
  const intents = Array.from({length:20},(_,i)=>makeIntent(i+1,{
    auditId:'AUD-LONG-' + i, entityId:'ACT-' + i, reason:'Detailed approved reason ' + 'x'.repeat(40)
  }));
  const result = x.coordinator.reserve({...keyed,auditIntents:intents});
  const event = x.state.events[0];
  assert.match(event.Event_Details,/^EVD-/);
  const evidence = physical.pmsCorePhysicalReconstructEvidence(
    x.state.evidence.filter(r=>r.Evidence_ID===event.Event_Details),{sha256});
  assert.equal(evidence.ownerType,'REQUEST');
  assert.equal(evidence.ownerId,result.context.Request_ID);
  assert.equal(evidence.payloadKind,'EVENT_DETAILS');
  const details = JSON.parse(evidence.payload);
  assert.equal(details.auditIntents.length,20);
  assert.equal(details.auditIntents[19].auditId,'AUD-LONG-19');
});

test('operation context refuses foreign request contexts and out-of-order sequence', () => {
  const x = setup();
  const result = x.coordinator.reserve({...keyed,auditIntents:[makeIntent(1)]});
  assert.throws(()=>x.coordinator.forOperation({},1,'OP-1'),/REQUEST_CONTEXT_NOT_ISSUED_BY_COORDINATOR/);
  assert.throws(()=>x.coordinator.forOperation(result.context,2,'OP-2'),/OPERATION_SEQUENCE_OUT_OF_AUDIT_INTENT_RANGE/);
});

test('audit intent Project_ID cannot escape the validated request Project scope', () => {
  const x = setup();
  assert.throws(()=>x.coordinator.reserve({...keyed,auditIntents:[makeIntent(1,{projectId:'PRJ-OTHER'})]}),
    /AUDIT_INTENT_PROJECT_SCOPE_INVALID/);
  assert.equal(x.state.requests.length,0);
});

test('idempotency fingerprint binds the ordered audit intent descriptors', () => {
  const x = setup();
  const firstIntent = makeIntent(1);
  x.coordinator.reserve({...keyed,auditIntents:[firstIntent]});
  const row = x.state.requests[0];
  row.Status = 'COMPLETED';
  row.Response_JSON = '{"ok":true}';
  const changedIntent = makeIntent(1,{auditId:'AUD-CHANGED'});
  assert.throws(()=>x.coordinator.reserve({...keyed,auditIntents:[changedIntent]}),
    /IDEMPOTENCY_KEY_REUSE_CONFLICT/);
  assert.equal(x.state.requests.length,1);
});
