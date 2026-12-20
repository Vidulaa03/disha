import test from 'node:test';
import assert from 'node:assert/strict';
import {parseFeed,getNews} from './news.mjs';
const feed='<rss><channel><item><title>Design &amp; learning</title><link>https://example.org/article</link><pubDate>Thu, 17 Dec 2026 12:00:00 GMT</pubDate><source url="https://example.org">Example Publisher</source></item><item><title>Invalid</title><link>javascript:alert(1)</link></item></channel></rss>';
test('RSS extracts source/date/title and rejects dangerous link schemes',()=>{const result=parseFeed(feed);assert.equal(result.length,1);assert.equal(result[0].title,'Design & learning');assert.equal(result[0].source,'Example Publisher');assert.equal(result[0].date,'2026-12-17T12:00:00.000Z')});
test('news backend uses fixed provider and category query, with mock response',async()=>{const r=await getNews('design',async url=>{assert.equal(url.hostname,'news.google.com');assert.ok(url.searchParams.get('q').includes('design'));return {ok:true,text:async()=>feed}});assert.equal(r.items.length,1);assert.ok(r.fetchedAt)});
test('unknown feed refuses arbitrary URL',async()=>{await assert.rejects(getNews('https://example.org'),RangeError)});
