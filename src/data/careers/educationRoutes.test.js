import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_CAREERS, CAREER_BY_ID } from './index.js';
import { pathwayLabel, careerMatchesStream } from './educationRoutes.js';
import { COURSES, SCHOLARSHIPS_RICH } from '../catalog.js';
import { searchUnified } from '../../engine/search.js';
import { buildRecommendations } from '../../engine/recommend.js';
import { parseRoute } from '../../router.js';
import { handler } from '../../../netlify/functions/pipeline-status.mjs';

test('all careers have explicit, linked, stream-specific education routes', () => {
  assert.equal(ALL_CAREERS.length,282);
  for (const c of ALL_CAREERS) {
    assert.deepEqual(c.streams, Object.keys(c.streamRoutes), c.id);
    assert.ok(c.streams.length, c.id);
    for (const [stream,route] of Object.entries(c.streamRoutes)) {
      assert.ok(route.course && route.requirements && route.kind, c.id);
      assert.equal(pathwayLabel(c,stream),route.course);
      for (const id of route.courseIds) {
        const co=COURSES.find(c=>c.id===id);
        assert.ok(co?.streams.includes(stream),c.id+' '+stream+' '+id);
        assert.ok(co.careers.includes(c.id),c.id+' '+id);
      }
    }
  }
});
test('Commerce cards and search results display non-engineering alternative routes', () => {
  for (const [id,q,expected] of [['data','Data Analyst',/B.Com/],['cyber','Cybersecurity Analyst',/BCA/]]) {
    const c=CAREER_BY_ID[id];
    assert.match(pathwayLabel(c,'commerce'),expected);
    assert.doesNotMatch(pathwayLabel(c,'commerce'),/B.Tech|B.E\./);
    const r=searchUnified(q,'en',{type:'career',pathway:'commerce'}).find(r=>r.id===id);
    assert.equal(r.meta.ugDegree,pathwayLabel(c,'commerce'));
    assert.equal(r.selectedPathway,'commerce');
  }
});
test('regulated science pathways are not misleadingly listed under commerce or arts', () => {
  for (const id of ['doctor','surgeon','commercial-pilot','architecture','dentist','physiotherapist']) {
    assert.equal(careerMatchesStream(CAREER_BY_ID[id],'commerce'),false,id);
    assert.equal(careerMatchesStream(CAREER_BY_ID[id],'arts'),false,id);
  }
  assert.match(pathwayLabel(CAREER_BY_ID['indian-navy'],'commerce'),/branch-specific/);
  for(const r of searchUnified('What can I do after commerce','en',{type:'career'})) assert.ok(CAREER_BY_ID[r.id].streamRoutes.commerce);
});
test('bad escaped URL is a recoverable detail route', () => {
  assert.deepEqual(parseRoute('#/careers/%zz'),{name:'detail',params:{id:''},query:{}});
});
test('dismissed scholarship recommendation stays dismissed', () => {
  const id=SCHOLARSHIPS_RICH[0].id;
  const out=buildRecommendations({}, {['scholarship:'+id]:'not_interested'});
  assert.ok(!out.scholarships.some(r=>r.id===id));
});
test('production manual pipeline sync fails closed without configured secret', async () => {
  const old=process.env.SYNC_CRON_SECRET;
  delete process.env.SYNC_CRON_SECRET;
  try {
    const res=await handler({httpMethod:'POST',headers:{},body:'{}'});
    assert.equal(res.statusCode,401);
  } finally { if(old!==undefined)process.env.SYNC_CRON_SECRET=old; }
});
