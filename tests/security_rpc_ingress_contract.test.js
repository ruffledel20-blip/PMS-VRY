'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const security = fs.readFileSync(path.join(__dirname, '..', 'Security.gs'), 'utf8');

function functionBody(name) {
  const start = security.indexOf('function ' + name + '(');
  assert.notEqual(start, -1, 'function ' + name + ' must exist');
  const open = security.indexOf('{', start);
  let depth = 0;
  let quote = '';
  let escaped = false;
  let lineComment = false;
  let blockComment = false;
  for (let i = open; i < security.length; i++) {
    const c = security[i];
    const next = security[i + 1];
    if (lineComment) { if (c === '\n') lineComment = false; continue; }
    if (blockComment) { if (c === '*' && next === '/') { blockComment = false; i++; } continue; }
    if (quote) {
      if (escaped) { escaped = false; continue; }
      if (c === '\\\\') { escaped = true; continue; }
      if (c === quote) quote = '';
      continue;
    }
    if (c === '/' && next === '/') { lineComment = true; i++; continue; }
    if (c === '/' && next === '*') { blockComment = true; i++; continue; }
    if (c === "'" || c === '"' || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    if (c === '}') {
      depth--;
      if (depth === 0) return security.slice(start, i + 1);
    }
  }
  throw new Error('Unterminated function ' + name);
}

test('unknown or missing RPC schemas fail closed', () => {
  const body = functionBody('validateApiV2Request_');
  assert.match(body, /if\s*\(!schema\)\s*throw new Error/);
  assert.doesNotMatch(body, /if\s*\(!schema\)\s*return true/);
});

test('direct authenticated endpoint wrappers validate the declared request schema before invoking the endpoint', () => {
  const body = functionBody('installApiAuthenticationGuards_');
  assert.match(body, /validateApiV2Request_\(name,\s*Array\.prototype\.slice\.call\(arguments\)\)/);
  assert.ok(body.indexOf('validateApiV2Request_') < body.indexOf('original.apply'));
});

test('legacy apiDispatch validates arguments before invoking the allowlisted endpoint', () => {
  const body = functionBody('apiDispatch');
  assert.match(body, /validateApiV2Request_\(name,\s*Array\.isArray\(args\)\s*\?\s*args\s*:\s*\[\]\)/);
  assert.ok(body.indexOf('validateApiV2Request_') < body.indexOf('fn.apply'));
});

test('apiDispatchV2 retains schema validation before idempotency dispatch', () => {
  const body = functionBody('apiDispatchV2');
  assert.ok(body.indexOf('validateApiV2Request_(endpoint, args)') < body.indexOf('dispatchIdempotentMutationV2_'));
});

test('apiArchiveExecutionRecord Project_ID is included at its third positional argument in idempotency scope', () => {
  const body = functionBody('idempotencyProjectScope_');
  assert.match(body, /apiArchiveExecutionRecord:\s*2/);
});
