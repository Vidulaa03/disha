import {newsResponse} from '../../server/news.mjs';
export const handler=async event=>{
 const result=await newsResponse(event.queryStringParameters?.field||'tech');
 return {statusCode:result.status,headers:{'Content-Type':'application/json','Cache-Control':result.status===200?'public, max-age=300':'no-store'},body:JSON.stringify(result.body)};
};
