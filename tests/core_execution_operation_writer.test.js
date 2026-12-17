'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const physical=require('../CoreExecutionPhysicalContract.gs');
const coordinatorModule=require('../MutationRequestCoordinator.gs');
const auditModule=require('../CanonicalAuditWriter.gs');
const writerModule=require('../CoreExecutionOperationWriter.gs');

function canonical(value){return physical.pmsCorePhysicalCanonicalJson(value);}
function sha256(value){return crypto.createHash('sha256').update(String(value),'utf8').digest('hex');}
function clone(value){return value==null?value:JSON.parse(JSON.stringify(value));}

function makeIntent(overrides={}){
 const item={
  auditId:'AUD-OP-1',sequence:1,descriptorFingerprint:'',
  resourceKey:'Activities',actionKey:'create',entityKey:'Activities',entityId:'ACT-1',
  projectId:'PRJ-1',occurredAt:'2026-12-17T00:00:00.000Z',reason:'Create Activity',
  beforeImageEvidenceId:'',afterImageEvidenceId:'EVD-AFTER-1'
 };
 Object.assign(item,overrides);
 const descriptor={
  Audit_ID:item.auditId,Occurred_At:item.occurredAt,Resource_Key:item.resourceKey,
  Entity_Key:item.entityKey,Entity_ID:item.entityId,Project_ID:item.projectId,
  Action_Key:item.actionKey,Before_Image_Evidence_ID:item.beforeImageEvidenceId,
  After_Image_Evidence_ID:item.afterImageEvidenceId,Reason:item.reason
 };
 item.descriptorFingerprint=sha256(canonical(descriptor));
 return item;
}

function setup(options={}){
 const state={locked:false,requests:[],requestEvents:[],evidence:[],operations:[],operationEvents:[],audits:[],entity:null,seq:0};
 const port={
  acquireLock(){if(state.locked)throw Error('LOCK_BUSY');state.locked=true;return 'L';},
  releaseLock(){state.locked=false;},
  isLockHeld(){return state.locked;},
  flush(){state.flushes=(state.flushes||0)+1;},
  resolveActor(){return {userId:'USR-1',identitySnapshot:'{"email":"actor@example.invalid"}'};},
  findRequestByScope(scope){return clone(state.requests.find(r=>r.Scope_Key===scope)||null);},
  appendRequestRow(row){state.requests.push(clone(row));},
  appendRequestEvent(row){state.requestEvents.push(clone(row));},
  findRequestEventById(id){return clone(state.requestEvents.find(r=>r.Request_Event_ID===id)||null);},
  appendEvidenceChunks(rows){state.evidence.push(...clone(rows));},
  listEvidenceChunks(id){return clone(state.evidence.filter(r=>r.Evidence_ID===id));},
  findOperationById(id){return clone(state.operations.find(r=>r.Operation_ID===id)||null);},
  appendOperationRow(row){state.operations.push(clone(row));if(options.operationAppendThenThrow)throw Error('OP_APPEND_LOST');},
  updateOperationProjection(id,before,after){
   const index=state.operations.findIndex(r=>r.Operation_ID===id);
   if(index<0||!same(state.operations[index],before))throw Error('OP_CAS_FAILED');
   state.operations[index]=clone(after);
  },
  appendOperationEvent(row){state.operationEvents.push(clone(row));if(options.operationEventThenThrow)throw Error('EVENT_APPEND_LOST');},
  findOperationEventById(id){return clone(state.operationEvents.find(r=>r.Operation_Event_ID===id)||null);},
  readEntity(key,id){return clone(state.entity);},
  findAuditById(id){return clone(state.audits.find(r=>r.Audit_ID===id)||null);},
  appendAuditRow(row){if(options.auditAppendBeforePersist)throw Error('AUDIT_APPEND_LOST');state.audits.push(clone(row));},
  newId(prefix){state.seq++;return prefix+'-'+state.seq;},
  now(){return '2026-12-17T00:00:00.000Z';},
  expiryAt(stamp){return new Date(Date.parse(stamp)+90*86400000).toISOString();},
  fingerprint(value){return sha256(canonical(value));},
  makeScopeKey(actor,endpoint,project,key,requestId){return sha256([actor,endpoint,project,key,requestId||''].join('|'));},
  sha256,
  canonicalJson:canonical
 };
 const coordinator=coordinatorModule.pmsCreateMutationRequestCoordinator({
  port,physical,
  preflight({payload}){return {valid:true,projectId:payload.projectId};},
  auditIntentContract:{resources:['Activities'],actions:['create','edit','archive','restore'],entityKeys:['Activities']},
  evidenceChunkSize:8
 });
 const auditWriter=auditModule.pmsCreateCanonicalAuditWriter({
  port,
  contract:{
   resources:['Activities'],actions:['create','edit','archive','restore'],entityKeys:['Activities'],
   isApplicable(resource,action){return resource==='Activities'&&['create','edit','archive','restore'].includes(action);}
  }
 });
 const writer=writerModule.pmsCreateCoreExecutionOperationWriter({
  port,physical,auditWriter,isIssuedOperationContext:coordinator.isOperationContext,
  contract:{entityKeys:['Activities'],actionKeys:['create','edit','archive','restore']},
  evidenceChunkSize:8
 });
 return {state,port,coordinator,writer};
}
function same(a,b){return canonical(a)===canonical(b);}
function prepared(x,overrides={}){
 const after={Activity_ID:'ACT-1',Project_ID:'PRJ-1',Activity_Name:'Mobilization'};
 const intent=makeIntent(overrides.intent||{});
 x.state.locked=true;
 const lockCapability=x.coordinator.createLockCapability('CALLER_OWNS_LOCK');
 const reservation=x.coordinator.reserve({
  endpoint:'apiSaveActivity',idempotent:true,idempotencyKey:'activity-create-key-001',
  payload:{projectId:'PRJ-1',entityId:'ACT-1'},auditIntents:[intent],
  lockOwnerMode:'CALLER_OWNS_LOCK',lockCapability
 });
 const context=x.coordinator.forOperation(reservation.context,1,'OP-1');
 const handle=x.writer.prepare(context,{
  entityKey:'Activities',entityId:'ACT-1',actionKey:'create',projectId:'PRJ-1',
  reason:'Create Activity',afterImage:after,beforeImage:null
 });
 return {handle,after,context,intent};
}

test('operation writer prepares one hierarchy journal row and matching OPERATION_PREPARED audit intent',()=>{
 const x=setup();
 const p=prepared(x);
 assert.equal(x.state.operations.length,1);
 assert.equal(x.state.operations[0].Request_ID,p.context.Request_ID);
 assert.equal(x.state.operations[0].Operation_Sequence,1);
 assert.equal(x.state.operations[0].Audit_ID,'');
 assert.equal(x.state.operationEvents.length,1);
 assert.equal(x.state.operationEvents[0].Event_Type,'OPERATION_PREPARED');
 const details=JSON.parse(x.state.operationEvents[0].Event_Details);
 assert.equal(details.auditId,p.intent.auditId);
 assert.equal(details.descriptorFingerprint,p.intent.descriptorFingerprint);
 const ev=physical.pmsCorePhysicalReconstructEvidence(
  x.state.evidence.filter(r=>r.Evidence_ID==='EVD-AFTER-1'),{sha256}
 );
 assert.equal(ev.ownerType,'OPERATION');
 assert.equal(ev.ownerId,'OP-1');
 assert.equal(ev.payloadKind,'AFTER_IMAGE');
 assert.equal(ev.payload,p.handle.afterImageJson);
});

test('operation writer requires a coordinator-issued context and exact typed scope',()=>{
 const x=setup();
 assert.throws(()=>x.writer.prepare({},{}),/ISSUED_OPERATION_CONTEXT_REQUIRED/);
 const intent=makeIntent();
 x.state.locked=true;
 const capability=x.coordinator.createLockCapability('CALLER_OWNS_LOCK');
 const r=x.coordinator.reserve({
  endpoint:'apiSaveActivity',idempotent:true,idempotencyKey:'activity-create-key-002',
  payload:{projectId:'PRJ-1'},auditIntents:[intent],
  lockOwnerMode:'CALLER_OWNS_LOCK',lockCapability:capability
 });
 const context=x.coordinator.forOperation(r.context,1,'OP-2');
 assert.throws(()=>x.writer.prepare(context,{
  entityKey:'Activities',entityId:'ACT-OTHER',actionKey:'create',projectId:'PRJ-1',
  reason:'Create Activity',afterImage:{Activity_ID:'ACT-OTHER'},beforeImage:null
 }),/OPERATION_CONTEXT_SCOPE_OR_DESCRIPTOR_MISMATCH/);
 assert.equal(x.state.operations.length,0);
});

test('operation row and prepared event ambiguous append outcomes recover only by exact ID read-back',()=>{
 const x=setup({operationAppendThenThrow:true,operationEventThenThrow:true});
 const p=prepared(x);
 assert.equal(x.state.operations.length,1);
 assert.equal(x.state.operationEvents.length,1);
 assert.equal(p.handle.operation.Operation_ID,'OP-1');
});

test('entity write is marked APPLIED only after exact server read-back; audit commits with same Request_ID',()=>{
 const x=setup();
 const p=prepared(x);
 x.state.entity=clone(p.after);
 const committed=x.writer.commit(p.handle);
 assert.equal(committed.operation.Status,'COMMITTED');
 assert.equal(committed.operation.Audit_ID,p.intent.auditId);
 assert.equal(committed.audit.Request_ID,p.context.Request_ID);
 assert.equal(committed.audit.Operation_ID,'OP-1');
 assert.equal(x.state.audits.length,1);
 assert.deepEqual(x.state.operationEvents.map(e=>e.Event_Type),[
  'OPERATION_PREPARED','ENTITY_WRITE_VERIFIED','UNIQUE_AUDIT_VERIFIED'
 ]);
});

test('mismatched entity read-back blocks audit append and leaves operation PREPARED',()=>{
 const x=setup();
 const p=prepared(x);
 x.state.entity={Activity_ID:'ACT-1',Project_ID:'PRJ-1',Activity_Name:'Different'};
 assert.throws(()=>x.writer.commit(p.handle),/ENTITY_AFTER_IMAGE_READBACK_MISMATCH/);
 assert.equal(x.state.audits.length,0);
 assert.equal(x.state.operations[0].Status,'PREPARED');
});

test('audit append uncertainty leaves the operation APPLIED for reconciliation, without a second append',()=>{
 const x=setup({auditAppendBeforePersist:true});
 const p=prepared(x);
 x.state.entity=clone(p.after);
 assert.throws(()=>x.writer.commit(p.handle),/CANONICAL_AUDIT_APPEND_INDETERMINATE/);
 assert.equal(x.state.operations[0].Status,'APPLIED');
 assert.equal(x.state.audits.length,0);
 assert.equal(x.state.operations[0].Request_ID,p.context.Request_ID);
});

test('commit retry after an exact audit append reuses the predeclared Audit_ID and same operation',()=>{
 const x=setup();
 const p=prepared(x);
 x.state.entity=clone(p.after);
 const first=x.writer.commit(p.handle);
 const second=x.writer.commit(p.handle);
 assert.equal(first.operation.Operation_ID,second.operation.Operation_ID);
 assert.equal(second.operation.Audit_ID,p.intent.auditId);
 assert.equal(x.state.operations.length,1);
 assert.equal(x.state.audits.length,1);
});

test('operation writer refuses to proceed after the shared caller lock is released',()=>{
 const x=setup();
 const p=prepared(x);
 x.state.locked=false;
 assert.throws(()=>x.writer.markEntityWriteVerified(p.handle),/SHARED_TRANSACTION_LOCK_NOT_HELD/);
 assert.equal(x.state.operations[0].Status,'PREPARED');
 assert.equal(x.state.audits.length,0);
});

test('edit operation stores the predeclared before and after images and rejects stale before-image',()=>{
 const x=setup();
 const before={Activity_ID:'ACT-1',Project_ID:'PRJ-1',Activity_Name:'Planning'};
 const after={Activity_ID:'ACT-1',Project_ID:'PRJ-1',Activity_Name:'Mobilization'};
 x.state.entity=clone(before);
 const intent=makeIntent({
  auditId:'AUD-EDIT-1',actionKey:'edit',reason:'Update Activity',
  beforeImageEvidenceId:'EVD-BEFORE-1',afterImageEvidenceId:'EVD-AFTER-EDIT-1'
 });
 x.state.locked=true;
 const capability=x.coordinator.createLockCapability('CALLER_OWNS_LOCK');
 const reservation=x.coordinator.reserve({
  endpoint:'apiUpdateActivity',idempotent:true,idempotencyKey:'activity-edit-key-0001',
  payload:{projectId:'PRJ-1',entityId:'ACT-1'},auditIntents:[intent],
  lockOwnerMode:'CALLER_OWNS_LOCK',lockCapability:capability
 });
 const context=x.coordinator.forOperation(reservation.context,1,'OP-EDIT-1');
 const handle=x.writer.prepare(context,{
  entityKey:'Activities',entityId:'ACT-1',actionKey:'edit',projectId:'PRJ-1',
  reason:'Update Activity',beforeImage:before,afterImage:after
 });
 const beforeEvidence=physical.pmsCorePhysicalReconstructEvidence(
  x.state.evidence.filter(r=>r.Evidence_ID==='EVD-BEFORE-1'),{sha256}
 );
 assert.equal(beforeEvidence.payloadKind,'BEFORE_IMAGE');
 assert.equal(beforeEvidence.payload,canonical(before));
 assert.equal(handle.operation.Before_Image_Evidence,'EVD-BEFORE-1');
 x.state.entity=clone(after);
 const result=x.writer.commit(handle);
 assert.equal(result.operation.Status,'COMMITTED');
 assert.equal(result.audit.Before_Image_Evidence_ID,'EVD-BEFORE-1');
});

test('edit operation refuses a stale before-image before creating operation or evidence rows',()=>{
 const x=setup();
 x.state.entity={Activity_ID:'ACT-1',Project_ID:'PRJ-1',Activity_Name:'Changed elsewhere'};
 const intent=makeIntent({
  auditId:'AUD-EDIT-2',actionKey:'edit',reason:'Update Activity',
  beforeImageEvidenceId:'EVD-BEFORE-2',afterImageEvidenceId:'EVD-AFTER-EDIT-2'
 });
 x.state.locked=true;
 const capability=x.coordinator.createLockCapability('CALLER_OWNS_LOCK');
 const reservation=x.coordinator.reserve({
  endpoint:'apiUpdateActivity',idempotent:true,idempotencyKey:'activity-edit-key-0002',
  payload:{projectId:'PRJ-1',entityId:'ACT-1'},auditIntents:[intent],
  lockOwnerMode:'CALLER_OWNS_LOCK',lockCapability:capability
 });
 const context=x.coordinator.forOperation(reservation.context,1,'OP-EDIT-2');
 assert.throws(()=>x.writer.prepare(context,{
  entityKey:'Activities',entityId:'ACT-1',actionKey:'edit',projectId:'PRJ-1',
  reason:'Update Activity',beforeImage:{Activity_ID:'ACT-1',Project_ID:'PRJ-1',Activity_Name:'Planning'},
  afterImage:{Activity_ID:'ACT-1',Project_ID:'PRJ-1',Activity_Name:'Mobilization'}
 }),/STALE_BEFORE_IMAGE/);
 assert.equal(x.state.operations.length,0);
 assert.equal(x.state.evidence.length,0);
});
