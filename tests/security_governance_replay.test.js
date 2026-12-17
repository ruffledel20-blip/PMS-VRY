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
