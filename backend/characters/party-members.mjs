// Only player characters and explicitly categorized companions can be party members.
export const PARTY_MEMBER_SQL="(c.kind='player' OR (c.kind='npc' AND json_extract(d.data_json,'$.npcCategory')='companions'))";
export const STATUS_LIMIT=40;
export function partyGroupMembers(db,tagId){
 return db.prepare(`SELECT c.id,c.revision,json_extract(d.data_json,'$.owlbearStatusVisible') AS visible
 FROM character_tag_links l JOIN characters c ON c.id=l.character_id
 LEFT JOIN character_details d ON d.character_id=c.id
 JOIN character_tags t ON t.id=l.tag_id
 WHERE t.id=? AND t.kind='party' AND c.archived=0 AND ${PARTY_MEMBER_SQL} ORDER BY c.id`).all(tagId);
}
export function setPartyGroupVisibility(db,tagId,visible){
 if(typeof tagId!=='string'||typeof visible!=='boolean')throw Error('Choose a party and visibility.');
 db.exec('BEGIN IMMEDIATE');
 try{
  if(!db.prepare("SELECT 1 FROM character_tags WHERE id=? AND kind='party'").get(tagId))throw Error('Party not found.');
  const members=partyGroupMembers(db,tagId),changed=members.filter(row=>(row.visible===1)!==visible);
  if(visible){
   const count=db.prepare(`SELECT count(*) AS count FROM characters c JOIN character_details d ON d.character_id=c.id WHERE c.archived=0 AND ${PARTY_MEMBER_SQL} AND json_extract(d.data_json,'$.owlbearStatusVisible')=1`).get().count;
   if(count+changed.length>STATUS_LIMIT)throw Error('Choose up to '+STATUS_LIMIT+' characters for the Owlbear status overlay.');
  }
  const write=db.prepare("INSERT INTO character_details(character_id,data_json) VALUES(?,json_set('{}','$.owlbearStatusVisible',json(?))) ON CONFLICT(character_id) DO UPDATE SET data_json=json_set(data_json,'$.owlbearStatusVisible',json(?))");
  const revise=db.prepare('UPDATE characters SET revision=revision+1,updated_at=? WHERE id=?');
  const stamp=new Date().toISOString(),flag=String(visible);
  for(const row of changed){write.run(row.id,flag,flag);revise.run(stamp,row.id);}
  db.exec('COMMIT');
  return {characterCount:members.length,visibleCount:visible?members.length:0};
 }catch(error){db.exec('ROLLBACK');throw error;}
}
