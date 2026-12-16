import {createHash} from 'node:crypto';
import {sheetStats} from '../../src/features/sheet/model.mjs';
import {PARTY_MEMBER_SQL,STATUS_LIMIT} from './party-members.mjs';
export {STATUS_LIMIT} from './party-members.mjs';
// This is a deliberately small projection, never a full character or user profile.
export function characterPortrait(data){
 for(const key of ['portrait','portraitUrl','characterImage','image','img','avatar']){
  const value=data[key];
  if(typeof value==='string'&&value.length<=160000&&/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/]+={0,2}$/i.test(value))return value;
 }
 return '';
}
export function statusRoster(db){
 const rows=db.prepare(`SELECT c.id,c.name,c.kind,c.revision,d.data_json FROM characters c JOIN character_details d ON d.character_id=c.id WHERE c.archived=0 AND ${PARTY_MEMBER_SQL} AND json_extract(d.data_json,'$.owlbearStatusVisible')=1 ORDER BY lower(c.name),c.id LIMIT ?`).all(STATUS_LIMIT+1);
 if(rows.length>STATUS_LIMIT)throw Error('Choose up to '+STATUS_LIMIT+' characters for the Owlbear status overlay.');
 return rows.map(row=>{
  const data=JSON.parse(row.data_json),companion=row.kind==='npc',stats=companion?companionStatusStats(data):sheetStats(data),portrait=characterPortrait(data);
  return {id:row.id,name:row.name,revision:row.revision,...(companion?{companion:true}:{}),hp:stats.hp,hpMax:stats.hpMax,hpTemp:stats.hpTemp,mp:stats.mp,mpMax:stats.mpMax,ac:stats.ac,touch:stats.touch,flat:stats.flat,cmd:stats.cmd,portraitHash:portrait?createHash('sha256').update(portrait).digest('hex'):''};
 });
}

function companionStatusStats(data){
 const n=(value,fallback=0)=>Number.isFinite(value)?Math.max(-9999999,Math.min(9999999,value)):fallback;
 const ac=n(data.npcStats?.ac,10);
 return {hp:n(data.hp_curr),hpMax:Math.max(0,n(data.hp_max)),hpTemp:Math.max(0,n(data.hp_temp)),mp:Math.max(0,n(data.mp_curr)),mpMax:Math.max(0,n(data.mp_max)),ac,touch:n(data.npcStats?.touch,ac),flat:n(data.npcStats?.flat,ac),cmd:n(data.npcStats?.cmd,10)};
}
