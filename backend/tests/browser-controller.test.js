'use strict';
const test=require('node:test'); const assert=require('node:assert/strict');
const {BrowserController,ALLOWED_HOSTS}=require('../local-agent/browser-controller');
const controller=new BrowserController({});
test('allow-list contains supported AI provider hosts only',()=>{assert.ok(ALLOWED_HOSTS.has('chatgpt.com'));assert.ok(ALLOWED_HOSTS.has('gemini.google.com'));assert.ok(!ALLOWED_HOSTS.has('evil.example'));});
test('rejects non-HTTPS and unapproved domains',()=>{assert.throws(()=>controller.validateUrl('http://chatgpt.com/'),/النطاق/);assert.throws(()=>controller.validateUrl('https://evil.example/'),/النطاق/);});
test('accepts known provider URLs',()=>{assert.equal(controller.validateUrl('https://claude.ai/new').hostname,'claude.ai');});
test('requires explicit pending prompt before submit',async()=>{await assert.rejects(()=>controller.submit(),/لا يوجد نص جاهز/);});
test('prompt length and empty prompt validation before browser launch',async()=>{await assert.rejects(()=>controller.fill({url:'https://chatgpt.com/',prompt:''}),/فارغ/);await assert.rejects(()=>controller.fill({url:'https://chatgpt.com/',prompt:'x'.repeat(30001)}),/يتجاوز/);});
