import {domains, questions, aptitude, careers} from './data.js';
export function scoreInterests(answers) {
 const scores=Object.fromEntries(domains.map(([id])=>[id,0]));
 questions.forEach(([id],i)=>{ scores[id]+=Number(answers[i]??0); });
 return Object.entries(scores).sort((a,b)=>b[1]-a[1]);
}
export function recommend(answers) {
 const scores=Object.fromEntries(scoreInterests(answers));
 const max=Math.max(...Object.values(scores));
 // Equal maximum scores remain equal; never use aptitude to rule out paths.
 return max===0?[]:careers.map(c=>({...c,score:scores[c.domain]})).filter(c=>c.score>0).sort((a,b)=>b.score-a.score);
}
export function scoreAptitude(answers) {
 const scores={number:[0,0],logic:[0,0],verbal:[0,0],spatial:[0,0]};
 aptitude.forEach(([id,,,correct],i)=>{scores[id][1]++; if(answers[i]===correct)scores[id][0]++;});
 return scores;
}
export const feeRemaining=(fee,aid,other)=>Math.max(0,(Math.max(0,Number(fee)||0)+Math.max(0,Number(other)||0))-Math.max(0,Number(aid)||0));
