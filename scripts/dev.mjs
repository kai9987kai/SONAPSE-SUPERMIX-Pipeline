import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../dist/server/index.js';

const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../drizzle/0000_workspace.sql',import.meta.url),'utf8'));
const env={DB:{prepare(sql){const q=db.prepare(sql);return {bind(...args){
  return {first:()=>q.get(...args),run:()=>({meta:q.run(...args)})};
}};}}};
const port=Number(process.env.PORT||3000);
createServer(async (req,res)=>{
  try{
    const headers=new Headers(req.headers);
    headers.set('oai-authenticated-user-id','dev');
    const request=new Request('http://'+req.headers.host+req.url,{
      method:req.method,headers,...(['GET','HEAD'].includes(req.method)?{}:{body:req,duplex:'half'})
    });
    const reply=await worker.fetch(request,env);
    res.writeHead(reply.status,Object.fromEntries(reply.headers));
    res.end(Buffer.from(await reply.arrayBuffer()));
  }catch{res.writeHead(500);res.end();}
}).listen(port,'0.0.0.0');
