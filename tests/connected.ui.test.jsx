import {test,expect,vi,afterEach} from 'vitest';
import {render,screen,fireEvent,waitFor,cleanup,within} from '@testing-library/react';
import React from 'react';
import {openDb} from '../server/db.js';
import {seedDemo} from '../server/seed.js';
import {createApp} from '../server/app.js';

afterEach(()=>{cleanup();vi.unstubAllEnvs()});
test('Interface conectada: colaborador conclui etapa e pede ajuda, gestor recebe e atende',async()=>{
 window.scrollTo=()=>{};
 window.matchMedia=()=>({matches:true,addEventListener(){},removeEventListener(){}});
 const db=await openDb({path:'memory://',schemaPath:'server/schema.sql'});await seedDemo(db);
 const server=createApp(db,{demo:true}).listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
 vi.stubEnv('VITE_API_URL','http://127.0.0.1:'+server.address().port+'/api/v1');
 try{
  const {ConnectedApp}=await import('../src/components/Connected.jsx');
  render(<ConnectedApp/>);
  async function enter(role){
   fireEvent.click(screen.getByRole('button',{name:role}));
   fireEvent.click(await screen.findByRole('button',{name:'Usar exemplo'}));
   fireEvent.click(screen.getByRole('button',{name:'Entrar',exact:true}));
   fireEvent.click(await screen.findByRole('button',{name:'Começar'}));
  }
  await enter(/Sou colaborador/);
  fireEvent.click(screen.getByRole('button',{name:'Continuar tarefa'}));
  fireEvent.click(screen.getByRole('button',{name:'Próxima etapa'}));
  await screen.findByText('Guarde a caixa na prateleira.',{selector:'h2'});
  fireEvent.click(screen.getAllByRole('button',{name:'Pedir ajuda',exact:true})[0]);
  fireEvent.click(screen.getByRole('button',{name:'Confirmar pedido'}));
  await screen.findByRole('heading',{name:'Pedido registrado'});
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button',{name:'Voltar'}));
  fireEvent.click(screen.getByRole('button',{name:'Concluir tarefa'}));
  await screen.findByRole('heading',{name:'Tarefa concluída!'});
  fireEvent.click(screen.getByRole('button',{name:'Trocar perfil da demonstração'}));
  await enter(/Sou da empresa/);
  fireEvent.click(screen.getByRole('button',{name:/^Solicitações\d*$/}));
  await waitFor(()=>expect(screen.getAllByText('Alex Martins').length).toBeGreaterThan(0));
  fireEvent.click(screen.getByRole('button',{name:'Abrir solicitação'}));
  fireEvent.change(screen.getByPlaceholderText('Ex.: A orientação foi realizada pessoalmente.'),{target:{value:'Apoio realizado.'}});
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button',{name:/resolver|resolvida/i}));
  await waitFor(async()=>expect((await db.query('SELECT resolved FROM help_requests')).rows[0].resolved).toBe(true));
  expect((await db.query('SELECT completed_steps FROM progress WHERE employee_id=$1 AND procedure_id=$2',['e1','p1'])).rows[0].completed_steps).toBe(3);
  expect((await db.query('SELECT employee_id FROM help_requests')).rows[0].employee_id).toBe('e1');
  fireEvent.click(screen.getByRole('button',{name:'Visão geral',exact:true}));
  fireEvent.click(screen.getByRole('button',{name:'Novo procedimento'}));
  fireEvent.change(screen.getByLabelText('Nome do procedimento'),{target:{value:'Procedimento conectado'}});
  fireEvent.change(screen.getByLabelText('Instrução principal'),{target:{value:'Abra o material.'}});
  fireEvent.click(screen.getByRole('button',{name:'Publicar procedimento'}));
  await screen.findByText('Procedimento publicado.');
  fireEvent.click(screen.getByRole('button',{name:'Atribuir Procedimento conectado'}));
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('checkbox',{name:/Alex Martins/}));
  fireEvent.click(screen.getByRole('button',{name:'Salvar atribuições'}));
  await screen.findByText('Atribuições atualizadas.');
  fireEvent.click(screen.getByRole('button',{name:'Trocar perfil da demonstração'}));
  await enter(/Sou colaborador/);
  expect(screen.getAllByText('Procedimento conectado').length).toBeGreaterThan(0);
 }finally{cleanup();await new Promise(r=>server.close(r));await db.close()}
},20000);
