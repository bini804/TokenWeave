'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {train,encode,replacePair,split}=require('./engine.js');
test('nonoverlapping replacement',()=>assert.deepEqual(replacePair(['a','a','a'],'a','a'),['aa','a']));
test('overlapping counts differ from realized savings',()=>{
  assert.deepEqual(train('aaaa',1).rules[0],{left:'a',right:'a',frequency:3,saved:2});
});
test('first occurrence resolves ties',()=>assert.equal(train('ba ba ab ab',1).rules[0].left,'b'));
test('no merges across spaces',()=>assert.equal(train('a b a b').rules.length,0));
test('unknown Unicode remains lossless',()=>{
  const text='چائے\t café ☀️!\n👋', r=train('café café');
  assert.equal(encode(text,r.rules).join(''),text);
  assert.equal(split('👋').flat().length,1);
});
test('step zero restores individual code points',()=>assert.deepEqual(encode('test',train('test test').rules,0),[...'test']));
test('counts track replay at every step',()=>{
  const t='banana bandana banana banana', m=train(t);
  m.counts.forEach((n,i)=>assert.equal(encode(t,m.rules,i).length,n));
});
test('rejects invalid settings',()=>{
  assert.throws(()=>train('  '));assert.throws(()=>train('abc',81));assert.throws(()=>encode('a',[],1));
});
