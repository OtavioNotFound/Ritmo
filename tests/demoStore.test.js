import test from 'node:test';
import assert from 'node:assert/strict';
import {readDemo,saveDemo,clearDemo,DEMO_PREFIX,demoAccessCode,procedureAccess,serializeProcedures,validPlan,reviseProgress} from '../src/services/demoStore.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
test('preserva os dados simulados entre carregamentos e restaura os exemplos',()=>{
 const store=storage();const snapshot=[{id:'e-a',name:'Pessoa de teste'}];
 assert.equal(saveDemo('employees',snapshot,store),true);assert.deepEqual(readDemo('employees',[],store),snapshot);
 store.setItem('unrelated','keep');clearDemo(store);assert.deepEqual(readDemo('employees',[],store),[]);assert.equal(store.getItem('unrelated'),'keep');
});
test('dados corrompidos ou tipos inválidos retornam valores iniciais',()=>{
 const store=storage();store.setItem(DEMO_PREFIX+'requests','{');assert.deepEqual(readDemo('requests',[],store),[]);
 store.setItem(DEMO_PREFIX+'requests','"abc"');assert.deepEqual(readDemo('requests',[],store),[]);
 assert.equal(validPlan('unknown'),'pilot');
});
test('código individual e filtro de procedimentos respeitam publicação e atribuição',()=>{
 assert.equal(demoAccessCode({id:'e1'}),'RITMO26');
 assert.equal(demoAccessCode({id:'e2'}),'RITMO-E2');
 const list=[{id:'1',status:'Publicado',assigned:['e2']},{id:'2',status:'Rascunho',assigned:['e2']},{id:'3',status:'Publicado',assigned:['e1']}];
 assert.deepEqual(procedureAccess(list,'e2').map(p=>p.id),['1']);
});
test('mídias persistem por referência, não URL temporária',()=>{
 const result=serializeProcedures([{id:'1',steps:[{title:'Passo',mediaId:'xyz',mediaUrl:'blob:example'}]}]);
 assert.deepEqual(result,[{id:'1',steps:[{title:'Passo',mediaId:'xyz'}]}]);
});
test('mudança de instrução reinicia apenas o progresso do procedimento revisado',()=>{
 const progress={e1:{p1:2,p2:3},e2:{p1:1,p3:1}},before=[{title:'Um'}],after=[{title:'Dois'}];
 assert.deepEqual(reviseProgress(progress,before,after,'p1'),{e1:{p2:3},e2:{p3:1}});
 assert.equal(reviseProgress(progress,before,before,'p1'),progress);
});
