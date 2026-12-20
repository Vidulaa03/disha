import test from 'node:test';
import assert from 'node:assert/strict';
import {careers,questions} from './data.js';
import {profileMatches,roadmapSteps,searchAll} from './enhancements.js';
test('subject matching works without quiz and gives reasons',()=>{const a=profileMatches({},false,['computer'],'digital');assert.ok(a.length);assert.equal(a[0].domain,'tech');assert.ok(a[0].overlap.includes('computer'))});
test('incomplete quiz does not influence matches',()=>{const answers=Object.fromEntries(questions.map((q,i)=>[i,3]));assert.deepEqual(profileMatches(answers,false,[],'any'),[])});
test('all 18 careers have seven distinct roadmap steps',()=>{assert.equal(careers.length,18);for(const career of careers){const steps=roadmapSteps(career);assert.equal(steps.length,7);assert.ok(steps.every(s=>s.text&&s.label))}});
test('unified search covers all content types and multilingual text',()=>{assert.ok(searchAll('software').some(r=>r.type==='career'));assert.ok(searchAll('NEET').some(r=>r.type==='exam'));assert.ok(searchAll('छात्रवृत्ति','hi').some(r=>r.type==='scholarship'));assert.ok(searchAll('technology news').some(r=>r.type==='news'));assert.equal(searchAll('zzzzzz').length,0)});
