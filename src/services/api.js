// Adaptador para integração com o backend da equipe. O modo demo ainda usa demoStore.
// Nenhuma credencial real é coletada ou enviada pela demonstração.
const base=(import.meta.env?.VITE_API_URL||'').replace(/\/$/,'');
export function createApiClient({baseUrl=base,token,fetchImpl=globalThis.fetch}={}){
 const root=baseUrl.replace(/\/$/,'');
 const pathId=id=>encodeURIComponent(id);
 async function request(path,{method='GET',body,signal}={}){
   if(!root)throw new Error('Defina VITE_API_URL para utilizar a API.');
   const headers={Accept:'application/json'};
   if(token)headers.Authorization='Bearer '+token;
   if(body!==undefined&&!(body instanceof FormData))headers['Content-Type']='application/json';
   const response=await fetchImpl(root+path,{method,headers,signal,body:body instanceof FormData?body:body===undefined?undefined:JSON.stringify(body)});
   const type=response.headers.get('content-type')||'';
   const result=response.status===204?null:type.includes('application/json')?await response.json():await response.text();
   if(!response.ok){const error=new Error(result?.message||'Não foi possível completar a solicitação.');error.status=response.status;throw error}
   return result;
 }
 return {
   startRegistration:body=>request('/auth/register/start',{method:'POST',body}),
   startReset:email=>request('/auth/reset/start',{method:'POST',body:{email}}),
   completeAuthAction:body=>request('/auth/action/complete',{method:'POST',body}),
   inviteManager:body=>request('/company/invite',{method:'POST',body}),
   revokeManager:id=>request('/company/managers/'+pathId(id)+'/revoke',{method:'PATCH'}),
   listManagers:()=>request('/company/managers'),
   registerCompany:body=>request('/auth/company/register',{method:'POST',body}),
   signInBeta:credentials=>request('/auth/beta/login',{method:'POST',body:credentials}),
   signInCompany:credentials=>request('/auth/company/login',{method:'POST',body:credentials}),
   signInEmployee:credentials=>request('/auth/employee/login',{method:'POST',body:credentials}),
   signOut:()=>request('/auth/logout',{method:'POST'}),
   me:()=>request('/me'),
   reviewQueue:()=>request('/operations/review-queue'),
   procedureGovernance:id=>request('/procedures/'+pathId(id)+'/governance'),
   reviewProcedure:(id,body)=>request('/procedures/'+pathId(id)+'/review',{method:'POST',body}),
   procedureRevisions:id=>request('/procedures/'+pathId(id)+'/revisions'),
   listProcedures:()=>request('/procedures'),
   createProcedure:body=>request('/procedures',{method:'POST',body}),
   updateProcedure:(id,body)=>request('/procedures/'+pathId(id),{method:'PATCH',body}),
   assignProcedure:(id,employeeIds)=>request('/procedures/'+pathId(id)+'/assignments',{method:'PUT',body:{employeeIds}}),
   listEmployees:()=>request('/employees'),
   revokeEmployee:id=>request('/employees/'+pathId(id)+'/revoke',{method:'PATCH'}),
   rotateCode:id=>request('/employees/'+pathId(id)+'/access-code',{method:'POST'}),
   createEmployee:body=>request('/employees',{method:'POST',body}),
   listMyTasks:()=>request('/me/tasks'),
   setProgress:(id,completedSteps,versionId,confirmation={})=>request('/me/tasks/'+pathId(id)+'/progress',{method:'PUT',body:{completedSteps,versionId,...confirmation}}),
   setPreferences:body=>request('/me/preferences',{method:'PATCH',body}),
   requestHelp:body=>request('/help-requests',{method:'POST',body}),
   listHelpRequests:()=>request('/help-requests'),
   resolveHelp:(id,note)=>request('/help-requests/'+pathId(id)+'/resolve',{method:'POST',body:{note}}),
   listDocuments:()=>request('/documents'),
   createDocument:body=>request('/documents',{method:'POST',body}),
   updateDocument:(id,body)=>request('/documents/'+pathId(id),{method:'PUT',body}),
   documentVersions:id=>request('/documents/'+pathId(id)+'/versions'),
   listLearning:()=>request('/learning'),
   createLearning:body=>request('/learning',{method:'POST',body}),
   enrollLearning:(id,body)=>request('/learning/'+pathId(id)+'/enroll',{method:'POST',body}),
   completeLearning:(id,answers)=>request('/learning/'+pathId(id)+'/complete',{method:'POST',body:{answers}}),
   stepFeedback:(id,body)=>request('/me/tasks/'+pathId(id)+'/feedback',{method:'POST',body}),
   improvementSignals:()=>request('/operations/improvements'),
   operationsMetrics:()=>request('/operations/metrics'),
   listTeams:()=>request('/teams'),
   createTeam:body=>request('/teams',{method:'POST',body}),
   setTeamMembers:(id,employeeIds)=>request('/teams/'+pathId(id)+'/members',{method:'PUT',body:{employeeIds}}),
   assignTeam:(id,procedureId)=>request('/teams/'+pathId(id)+'/assign',{method:'POST',body:{procedureId}}),
   listQuestions:()=>request('/questions'),
   markQuestionInterest:id=>request('/questions/'+pathId(id)+'/interest',{method:'POST'}),
   askQuestion:question=>request('/questions',{method:'POST',body:{question}}),
   answerQuestion:(id,answer)=>request('/questions/'+pathId(id)+'/answer',{method:'PUT',body:{answer}}),
   askAssistant:(question,context={})=>request('/assistant',{method:'POST',body:{question,...context}}),
   getSubscription:()=>request('/subscription'),
   quoteSubscription:seats=>request('/subscription/quote',{method:'POST',body:{seats}}),
   createCheckout:planId=>request('/subscription/checkout',{method:'POST',body:{planId}}),
   getMedia:async id=>{const r=await fetchImpl(root+'/media/'+pathId(id),{headers:{Authorization:'Bearer '+token}});if(!r.ok)throw new Error('Mídia indisponível.');return r.blob()},
   uploadMedia:file=>{const data=new FormData();data.set('file',file);return request('/media',{method:'POST',body:data})}
 };
}
