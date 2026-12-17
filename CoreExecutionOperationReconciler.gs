/*
 * Evidence-based no-commit resolver for one Core Execution operation attempt.
 * Offline/injected-port only. It never creates a new attempt or resumes a request.
 */
function pmsCreateCoreExecutionOperationReconciler(dependencies) {
  dependencies = dependencies || {};
  var port = dependencies.port, physical = dependencies.physical;
  if (!port || !physical || typeof dependencies.isIssuedRequestContext !== 'function' ||
      typeof dependencies.resolveTrustedActor !== 'function') throw new Error('OPERATION_RECONCILER_DEPENDENCIES_REQUIRED');
  [
    'isLockHeld','findRequestById','findOperationById','listOperationEventsByOperationId',
    'findOperationEventById','readEntity','findAuditById','findAuditByOperationId',
    'listEvidenceChunks','appendOperationEvent','updateOperationProjection','flush','sha256','now'
  ].forEach(function(name){if(typeof port[name]!=='function')throw new Error('OPERATION_RECONCILER_PORT_METHOD_REQUIRED:'+name);});
  if(typeof dependencies.verifyRequestEventChain!=='function' || typeof dependencies.revalidateRequest!=='function' ||
     typeof port.authorizeTrustedReconciliation!=='function') throw new Error('OPERATION_RECONCILER_TRUST_PORT_REQUIRED');

  function clone(v){if(Array.isArray(v))return v.map(clone);if(v&&typeof v==='object'){var o={};Object.keys(v).forEach(function(k){o[k]=clone(v[k]);});return o;}return v;}
  function same(a,b){return physical.pmsCorePhysicalCanonicalJson(a)===physical.pmsCorePhysicalCanonicalJson(b);}
  function required(v,n){if(typeof v!=='string'||!v||v!==v.trim())throw new Error('RECONCILIATION_FIELD_INVALID:'+n);return v;}
  function evidence(id,op,kind,expected,expectedHash){
    if(!id)throw new Error('RECONCILIATION_EVIDENCE_ID_MISSING:'+kind);
    var value=physical.pmsCorePhysicalReconstructEvidence(port.listEvidenceChunks(id),{sha256:port.sha256});
    if(value.evidenceId!==id||value.ownerType!=='OPERATION'||value.ownerId!==op.Operation_ID||
       value.payloadKind!==kind||(expected!==undefined&&value.payload!==expected)||port.sha256(value.payload)!==expectedHash)
      throw new Error('RECONCILIATION_EVIDENCE_MISMATCH:'+kind);
    return value.payload;
  }
  function verifyOperationChain(op,events,intent,trusted){
    if(!Array.isArray(events)||!events.length)throw new Error('RECONCILIATION_OPERATION_EVENT_CHAIN_MISSING');
    var status='',seen={};
    events.forEach(function(e,index){
      if(!e||!e.Operation_Event_ID||seen[e.Operation_Event_ID])throw new Error('RECONCILIATION_OPERATION_EVENT_DUPLICATE');
      seen[e.Operation_Event_ID]=true;
      if(e.Event_Type==='RECONCILIATION_RESOLVED'){
        if(e.Actor_User_ID!==String(trusted.userId)||e.Actor_Identity_Snapshot!==String(trusted.identitySnapshot))
          throw new Error('RECONCILIATION_TRUSTED_EVENT_ACTOR_MISMATCH');
      }else if(e.Actor_User_ID!==op.Actor_User_ID||e.Actor_Identity_Snapshot!==op.Actor_Identity_Snapshot){
        throw new Error('RECONCILIATION_OPERATION_EVENT_ACTOR_MISMATCH');
      }
      if(index===0){
        if(e.Event_Type!=='OPERATION_PREPARED'||e.Prior_Status!==''||e.New_Status!=='PREPARED')
          throw new Error('RECONCILIATION_OPERATION_PREPARED_EVENT_INVALID');
        var d=JSON.parse(e.Event_Details||'{}');
        if(d.auditId!==intent.auditId||d.descriptorFingerprint!==intent.descriptorFingerprint)
          throw new Error('RECONCILIATION_OPERATION_AUDIT_INTENT_MISMATCH');
      }else{
        if(e.Prior_Status!==status)throw new Error('RECONCILIATION_OPERATION_EVENT_CHAIN_GAP');
        physical.pmsCorePhysicalAssertOperationTransition(e.Prior_Status,e.New_Status);
      }
      if(e.Event_Type==='UNIQUE_AUDIT_VERIFIED'||e.New_Status==='COMMITTED')
        throw new Error('RECONCILIATION_ATTEMPT_HAS_COMMIT_EVIDENCE');
      status=e.New_Status;
    });
    var last=events[events.length-1];
    if(status!==op.Status&&!(last.Event_Type==='RECONCILIATION_RESOLVED'&&op.Status===last.Prior_Status&&last.New_Status==='ROLLED_BACK'))
      throw new Error('RECONCILIATION_OPERATION_PROJECTION_EVENT_MISMATCH');
  }
  function resolveNoCommit(requestContext,operationId){
    if(!requestContext||dependencies.isIssuedRequestContext(requestContext)!==true)
      throw new Error('ISSUED_REQUEST_CONTEXT_REQUIRED');
    if(port.isLockHeld()!==true)throw new Error('SHARED_TRANSACTION_LOCK_NOT_HELD');
    required(operationId,'Operation_ID');
    var request=port.findRequestById(requestContext.Request_ID);
    if(!request||request.Request_ID!==requestContext.Request_ID||
       request.Actor_User_ID!==requestContext.Actor_User_ID||request.Actor_Identity_Snapshot!==requestContext.Actor_Identity_Snapshot||
       request.Endpoint!==requestContext.Endpoint||request.Project_ID!==requestContext.Project_ID||
       request.Scope_Key!==requestContext.Scope_Key||request.Payload_Fingerprint!==requestContext.Payload_Fingerprint||
       request.Idempotency_Key!==requestContext.Idempotency_Key||
       ['INDETERMINATE','RECONCILIATION_REQUIRED'].indexOf(request.Status)===-1)
      throw new Error('REQUEST_NOT_AWAITING_RECONCILIATION');
    if(dependencies.verifyRequestEventChain(request,requestContext)!==true)
      throw new Error('RECONCILIATION_REQUEST_EVENT_CHAIN_UNVERIFIED');
    if(dependencies.revalidateRequest({request:clone(request),requestContext:clone(requestContext)})!==true)
      throw new Error('RECONCILIATION_CURRENT_AUTHORIZATION_OR_SCOPE_UNVERIFIED');
    var op=port.findOperationById(operationId);
    if(!op||op.Request_ID!==request.Request_ID)throw new Error('RECONCILIATION_OPERATION_NOT_IN_REQUEST');
    var sequence=op.Operation_Sequence;
    if(!Number.isInteger(sequence)||sequence<1||sequence>requestContext.Audit_Intents.length)
      throw new Error('RECONCILIATION_OPERATION_SEQUENCE_INVALID');
    var intent=requestContext.Audit_Intents[sequence-1];
    if(!intent||intent.sequence!==sequence||intent.auditId!==opAuditId(op,requestContext,intent)||
       op.Actor_User_ID!==requestContext.Actor_User_ID||op.Actor_Identity_Snapshot!==requestContext.Actor_Identity_Snapshot||
       op.Project_ID!==requestContext.Project_ID||op.Project_ID!==intent.projectId||op.Entity_Key!==intent.entityKey||op.Entity_ID!==intent.entityId||
       op.Action_Key!==intent.actionKey||op.Before_Image_Evidence!==intent.beforeImageEvidenceId||
       op.After_Image_Evidence!==intent.afterImageEvidenceId||!Number.isInteger(op.Attempt_Number)||op.Attempt_Number<1)
      throw new Error('RECONCILIATION_AUDIT_INTENT_NOT_MATCHED');
    var trusted=dependencies.resolveTrustedActor({requestId:request.Request_ID,requestActorUserId:request.Actor_User_ID});
    if(!trusted||trusted.isAdministrator!==true||!trusted.userId||!trusted.identitySnapshot||
       trusted.userId===request.Actor_User_ID)throw new Error('INDEPENDENT_TRUSTED_ADMINISTRATOR_REQUIRED');
    if(port.authorizeTrustedReconciliation({requestId:request.Request_ID,requestActorUserId:request.Actor_User_ID,
      trustedActorUserId:String(trusted.userId),trustedActorIdentitySnapshot:String(trusted.identitySnapshot),
      operationId:op.Operation_ID,operationSequence:sequence,attemptNumber:op.Attempt_Number,
      decision:'NO_COMMIT_VERIFIED'})!==true)throw new Error('TRUSTED_RECONCILIATION_AUTHORIZATION_REQUIRED');

    var events=port.listOperationEventsByOperationId(op.Operation_ID);
    verifyOperationChain(op,events,intent,trusted);
    var prepared=JSON.parse(events[0].Event_Details||'{}');
    if(prepared.auditId!==intent.auditId||prepared.descriptorFingerprint!==intent.descriptorFingerprint)
      throw new Error('RECONCILIATION_PREPARED_INTENT_CONFLICT');
    if(op.Status==='COMMITTED'||op.Audit_ID)
      throw new Error('RECONCILIATION_ATTEMPT_NOT_ELIGIBLE');
    if(['PREPARED','APPLIED','ROLLBACK_FAILED','RECONCILIATION_REQUIRED','ROLLED_BACK'].indexOf(op.Status)===-1)
      throw new Error('RECONCILIATION_ATTEMPT_NOT_ELIGIBLE');

    var create=op.Action_Key==='create',beforeJson='';
    if(create){
      if(op.Before_Image_Evidence||op.Before_Image_Hash)throw new Error('RECONCILIATION_CREATE_BEFORE_IMAGE_CONFLICT');
    }else{
      beforeJson=evidence(op.Before_Image_Evidence,op,'BEFORE_IMAGE',undefined,op.Before_Image_Hash);
    }
    var afterJson=evidence(op.After_Image_Evidence,op,'AFTER_IMAGE',undefined,op.After_Image_Hash);
    var currentEntity=port.readEntity(op.Entity_Key,op.Entity_ID);
    var observedHash;
    if(create){
      if(currentEntity!==null)throw new Error('RECONCILIATION_ENTITY_NOT_ABSENT');
      observedHash='ABSENT';
    }else{
      var before=JSON.parse(beforeJson);
      if(!same(currentEntity,before))throw new Error('RECONCILIATION_ENTITY_NOT_EXACT_BEFORE_IMAGE');
      observedHash=port.sha256(physical.pmsCorePhysicalCanonicalJson(currentEntity));
      if(observedHash!==op.Before_Image_Hash)throw new Error('RECONCILIATION_BEFORE_IMAGE_HASH_MISMATCH');
    }
    if(port.findAuditById(intent.auditId)!==null)throw new Error('RECONCILIATION_AUDIT_ID_NOT_ABSENT');
    if(port.findAuditByOperationId(op.Operation_ID)!==null)throw new Error('RECONCILIATION_OPERATION_AUDIT_NOT_ABSENT');
    if(op.Status==='ROLLED_BACK'&&events[events.length-1].New_Status==='ROLLED_BACK'&&
       events[events.length-1].Event_Type!=='RECONCILIATION_RESOLVED'){
      return {resolved:true,replayed:true,operation:op,trustedActor:{userId:String(trusted.userId),identitySnapshot:String(trusted.identitySnapshot)}};
    }

    var details={resolution:'NO_COMMIT_VERIFIED',
      evidenceRefs:(create?[]:[op.Before_Image_Evidence]).concat([op.After_Image_Evidence]),
      auditId:intent.auditId,descriptorFingerprint:intent.descriptorFingerprint,observedEntityHash:observedHash};
    var eventId='OPEVT-'+port.sha256(op.Operation_ID+'|RECONCILIATION_RESOLVED');
    var existing=port.findOperationEventById(eventId);
    var prior=existing?existing.Prior_Status:op.Status;
    var expected=physical.pmsCorePhysicalBuildEventRow({eventId:eventId,operationId:op.Operation_ID,
      priorStatus:prior,newStatus:'ROLLED_BACK',type:'RECONCILIATION_RESOLVED',
      actorUserId:String(trusted.userId),actorIdentitySnapshot:String(trusted.identitySnapshot),
      details:details,createdAt:existing?existing.Created_At:port.now()},'OPERATION');
    if(existing&&!same(existing,expected))throw new Error('RECONCILIATION_EVENT_ID_COLLISION');
    if(!existing){
      try{port.appendOperationEvent(expected);}catch(writeError){
        var recovered=port.findOperationEventById(eventId);
        if(!recovered||!same(recovered,expected))throw new Error('RECONCILIATION_EVENT_APPEND_INDETERMINATE');
      }
    }
    var observedEvent=port.findOperationEventById(eventId);
    if(!observedEvent||!same(observedEvent,expected))throw new Error('RECONCILIATION_EVENT_READBACK_MISMATCH');
    var next=clone(op);next.Status='ROLLED_BACK';next.Failure_Details='NO_COMMIT_VERIFIED';
    next.Compensation_Details='TRUSTED_NO_COMMIT_VERIFIED';next.Updated_At=expected.Created_At;
    if(op.Status!=='ROLLED_BACK'){
      try{port.updateOperationProjection(op.Operation_ID,op,next);}catch(updateError){
        var recoveredOperation=port.findOperationById(op.Operation_ID);
        if(!recoveredOperation||!same(recoveredOperation,next))throw new Error('RECONCILIATION_PROJECTION_INDETERMINATE');
      }
    }
    var stored=port.findOperationById(op.Operation_ID);
    if(!stored||!same(stored,next))throw new Error('RECONCILIATION_PROJECTION_READBACK_MISMATCH');
    port.flush();
    var finalEvent=port.findOperationEventById(eventId),finalOperation=port.findOperationById(op.Operation_ID);
    if(!finalEvent||!same(finalEvent,expected)||!finalOperation||!same(finalOperation,next))
      throw new Error('RECONCILIATION_FINAL_READBACK_MISMATCH');
    return {resolved:true,replayed:!!existing,operation:finalOperation,
      trustedActor:{userId:String(trusted.userId),identitySnapshot:String(trusted.identitySnapshot)}};
  }
  function opAuditId(op,context,intent){
    if(op.Audit_ID&&op.Audit_ID!==intent.auditId)return '';
    return intent.auditId;
  }
  return Object.freeze({resolveNoCommit:resolveNoCommit});
}
if(typeof module!=='undefined'&&module.exports)module.exports={pmsCreateCoreExecutionOperationReconciler:pmsCreateCoreExecutionOperationReconciler};
