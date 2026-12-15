// Only active players and explicitly managed companions are party members.
export const STATUS_LIMIT=40;
export const partyEligibleSql="(c.kind='player' OR (c.kind='npc' AND json_extract(d.data_json,'$.npcCategory')='companions'))";
export function countVisibleParty(db){
 return db.prepare("SELECT count(*) AS count FROM characters c JOIN character_details d ON d.character_id=c.id WHERE c.archived=0 AND "+partyEligibleSql+" AND json_extract(d.data_json,'$.owlbearStatusVisible')=1").get().count;
}
// Apply the setting atomically to every member, not just the loaded page.
export function setPartyVisibility(db,{partyTagId,visible}){
 if(typeof partyTagId!=='string'||typeof visible!=='boolean')throw Error('Invalid party visibility setting.');
 db.exec('BEGIN IMMEDIATE');
 try{
  if(!db.prepare("SELECT 1 FROM character_tags WHERE id=? AND kind='party'").get(partyTagId))throw Error('Party not found.');
  const rows=db.prepare("SELECT c.id,d.data_json FROM characters c JOIN character_tag_links l ON l.character_id=c.id LEFT JOIN character_details d ON d.character_id=c.id WHERE l.tag_id=? AND c.archived=0 AND "+partyEligibleSql).all(partyTagId);
  const members=rows.map(row=>({id:row.id,data:JSON.parse(row.data_json||'{}')}));
  const changes=members.filter(row=>(row.data.owlbearStatusVisible===true)!==visible);
  if(visible&&countVisibleParty(db)+changes.length>STATUS_LIMIT)throw Error('Choose up to '+STATUS_LIMIT+' characters for the Owlbear status overlay.');
  const save=db.prepare('INSERT INTO character_details(character_id,data_json) VALUES(?,?) ON CONFLICT(character_id) DO UPDATE SET data_json=excluded.data_json');
  const bump=db.prepare('UPDATE characters SET revision=revision+1,updated_at=? WHERE id=?');
  const now=new Date().toISOString();
  for(const row of changes){save.run(row.id,JSON.stringify({...row.data,owlbearStatusVisible:visible}));bump.run(now,row.id);}
  db.exec('COMMIT');
  return {partyTagId,visible,characterCount:members.length,changed:changes.length};
 }catch(error){db.exec('ROLLBACK');throw error;}
}
