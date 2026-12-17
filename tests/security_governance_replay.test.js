'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const security = fs.readFileSync(path.join(__dirname, '..', 'Security.gs'), 'utf8');
function extractFunction(source, name) {
  const match = new RegExp('function\\s+' + name + '\\s*\\(').exec(source);
  assert.ok(match, 'missing function ' + name);
  const open = source.indexOf('{', match.index);
  let depth=0, quote=null, escaped=false, lineComment=false, blockComment=false;
  for(let i=open;i<source.length;i++){
    const ch=source[i],next=source[i+1];
    if(lineComment){if(ch==='\n')lineComment=false;continue;}
    if(blockComment){if(ch==='*'&&next==='/'){blockComment=false;i++;}continue;}
    if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote=null;continue;}
    if(ch==='/'&&next==='/'){lineComment=true;i++;continue;}
    if(ch==='/'&&next==='*'){blockComment=true;i++;continue;}
    if(ch==="'"||ch==='"'){quote=ch;continue;}
    if(ch==='{')depth++;
    if(ch==='}'&&--depth===0)return source.slice(match.index,i+1);
  }
  throw new Error('unterminated function '+name);
}
function setup(rows, validChairs) {
  const calls=[];
  const sandbox={
    DB_CONFIG:{TABS:{MEETINGS:'Meetings'}},
    assertPermission_(moduleName,action,projectId){calls.push(['permission',moduleName,action,projectId]);return {email:'creator@example.test'};},
    assertProjectAssignment_(ctx,projectId){calls.push(['assignment',projectId]);return ctx;},
    assertExecutionProjectActive_(projectId){calls.push(['active',projectId]);return true;},
    assertGovernanceProjectUser_(projectId,email,label){calls.push(['chair',projectId,email,label]);if(!validChairs.has(email))throw new Error('chair is not an active Project user');return true;},
    getTableRecords_(tab){assert.equal(tab,'Meetings');return rows;},calls
  };
  vm.runInNewContext(extractFunction(security,'authorizeMeetingCreateReplay_')+'\nthis.authorize=authorizeMeetingCreateReplay_;',sandbox);
  return sandbox;
}
const response={success:true,meetingId:'MTG-1',status:'Scheduled'};
const meeting={Meeting_ID:'MTG-1',Project_ID:'PRJ-1',Status:'Scheduled',Created_By:'creator@example.test',Chair_Email:'chair@example.test'};
test('meeting-create replay rechecks current grant, assignment, active Project, unique ownership and actor',()=>{
  const sandbox=setup([meeting],new Set(['chair@example.test']));
  assert.equal(sandbox.authorize(['PRJ-1',{}],{email:'creator@example.test'},JSON.stringify(response)),true);
  assert.deepEqual(sandbox.calls.slice(0,3),[['permission','Meeting_Management','create','PRJ-1'],['assignment','PRJ-1'],['active','PRJ-1']]);
  assert.equal(sandbox.authorize(['PRJ-1',{}],{email:'other@example.test'},JSON.stringify(response)),false);
});
test('meeting-create replay rejects wrong Project, changed state, duplicate identity and stale chair membership',()=>{
  assert.equal(setup([{...meeting,Project_ID:'PRJ-2'}],new Set(['chair@example.test'])).authorize(['PRJ-1',{}],{email:'creator@example.test'},JSON.stringify(response)),false);
  assert.equal(setup([{...meeting,Status:'Cancelled'}],new Set(['chair@example.test'])).authorize(['PRJ-1',{}],{email:'creator@example.test'},JSON.stringify(response)),false);
  assert.equal(setup([meeting,{...meeting}],new Set(['chair@example.test'])).authorize(['PRJ-1',{}],{email:'creator@example.test'},JSON.stringify(response)),false);
  assert.throws(()=>setup([meeting],new Set()).authorize(['PRJ-1',{}],{email:'creator@example.test'},JSON.stringify(response)),/chair is not an active Project user/);
});
test('meeting-create replay rejects malformed or expanded response payloads',()=>{
  const sandbox=setup([meeting],new Set(['chair@example.test']));
  assert.equal(sandbox.authorize(['PRJ-1',{}],{email:'creator@example.test'},JSON.stringify({...response,meeting})),false);
  assert.equal(sandbox.authorize(['PRJ-1',{}],{email:'creator@example.test'},JSON.stringify({success:true,meetingId:'MTG-OTHER',status:'Scheduled'})),false);
});

function setupChangeRequest(rows, baselines, verifiedDocuments) {
  const calls = [];
  const sandbox = {
    DB_CONFIG: { TABS: {
      CHANGE_REQUESTS: 'Change_Requests', BASELINES: 'Project_Baselines'
    } },
    assertPermission_(moduleName, action, projectId) {
      calls.push(['permission', moduleName, action, projectId]);
      return { email: 'creator@example.test' };
    },
    assertProjectAssignment_(ctx, projectId) { calls.push(['assignment', projectId]); return ctx; },
    assertExecutionProjectActive_(projectId) { calls.push(['active', projectId]); return true; },
    assertGovernanceDocumentEvidence_(projectId, ids, label, required) {
      calls.push(['documents', projectId, ids, label, required]);
      return verifiedDocuments;
    },
    getTableRecords_(tab) {
      if (tab === 'Change_Requests') return rows;
      if (tab === 'Project_Baselines') return baselines;
      throw new Error('unexpected table ' + tab);
    },
    calls
  };
  vm.runInNewContext(extractFunction(security, 'authorizeChangeRequestCreateReplay_') +
    '\nthis.authorize = authorizeChangeRequestCreateReplay_;', sandbox);
  return sandbox;
}

const changeRequest = {
  Change_Request_ID: 'CR-1', Project_ID: 'PRJ-1', Status: 'Draft',
  Requested_By: 'creator@example.test', Supporting_Document_IDs_JSON: '["DOC-1"]',
  Source_Baseline_ID: 'BL-1', Source_Baseline_Revision: 2
};
const changeResponse = { success: true, changeRequestId: 'CR-1', status: 'Draft' };
const sourceBaseline = { Baseline_ID: 'BL-1', Project_ID: 'PRJ-1', Revision_Number: 2 };

test('Change Request create replay rechecks permission, assignment, requester, evidence and baseline provenance', () => {
  const sandbox = setupChangeRequest([changeRequest], [sourceBaseline], ['DOC-1']);
  assert.equal(sandbox.authorize(['PRJ-1', {}], { email: 'creator@example.test' }, JSON.stringify(changeResponse)), true);
  assert.deepEqual(sandbox.calls.slice(0, 3), [
    ['permission', 'Change_Management', 'create', 'PRJ-1'],
    ['assignment', 'PRJ-1'],
    ['active', 'PRJ-1']
  ]);
  assert.equal(sandbox.authorize(['PRJ-1', {}], { email: 'other@example.test' }, JSON.stringify(changeResponse)), false);
});

test('Change Request create replay rejects changed ownership/state, duplicate ID, invalid evidence and baseline provenance', () => {
  assert.equal(setupChangeRequest([{ ...changeRequest, Project_ID: 'PRJ-2' }], [sourceBaseline], ['DOC-1'])
    .authorize(['PRJ-1', {}], { email: 'creator@example.test' }, JSON.stringify(changeResponse)), false);
  assert.equal(setupChangeRequest([{ ...changeRequest, Status: 'Approved' }], [sourceBaseline], ['DOC-1'])
    .authorize(['PRJ-1', {}], { email: 'creator@example.test' }, JSON.stringify(changeResponse)), false);
  assert.equal(setupChangeRequest([changeRequest, { ...changeRequest }], [sourceBaseline], ['DOC-1'])
    .authorize(['PRJ-1', {}], { email: 'creator@example.test' }, JSON.stringify(changeResponse)), false);
  assert.equal(setupChangeRequest([changeRequest], [sourceBaseline], [])
    .authorize(['PRJ-1', {}], { email: 'creator@example.test' }, JSON.stringify(changeResponse)), false);
  assert.equal(setupChangeRequest([changeRequest], [{ ...sourceBaseline, Revision_Number: 3 }], ['DOC-1'])
    .authorize(['PRJ-1', {}], { email: 'creator@example.test' }, JSON.stringify(changeResponse)), false);
});
