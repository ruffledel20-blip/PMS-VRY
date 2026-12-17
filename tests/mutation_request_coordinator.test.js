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
    evidenceChunkSize: options.evidenceChunkSize || 5
  });
  return {state,port,coordinator};
}
const payload = {projectId:'PRJ-1',action:'create',record:{name:'Module'}};
const keyed = {endpoint:'apiCreateModule',idempotent:true,idempotencyKey:'request-key-000001',payload};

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
