import {defineConfig} from 'vite';
import {newsResponse} from './server/news.mjs';
const middleware=server=>{server.middlewares.use(async(req,res,next)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname!=='/api/news')return next();
 const result=await newsResponse(url.searchParams.get('field')||'tech');
 res.statusCode=result.status;res.setHeader('content-type','application/json');res.setHeader('cache-control','no-store');res.end(JSON.stringify(result.body));
});};
export default defineConfig({base:'./',plugins:[{name:'disha-news',configureServer:middleware,configurePreviewServer:middleware}]});
