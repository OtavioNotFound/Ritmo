import test from 'node:test';
import assert from 'node:assert/strict';
import {createApiClient} from '../src/services/api.js';
test('cliente envia JSON, codifica IDs e usa token fornecido apenas em memória',async()=>{
 let received;
 const api=createApiClient({baseUrl:'https://example.test/api/v1/',token:'token-teste',fetchImpl:async(url,options)=>{received={url,options};return new Response(JSON.stringify({ok:true}),{headers:{'content-type':'application/json'}})}});
 await api.assignProcedure('a/b',['e1']);
 assert.equal(received.url,'https://example.test/api/v1/procedures/a%2Fb/assignments');
 assert.equal(received.options.headers.Authorization,'Bearer token-teste');
 assert.equal(received.options.method,'PUT');
 assert.deepEqual(JSON.parse(received.options.body),{employeeIds:['e1']});
});
test('falha HTTP preserva status da API',async()=>{
 const api=createApiClient({baseUrl:'https://example.test',fetchImpl:async()=>new Response('{"message":"Sem acesso"}',{status:403,headers:{'content-type':'application/json'}})});
 await assert.rejects(api.me(),err=>err.status===403&&err.message==='Sem acesso');
});
