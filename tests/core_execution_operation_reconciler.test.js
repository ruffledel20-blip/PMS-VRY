'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const physical=require('../CoreExecutionPhysicalContract.gs');
const coordinatorModule=require('../MutationRequestCoordinator.gs');
const reconcilerModule=require('../CoreExecutionOperationReconciler.gs');
const canonical=physical.pmsCorePhysicalCanonicalJson;
const sha256=v=>crypto.createHash('sha256').update(String(v),'utf8').digest('hex');
const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
const same=(a,b)=>canonical(a)===canonical(b);

function setup(options={}){
 const state={locked:false,requests:[],requestEvents:[],operations:[],operationEvents:[],evidence:[],audits:[],entity:null,seq:0,flushes:0};
 const intent={auditId:'AUD-RESUME-1',sequence:1,descriptorFingerprint:'',resourceKey:'Activities',actionKey:'edit',
  entityKey:'Activities',entityId:'ACT-1',projectId:'PRJ-1',occurredAt:'2026-12-17T00:00:00.000Z',
  reason:'Update Activity',beforeImageEvidenceId:'EVD-BEFORE-1',afterImageEvidenceId:'EVD-AFTER-1'};
 const before={Activity_ID:'ACT-1',Project_ID:'PRJ-1',Activity_Name:'Planning'};
 const after={Activity_ID:'ACT-1',Project_ID:'PRJ-1',Activity_Name:'Mobilization'};
 const descriptor={Audit_ID:intent.auditId,Occurred_At:intent.occurredAt,Resource_Key:intent.resourceKey,
  Entity_Key:intent.entityKey,Entity_ID:intent.entityId,Project_ID:intent.projectId,Action_Key:intent.actionKey,
  Before_Image_Evidence_ID:intent.beforeImageEvidenceId,After_Image_Evidence_ID:intent.afterImageEvidenceId,Reason:intent.reason};
 intent.descriptorFingerprint=sha256(canonical(descriptor));
 const port={
  acquireLock(){if(state.locked)throw Error('LOCK_BUSY');state.locked=true;return 'LOCK';},
  releaseLock(){state.locked=false;},
  isLockHeld(){return state.locked;},flush(){state.flushes++;if(options.flushFailure&&state.flushes===1)throw Error('FLUSH_LOST');},
  findRequestByScope(k){return clone(state.requests.find(x=>x.Scope_Key===k)||null);},
  findRequestById(k){return clone(state.requests.find(x=>x.Request_ID===k)||null);},
  appendRequestRow(r){state.requests.push(clone(r));},
  appendRequestEvent(r){state.requestEvents.push(clone(r));},
  findRequestEventById(id){return clone(state.requestEvents.find(x=>x.Request_Event_ID===id)||null);},
  resolveActor(){return {userId:'USR-1',identitySnapshot:'{"email":"actor@example.invalid"}'};},
  newId(p){return p+'-'+(++state.seq);},now(){return '2026-12-17T00:00:00.000Z';},
  expiryAt(t){return new Date(Date.parse(t)+86400000).toISOString();},fingerprint(v){return sha256(canonical(v));},
  makeScopeKey(a,e,p,k,r){return sha256([a,e,p,k,r||''].join('|'));},sha256,canonicalJson:canonical,
  findOperationById(id){return clone(state.operations.find(x=>x.Operation_ID===id)||null);},
  listOperationEventsByOperationId(id){return clone(state.operationEvents.filter(x=>x.Operation_ID===id));},
  findOperationEventById(id){return clone(state.operationEvents.find(x=>x.Operation_Event_ID===id)||null);},
  readEntity(){return clone(state.entity);},
  findAuditById(id){return clone(state.audits.find(x=>x.Audit_ID===id)||null);},
  findAuditByOperationId(id){return clone(state.audits.find(x=>x.Operation_ID===id)||null);},
  authorizeTrustedReconciliation(){return true;},
  appendEvidenceChunks(rows){state.evidence.push(...clone(rows));},
  listEvidenceChunks(id){return clone(state.evidence.filter(x=>x.Evidence_ID===id));},
  appendOperationEvent(row){if(options.eventBeforePersist)throw Error('EVENT_NOT_WRITTEN');state.operationEvents.push(clone(row));if(options.eventThenThrow)throw Error('EVENT_RESPONSE_LOST');},
  updateOperationProjection(id,beforeRow,afterRow){const i=state.operations.findIndex(x=>x.Operation_ID===id);if(i<0||!same(state.operations[i],beforeRow))throw Error('CAS');if(options.projectionBeforePersist)throw Error('PROJECTION_NOT_WRITTEN');state.operations[i]=clone(afterRow);if(options.projectionThenThrow)throw Error('PROJECTION_RESPONSE_LOST');}
 };
 const coordinator=coordinatorModule.pmsCreateMutationRequestCoordinator({port,physical,
  preflight({payload}){return {valid:true,projectId:payload.projectId};},
  auditIntentContract:{resources:['Activities'],actions:['edit'],entityKeys:['Activities']}});
 state.locked=true;
 const capability=coordinator.createLockCapability('CALLER_OWNS_LOCK');
 const reservation=coordinator.reserve({endpoint:'apiUpdateActivity',idempotent:true,idempotencyKey:'resume-idempotency-key-001',
  payload:{projectId:'PRJ-1'},auditIntents:[intent],lockOwnerMode:'CALLER_OWNS_LOCK',lockCapability:capability});
 state.requests[0].Status='RECONCILIATION_REQUIRED';
 state.requests[0].Failure_Message='uncertain prior write';
 const beforeJson=canonical(before),afterJson=canonical(after);
 state.evidence.push(...physical.pmsCorePhysicalCreateEvidence({evidenceId:intent.beforeImageEvidenceId,
  ownerType:'OPERATION',ownerId:'OP-OLD',payloadKind:'BEFORE_IMAGE',payload:beforeJson,chunkSize:200,createdAt:'2026-12-17T00:00:00.000Z'},{sha256}));
 state.evidence.push(...physical.pmsCorePhysicalCreateEvidence({evidenceId:intent.afterImageEvidenceId,
  ownerType:'OPERATION',ownerId:'OP-OLD',payloadKind:'AFTER_IMAGE',payload:afterJson,chunkSize:200,createdAt:'2026-12-17T00:00:00.000Z'},{sha256}));
 const op=physical.pmsCorePhysicalBuildOperationRow({operationId:'OP-OLD',requestId:reservation.context.Request_ID,
  operationSequence:1,attemptNumber:1,entityKey:'Activities',entityId:'ACT-1',projectId:'PRJ-1',actionKey:'edit',
  actorUserId:reservation.context.Actor_User_ID,actorIdentitySnapshot:reservation.context.Actor_Identity_Snapshot,
  expectedRecordVersion:1,beforeEvidenceId:intent.beforeImageEvidenceId,afterEvidenceId:intent.afterImageEvidenceId,
  beforeImageHash:sha256(beforeJson),afterImageHash:sha256(afterJson),createdAt:'2026-12-17T00:00:00.000Z'});
 op.Status='RECONCILIATION_REQUIRED';op.Failure_Details='ambiguous compensation';op.Compensation_Details='FAILED';
 state.operations.push(op);state.entity=options.entityAfter?after:before;
 const prep=physical.pmsCorePhysicalBuildEventRow({eventId:'OPEVT-PREP',operationId:'OP-OLD',priorStatus:'',
  newStatus:'PREPARED',type:'OPERATION_PREPARED',actorUserId:'USR-1',actorIdentitySnapshot:reservation.context.Actor_Identity_Snapshot,
  details:{entityKey:'Activities',auditId:intent.auditId,descriptorFingerprint:intent.descriptorFingerprint},
  createdAt:'2026-12-17T00:00:00.000Z'},'OPERATION');
 const applied=physical.pmsCorePhysicalBuildEventRow({eventId:'OPEVT-APPLIED',operationId:'OP-OLD',priorStatus:'PREPARED',
  newStatus:'APPLIED',type:'ENTITY_WRITE_VERIFIED',actorUserId:'USR-1',actorIdentitySnapshot:reservation.context.Actor_Identity_Snapshot,
  details:{},createdAt:'2026-12-17T00:00:01.000Z'},'OPERATION');
 const failed=physical.pmsCorePhysicalBuildEventRow({eventId:'OPEVT-FAILED',operationId:'OP-OLD',priorStatus:'APPLIED',
  newStatus:'RECONCILIATION_REQUIRED',type:'MUTATION_FAILED',actorUserId:'USR-1',actorIdentitySnapshot:reservation.context.Actor_Identity_Snapshot,
  details:{failure:'uncertain',compensation:'FAILED'},createdAt:'2026-12-17T00:00:02.000Z'},'OPERATION');
 state.operationEvents.push(prep,applied,failed);
 if(options.auditPresent)state.audits.push({Audit_ID:intent.auditId,Operation_ID:'OP-OLD'});
 const reconciler=reconcilerModule.pmsCreateCoreExecutionOperationReconciler({port,physical,
  isIssuedRequestContext:coordinator.isRequestContext,
  verifyRequestEventChain(){return true;},
  revalidateRequest(){return options.authorizationValid!==false;},
  resolveTrustedActor(){return options.selfReview?{userId:'USR-1',identitySnapshot:'actor',isAdministrator:true}:
   {userId:'USR-ADMIN',identitySnapshot:'{"email":"admin@example.invalid"}',isAdministrator:true};}});
 return {state,port,coordinator,reconciler,context:reservation.context,intent,before,after};
}

test('trusted no-commit reconciliation requires exact before-image and absent audit, then resolves the old attempt',()=>{
 const x=setup();const r=x.reconciler.resolveNoCommit(x.context,'OP-OLD');
 assert.equal(r.operation.Status,'ROLLED_BACK');
 assert.equal(r.operation.Compensation_Details,'TRUSTED_NO_COMMIT_VERIFIED');
 assert.equal(x.state.operations.length,1);
 const event=x.state.operationEvents.at(-1);
 assert.equal(event.Event_Type,'RECONCILIATION_RESOLVED');
 assert.equal(event.Actor_User_ID,'USR-ADMIN');
 assert.equal(JSON.parse(event.Event_Details).resolution,'NO_COMMIT_VERIFIED');
});

test('after-image without audit is not eligible for a new attempt or no-commit resolution',()=>{
 const x=setup({entityAfter:true});
 assert.throws(()=>x.reconciler.resolveNoCommit(x.context,'OP-OLD'),/RECONCILIATION_ENTITY_NOT_EXACT_BEFORE_IMAGE/);
 assert.equal(x.state.operationEvents.length,3);
 assert.equal(x.state.operations[0].Status,'RECONCILIATION_REQUIRED');
});

test('any existing Audit_ID row blocks no-commit resolution',()=>{
 const x=setup({auditPresent:true});
 assert.throws(()=>x.reconciler.resolveNoCommit(x.context,'OP-OLD'),/RECONCILIATION_AUDIT_ID_NOT_ABSENT/);
 assert.equal(x.state.operationEvents.length,3);
});

test('self-review is rejected before operation reconciliation writes',()=>{
 const x=setup({selfReview:true});
 assert.throws(()=>x.reconciler.resolveNoCommit(x.context,'OP-OLD'),/INDEPENDENT_TRUSTED_ADMINISTRATOR_REQUIRED/);
 assert.equal(x.state.operationEvents.length,3);
});

test('operation reconciliation event append-then-throw recovers only by exact event read-back',()=>{
 const x=setup({eventThenThrow:true});
 const r=x.reconciler.resolveNoCommit(x.context,'OP-OLD');
 assert.equal(r.operation.Status,'ROLLED_BACK');
 assert.equal(x.state.operationEvents.filter(e=>e.Event_Type==='RECONCILIATION_RESOLVED').length,1);
});

test('operation reconciliation append-before-persist failure remains blocked',()=>{
 const x=setup({eventBeforePersist:true});
 assert.throws(()=>x.reconciler.resolveNoCommit(x.context,'OP-OLD'),/RECONCILIATION_EVENT_APPEND_INDETERMINATE/);
 assert.equal(x.state.operations[0].Status,'RECONCILIATION_REQUIRED');
 assert.equal(x.state.operationEvents.length,3);
});

test('operation projection response loss recovers from exact row read-back',()=>{
 const x=setup({projectionThenThrow:true});
 const r=x.reconciler.resolveNoCommit(x.context,'OP-OLD');
 assert.equal(r.operation.Status,'ROLLED_BACK');
 assert.equal(x.state.operationEvents.filter(e=>e.Event_Type==='RECONCILIATION_RESOLVED').length,1);
});

test('projection failure before persistence does not claim a resolved attempt',()=>{
 const x=setup({projectionBeforePersist:true});
 assert.throws(()=>x.reconciler.resolveNoCommit(x.context,'OP-OLD'),/RECONCILIATION_PROJECTION_INDETERMINATE/);
 assert.equal(x.state.operations[0].Status,'RECONCILIATION_REQUIRED');
 assert.equal(x.state.operationEvents.filter(e=>e.Event_Type==='RECONCILIATION_RESOLVED').length,1);
});

test('post-resolution flush ambiguity recovers without a duplicate operation event',()=>{
 const x=setup({flushFailure:true});
 assert.throws(()=>x.reconciler.resolveNoCommit(x.context,'OP-OLD'),/FLUSH_LOST/);
 const r=x.reconciler.resolveNoCommit(x.context,'OP-OLD');
 assert.equal(r.operation.Status,'ROLLED_BACK');
 assert.equal(x.state.operationEvents.filter(e=>e.Event_Type==='RECONCILIATION_RESOLVED').length,1);
});


test('current endpoint authorization and Project scope must be revalidated before no-commit resolution',()=>{
 const x=setup({authorizationValid:false});
 assert.throws(()=>x.reconciler.resolveNoCommit(x.context,'OP-OLD'),/RECONCILIATION_CURRENT_AUTHORIZATION_OR_SCOPE_UNVERIFIED/);
 assert.equal(x.state.operationEvents.length,3);
 assert.equal(x.state.operations[0].Status,'RECONCILIATION_REQUIRED');
});

test('operation attempt actor and immutable request context must match exactly',()=>{
 const x=setup();
 x.state.operations[0].Actor_User_ID='USR-OTHER';
 assert.throws(()=>x.reconciler.resolveNoCommit(x.context,'OP-OLD'),/RECONCILIATION_AUDIT_INTENT_NOT_MATCHED/);
 assert.equal(x.state.operationEvents.length,3);
});
