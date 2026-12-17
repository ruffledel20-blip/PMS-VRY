'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const physical = require('../CoreExecutionPhysicalContract.gs');
const moduleUnderTest = require('../CanonicalAuditWriter.gs');

function canonical(value) { return physical.pmsCorePhysicalCanonicalJson(value); }
function sha256(value) { return crypto.createHash('sha256').update(String(value),'utf8').digest('hex'); }

function makeIntent(overrides = {}) {
  const item = {
    auditId:'AUD-INTENT-001', sequence:1, descriptorFingerprint:'',
    resourceKey:'Activities', actionKey:'edit', entityKey:'Activities',
    entityId:'ACT-001', projectId:'PRJ-001',
    occurredAt:'2026-12-17T00:00:00.000Z', reason:'Approved update',
    beforeImageEvidenceId:'', afterImageEvidenceId:''
  };
  Object.assign(item,overrides);
  const descriptor = {
    Audit_ID:item.auditId, Occurred_At:item.occurredAt, Resource_Key:item.resourceKey,
    Entity_Key:item.entityKey, Entity_ID:item.entityId, Project_ID:item.projectId,
    Action_Key:item.actionKey, Before_Image_Evidence_ID:item.beforeImageEvidenceId,
    After_Image_Evidence_ID:item.afterImageEvidenceId, Reason:item.reason
  };
  item.descriptorFingerprint = sha256(canonical(descriptor));
  return item;
}

function setup(options = {}) {
  const state = {rows:[],appendCalls:0};
  const port = {
    canonicalJson:canonical,
    sha256,
    flush() {},
    findAuditById(id) { return structuredClone(state.rows.find(row=>row.Audit_ID===id) || null); },
    appendAuditRow(row) {
      state.appendCalls++;
      if (options.persistThenThrow) { state.rows.push(structuredClone(row)); throw Error('WRITE_RESPONSE_LOST'); }
      if (options.throwBeforePersist) throw Error('WRITE_FAILED_BEFORE_PERSIST');
      state.rows.push(structuredClone(row));
    }
  };
  const writer = moduleUnderTest.pmsCreateCanonicalAuditWriter({
    port,
    contract:{
      resources:['Activities','Portfolio'],
      actions:['view','create','edit','delete','approve','import','export','archive','restore'],
      entityKeys:['Activities','Projects'],
      isApplicable(resource,action) { return resource === 'Activities' ? action === 'edit' : resource === 'Portfolio' && action === 'export'; }
    }
  });
  return {state,port,writer};
}

const actor = {actorUserId:'USR-001',actorIdentitySnapshot:'{"email":"actor@example.invalid"}',requestId:'REQ-001'};

test('canonical writer appends an exact predeclared Audit_ID row with optional blank Operation_ID', () => {
  const x=setup();
  const result=x.writer.append({...actor,auditIntent:makeIntent()});
  assert.equal(result.replayed,false);
  assert.equal(result.row.Audit_ID,'AUD-INTENT-001');
  assert.equal(result.row.Request_ID,'REQ-001');
  assert.equal(result.row.Operation_ID,'');
  assert.equal(x.state.appendCalls,1);
  assert.deepEqual(Object.keys(result.row),[
    'Audit_ID','Occurred_At','Actor_User_ID','Actor_Identity_Snapshot','Resource_Key',
    'Entity_Key','Entity_ID','Project_ID','Action_Key','Before_Image_Evidence_ID',
    'After_Image_Evidence_ID','Reason','Request_ID','Operation_ID'
  ]);
});

test('exact existing Audit_ID row is replayed without another append', () => {
  const x=setup();
  const first=x.writer.append({...actor,auditIntent:makeIntent(),operationId:'OP-001'});
  const replay=x.writer.append({...actor,auditIntent:makeIntent(),operationId:'OP-001'});
  assert.equal(first.replayed,false);
  assert.equal(replay.replayed,true);
  assert.equal(x.state.appendCalls,1);
  assert.equal(replay.row.Operation_ID,'OP-001');
});

test('ambiguous append that persisted is recovered only by exact Audit_ID read-back', () => {
  const x=setup({persistThenThrow:true});
  const result=x.writer.append({...actor,auditIntent:makeIntent()});
  assert.equal(result.recoveredAfterAmbiguousWrite,true);
  assert.equal(x.state.appendCalls,1);
  assert.equal(x.state.rows.length,1);
});

test('ambiguous append without exact read-back fails and is never blindly retried', () => {
  const x=setup({throwBeforePersist:true});
  assert.throws(()=>x.writer.append({...actor,auditIntent:makeIntent()}),/CANONICAL_AUDIT_APPEND_INDETERMINATE/);
  assert.equal(x.state.appendCalls,1);
  assert.equal(x.state.rows.length,0);
});

test('Audit_ID collision and descriptor tampering fail closed', () => {
  const x=setup();
  x.state.rows.push({...x.writer.buildRow({...actor,auditIntent:makeIntent()}),Reason:'different'});
  assert.throws(()=>x.writer.append({...actor,auditIntent:makeIntent()}),/CANONICAL_AUDIT_ID_COLLISION/);
  const y=setup();
  const intent=makeIntent();
  intent.reason='tampered';
  assert.throws(()=>y.writer.append({...actor,auditIntent:intent}),/CANONICAL_AUDIT_DESCRIPTOR_FINGERPRINT_MISMATCH/);
  assert.equal(y.state.appendCalls,0);
});

test('resource/action applicability and typed entity pair are validated', () => {
  const x=setup();
  assert.throws(()=>x.writer.append({...actor,auditIntent:makeIntent({actionKey:'delete'})}),
    /CANONICAL_AUDIT_ACTION_NOT_APPLICABLE/);
  assert.throws(()=>x.writer.append({...actor,auditIntent:makeIntent({entityKey:''})}),
    /CANONICAL_AUDIT_TYPED_ENTITY_INVALID/);
  assert.equal(x.state.appendCalls,0);
});

test('global audit rows require blank resource, entity and Project scope', () => {
  const x=setup();
  const intent=makeIntent({
    resourceKey:'',actionKey:'export',entityKey:'',entityId:'',projectId:''
  });
  const invalidGlobal=makeIntent({resourceKey:'',actionKey:'export',entityKey:'',entityId:'',projectId:'PRJ-001'});
  assert.throws(()=>x.writer.append({...actor,auditIntent:invalidGlobal}),/CANONICAL_AUDIT_GLOBAL_SCOPE_INVALID/);
  const global=makeIntent({
    resourceKey:'',actionKey:'export',entityKey:'',entityId:'',projectId:''
  });
  const result=x.writer.append({...actor,auditIntent:global});
  assert.equal(result.row.Resource_Key,'');
  assert.equal(result.row.Project_ID,'');
});

test('canonical writer rejects unknown intent fields and invalid descriptor fingerprints', () => {
  const x=setup();
  const withExtra={...makeIntent(),extra:'not-approved'};
  assert.throws(()=>x.writer.append({...actor,auditIntent:withExtra}),/CANONICAL_AUDIT_INTENT_FIELD_NOT_ALLOWED/);
  const invalidHash=makeIntent();
  invalidHash.descriptorFingerprint='not-a-hash';
  assert.throws(()=>x.writer.append({...actor,auditIntent:invalidHash}),/CANONICAL_AUDIT_DESCRIPTOR_FINGERPRINT_INVALID/);
  assert.equal(x.state.appendCalls,0);
});
