/*
 * Shared Request Finalizer and trusted reconciliation boundary.
 * Injected-port/offline prototype only; no RPC, Apps Script or live I/O.
 * This component never performs or retries a business write.
 */
function pmsCreateCoreExecutionRequestFinalizer(dependencies) {
  dependencies = dependencies || {};
  var port=dependencies.port, physical=dependencies.physical, auditWriter=dependencies.auditWriter;
  if(!port||!physical||!auditWriter||typeof auditWriter.buildRow!=='function') throw new Error('REQUEST_FINALIZER_DEPENDENCIES_REQUIRED');
  ['isLockHeld','findRequestById','updateRequestProjection','appendRequestEvent','findRequestEventById',
   'listOperationsByRequestId','findOperationEventById','findAuditById','listEvidenceChunks',
   'appendEvidenceChunks','newId','now','sha256','flush','canonicalJson'].forEach(function(k){
    if(typeof port[k]!=='function') throw new Error('REQUEST_FINALIZER_PORT_METHOD_REQUIRED:'+k);
  });
  if(typeof dependencies.isIssuedRequestContext!=='function') throw new Error('ISSUED_REQUEST_CONTEXT_VERIFIER_REQUIRED');
  var eventTypes={COMPLETED:'REQUEST_COMPLETED',FAILED:'REQUEST_FAILED',INDETERMINATE:'REQUEST_INDETERMINATE',
   RECONCILIATION_REQUIRED:'REQUEST_RECONCILIATION_REQUIRED'};
  function clone(v){if(Array.isArray(v))return v.map(clone);if(v&&typeof v==='object'){var o={};Object.keys(v).forEach(k=>o[k]=clone(v[k]));return o;}return v;}
  function same(a,b){return port.canonicalJson(a)===port.canonicalJson(b);}
  function assertContext(c){
    if(!c||dependencies.isIssuedRequestContext(c)!==true)throw new Error('ISSUED_REQUEST_CONTEXT_REQUIRED');
    if(port.isLockHeld()!==true||c.Lock_Owner_Mode==='COORDINATOR_OWNS_LOCK')throw new Error('SHARED_TRANSACTION_LOCK_NOT_HELD');
    if(!Array.isArray(c.Audit_Intents))throw new Error('REQUEST_AUDIT_INTENTS_INVALID');
  }
  function requestRow(c){
    var r=port.findRequestById(c.Request_ID);
    if(!r||r.Request_ID!==c.Request_ID||r.Actor_User_ID!==c.Actor_User_ID||
      r.Actor_Identity_Snapshot!==c.Actor_Identity_Snapshot||r.Project_ID!==c.Project_ID||
      r.Endpoint!==c.Endpoint||r.Payload_Fingerprint!==c.Payload_Fingerprint)throw new Error('REQUEST_ROW_CONTEXT_MISMATCH');
    return r;
  }
  function evidence(id,requestId,kind){
    var e=physical.pmsCorePhysicalReconstructEvidence(port.listEvidenceChunks(id),{sha256:port.sha256});
    if(e.evidenceId!==id||e.ownerType!=='REQUEST'||e.ownerId!==requestId||e.payloadKind!==kind)throw new Error('REQUEST_EVIDENCE_OWNER_OR_KIND_MISMATCH');
    return e;
  }
  function detailReference(requestId,details){
    var json=port.canonicalJson(details),limit=Number(dependencies.inlineEventDetailsLimit||20000);
    if(json.length<=limit)return {details:details};
    var id=port.newId('EVD'),rows=physical.pmsCorePhysicalCreateEvidence({
      evidenceId:id,ownerType:'REQUEST',ownerId:requestId,payloadKind:'EVENT_DETAILS',payload:json,
      chunkSize:Number(dependencies.evidenceChunkSize||30000),createdAt:port.now()
    },{sha256:port.sha256});
    try{port.appendEvidenceChunks(rows);}catch(writeError){
      try{if(evidence(id,requestId,'EVENT_DETAILS').payload!==json)throw new Error('MISMATCH');}
      catch(readError){throw new Error('REQUEST_FINAL_EVENT_EVIDENCE_INDETERMINATE:'+String(writeError.message||writeError));}
    }
    if(evidence(id,requestId,'EVENT_DETAILS').payload!==json)throw new Error('REQUEST_FINAL_EVENT_EVIDENCE_READBACK_MISMATCH');
    return {detailsEvidenceId:id};
  }
  function verifyOutcomes(c){
    var intents=c.Audit_Intents,ops=port.listOperationsByRequestId(c.Request_ID)||[];
    var byAudit=Object.create(null),byOperation=Object.create(null),lastSequence=0;
    ops.forEach(function(op){
      if(op.Request_ID!==c.Request_ID||op.Status!=='COMMITTED'||!Number.isInteger(op.Operation_Sequence)||
        op.Operation_Sequence<=lastSequence||byAudit[op.Audit_ID]||byOperation[op.Operation_ID])throw new Error('REQUEST_OPERATION_OUTCOME_NOT_COMMITTED_OR_ORDERED');
      lastSequence=op.Operation_Sequence;byAudit[op.Audit_ID]=op;byOperation[op.Operation_ID]=true;
      var intent=intents.find(x=>x.auditId===op.Audit_ID);
      if(!intent||intent.sequence!==op.Operation_Sequence||op.Actor_User_ID!==c.Actor_User_ID||
        op.Actor_Identity_Snapshot!==c.Actor_Identity_Snapshot||op.Project_ID!==c.Project_ID)throw new Error('REQUEST_OPERATION_INTENT_MISMATCH');
      var id='OPEVT-'+port.sha256(op.Operation_ID+'|UNIQUE_AUDIT_VERIFIED');
      var observedEvent=port.findOperationEventById(id);
      var expectedEvent=physical.pmsCorePhysicalBuildEventRow({
        eventId:id,operationId:op.Operation_ID,priorStatus:'APPLIED',newStatus:'COMMITTED',
        type:'UNIQUE_AUDIT_VERIFIED',actorUserId:c.Actor_User_ID,
        actorIdentitySnapshot:c.Actor_Identity_Snapshot,details:{auditId:intent.auditId},createdAt:op.Updated_At
      },'OPERATION');
      if(!observedEvent||!same(observedEvent,expectedEvent))throw new Error('REQUEST_OPERATION_COMMIT_EVENT_UNVERIFIED');
    });
    intents.forEach(function(intent){
      var op=byAudit[intent.auditId]||null;
      var hierarchyKeys=['Projects','Modules','Activities','Tasks','Sub_Tasks'];
      if(hierarchyKeys.indexOf(intent.entityKey)!==-1&&!op)throw new Error('REQUEST_HIERARCHY_OPERATION_MISSING:'+intent.auditId);
      if(op&&hierarchyKeys.indexOf(op.Entity_Key)===-1)throw new Error('REQUEST_NON_HIERARCHY_OPERATION_FORBIDDEN');
      var expected=auditWriter.buildRow({actorUserId:c.Actor_User_ID,actorIdentitySnapshot:c.Actor_Identity_Snapshot,
        requestId:c.Request_ID,operationId:op?op.Operation_ID:'',auditIntent:intent});
      var actual=port.findAuditById(intent.auditId);
      if(!actual||!same(actual,expected))throw new Error('REQUEST_AUDIT_OUTCOME_UNVERIFIED:'+intent.auditId);
    });
    return {operationCount:ops.length,auditCount:intents.length};
  }
  function updateProjection(before,after){
    try{port.updateRequestProjection(before.Request_ID,before,after);}
    catch(err){var recovered=port.findRequestById(before.Request_ID);
      if(!recovered||!same(recovered,after))throw new Error('REQUEST_FINAL_PROJECTION_INDETERMINATE:'+String(err.message||err));
      return recovered;}
    var observed=port.findRequestById(before.Request_ID);
    if(!observed||!same(observed,after))throw new Error('REQUEST_FINAL_PROJECTION_READBACK_MISMATCH');
    return observed;
  }
  function appendTerminalEvent(c,prior,status,details){
    var type=eventTypes[status],id='REQEVT-'+port.sha256(c.Request_ID+'|'+type);
    var ref=detailReference(c.Request_ID,details);
    var expected=physical.pmsCorePhysicalBuildEventRow({
      eventId:id,requestId:c.Request_ID,priorStatus:prior,newStatus:status,type:type,
      actorUserId:c.Actor_User_ID,actorIdentitySnapshot:c.Actor_Identity_Snapshot,
      details:ref.details,detailsEvidenceId:ref.detailsEvidenceId,createdAt:port.now()
    },'REQUEST');
    var existing=port.findRequestEventById(id);
    if(existing){if(!same(existing,expected))throw new Error('REQUEST_TERMINAL_EVENT_ID_COLLISION');return existing;}
    try{port.appendRequestEvent(expected);}catch(err){
      var recovered=port.findRequestEventById(id);
      if(!recovered||!same(recovered,expected))throw new Error('REQUEST_TERMINAL_EVENT_INDETERMINATE:'+String(err.message||err));
      return recovered;
    }
    var observed=port.findRequestEventById(id);
    if(!observed||!same(observed,expected))throw new Error('REQUEST_TERMINAL_EVENT_READBACK_MISMATCH');
    return observed;
  }
  function transition(c,status,options,trusted){
    assertContext(c);options=options||{};
    var current=requestRow(c),recon=['INDETERMINATE','RECONCILIATION_REQUIRED'];
    if(current.Status!== 'IN_PROGRESS'&&current.Status!==status&&
      !(trusted===true&&recon.indexOf(current.Status)!==-1))throw new Error('REQUEST_TERMINAL_STATE_CONFLICT:'+current.Status);
    if(status==='COMPLETED'){
      verifyOutcomes(c);
      var response=options.responseJson==null?'':String(options.responseJson),evidenceId=options.responseEvidenceId||'';
      if(Boolean(response)===Boolean(evidenceId))throw new Error('REQUEST_COMPLETED_REQUIRES_ONE_RESPONSE_REPRESENTATION');
      try{JSON.parse(response||evidence(evidenceId,c.Request_ID,'RESPONSE_JSON').payload);}
      catch(e){throw new Error('REQUEST_RESPONSE_JSON_INVALID');}
    }else{
      var operations=port.listOperationsByRequestId(c.Request_ID)||[];
      var committed=c.Audit_Intents.some(x=>!!port.findAuditById(x.auditId));
      if(status==='FAILED'&&(operations.length||committed))throw new Error('REQUEST_FAILURE_AFTER_BUSINESS_EFFECT_REQUIRES_RECONCILIATION');
      if(status==='INDETERMINATE'&&(!options.failureMessage||!String(options.failureMessage).trim()))throw new Error('REQUEST_INDETERMINATE_REASON_REQUIRED');
    }
    var next=clone(current),now=port.now();
    next.Status=status;next.Updated_At=now;
    next.Response_JSON=status==='COMPLETED'?String(options.responseJson||''):'';
    next.Response_Evidence_ID=status==='COMPLETED'?String(options.responseEvidenceId||''):'';
    next.Failure_Message=['FAILED','INDETERMINATE','RECONCILIATION_REQUIRED'].includes(status)?String(options.failureMessage||status):'';
    var details={operationCount:(port.listOperationsByRequestId(c.Request_ID)||[]).length,
      auditIntentCount:c.Audit_Intents.length,responseEvidenceId:next.Response_Evidence_ID,
      responseSha256:next.Response_JSON?port.sha256(next.Response_JSON):''};
    appendTerminalEvent(c,current.Status,status,details);
    if(current.Status===status){if(!same(current,next))throw new Error('REQUEST_TERMINAL_PROJECTION_CONFLICT');}
    var stored=current.Status===status?current:updateProjection(current,next);
    port.flush();
    return {request:stored,eventType:eventTypes[status],replayed:current.Status===status};
  }
  function complete(c,response){return transition(c,'COMPLETED',response,false);}
  function fail(c,message){return transition(c,'FAILED',{failureMessage:message},false);}
  function markIndeterminate(c,message){return transition(c,'INDETERMINATE',{failureMessage:message},false);}
  function requireReconciliation(c,message){return transition(c,'RECONCILIATION_REQUIRED',{failureMessage:message},false);}
  function reconcile(c,decision,details){
    assertContext(c);details=details||{};
    if(typeof port.authorizeTrustedReconciliation!=='function'||
      port.authorizeTrustedReconciliation({requestId:c.Request_ID,requestActorUserId:c.Actor_User_ID,decision:decision})!==true)
      throw new Error('TRUSTED_RECONCILIATION_AUTHORIZATION_REQUIRED');
    if(decision==='CONFIRM_COMMITTED')return transition(c,'COMPLETED',details,true);
    if(decision==='CONFIRM_NO_COMMIT')return transition(c,'FAILED',{failureMessage:details.failureMessage||'TRUSTED_RECONCILIATION_CONFIRMED_NO_COMMIT'},true);
    if(decision==='KEEP_BLOCKED')return transition(c,'RECONCILIATION_REQUIRED',{failureMessage:details.failureMessage||'TRUSTED_RECONCILIATION_REMAINS_BLOCKED'},true);
    throw new Error('TRUSTED_RECONCILIATION_DECISION_INVALID');
  }
  return Object.freeze({complete:complete,fail:fail,markIndeterminate:markIndeterminate,
    requireReconciliation:requireReconciliation,reconcile:reconcile});
}
if(typeof module!=='undefined'&&module.exports)module.exports={pmsCreateCoreExecutionRequestFinalizer:pmsCreateCoreExecutionRequestFinalizer};
