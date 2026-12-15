import OBR from '@owlbear-rodeo/sdk';
import {localChannel} from './local-channel.mjs';
const form=document.querySelector('form'),status=document.querySelector('[role=status]'),params=new URLSearchParams(location.search);let bus;
document.querySelector('[data-name]').textContent=params.get('name')||'Character';
const picker=form.elements.npcId,fields=form.querySelector('fieldset');
picker.onchange=()=>{fields.disabled=Boolean(picker.value);};
OBR.onReady(async()=>{bus=await localChannel(OBR,data=>{
 if(data?.type==='battle-choices-result'){
  const choices=data.choices.sort((a,b)=>a.name.localeCompare(b.name));
  for(const row of choices){
   const category=row.category==='companions'?'Companion':row.category==='bestiary'?'Bestiary':'NPC';
   picker.add(new Option(row.name+' · '+category,row.id));
  }
 }
 if(data?.type==='state')form.querySelector('button').disabled=!data.admin;if(data?.type==='result'&&data.error){status.textContent=data.error;form.querySelector('button').disabled=false;}});bus.send({type:'hello'});bus.send({type:'battle-choices'});});
form.onsubmit=event=>{event.preventDefault();if(!bus)return;const data=new FormData(form),stats=Object.fromEntries(['hp','mp','ac','initiative'].map(key=>[key,key==='hp'&&String(data.get(key)).trim()===''?null:Number(data.get(key))]));form.querySelector('button').disabled=true;status.textContent='';bus.send({type:'add',id:params.get('id'),...(picker.value?{npcId:picker.value}:{stats}),requestId:crypto.randomUUID()});};
window.addEventListener('pagehide',()=>bus?.close(),{once:true});
