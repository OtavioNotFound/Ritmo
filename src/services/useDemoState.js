import {useEffect,useState} from 'react';
import {readDemo,saveDemo,serializeProcedures} from './demoStore.js';
export function useDemoState(key,initial,onFailure){
 const [value,setValue]=useState(()=>readDemo(key,initial));
 useEffect(()=>{
   const data=key==='procedures'?serializeProcedures(value):value;
   if(!saveDemo(key,data))onFailure?.();
 },[key,value,onFailure]);
 return [value,setValue];
}
