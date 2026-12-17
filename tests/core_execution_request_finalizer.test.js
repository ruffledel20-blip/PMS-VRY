'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const physical=require('../CoreExecutionPhysicalContract.gs');
const coordinatorModule=require('../MutationRequestCoordinator.gs');
const auditModule=require('../CanonicalAuditWriter.gs');
const finalizerModule=require('../CoreExecutionRequestFinalizer.gs');
const canonical=physical.pmsCorePhysicalCanonicalJson;
const sha256=v=>crypto.createHash('sha256').update(String(v),'utf8').digest('hex');
const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
function makeIntent(n){
 const x={auditId:'AUD-'+n,sequence:n,descriptorFingerprint:'',resourceKey:'Activities',actionKey:'edit',
 entityKey:n===1?'Activities':'',entityId:n===1?'ACT-'+n:'',projectId:'PRJ-1',occurredAt:'2026-12-17T00:00:00.000Z',
 reason:'Approved update '+n,beforeImageEvidenceId:'',afterImageEvidenceId:''};
 const d={Audit_ID:x.auditId,Occurred_At:x.occurredAt,Resource_Key:x.resourceKey,Entity_Key:x.entityKey,
 Entity_ID:x.entityId,Project_ID:x.projectId,Action_Key:x.actionKey,
 Before_Image_Evidence_ID:'',After_Image_Evidence_ID:'',Reason:x.reason};
 x.descriptorFingerprint=sha256(canonical(d));return x;
}
function setup(options={}){
 const state={locked:false,requests:[],requestEvents:[],evidence:[],operations:[],operationEvents:[],audits:[],seq:0,failProjection:!!options.projectionFailure};
 const same=(a,b)=>canonical(a)===canonical(b);
 const port={
 acquireLock(){if(state.locked)throw Error('LOCK_BUSY');state.locked=true;return 'LOCK';},releaseLock(){state.locked=false;},
 isLockHeld(){return state.locked;},flush(){if(options.flushFailure&&!state.flushFailed&&state.requestEvents.some(e=>e.Event_Type==='REQUEST_COMPLETED')){state.flushFailed=true;throw Error('FLUSH_LOST');}},resolveActor(){return {userId:'USR-1',identitySnapshot:'{"email":"actor@example.invalid"}'};},
 findRequestByScope(k){return clone(state.requests.find(x=>x.Scope_Key===k)||null);},
 findRequestById(k){return clone(state.requests.find(x=>x.Request_ID===k)||null);},
 appendRequestRow(r){state.requests.push(clone(r));},
 updateRequestProjection(id,before,after){const i=state.requests.findIndex(x=>x.Request_ID===id);if(i<0||!same(state.requests[i],before))throw Error('CAS');if(state.failProjection){state.failProjection=false;throw Error('PROJECTION_LOST');}state.requests[i]=clone(after);},
 appendRequestEvent(r){state.requestEvents.push(clone(r));if(options.eventThenThrow&&r.Event_Type==='REQUEST_COMPLETED')throw Error('EVENT_RESPONSE_LOST');},
 findRequestEventById(id){return clone(state.requestEvents.find(x=>x.Request_Event_ID===id)||null);},
 listOperationsByRequestId(id){return clone(state.operations.filter(x=>x.Request_ID===id));},
 findOperationEventById(id){return clone(state.operationEvents.find(x=>x.Operation_Event_ID===id)||null);},
 findAuditById(id){return clone(state.audits.find(x=>x.Audit_ID===id)||null);},
 appendAuditRow(r){state.audits.push(clone(r));},
 listEvidenceChunks(id){return clone(state.evidence.filter(x=>x.Evidence_ID===id));},
 appendEvidenceChunks(rows){state.evidence.push(...clone(rows));},
 newId(p){return p+'-'+(++state.seq);},now(){if(options.incrementingNow){state.clock=(state.clock||0)+1000;return new Date(Date.parse('2026-12-17T00:00:00.000Z')+state.clock).toISOString();}return '2026-12-17T00:00:00.000Z';},
 expiryAt(t){return new Date(Date.parse(t)+86400000).toISOString();},fingerprint(v){return sha256(canonical(v));},
 makeScopeKey(a,e,p,k,r){return sha256([a,e,p,k,r||''].join('|'));},sha256,canonicalJson:canonical,
 authorizeTrustedReconciliation(input){state.lastTrustedAuthorization=clone(input);return options.authorized===true;}
 };
 const coordinator=coordinatorModule.pmsCreateMutationRequestCoordinator({port,physical,
 preflight({payload}){return {valid:true,projectId:payload.projectId};},
 auditIntentContract:{resources:['Activities'],actions:['edit'],entityKeys:['Activities']}});
 const auditWriter=auditModule.pmsCreateCanonicalAuditWriter({port,contract:{
 resources:['Activities'],actions:['edit'],entityKeys:['Activities'],isApplicable(r,a){return r==='Activities'&&a==='edit';}}});
 const finalizer=finalizerModule.pmsCreateCoreExecutionRequestFinalizer({port,physical,auditWriter,
 isIssuedRequestContext:coordinator.isRequestContext,
 resolveTrustedActor(){return options.trustedActor||{userId:'USR-ADMIN',identitySnapshot:'{"email":"admin@example.invalid"}',isAdministrator:true};},
 evidenceChunkSize:7});
 const intents=[makeIntent(1),makeIntent(2)];state.locked=true;
 const capability=coordinator.createLockCapability('CALLER_OWNS_LOCK');
 const reservation=coordinator.reserve({endpoint:'apiUpdateActivity',idempotent:true,idempotencyKey:'request-key-0000001',
 payload:{projectId:'PRJ-1'},projectId:'PRJ-1',auditIntents:intents,lockOwnerMode:'CALLER_OWNS_LOCK',lockCapability:capability});
 return {state,port,coordinator,auditWriter,finalizer,context:reservation.context,intents};
}
function seed(x,status='COMMITTED'){
 const i=x.intents[0],op={Operation_ID:'OP-1',Request_ID:x.context.Request_ID,Operation_Sequence:1,
 Status:status,Audit_ID:i.auditId,Entity_Key:'Activities',Actor_User_ID:x.context.Actor_User_ID,
 Actor_Identity_Snapshot:x.context.Actor_Identity_Snapshot,Project_ID:x.context.Project_ID,
 Created_At:'2026-12-17T00:00:00.000Z',Updated_At:'2026-12-17T00:00:00.000Z'};
 x.state.operations.push(op);
 const id='OPEVT-'+sha256('OP-1|UNIQUE_AUDIT_VERIFIED');
 x.state.operationEvents.push(physical.pmsCorePhysicalBuildEventRow({eventId:id,operationId:'OP-1',
 priorStatus:'APPLIED',newStatus:'COMMITTED',type:'UNIQUE_AUDIT_VERIFIED',
 actorUserId:x.context.Actor_User_ID,actorIdentitySnapshot:x.context.Actor_Identity_SNAPSHOT||x.context.Actor_Identity_Snapshot,
 details:{auditId:i.auditId},createdAt:op.Updated_At},'OPERATION'));
 x.auditWriter.append({actorUserId:x.context.Actor_User_ID,actorIdentitySnapshot:x.context.Actor_Identity_Snapshot,
 requestId:x.context.Request_ID,operationId:'OP-1',auditIntent:i});
 x.auditWriter.append({actorUserId:x.context.Actor_User_ID,actorIdentitySnapshot:x.context.Actor_Identity_Snapshot,
 requestId:x.context.Request_ID,auditIntent:x.intents[1]});
}
test('completion requires exact audit rows and committed operation event',()=>{const x=setup();seed(x);
 const r=x.finalizer.complete(x.context,{responseJson:'{"ok":true}'});
 assert.equal(r.request.Status,'COMPLETED');assert.equal(x.state.requestEvents.at(-1).Event_Type,'REQUEST_COMPLETED');});
test('missing audit evidence blocks completion before terminal event or projection',()=>{const x=setup();seed(x);x.state.audits.pop();
 assert.throws(()=>x.finalizer.complete(x.context,{responseJson:'{"ok":true}'}),/REQUEST_AUDIT_OUTCOME_UNVERIFIED/);
 assert.equal(x.state.requests[0].Status,'IN_PROGRESS');assert.equal(x.state.requestEvents.length,1);});
test('uncommitted operation blocks request completion',()=>{const x=setup();seed(x,'APPLIED');
 assert.throws(()=>x.finalizer.complete(x.context,{responseJson:'{"ok":true}'}),/REQUEST_OPERATION_OUTCOME_NOT_COMMITTED_OR_ORDERED/);});
test('ambiguous terminal event append is recovered by exact read-back',()=>{const x=setup({eventThenThrow:true});seed(x);
 assert.equal(x.finalizer.complete(x.context,{responseJson:'{"ok":true}'}).request.Status,'COMPLETED');
 assert.equal(x.state.requestEvents.filter(e=>e.Event_Type==='REQUEST_COMPLETED').length,1);});
test('projection ambiguity is recovered on retry without duplicate terminal event',()=>{const x=setup({projectionFailure:true,incrementingNow:true});seed(x);
 assert.throws(()=>x.finalizer.complete(x.context,{responseJson:'{"ok":true}'}),/REQUEST_FINAL_PROJECTION_INDETERMINATE/);
 assert.equal(x.state.requests[0].Status,'IN_PROGRESS');
 assert.equal(x.finalizer.complete(x.context,{responseJson:'{"ok":true}'}).request.Status,'COMPLETED');
 assert.equal(x.state.requestEvents.filter(e=>e.Event_Type==='REQUEST_COMPLETED').length,1);});
test('FAILED is allowed only before any operation or audit side effect',()=>{const x=setup();
 assert.equal(x.finalizer.fail(x.context,'preflight failed').request.Status,'FAILED');
 const y=setup();seed(y);assert.throws(()=>y.finalizer.fail(y.context,'late failure'),/REQUEST_FAILURE_AFTER_BUSINESS_EFFECT_REQUIRES_RECONCILIATION/);});
test('indeterminate and reconciliation-required preserve the original Request_ID',()=>{const x=setup();
 assert.equal(x.finalizer.markIndeterminate(x.context,'outcome unknown').request.Status,'INDETERMINATE');
 assert.equal(x.state.requests[0].Request_ID,x.context.Request_ID);
 const y=setup();assert.equal(y.finalizer.requireReconciliation(y.context,'review required').request.Status,'RECONCILIATION_REQUIRED');});
test('trusted reconciliation requires independent authorization and can retain blocked state',()=>{const x=setup();
 assert.throws(()=>x.finalizer.reconcile(x.context,'KEEP_BLOCKED'),/TRUSTED_RECONCILIATION_AUTHORIZATION_REQUIRED/);
 const y=setup({authorized:true});assert.equal(y.finalizer.reconcile(y.context,'KEEP_BLOCKED').request.Status,'RECONCILIATION_REQUIRED');
 assert.equal(y.state.operations.length,0);assert.equal(y.state.audits.length,0);});
test('large response evidence must belong to the request and reconstruct as JSON',()=>{const x=setup();seed(x);const id='EVD-RESPONSE-1';
 const payload='{"result":"'+ 'x'.repeat(40) +'"}';
 x.state.evidence.push(...physical.pmsCorePhysicalCreateEvidence({evidenceId:id,ownerType:'REQUEST',
 ownerId:x.context.Request_ID,payloadKind:'RESPONSE_JSON',payload,chunkSize:9,createdAt:'2026-12-17T00:00:00.000Z'},{sha256}));
 assert.equal(x.finalizer.complete(x.context,{responseEvidenceId:id}).request.Response_Evidence_ID,id);});
test('foreign request context and missing shared lock are rejected',()=>{const x=setup();
 assert.throws(()=>x.finalizer.complete({}, {responseJson:'{"ok":true}'}),/ISSUED_REQUEST_CONTEXT_REQUIRED/);
 x.state.locked=false;assert.throws(()=>x.finalizer.fail(x.context,'denied'),/SHARED_TRANSACTION_LOCK_NOT_HELD/);});

test('trusted reconciliation confirms a committed outcome without creating another audit',()=>{const x=setup({authorized:true});seed(x);
 x.finalizer.markIndeterminate(x.context,'response outcome uncertain');
 const before=x.state.audits.length;
 const result=x.finalizer.reconcile(x.context,'CONFIRM_COMMITTED',{responseJson:'{"ok":true}'});
 assert.equal(result.request.Status,'COMPLETED');assert.equal(x.state.audits.length,before);
 assert.equal(x.state.requestEvents.at(-1).Prior_Status,'INDETERMINATE');
 assert.equal(x.state.requestEvents.at(-1).Actor_User_ID,'USR-ADMIN');
 assert.equal(x.state.lastTrustedAuthorization.trustedActorUserId,'USR-ADMIN');});
test('trusted reconciliation confirms no commit only when no business effects exist',()=>{const x=setup({authorized:true});
 x.finalizer.markIndeterminate(x.context,'write outcome uncertain');
 const result=x.finalizer.reconcile(x.context,'CONFIRM_NO_COMMIT',{failureMessage:'verified no write'});
 assert.equal(result.request.Status,'FAILED');assert.equal(x.state.operations.length,0);assert.equal(x.state.audits.length,0);});

test('hierarchy audit intent cannot complete without its committed operation journal',()=>{const x=setup();
 x.intents.forEach(intent=>x.auditWriter.append({actorUserId:x.context.Actor_User_ID,
  actorIdentitySnapshot:x.context.Actor_Identity_Snapshot,requestId:x.context.Request_ID,auditIntent:intent}));
 assert.throws(()=>x.finalizer.complete(x.context,{responseJson:'{"ok":true}'}),/REQUEST_HIERARCHY_OPERATION_MISSING/);
 assert.equal(x.state.requests[0].Status,'IN_PROGRESS');});

test('terminal flush ambiguity retries from the exact terminal event and projection',()=>{const x=setup({flushFailure:true,incrementingNow:true});seed(x);
 assert.throws(()=>x.finalizer.complete(x.context,{responseJson:'{\"ok\":true}'}),/FLUSH_LOST/);
 assert.equal(x.finalizer.complete(x.context,{responseJson:'{\"ok\":true}'}).request.Status,'COMPLETED');
 assert.equal(x.state.requestEvents.filter(e=>e.Event_Type==='REQUEST_COMPLETED').length,1);});

test('trusted reconciliation rejects the original requester as its own Administrator reviewer',()=>{const x=setup({authorized:true,
 trustedActor:{userId:'USR-1',identitySnapshot:'{\"email\":\"actor@example.invalid\"}',isAdministrator:true}});
 x.finalizer.markIndeterminate(x.context,'uncertain');
 assert.throws(()=>x.finalizer.reconcile(x.context,'KEEP_BLOCKED'),/INDEPENDENT_TRUSTED_ADMINISTRATOR_REQUIRED/);
});
