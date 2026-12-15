import {npcStatLabels,npcTextLabels,npcStatGroups,npcTextGroups} from '../characters/npc-stat-block.mjs';
import {npcTagForData} from '../characters/npc-library.mjs';
import {abilityGroup,abilityLayout} from './ability-groups.mjs';
import {actionType} from './entry-options.mjs';
import {themes} from '../site-themes.mjs';
import {accountEditor} from '../../account/view.mjs';
import {isLimitBreak,limitBreakState} from './limit-breaks.mjs';
import {renderCategoryTiles,inventoryCategoryCounts,visibleInventoryCategory} from './item-categories.mjs';
import {entryCalculations,damageExpression,diceTerms,maximumSpellLevel} from './calculations.mjs';
import {ITEM_TAG_OPTIONS,SHOP_ITEM_CATEGORY_GROUPS,LEGACY_ITEM_GROUPS,itemCategoryForItem,itemCategorySymbol} from './item-categories.mjs';
import {skillBudget} from './skill-budget.mjs';
import {spellLevel as levelOf,weaponDamageFormulas} from './calculations.mjs';
import {sheetSkills,skillSupportsSpecialization,skillRequiresTraining,skillCanRoll,skillDisplayName,isRetiredCraftSkill} from './skills.mjs';

import {abilities,number,signed,sheetStats,skillTotal,weaponAttack,weaponAttackParts,attackTypes,abilityCheckBonus} from './model.mjs';
import {formatSheetText,safeSheetLink} from './rich-text.mjs';
import {characterClasses,totalClassLevel} from '../characters/ffd20.mjs';
import {renderEquipment} from './equipment.mjs';
import {inventoryItemValue} from './inventory-fields.mjs';
import {isWeaponInventoryItem,ammoStock,weaponKind} from './weapon-inventory.mjs';
export const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const e=escape;
export const sections=[['favorites','Favorites'],['overview','Character'],['combat','Combat'],['skills','Skills'],['items','Inventory'],['abilities','Abilities'],['spells','Spells'],['notes','Notes']];
export const abilityTabs=['activeAbilities','passiveAbilities','racialAbilities','feats'];
const svg=paths=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
export const icons={
 use:'<span class="cs-d20-symbol" aria-hidden="true"></span>',
 moon:svg('<path d="M20.5 13A9 9 0 0 1 11 3.5 9 9 0 1 0 20.5 13Z"/>'),
 levelUp:'<span class="cs-level-up-icon" aria-hidden="true"></span>',
 trash:svg('<path d="M4 7h16M9 7V4h6v3m3 0-1 14H7L6 7m4 4v6m4-6v6"/>'),
 dice:'<span class="cs-d20-symbol" aria-hidden="true"></span>',
 favorites:svg('<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>'),
 overview:svg('<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'),
 sword:svg('<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6m-3 3 4 4m-1 1 2-2"/>'),
 combat:svg('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>'),
 shield:svg('<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/>'),
 activeAbilities:svg('<path d="m13 2-9 12h7l-1 8 10-12h-7Z"/>'),
 passiveAbilities:svg('<path d="M20 3C8 3 3 9 5 15c2 6 13 6 15-12ZM4 21 15 9"/>'),
 racialAbilities:svg('<path d="M7 3c0 8 10 10 10 18M17 3c0 8-10 10-10 18M7 4h10M8 8h8M8 16h8M7 20h10"/>'),
 feats:svg('<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>'),
 skills:svg('<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r=".8"/><circle cx="16" cy="8" r=".8"/><circle cx="12" cy="12" r=".8"/><circle cx="8" cy="16" r=".8"/><circle cx="16" cy="16" r=".8"/>'),
 items:svg('<path d="M8 5V3h8v2M5 10a7 7 0 0 1 14 0v10H5Z"/><rect x="8" y="13" width="8" height="5" rx="1"/><path d="M3 11v7m18-7v7M9 9h6"/>'),
 notes:svg('<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4M3 12h4M3 17h4M10 8h6m-6 4h6m-6 4h4"/>'),
 recovery:svg('<path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.542-.94 3.308.826 2.368 2.368a1.724 1.724 0 0 0 1.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.542-.826 3.308-2.368 2.368a1.724 1.724 0 0 0-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.542.94-3.308-.826-2.368-2.368a1.724 1.724 0 0 0-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.542.826-3.308 2.368-2.368a1.724 1.724 0 0 0 2.573-1.066Z"/><circle cx="12" cy="12" r="3"/>'),
 discord:svg('<path d="M8 5 5 6c-2 3-3 7-3 11l5 2 1-2m8-12 3 1c2 3 3 7 3 11l-5 2-1-2M7 7c3-1 7-1 10 0M6 16c4 2 8 2 12 0"/><ellipse cx="8.5" cy="12" rx="1" ry="1.5"/><ellipse cx="15.5" cy="12" rx="1" ry="1.5"/>'),
 edit:svg('<path d="m16 5 3 3M4 20l4.5-1L19 8a2.12 2.12 0 0 0-3-3L5.5 15.5Z"/>'),
 external:svg('<path d="M14 4h6v6m0-6-9 9"/><path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5"/>')
};
const fightSections=['combat','abilities','spells'];
export const titles={npcSkills:'Skills',items:'Items',weapons:'Weapons',spells:'Spells',activeAbilities:'Active',passiveAbilities:'Passive',racialAbilities:'Racial',feats:'Feats',skills:'Skills'};
const abilityTabCount=(d,key)=>{const normal=(Array.isArray(d[key])?d[key]:[]).filter(row=>!isLimitBreak(row)).length;return key==='activeAbilities'?normal+abilityTabs.reduce((n,tab)=>n+(Array.isArray(d[tab])?d[tab]:[]).filter(isLimitBreak).length,0):normal;};
const edit=(group,label='Edit')=>`<button class="cs-icon" type="button" data-edit-stats="${group}" aria-label="Edit ${e(label)}" title="Edit ${e(label)}">✎</button>`;
const boxKey=title=>title.toLowerCase().replaceAll(' ','-');
const boxStar=(key,d)=>`<button type="button" class="cs-favorite" data-box-favorite="${key}" aria-label="Favorite ${key.replaceAll('-',' ')}" aria-pressed="${(d.favorite_boxes||[]).includes(key)}">${icons.favorites}</button>`;
const baseCard=(title,content,action='')=>`<section class="cs-card${title==='Base'?' cs-base':''}"><div class="cs-card-title"><h2>${title}</h2>${action}</div>${content}</section>`;
const metric=(label,value,{roll=false}={})=>`<div class="cs-metric-wrap"><${roll?'button type="button" data-roll="'+e(label)+'" data-bonus="'+number(value)+'"':'div'} class="cs-metric${label==='Initiative'?' cs-metric-initiative':''}"><span>${label}</span><strong>${roll?signed(value):e(value)}</strong></${roll?'button':'div'}><button class="cs-formula-button" type="button" data-formula="${e(label)}" aria-label="Show ${e(label)} calculation">ⓘ</button></div>`;
export function renderSheetFrame(character,section='overview',{admin=false,compact=false,ability='activeAbilities',combatView='defense',itemView='inventory',itemTag='All',spellLevel='all',weaponView='Weapon',showStars=false,discordEnabled=true,notesTab='personal',owlbear=false}={}){
 const npc=character.kind==='npc';
 const d=character.data||{},classes=characterClasses(d).filter(c=>c.name),total=totalClassLevel(classes)||number(d.character_level||d.level),portrait=typeof d.portrait==='string'&&/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/i.test(d.portrait)&&d.portrait.length<=160000?d.portrait:'';
 const npcTag=npc?npcTagForData(d):null,companion=npcTag==='companion';
 return `<div class="cs-sheet ${showStars?'':'cs-star-controls-off'}${d.sheet_background_enabled&&portrait?' cs-has-background':''}" data-sheet>${d.sheet_background_enabled&&portrait?'<img class="cs-sheet-backdrop" src="'+e(portrait)+'" alt="" aria-hidden="true">':''}
<div class="cs-titlebar">
<div class="cs-identity"><label class="cs-portrait-trigger" title="Change portrait"><span class="cs-portrait-visual">${portrait?'<img class="cs-portrait" src="'+e(portrait)+'" alt="Character portrait">':icons.overview}</span><span class="cs-portrait-change" aria-hidden="true">Change</span><input type="file" data-sheet-portrait accept="image/jpeg,image/png,image/webp" aria-label="Change character portrait"></label><div><span class="cs-kicker">${npc?(companion?'Companion':npcTag==='bestiary'?'Bestiary':'NPC'):e(d.race||'Character')+' · Total level '+(total||'—')}</span><div class="cs-name-row"><h1>${e(character.name)}</h1>${d.manualCharacter===true?'<button class="cs-icon cs-rename-character" type="button" data-rename-character aria-label="Rename character" title="Rename character">'+icons.edit+'</button>':''}</div><p class="cs-classline">${classes.map((c,i)=>'<span title="Class '+(i+1)+' Lv">'+e(c.name)+' '+e(c.level)+(c.archetype?' · '+e(c.archetype):'')+'</span>').join(' / ')}</p></div></div>
<div class="cs-quick-tools cs-roll-tools"><button class="cs-icon" type="button" data-toggle-stars aria-label="${showStars?'Hide':'Show'} favorite controls" aria-pressed="${showStars}" title="Favorite controls">${icons.favorites}</button>${npc?'':'<button class="cs-icon" type="button" data-open-rest aria-label="Rest" title="Rest">'+icons.moon+'</button>'}${!compact&&(owlbear||!npc&&(character.owned!==false||admin))?'<button class="cs-icon cs-sheet-tab-add" type="button" data-add-sheet aria-label="Open another character sheet" title="Open another character sheet">+</button>':''}${!compact?'<a class="cs-icon" data-sheet-popout aria-label="Open standalone character sheet window" title="Pop out character sheet (separate window)" href="sheet.html?characterId='+encodeURIComponent(character.id)+'&compact=1" target="_blank" rel="noopener noreferrer">'+icons.external+'</a>':''}</div>
<div class="cs-settings"><button type="button" class="cs-icon cs-settings-trigger" data-recovery-menu aria-label="Main settings" title="Main settings" aria-expanded="false" aria-controls="cs-recovery-panel">${icons.recovery}</button>
<div class="cs-recovery-panel" id="cs-recovery-panel" data-recovery-panel hidden><div class="cs-settings-tabs" role="tablist" aria-label="Settings"><button type="button" role="tab" aria-selected="true" data-setting-tab="main">Main</button><button type="button" role="tab" aria-selected="false" data-setting-tab="theme">Theme</button><button type="button" role="tab" aria-selected="false" data-setting-tab="site">Site</button></div>
<div data-settings-main><label class="cs-settings-toggle"><span>Discord rolls</span><input type="checkbox" role="switch" data-discord-rolls aria-label="Send rolls to Discord" ${discordEnabled?'checked':''}></label><label class="cs-settings-toggle cs-discord-stats-toggle"><span>Show roll calculations in Discord</span><input type="checkbox" role="switch" data-setting-discord-stats aria-label="Include numeric roll results in Discord messages"></label><label class="cs-settings-toggle"><span>Portrait background</span><input type="checkbox" role="switch" data-sheet-background aria-label="Use portrait as sheet background" ${d.sheet_background_enabled?'checked':''} ${portrait?'':'disabled'}></label>${npc?'':'<a href="create-identity.html?characterId='+encodeURIComponent(character.id)+'" class="cs-settings-action">'+icons.edit+' Edit character</a>'}${!npc&&total<20?'<button class="cs-settings-action" type="button" data-level-up="'+e(character.id)+'">'+icons.levelUp+' Level up</button>':''}</div>
<div data-settings-theme hidden><section class="cs-theme-group"><h3>Dice</h3><button type="button" class="cs-settings-action" data-open-dice-themes>Customize dice</button><label class="cs-settings-toggle"><span>3D dice animation</span><input type="checkbox" role="switch" data-setting-dice-popup></label></section><section class="cs-theme-group"><h3>Critical rolls</h3><label class="cs-settings-toggle"><span>Natural 20 animation</span><input type="checkbox" role="switch" data-dice-option="nat20Effects"></label><label class="cs-settings-toggle"><span>Natural 1 animation</span><input type="checkbox" role="switch" data-dice-option="nat1Effects"></label><label class="cs-settings-toggle"><span>Sound</span><input type="checkbox" role="switch" data-dice-option="critSound"></label><label class="cs-volume"><span>Volume <output data-volume-label>90%</output></span><input aria-label="Critical effect volume" type="range" min="0" max="1" step=".05" data-dice-option="volume"></label><div class="cs-critical-tests"><button type="button" data-preview-critical="20">Roll Nat 20</button><button type="button" data-preview-critical="1">Roll Nat 1</button></div></section><section class="cs-theme-group"><h3>Notes</h3><label class="cs-settings-toggle"><span>Electric border</span><input type="checkbox" role="switch" data-setting-notes-electric></label></section><section class="cs-theme-group"><h3>Site theme</h3><div class="cs-theme-circles" role="group" aria-label="Site theme">${Object.entries(themes).map(([key,t])=>'<button type="button" class="cs-theme-circle" data-sheet-theme="'+key+'" title="'+t.name+'" aria-label="'+t.name+' theme" aria-pressed="false"><span class="theme-swatch theme-'+key+'"></span><span>'+t.name+'</span></button>').join('')}</div></section><p data-dice-settings-status role="status"></p></div>
<div data-settings-site hidden><p role="status" data-site-settings-status></p>${accountEditor({sheet:true})}<button type="button" class="cs-settings-action cs-delete-character cs-hold-button" data-delete-character aria-label="Hold to delete character"><span class="cs-hold-fill" aria-hidden="true"></span>${icons.trash} <span>Hold to delete character</span></button></div></div></div>
</div>
 <div class="cs-syncbar"><span class="cs-sync-dot" aria-hidden="true"></span><span role="status" data-sheet-status>Synced${admin?' · Admin':''}</span><button type="button" class="cs-text-button" data-sheet-copy-draft hidden>Copy unsaved edit</button><button type="button" class="cs-text-button" data-sheet-refresh hidden>Load latest</button></div>
 ${npc?'':` <nav class="cs-tabs" aria-label="Character sheet">${[['favorites','Favorites'],['overview','Character'],['combat','Combat'],['skills','Skills'],['items','Inventory'],['notes','Notes']].map(([key,title])=>`<button type="button" data-sheet-tab="${key}" aria-pressed="${key==='combat'?fightSections.includes(section):section===key}" aria-label="${key==='combat'?'Combat, abilities and spells':title}" title="${title}">${icons[key]}<span>${title}</span></button>`).join('')}</nav>
 ${owlbear?'<label class="cs-owlbear-section-slider"><span>Section <output data-owlbear-nav-label>'+({favorites:'Favorites',overview:'Character',combat:'Combat',abilities:'Combat',spells:'Combat',skills:'Skills',items:'Inventory',notes:'Notes'}[section]||'Character')+'</output></span><input type="range" data-owlbear-section-slider min="0" max="5" step="1" value="'+Math.max(0,['favorites','overview','combat','skills','items','notes'].indexOf(fightSections.includes(section)?'combat':section))+'" aria-label="Navigate sheet sections; slide to Notes"></label>':''}
  ${fightSections.includes(section)?'<nav class="cs-tabs cs-subtabs" aria-label="Combat sections">'+fightSections.map(key=>'<button type="button" data-sheet-tab="'+key+'" aria-pressed="'+(section===key)+'">'+({combat:'Combat',abilities:'Abilities',spells:'Spells'}[key])+'</button>').join('')+'</nav>':''}
 ${section==='items'?'<nav class="cs-tabs cs-subtabs cs-item-tabs" aria-label="Item sections">'+[['inventory','Inventory',icons.items],['equip','Equip',icons.shield]].map(([id,label,icon])=>'<button type="button" data-item-view="'+id+'" aria-pressed="'+(itemView===id)+'" aria-label="'+label+'" title="'+label+'">'+icon+'</button>').join('')+'</nav>':''}
 ${section==='abilities'?'<nav class="cs-ability-wheel" aria-label="Ability categories">'+abilityTabs.map(key=>'<button type="button" data-ability-category="'+key+'" aria-pressed="'+(ability===key)+'">'+icons[key]+'<span>'+titles[key]+'</span><small>'+abilityTabCount(d,key)+'</small></button>').join('')+'</nav>':''}
`}
<div data-sheet-panel>${npc?renderNpcSheet(character.data,{companion}):renderSection(character,section,{ability,combatView,itemView,itemTag,spellLevel,weaponView,notesTab})}</div><div class="cs-roll-result" role="status" data-roll-result hidden></div>
 <dialog class="cs-dialog cs-rename-dialog" data-rename-dialog aria-labelledby="cs-rename-title"><form data-rename-form><h2 id="cs-rename-title">Rename character</h2><label class="cs-field"><span>Character name</span><input type="text" name="charName" maxlength="80" required autocomplete="off" value="${e(character.name)}"></label><p role="status" data-rename-status></p><div class="cs-dialog-actions"><button class="button" type="button" data-rename-cancel>Cancel</button><button class="button primary" type="submit">Save name</button></div></form></dialog>
  <dialog class="cs-dialog" data-sheet-dialog aria-labelledby="cs-dialog-title"><div class="cs-sheet-dialog-scroll"><form data-sheet-form><div class="cs-card-title cs-editor-heading"><h2 id="cs-dialog-title"></h2><button type="button" class="button cs-editor-premade" data-editor-premade hidden>Add Premade</button><button type="button" class="cs-icon" data-dialog-close aria-label="Close">×</button></div><div data-dialog-fields></div><p role="status" data-dialog-status></p><div class="cs-dialog-actions"><button class="button" type="button" data-dialog-close>Cancel</button><button class="button primary" type="submit">Save</button></div></form></div></dialog>
 <dialog class="cs-dialog cs-equipment-dialog" data-equipment-dialog aria-label="Choose item"><div class="cs-equip-picker-toolbar"><label class="sr-only" for="cs-equip-search">Search items</label><input id="cs-equip-search" type="search" data-equip-search placeholder="Search items…" autocomplete="off"><button type="button" class="cs-icon cs-equip-unequip" data-equip-unequip aria-label="Unequip item" title="Unequip" hidden><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg></button><button type="button" class="cs-icon" data-equipment-close aria-label="Close equipment picker">×</button></div><label class="cs-checkbox cs-equip-override"><input type="checkbox" data-equip-allow-any><span>Show all items (manual slot override)</span></label><div class="cs-equip-choices" data-equip-choices></div><p class="cs-equip-error" role="status" data-equip-status></p></dialog>
 <dialog class="cs-dialog cs-entry-popup cs-star-border" data-entry-popup aria-labelledby="cs-entry-popup-title"><div class="cs-entry-popup-scroll"><div class="cs-card-title"><h2 id="cs-entry-popup-title"></h2><button type="button" class="cs-icon" data-entry-popup-close aria-label="Close details">×</button></div><div data-entry-popup-content></div></div></dialog>
 <dialog class="cs-dialog cs-item-description-dialog cs-star-border" data-item-description-dialog aria-labelledby="cs-item-description-title"><div class="cs-item-description-scroll"><div class="cs-card-title"><h2 id="cs-item-description-title" data-item-description-title></h2><button type="button" class="cs-icon" data-item-description-close aria-label="Close item description">×</button></div><div class="cs-item-summary" aria-label="Item quantity and amount"><div class="cs-item-summary-value"><span>Qty</span><strong data-item-qty></strong></div><div class="cs-item-summary-value"><span>Amount <small>(cost)</small></span><strong data-item-amount></strong></div></div><div class="cs-inventory-item-facts" data-item-details></div><div class="cs-prose" data-item-description-text></div><div class="cs-inventory-item-special" data-item-special hidden></div><div class="cs-item-popup-actions"><button type="button" class="cs-item-popup-favorite" data-item-popup-favorite>Favorite</button><button type="button" class="button" data-item-popup-edit>Edit item</button><button type="button" class="button cs-item-popup-remove" data-item-popup-remove>Remove</button></div></div></dialog></div>`;
}
export function renderSpeedDetails(data={}){
 const stats=sheetStats(data),land=stats.speed,enc=stats.encumbrance;
 const items=[['Land',land],['Burrow',data.speed_burrow],['Climb',data.speed_climb],['Fly',data.speed_fly],['Swim',data.speed_swim],['Base land',stats.baseSpeed],['After armor / load',enc.constrainedSpeed],['Speed Mod',enc.speedMod]];
 const value=v=>Number.isFinite(Number(v))&&Number(v)>0?e(Number(v)+' ft'):'—';
 return '<dl class="cs-speed-list">'+items.map(([label,v])=>'<div><dt>'+e(label)+'</dt><dd>'+((label==='Land'||label==='Base land')?e(v+' ft'):(label==='Speed Mod')?e((Number(v)>=0?'+':'')+Number(v)+' ft'):value(v))+'</dd></div>').join('')+'</dl>'+(enc.speedCapReasons.length?'<p class="cs-speed-warning-details">Restricted by '+e(enc.speedCapReasons.join(' and '))+'. Armor allows '+e(enc.armorSpeed)+' ft; load allows '+e(enc.loadSpeed)+' ft before Speed Mod.</p>':'')+(enc.load==='over'?'<p class="cs-speed-warning-details">'+(enc.loadSpeed>0?'Over maximum: stagger up to 5 ft as a full-round action.':'Over twice maximum load: cannot carry this weight while moving.')+' No running.</p>':'');
}
function capacityTile(enc){
 const num=v=>e(Number(v.toFixed(2)).toLocaleString(undefined,{maximumFractionDigits:2}));
 const thresholds='Light: up to '+num(enc.lightMax)+' lb; Medium: above '+num(enc.lightMax)+' through '+num(enc.mediumMax)+' lb; Heavy: above '+num(enc.mediumMax)+' through '+num(enc.maximum)+' lb.';
 const details=thresholds+' Strength '+enc.strength+', '+enc.size+' '+enc.bodyType+'. Modifier '+(enc.capacityModifier>=0?'+':'')+num(enc.capacityModifier)+' lb. Lift overhead '+num(enc.liftOverhead)+' lb, lift from ground '+num(enc.liftGround)+' lb, push/drag '+num(enc.pushDrag)+' lb. Effective armor check penalty '+enc.checkPenalty+'; max DEX bonus to AC '+(Number.isFinite(enc.maxDex)?'+'+enc.maxDex:'unrestricted')+', run ×'+enc.runMultiplier+'.';
 const help=e(details),max=Math.max(enc.maximum,1);
 return '<div class="cs-currency-metric cs-capacity-metric" data-load="'+enc.load+'" title="'+help+'">'+
 '<span>Capacity</span>'+
 '<button type="button" class="cs-capacity-value" data-edit-stats="capacity" aria-label="Capacity: '+num(enc.weight)+' of '+num(enc.maximum)+' pounds. Edit capacity modifiers and body type" title="Edit capacity modifiers"><strong>'+num(enc.weight)+'</strong><span>/</span><strong>'+num(enc.maximum)+'</strong><small>lb</small></button>'+
 '<meter class="cs-capacity-meter" min="0" max="'+max+'" low="'+enc.lightMax+'" high="'+enc.mediumMax+'" optimum="0" value="'+Math.min(enc.weight,max)+'" title="'+e(thresholds)+'" aria-label="Carried weight: '+enc.label+' load">'+num(enc.weight)+' / '+num(enc.maximum)+'</meter>'+

 '<small class="cs-capacity-state sr-only" aria-live="polite">'+enc.label+' · '+(enc.load==='over'?num(enc.overBy)+' lb over':num(enc.remaining)+' lb remaining')+'</small></div>';
}
export function renderSection(character,section,{ability='activeAbilities',combatView='defense',itemView='inventory',itemTag='All',spellLevel='all',weaponView='Weapon',onlyBoxes=null,notesTab='personal'}={}){
 const d=character.data||{},s=sheetStats(d);const card=(title,content,action='')=>onlyBoxes&&!onlyBoxes.includes(boxKey(title))?'':baseCard(title,content,boxStar(boxKey(title),d)+action);
 if(section==='overview'){
  const scoreCards=abilities.map(a=>{
    const limited=a==='dex'&&s.dexAcModifier<s.mods.dex,mod=s.mods[a],acMod=s.dexAcModifier;
    const check=abilityCheckBonus(d,a),penalty=a==='dex'?s.encumbrance.checkPenalty:0;
    const tip=limited||penalty?'DEX '+signed(mod)+' · Check '+signed(check)+' · AC '+signed(acMod)+(penalty?' · Skill penalty '+signed(penalty):''):'';
    return `<button class="cs-score${limited?' cs-score-encumbered':''}" type="button" data-roll="${a.toUpperCase()} check" data-bonus="${check}"${tip?' title="'+e(tip)+'"':''}><span>${a.toUpperCase()}</span><strong>${d[a]===undefined||d[a]===''?'—':e(d[a])}</strong><small>${signed(check)}</small>${limited?'<span class="cs-score-ac-cap" title="'+e(tip)+'">AC '+signed(acMod)+'</span><span class="cs-score-load-info" aria-label="'+e(tip)+'" title="'+e(tip)+'">ⓘ</span>':''}</button>`;
   }).join('');
  return `<div class="cs-grid">${card('Ability scores','<div class="cs-scores">'+scoreCards+'</div>',edit('abilities','ability scores'))}${card('Identity','<dl class="cs-pairs">'+[['Alignment',d.alignment],...(d.racialIdentity?.type?[['Type',[d.racialIdentity.type,...(d.racialIdentity.subtypes||[])].join(' · ')]]:[]),['Size',d.size_category||d.size||'Medium'],['Speed',s.speed+' ft'],['Languages',d.languages],['Senses',d.senses]].map(([k,v])=>'<div><dt>'+(k==='Speed'?'<button type="button" class="cs-speed-details-trigger" data-speed-details title="View all movement speeds" aria-label="View all movement speeds">Speed</button>':k)+'</dt><dd'+(k==='Speed'&&s.encumbrance.speedCapReasons.length?' class="cs-speed-capped" title="'+e('Speed restricted by '+s.encumbrance.speedCapReasons.join(' and ')+'. Base '+s.baseSpeed+' ft, restricted '+s.encumbrance.constrainedSpeed+' ft, Speed Mod '+s.encumbrance.speedMod+' ft.')+'"':'')+'>'+e(v||'—')+(k==='Speed'&&s.encumbrance.speedCapReasons.length?'<span class="cs-speed-cap-info" aria-label="Speed reduced by '+e(s.encumbrance.speedCapReasons.join(' and '))+'" title="Speed reduced by '+e(s.encumbrance.speedCapReasons.join(' and '))+'">ⓘ</span>':'')+'</dd></div>').join('')+'</dl>',edit('identity','identity details'))}${card('Proficiencies','<p class="cs-prose">'+e(d.proficiencies||'—')+'</p><h3>Favored class options</h3><p class="cs-prose">'+e(d.favored_class_options||'No race/class option recorded.')+'</p>',edit('proficiencies','proficiencies'))}${card('Bio','<p class="cs-prose">'+e(d.bio||'No bio yet.')+'</p>','<a class="cs-text-button" href="create-identity.html?characterId='+encodeURIComponent(character.id)+'">Edit</a>')}</div>`;
 }
 if(section==='favorites'){
  const groups=['items','weapons','activeAbilities','passiveAbilities','racialAbilities','feats','spells'].map(key=>{const entries=(Array.isArray(d[key])?d[key]:[]).map((row,index)=>({row,index})).filter(({row})=>row.favorite===true&&!isLimitBreak(row));return entries.length?'<section class="cs-collection"><h2>'+titles[key]+'</h2><div class="cs-entry-list">'+entries.map(({row,index})=>entry(key,row,index,d)).join('')+'</div></section>':'';}).join('');
  const boxes=d.favorite_boxes||[];const extra=(boxes.some(k=>['ability-scores','identity','proficiencies','bio'].includes(k))?renderSection(character,'overview',{onlyBoxes:boxes}):'')+['skills','inventory','equipment','notes'].filter(k=>boxes.includes(k)).map(k=>renderSection(character,k==='inventory'||k==='equipment'?'items':k,{itemView:k==='inventory'?'inventory':'equip'})).join('')+(boxes.includes('offense')?card('Offense','<div class="cs-metrics">'+[['Initiative',s.initiative],['Melee',s.melee],['Ranged',s.ranged],['Touch attack',s.touchAttack],['Ranged touch',s.rangedTouch],['CMB',s.cmb]].map(([k,v])=>metric(k,v,{roll:true})).join('')+'</div>'+collectionBlock('weapons',d,'',{weaponView})):'')+(boxes.includes('defense')?card('Defense','<div class="cs-metrics">'+[['AC',s.ac],['Touch',s.touch],['Flat-footed',s.flat],['CMD',s.cmd]].map(([k,v])=>metric(k,v)).join('')+'</div>'):'')+(boxes.includes('saving-throws')?card('Saving throws','<div class="cs-metrics">'+metric('Fortitude',s.fort,{roll:true})+metric('Reflex',s.ref,{roll:true})+metric('Will',s.will,{roll:true})+'</div>'):'')+(boxes.includes('resistances')?card('Resistances','<p class="cs-prose">'+e(d.resistances||'—')+'</p>'):'');
  const skillFavorites=sheetSkills(d).map((row,index)=>({row,index})).filter(({row})=>row.favorite&&!isRetiredCraftSkill(row)).map(({row,index})=>skillRow(row,index,d,{favoriteOnly:true})).join('');
  const resources=[...(d.hp_favorite?[resource('HP',s.hp,s.hpMax,'hp_curr',s.hpTemp,true)]:[]),...(d.mp_favorite?[resource('MP',s.mp,s.mpMax,'mp_curr',undefined,true)]:[])].join('');
  return '<div class="cs-favorites-view"><h2>Favorites</h2>'+(resources?'<div class="cs-resources">'+resources+'</div>':'')+extra+skillFavorites+(groups||(!resources&&!extra&&!skillFavorites?'<p class="cs-caption">Star HP, MP, a weapon, spell or ability to keep it here.</p>':''))+'</div>';
 }
 if(section==='combat')return `<div class="cs-resources">${resource('HP',s.hp,s.hpMax,'hp_curr',s.hpTemp,d.hp_favorite)}${resource('MP',s.mp,s.mpMax,'mp_curr',undefined,d.mp_favorite)}</div>
 <section class="cs-card cs-battle-block" aria-label="Combat statistics">
 <div class="cs-combat-summary">
 <button type="button" class="cs-combat-tile" data-roll="Initiative" data-bonus="${s.initiative}" aria-label="Roll initiative ${signed(s.initiative)}"><span class="cs-combat-label">Initiative</span><strong>${signed(s.initiative)}</strong></button>
 <button type="button" class="cs-combat-tile cs-attack-tile" data-combat-details="attack" aria-label="Attack rolls" title="Attack rolls">${icons.sword}<span class="sr-only">Attack rolls</span></button>
 <button type="button" class="cs-combat-tile cs-ac-tile" data-combat-details="defense" aria-label="Armor class ${s.ac}; show defenses" title="Armor class and defenses"><svg class="cs-ac-outline" viewBox="0 0 100 116" aria-hidden="true"><path d="M50 4 92 19v35c0 27-42 57-42 57S8 81 8 54V19Z"/></svg><span class="cs-combat-label">AC</span><strong>${s.ac}</strong></button>
 </div>
 ${collectionBlock('weapons',d,'',{weaponView})}
 </section><div class="cs-grid cs-battle-bottom">${card('Saving throws','<div class="cs-metrics">'+metric('Fortitude',s.fort,{roll:true})+metric('Reflex',s.ref,{roll:true})+metric('Will',s.will,{roll:true})+'</div>',edit('saves','saving throws'))}${card('Resistances','<p class="cs-prose">'+e(d.resistances||'—')+'</p>',edit('resistances','resistances'))}</div>`;
 if(section==='skills')return `<div class="cs-section-tools"><h2>Skills</h2>${boxStar('skills',d)}</div>${search()}<div data-sheet-list>${renderSkillRows(d)}</div>`;
 if(section==='items')return itemView==='inventory'?
  `<div class="cs-section-tools cs-inventory-tools">${boxStar('inventory',d)}</div><div class="cs-currency" aria-label="Currency and capacity"><div class="cs-currency-metric"><span>Gil</span><button type="button" data-inline-currency="currency_gil" title="Edit Gil" aria-label="Edit Gil">${e(d.currency_gil??d.gil??0)}</button></div><div class="cs-currency-metric"><span>Moogle</span><button type="button" data-inline-currency="currency_moogle" title="Edit Moogle" aria-label="Edit Moogle">${e(d.currency_moogle??0)}</button></div>${capacityTile(s.encumbrance)}</div>${renderItemCategories(d,itemTag)}${search()}<div data-sheet-list>${collectionBlock('items',d,'',{category:visibleInventoryCategory(inventoryCategoryCounts(d.items),itemTag)})}</div>`:
  '<div class="cs-section-tools"><h2>Equipment</h2>'+boxStar('equipment',d)+'</div>'+renderEquipment(d);
 if(section==='abilities')return `${search()}<div data-sheet-list>${collectionBlock(abilityTabs.includes(ability)?ability:'activeAbilities',d)}</div>`;
 if(section==='spells')return `<div class="cs-spell-resource">${resource('MP',s.mp,s.mpMax,'mp_curr',undefined,d.mp_favorite,{spellAbility:d.spell_dc_base||'int',showEdit:false})}</div>${renderSpellLevels(d,spellLevel)}${search()}<div data-sheet-list role="tabpanel" aria-label="${spellLevel==='all'?'All':'Level '+spellLevel} spells">${collectionBlock('spells',d,'',{level:spellLevel==='all'?null:spellLevel})}</div>`;
 const parties=character.partyTags||[],party=parties.find(tag=>tag.id===notesTab);
 const tabs='<nav class="cs-notes-tabs" role="tablist" aria-label="Notes"><button type="button" role="tab" data-notes-tab="personal" aria-selected="'+(!party)+'">Personal</button>'+parties.map(tag=>'<button type="button" role="tab" data-notes-tab="'+e(tag.id)+'" aria-selected="'+(tag===party)+'">'+e(tag.name)+' notes</button>').join('')+'</nav>';
 if(party)return tabs+'<div class="cs-notes-electric"><section class="cs-party-notes" data-party-notes="'+e(party.id)+'" role="tabpanel" aria-label="'+e(party.name)+' notes"><p class="cs-notes-status" role="status">Connecting…</p><textarea data-party-notes-input aria-label="'+e(party.name)+' shared notes" rows="14" maxlength="24000" readonly></textarea></section></div>';
 return tabs+'<div class="cs-notes-electric">'+card('Personal notes',`<form data-notes><label class="sr-only" for="cs-notes">Character notes</label><textarea id="cs-notes" name="notesArea" rows="8" maxlength="12000" placeholder="A few things to remember…">${e(d.notesArea||'')}</textarea><button class="button primary" type="submit">Save notes</button><small class="cs-notes-autosave-status" data-notes-autosave-status role="status">Auto-saves after typing</small></form>`)+'</div>';
}

const npcRollableStats=new Set(['fort','ref','will','initiative','cmb','perception','meleeAttack','rangedAttack']);
function npcMetric(stats,key){
 const value=stats[key];
 if(!Number.isFinite(value))return '';
 const label=e(npcStatLabels[key]||key);
 const roll=npcRollableStats.has(key);
 const display=roll?signed(value):String(value)+(['speed','flySpeed','swimSpeed','climbSpeed','burrowSpeed','reach'].includes(key)?' ft':'');
 return roll?'<button class="cs-metric" type="button" data-roll="'+label+'" data-bonus="'+value+'"><span>'+label+'</span><strong>'+e(display)+'</strong></button>':
  '<div class="cs-metric"><span>'+label+'</span><strong>'+e(display)+'</strong></div>';
}
function npcTextPairs(details,keys){
 return keys.filter(key=>typeof details[key]==='string'&&details[key].trim()).map(key=>
  '<div><dt>'+e(npcTextLabels[key]||key)+'</dt><dd>'+e(details[key])+'</dd></div>').join('');
}
export function renderNpcCombatDetails(data={},kind='defense'){
 const stats=data.npcStats||{},details=data.npcText||{};
 const metrics=keys=>keys.map(key=>npcMetric(stats,key)).filter(Boolean).join('');
 const pairs=keys=>{const rows=npcTextPairs(details,keys);return rows?'<dl class="cs-pairs">'+rows+'</dl>':'';};
 const group=(title,keys)=>{
  const rows=metrics(keys);
  return rows?'<section class="cs-npc-popup-group"><h3>'+e(title)+'</h3><div class="cs-popup-metrics">'+rows+'</div></section>':'';
 };
 const notes=(title,keys)=>{
  const rows=pairs(keys);
  return rows?'<section class="cs-npc-popup-group"><h3>'+e(title)+'</h3>'+rows+'</section>':'';
 };
 if(kind==='attack')return '<div class="cs-npc-combat-popup">'+
  group('Attack rolls',['initiative','bab','cmb','meleeAttack','rangedAttack','reach','casterLevel','spellPenetration','spellDC'])+
  notes('Attack details',['attackDetail','maneuverDetail','specialAttacks','tactics','spellNotes'])+
  '<div class="cs-npc-popup-edit">'+edit('npcCombatAttack','attack stats')+edit('npcCombatAttackText','attack details')+'</div></div>';
 return '<div class="cs-npc-combat-popup">'+
  group('Armor class',['ac','touch','flat','cmd','dr','sr'])+
  group('Saving throws',['fort','ref','will'])+
  group('Healing & recovery',['fastHealing','regeneration'])+
  notes('Defenses & modifiers',['acDetail','saveDetail','defenses','weaknesses','drBypass','energyResistances','immunities','vulnerabilities','saveSpecial'])+
  '<div class="cs-npc-popup-edit">'+edit('npcCombatDefense','defense and saves')+edit('npcCombatDefenseText','defense details')+'</div></div>';
}

function renderCompanionHealth(data={}){
 const current=Number.isFinite(data.hp_curr)?data.hp_curr:null;
 const max=Number.isFinite(data.hp_max)?data.hp_max:null;
 const temp=Number.isFinite(data.hp_temp)?data.hp_temp:null;
 const ready=current!==null&&max!==null;
 return '<section class="cs-card cs-companion-health" aria-label="Companion hit points">'+
  '<div class="cs-card-title"><h2>Hit points</h2>'+edit('npcHealth','companion hit points')+'</div>'+
  (ready?'<div class="cs-companion-hp-summary"><span>HP</span><strong>'+e(current)+' / '+e(max)+'</strong></div>'+
   '<div class="cs-resource-controls"><button type="button" data-resource="hp_curr" data-delta="-1" aria-label="Decrease companion HP">−</button>'+
   '<input type="number" step="1" data-resource-input="hp_curr" aria-label="Current companion HP" value="'+e(current)+'">'+
   '<button type="button" data-resource="hp_curr" data-delta="1" aria-label="Increase companion HP">+</button></div>'
   :'<p class="cs-caption">Set current and maximum HP using Edit.</p>')+
  (temp!==null?'<small class="cs-companion-temp-hp">Temporary HP: '+e(temp)+'</small>':'')+'</section>';
}
function renderCompanionMana(data={}){
 const current=Number.isFinite(data.mp_curr)?Math.max(0,data.mp_curr):0,max=Number.isFinite(data.mp_max)?Math.max(0,data.mp_max):current;
 const percent=max?Math.max(0,Math.min(100,100*current/max)):0;
 return '<section class="cs-card cs-companion-health cs-companion-mana" aria-label="Companion magic points">'+
  '<div class="cs-card-title"><h2>Magic points</h2>'+edit('npcMana','companion magic points')+'</div>'+
  '<div class="cs-companion-hp-summary"><span>MP</span><strong>'+e(current)+' / '+e(max)+'</strong></div>'+
  '<div class="cs-companion-mp-track" role="meter" aria-label="Companion MP" aria-valuemin="0" aria-valuemax="'+max+'" aria-valuenow="'+Math.min(current,max)+'"><span style="width:'+percent+'%"></span></div>'+
  '<div class="cs-resource-controls"><button type="button" data-resource="mp_curr" data-delta="-1" aria-label="Decrease companion MP">−</button>'+
  '<input type="number" min="0" step="1" data-resource-input="mp_curr" aria-label="Current companion MP" value="'+current+'">'+
  '<button type="button" data-resource="mp_curr" data-delta="1" aria-label="Increase companion MP">+</button></div></section>';
}
function renderCompanionProgression(data={}){
 const variants=Array.isArray(data.npcVariants)?data.npcVariants.slice(0,30):[];
 if(!variants.length)return '';
 const rows=variants.map(variant=>{
  const level=Number.isInteger(variant?.level)?'Level '+variant.level:'Progression';
  const hp=Number.isFinite(variant?.hp)?' · printed HP '+variant.hp:'';
  return '<li>'+e(level+hp)+'</li>';
 }).join('');
 return '<section class="cs-card cs-companion-progressions">'+
  '<div class="cs-card-title"><h2>Printed progressions</h2></div>'+
  '<ul>'+rows+'</ul>'+
  (data.npcVerified===true?'':'<p class="cs-caption">Reference only — companion progressions need source review before play.</p>')+
  '</section>';
}
function renderNpcSheet(data={}, {companion=false}={}){
 const stats=data.npcStats||{},details=data.npcText||{};
 const card=(title,body,button='')=>'<section class="cs-card cs-npc-core-card"><div class="cs-card-title"><h2>'+e(title)+'</h2>'+button+'</div>'+body+'</section>';
 const pairs=keys=>{const rows=npcTextPairs(details,keys);return rows?'<dl class="cs-pairs">'+rows+'</dl>':'';};
 const metrics=keys=>{const rows=keys.map(key=>npcMetric(stats,key)).filter(Boolean).join('');return rows?'<div class="cs-metrics">'+rows+'</div>':'';};
 const scores=abilities.filter(key=>Number.isFinite(stats[key])).map(key=>{
  const score=stats[key],bonus=Math.floor((score-10)/2);
  return '<button class="cs-score" type="button" data-roll="'+key.toUpperCase()+' check" data-bonus="'+bonus+'"><span>'+key.toUpperCase()+'</span><strong>'+score+'</strong><small>'+signed(bonus)+'</small></button>';
 }).join('');
 const skillRows=(data.npcSkills||[]).map((skill,index)=>({skill,index})).filter(({skill})=>skill&&String(skill.name||'').trim()&&Number.isFinite(skill.bonus)).map(({skill,index})=>
  '<div class="cs-skill"><button type="button" class="cs-skill-roll" data-roll="'+e(skill.name)+'" data-bonus="'+skill.bonus+'"><span>'+e(skill.name)+'</span><strong>'+signed(skill.bonus)+'</strong>'+icons.dice+'</button><button type="button" class="cs-entry-name-edit" data-edit-entry="npcSkills:'+index+'" aria-label="Edit '+e(skill.name)+'">'+icons.edit+'</button></div>').join('');
 const abilityRows=(data.activeAbilities||[]).map((row,index)=>entry('activeAbilities',row,index,data)).join('');
 const featRows=(data.feats||[]).map((row,index)=>entry('feats',row,index,data)).join('');
 const otherAbilities=pairs(['specialAbilities','spellLikeAbilities','spellsPrepared','spellsKnown','qualities','spellNotes']);
 const creatureInfo=pairs(['raceClassLevels','alignment','size','creatureType','subtypes','languages','description','environment','organization','treasure']);
 const coreMovement=metrics(['speed','flySpeed','swimSpeed','climbSpeed','burrowSpeed','space','perception'])+pairs(['senses','aura','movementDetail']);
 const coreGear=pairs(['gear','combatGear']);
 // Hit dice are template reference information; never show shared current/max HP here.
 // Printed HP entries such as "94 (11d10+33)" contribute only the dice formula.
 const printedHp=String(details.hpDetail||'');
 const diceFormula=printedHp.match(/\b\d{1,3}d\d{1,4}(?:\s*[+-]\s*\d{1,5})?/i)?.[0].replace(/\s+/g,'')||'';
 const hitDiceLabel=diceFormula||(Number.isFinite(stats.hitDice)?String(stats.hitDice)+' HD':'');
 const hitDiceInfo=hitDiceLabel?'<div class="cs-npc-hit-dice"><strong>'+e(hitDiceLabel)+'</strong></div>':'';
 const tabs=[['combat','Combat'],['core','Core'],['abilities','Abilities']];
 const nav='<nav class="cs-npc-tabs cs-tabs" role="tablist" aria-label="NPC sheet sections">'+tabs.map((row,index)=>
  '<button type="button" role="tab" data-npc-tab="'+row[0]+'" aria-selected="'+(index===0)+'" tabindex="'+(index===0?'0':'-1')+'">'+row[1]+'</button>').join('')+'</nav>';
 const acKnown=Number.isFinite(stats.ac);
 const attack='<button type="button" class="cs-combat-tile cs-attack-tile" data-combat-details="attack" aria-label="Show NPC attacks" title="Attack rolls">'+icons.sword+'<span class="sr-only">Attacks</span></button>';
 const defense='<button type="button" class="cs-combat-tile cs-ac-tile" data-combat-details="defense" aria-label="Show NPC defenses and saving throws'+(acKnown?'; AC '+stats.ac:'')+'" title="AC, defenses and saves"><svg class="cs-ac-outline" viewBox="0 0 100 116" aria-hidden="true"><path d="M50 4 92 19v35c0 27-42 57-42 57S8 81 8 54V19Z"/></svg><span class="cs-combat-label">AC</span>'+(acKnown?'<strong>'+stats.ac+'</strong>':'')+'</button>';
 return '<div class="cs-npc-sheet'+(companion?' cs-companion-sheet':'')+'">'+nav+
  '<section class="cs-npc-panel" data-npc-panel="combat" role="tabpanel" aria-label="Combat">'+
  (companion?renderCompanionHealth(data)+renderCompanionMana(data):'')+
  '<div class="cs-npc-combat-summary cs-combat-summary">'+attack+defense+'</div>'+
  collectionBlock('weapons',data,'',{npc:true})+'</section>'+
  '<section class="cs-npc-panel" data-npc-panel="core" role="tabpanel" aria-label="Core" hidden>'+
  card('Ability scores',scores?'<div class="cs-scores">'+scores+'</div>':'',edit('npcAbilityScores','ability scores'))+
  card('Movement & senses',coreMovement,edit('npcCoreStats','movement')+edit('npcCoreSenses','senses'))+
  card('Gear',coreGear,edit('npcGear','gear'))+
  (companion?renderCompanionProgression(data):'')+
  (hitDiceInfo?card('Hit Dice',hitDiceInfo,edit('npcHitDiceStats','hit dice count')+edit('npcHitDiceText','hit dice formula')):'')+
  (creatureInfo?'<section class="cs-card cs-npc-details"><details><summary>Creature details</summary>'+creatureInfo+'</details>'+edit('npcCreatureInfo','creature details')+'</section>':'')+
  '</section>'+
  '<section class="cs-npc-panel" data-npc-panel="abilities" role="tabpanel" aria-label="Abilities" hidden>'+
  '<section class="cs-card"><div class="cs-card-title"><h2>Skills</h2><button type="button" class="cs-icon" data-add-entry="npcSkills" aria-label="Add skill">+</button></div><div class="cs-skills">'+skillRows+'</div>'+(!skillRows&&details.skillDetail?'<div class="cs-npc-printed-skills">'+pairs(['skillDetail'])+'</div>':'')+'</section>'+
  '<section class="cs-collection"><div class="cs-section-tools"><h2>Abilities</h2><button type="button" class="cs-icon" data-add-entry="activeAbilities" aria-label="Add ability">+</button></div>'+abilityRows+
  (otherAbilities?'<div class="cs-npc-ability-prose">'+otherAbilities+edit('npcAbilityText','ability details')+'</div>':'')+'</section>'+
  card('Feats',featRows+(details.feats?pairs(['feats']):''),edit('npcFeats','feats')+'<button type="button" class="cs-icon" data-add-entry="feats" aria-label="Add feat">+</button>')+
  '</section></div>';
}
function resource(label,current,max,key,temp,favorite=false,{spellAbility=null,showEdit=true}={}){return `<section class="cs-resource ${key==='mp_curr'?'cs-resource-mp':'cs-resource-hp'}"><div><h2>${label}</h2><span>/ ${max}</span>${showEdit?edit(key==='hp_curr'?'hp':'mp',label):''}<button type="button" class="cs-favorite" data-resource-favorite="${key==='hp_curr'?'hp_favorite':'mp_favorite'}" aria-label="Favorite ${label}" aria-pressed="${favorite===true}">${icons.favorites}</button></div><div class="cs-resource-controls"><button type="button" data-resource="${key}" data-delta="-1" aria-label="Decrease ${label}">−</button><input type="number" data-resource-input="${key}" value="${current}" aria-label="Current ${label}" step="any"><button type="button" data-resource="${key}" data-delta="1" aria-label="Increase ${label}">+</button></div>${spellAbility?'<select class="cs-spell-ability-select" data-spell-ability aria-label="Spell ability">'+abilities.map(a=>'<option value="'+a+'"'+(spellAbility===a?' selected':'')+'>'+a.toUpperCase()+'</option>').join('')+'</select>':''}${key==='hp_curr'?(number(temp)>0?'<div class="cs-temp-hp"><span>Temp HP</span><button type="button" class="cs-icon" data-temp-hp-delta="-1" aria-label="Decrease temporary HP">−</button><input type="number" min="0" step="1" data-resource-input="hp_temp" value="'+number(temp)+'" aria-label="Temporary HP"><button type="button" class="cs-icon" data-temp-hp-delta="1" aria-label="Increase temporary HP">+</button></div>':'<button type="button" class="cs-text-button" data-add-temp-hp>Add temp HP</button>'):''}</section>`;}
const search=()=>'<label class="cs-search"><span class="sr-only">Find an entry</span><input type="search" data-sheet-search placeholder="Find an entry…"></label>';
export function collectionBlock(key,d,query='',{category='All',level=null,npc=false,weaponView='Weapon'}={}){
 if(key==='weapons'){
  const type=['Weapon','Ranged Weapon','Ammunition'].includes(weaponView)?weaponView:'Weapon';
  const source=(Array.isArray(d.weapons)?d.weapons:[]).map((row,index)=>({row,index,collection:'weapons'}));
  const oldAmmo=(Array.isArray(d.items)?d.items:[]).map((row,index)=>({row,index,collection:'items'})).filter(({row})=>itemCategoryForItem(row)==='Ammunition');
  const groups=[...source,...oldAmmo];
  const counts=Object.fromEntries(['Weapon','Ranged Weapon','Ammunition'].map(kind=>[kind,groups.filter(({row})=>weaponKind(row)===kind).length]));
  const shown=groups.filter(({row})=>(npc||weaponKind(row)===type)&&String(row.name||'').toLowerCase().includes(query.toLowerCase()));
  const selectors=[['Weapon','Weapon','⚔'],['Ranged Weapon','Ranged','➶'],['Ammunition','Ammunition','◉']].map(([value,label,symbol])=>
    '<button type="button" class="cs-weapon-type-option" data-weapon-view="'+value+'" aria-pressed="'+(type===value)+'"><span aria-hidden="true">'+symbol+'</span><span>'+label+'</span><small>'+counts[value]+'</small></button>').join('');
  const item=(row,index,collection)=>weaponKind(row)==='Ammunition'
   ?'<article class="cs-entry cs-ammunition-row"><div class="cs-entry-heading"><strong>'+e(row.name||'Unnamed')+'</strong><span class="cs-usage-count">× '+e(row.amount??1)+'</span><div class="cs-entry-actions"><button type="button" class="cs-icon" data-edit-weapon-ammo="'+collection+':'+index+'" aria-label="Edit '+e(row.name||'ammunition')+'">'+icons.edit+'</button><button type="button" class="cs-icon" data-remove-entry="'+collection+':'+index+'" aria-label="Remove '+e(row.name||'ammunition')+'">'+icons.trash+'</button></div></div></article>'
   :entry('weapons',row,index,d,{npc});
  const migrate=!npc&&(d.items||[]).some(isWeaponInventoryItem)
   ?'<button type="button" class="button cs-weapon-migrate" data-move-inventory-weapons title="Move inventory weapons and ammunition into Weapons">Move gear ('+(d.items||[]).filter(isWeaponInventoryItem).length+')</button>':'';
  const addMenu=npc?'<button type="button" class="cs-icon" data-add-entry="weapons" aria-label="Add weapon" title="Add weapon">+</button>':'<div class="cs-weapon-add-wrap"><button type="button" class="cs-icon" data-weapon-add-toggle aria-label="Add weapon, ranged weapon or ammunition" aria-expanded="false" aria-controls="cs-weapon-add-options" title="Add">+</button><div class="cs-weapon-add-options" data-weapon-add-panel id="cs-weapon-add-options" hidden>'+[['Weapon','Weapon'],['Ranged Weapon','Ranged'],['Ammunition','Ammunition']].map(([value,label])=>'<button type="button" data-add-weapon-kind="'+value+'">'+label+'</button>').join('')+'</div></div>';
  return '<section class="cs-collection cs-weapons-collection" data-collection="weapons"><div class="cs-section-tools"><h2>Weapons <span class="cs-count">'+groups.length+'</span></h2>'+migrate+'<button type="button" class="cs-weapons-toggle" data-collapse-weapons aria-expanded="true" title="Collapse weapons" aria-label="Collapse weapons">'+svg('<path d="m6 15 6-6 6 6"/>')+'</button>'+addMenu+'</div>'+(npc?'':'<div class="cs-weapon-type-tabs" role="group" aria-label="Weapon types">'+selectors+'</div>')+(npc&&!shown.length?'':'<div class="cs-entry-list">'+(shown.map(({row,index,collection})=>item(row,index,collection)).join('')||'<p class="cs-caption">No '+(type==='Weapon'?'weapons':type==='Ranged Weapon'?'ranged weapons':'ammunition')+' yet.</p>')+'</div>')+'</section>';
 }
 const rows=Array.isArray(d[key])?d[key]:[],matches=rows.map((row,index)=>({row,index})).filter(({row})=>(!abilityTabs.includes(key)||!isLimitBreak(row))&&String(row.name||'').toLowerCase().includes(query.toLowerCase())&&(key!=='items'||category==='All'||(Object.hasOwn({...SHOP_ITEM_CATEGORY_GROUPS,...LEGACY_ITEM_GROUPS},category)?(SHOP_ITEM_CATEGORY_GROUPS[category]||LEGACY_ITEM_GROUPS[category]).includes(itemCategoryForItem(row)):itemCategoryForItem(row)===category))&&(key!=='spells'||level===null||levelOf(row.lvl)===level));
 if(abilityTabs.includes(key)){
  const list=id=>'<div class="cs-entry-list cs-ability-dropzone" data-ability-group="'+e(id)+'">'+matches.filter(({row})=>abilityGroup(d,row,key)?.id===id).map(({row,index})=>entry(key,row,index,d,{reorder:true})).join('')+'</div>';
  const groupCard=g=>'<section class="cs-ability-group" data-ability-group-card="'+e(g.id)+'"><div class="cs-group-header"><button type="button" class="cs-ability-grip" data-group-drag="'+e(g.id)+'" aria-label="Move '+e(g.name)+' group; drag or use arrow keys" title="Drag group, or press arrow keys" aria-pressed="false">⠿</button>'+'<h3><button type="button" class="cs-entry-preview cs-group-name-preview" data-ability-group-preview="'+e(g.id)+'" aria-haspopup="dialog" aria-label="Preview '+e(g.name)+' group"><strong>'+e(g.name)+'</strong></button></h3><span class="cs-usage-count">'+g.u_curr+' / '+g.u_max+'</span><button type="button" class="cs-entry-name-edit" data-edit-ability-group="'+e(g.id)+'" aria-label="Edit '+e(g.name)+' group" title="Edit group">'+icons.edit+'</button></div>'+list(g.id)+'</section>';
  const visible=new Set(matches.map(({index})=>index));
  return '<section class="cs-collection" data-collection="'+key+'"><div class="cs-section-tools"><h2>'+titles[key]+' <span class="cs-count">'+matches.length+'</span></h2><div class="cs-ability-collection-actions"><button type="button" class="cs-icon cs-add-manual-ability" data-add-manual-ability aria-label="Add '+e(titles[key])+'" title="Add manual ability">+</button><button type="button" class="button" data-add-ability-group="'+key+'">+ Group</button></div></div>'+(key==='activeAbilities'?renderLimits(d):'')+'<div class="cs-entry-list cs-ability-flow" data-ability-group="">'+abilityLayout(d,key).map(item=>item.group?groupCard(item.group):visible.has(item.index)?entry(key,item.row,item.index,d,{reorder:true}):'').join('')+'</div></section>';
 }
 return `<section class="cs-collection" data-collection="${key}"><div class="cs-section-tools"><h2>${titles[key]} <span class="cs-count">${(key==='items'&&category!=='All')||(key==='spells'&&level!==null)||abilityTabs.includes(key)?matches.length:rows.length}</span></h2>${key==='weapons'&&!npc&&(d.items||[]).some(isWeaponInventoryItem)?'<button type="button" class="button cs-weapon-migrate" data-move-inventory-weapons title="Move existing weapons to Combat; keep ammo in Inventory">Move weapons ('+(d.items||[]).filter(isWeaponInventoryItem).length+')</button>':''}${key==='weapons'?'<button type="button" class="cs-weapons-toggle" data-collapse-weapons aria-expanded="true" title="Collapse weapons" aria-label="Collapse weapons">'+svg('<path d="m6 15 6-6 6 6"/>')+'</button>':''}${abilityTabs.includes(key)?'':'<button type="button" class="cs-icon" data-add-entry="'+key+'" aria-label="Add '+e(titles[key])+'" title="Add">+</button>'}</div><div class="cs-entry-list">${matches.map(({row,index})=>entry(key,row,index,d,{reorder:abilityTabs.includes(key)&&!query,npc})).join('')||'<p class="cs-caption">'+(query?'No matches.':'No entries yet.')+'</p>'}</div></section>`;
}
function renderLimits(d){const rows=abilityTabs.flatMap(key=>(d[key]||[]).map((row,index)=>({row,index,key}))).filter(({row})=>isLimitBreak(row));if(!rows.length)return '';const state=limitBreakState(d);return '<section class="cs-limit-breaks" data-limit-ready="'+state.allowed+'" aria-label="Limit Break"><div class="cs-section-tools"><h2>✦ Limit Break</h2><strong>'+state.current+' / '+state.max+'</strong></div>'+(state.reason?'<p class="cs-limit-condition">'+e(state.reason)+'</p>':'')+rows.map(({row,index,key})=>entry(key,row,index,d)).join('')+'</section>';}

const weaponOrAbility=key=>key==='weapons'||key==='spells'||abilityTabs.includes(key);
export function actionIcon(row){
 const action=actionType(row.action_type??row.type);if(!action)return '';
 const paths={Standard:'<path d="M5 19 19 5M12 5h7v7"/>',Move:'<path d="m4 16 5-5 4 3 7-10M15 4h5v5M3 20h8"/>','Full Round':'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',Free:'<path d="m12 3 2 6 6 3-6 2-2 7-3-7-6-2 6-3Z"/>',Swift:'<path d="m13 2-9 12h7l-1 8 10-12h-7Z"/>'};
 return '<span class="cs-action-type cs-action-'+action.toLowerCase().replaceAll(' ','-')+'" title="'+action+'" role="img" aria-label="'+action+' action">'+(['Standard','Move'].includes(action)?'<span class="cs-action-graphic" aria-hidden="true"></span>':svg(paths[action==='Immediate'?'Swift':action]))+'</span>';
}

function entry(key,row,index,d,{reorder=false,npc=false}={}){
 if(key==='weapons'&&weaponKind(row)==='Ammunition'){
  return '<article class="cs-entry cs-ammunition-row cs-favorite-ammunition"><div class="cs-entry-heading"><strong>'+e(row.name||'Unnamed ammunition')+'</strong><span class="cs-usage-count">× '+e(row.amount??1)+'</span><div class="cs-entry-actions"><button type="button" class="cs-icon" data-edit-weapon-ammo="weapons:'+index+'" aria-label="Edit '+e(row.name||'ammunition')+'">'+icons.edit+'</button><button type="button" class="cs-favorite" data-favorite="weapons:'+index+'" aria-pressed="true" aria-label="Unfavorite '+e(row.name||'ammunition')+'">'+icons.favorites+'</button></div></div></article>';
 }
 if(key==='items'){
  const equipped=!!row.equip_slot&&row.equipped!==false;
  const quantity=inventoryItemValue(row,'amount')??1;
  const category=itemCategoryForItem(row);
  return '<article class="cs-entry cs-inventory-row'+(equipped?' is-equipped':'')+'"><button type="button" class="cs-inventory-open" data-item-description="items:'+index+'" aria-haspopup="dialog" aria-label="View '+e(row.name||'Unnamed')+' item details"><span class="cs-inventory-icon" aria-hidden="true">'+itemCategorySymbol(category)+'</span><span class="cs-inventory-label"><strong>'+e(row.name||'Unnamed')+'</strong>'+(equipped?'<small>Equipped</small>':row.carried===false?'<small>Stored · not carried</small>':'<small>Carried</small>')+'</span><span class="cs-inventory-qty" title="Quantity">× '+e(quantity)+'</span><span class="cs-inventory-chevron" aria-hidden="true">›</span></button>'+(equipped?'':'<button type="button" class="cs-inventory-carry-toggle" data-inventory-carry="'+index+'" title="'+(row.carried===false?'Carry item':'Store item')+'" aria-label="'+(row.carried===false?'Carry ':'Store ')+e(row.name||'item')+'">'+(row.carried===false?'Carry':'Store')+'</button>')+'</article>';
 }
 const ability=abilityTabs.includes(key),active=key==='activeAbilities',spell=key==='spells',weapon=key==='weapons';let calculated;try{calculated=entryCalculations(row,d,key);}catch{}
 const meta=[key==='items'&&row.equip_slot&&row.equipped!==false?'Equipped':'',ability&&calculated?.attack?calculated.attack.mode.replaceAll('_',' ')+' '+signed(calculated.attack.bonus):'',ability&&(row.damage||row.dmg)?String(row.damage||row.dmg):'',key==='items'?itemCategoryForItem(row):'',spell?'Lv '+e(row.lvl||0):'',ability?'':row.type,row.range,weapon&&npc&&Number.isFinite(row.npcAttackBonus)?signed(row.npcAttackBonus)+' attack':'',weapon?(row.damage||row.dmg):'',key==='items'?'× '+(row.amount??1):''].filter(Boolean).map(e).join(' · ');
 const gate=ability&&isLimitBreak(row)?limitBreakState(d):null;const inlineEdit=weapon||ability?'<button type="button" class="cs-entry-name-edit" data-edit-entry="'+key+':'+index+'" aria-label="Edit '+e(row.name||titles[key])+'" title="Edit">'+icons.edit+'</button>':'';
 return `<article class="cs-entry${gate?' cs-limit-entry':''}${row.equip_slot&&row.equipped!==false?' is-equipped':''}"${reorder?' data-ability-index="'+index+'"':''}><div class="cs-entry-heading">${reorder?'<button type="button" class="cs-ability-grip" data-ability-drag="'+key+':'+index+'" aria-label="Reorder '+e(row.name||'ability')+'; drag or use arrow keys" title="Drag to reorder, or press arrow keys" aria-pressed="false">⠿</button>':''}${key==='items'?'<button type="button" class="cs-entry-item-preview" data-item-description="items:'+index+'" aria-label="View '+e(row.name||'Unnamed')+' description">':weapon||ability?'<button type="button" class="cs-entry-preview" data-entry-preview="'+key+':'+index+'" aria-haspopup="dialog">':'<details data-entry-details="'+key+':'+index+'"><summary>'}<strong>${key==='items'?'<span class="cs-item-tag-icon" aria-hidden="true">'+itemCategorySymbol(itemCategoryForItem(row))+'</span> ':''}${e(row.name||'Unnamed')}</strong>${spell?'<span class="cs-mp-badge">'+(calculated?.mp??'—')+' MP</span>':''}${weapon?'<span class="cs-weapon-type">'+attackTypes[weaponAttackParts(row,d).type]+'</span>':''}${meta?'<small>'+meta+'</small>':''}${key==='items'||weapon||ability?'</button>':'</summary><div data-entry-detail-body></div></details>'}${ability?actionIcon(row):''}${inlineEdit}<div class="cs-entry-actions">${['items','weapons','spells','activeAbilities','passiveAbilities','racialAbilities','feats'].includes(key)?'<button type="button" class="cs-favorite" data-favorite="'+key+':'+index+'" aria-label="Favorite '+e(row.name||titles[key])+'" aria-pressed="'+(row.favorite===true)+'">'+icons.favorites+'</button>':''}${(ability&&!gate&&!abilityGroup(d,row,key)||weapon)&&(calculated?.maxUses>0||row.uses_formula)?'<span class="cs-usage-count" title="'+(weapon?'Ammo / Max Ammo':'Uses / Max Uses')+'">'+calculated.currentUses+' / '+calculated.maxUses+'</span>':''}${weapon&&!npc&&calculated?.maxUses>0?'<button type="button" class="cs-icon cs-weapon-reload" data-weapon-reload="'+index+'" aria-label="Reload '+e(row.name||'weapon')+' from Inventory" title="'+e(row.ammoType?'Reload '+row.ammoType+' · Inventory '+ammoStock(d,row.ammoType).total:'Set Ammo Type in the weapon editor')+'">'+svg('<path d="M20 11a8 8 0 1 0-2.34 5.66"/><path d="M20 4v7h-7"/>')+'</button>':''}${ability||spell||weapon?'<button type="button" class="cs-icon" data-entry-send="'+key+':'+index+'" aria-label="Send '+e(row.name)+' description to Discord" title="Send description">'+icons.discord+'</button><button type="button" class="cs-icon cs-entry-use" '+(gate&&!gate.allowed?'disabled title="'+e(gate.reason)+'" ':'')+(weapon?'data-weapon-roll="'+index+'"':(row.damage||row.dmg?'data-entry-roll="':'data-entry-use="')+key+':'+index+'"')+' aria-label="'+(row.damage||row.dmg?'Roll ':'Use ')+e(row.name)+'" title="'+(row.damage||row.dmg?'Dice Roll':'Use')+'">'+icons.dice+'</button>':''}${key==='items'?'<button class="cs-icon" type="button" data-edit-entry="'+key+':'+index+'" aria-label="Edit '+e(row.name||titles[key])+'" title="Edit">✎</button><button class="cs-icon" type="button" data-remove-entry="'+key+':'+index+'" aria-label="Remove '+e(row.name||titles[key])+' from inventory" title="Remove item">'+icons.trash+'</button>':''}</div></div></article>`;
}
// Preview-only filtering; never changes saved statistics or combat calculations.
const hasPreviewValue=value=>{
 if(value===null||value===undefined||value===false)return false;
 if(Array.isArray(value))return value.some(hasPreviewValue);
 if(typeof value==='number')return Number.isFinite(value)&&value!==0;
 if(typeof value!=='string')return Boolean(value);
 const cleaned=value.trim();
 return cleaned!==''&&!/^(?:none|null|undefined|not set|not tracked|n\/?a|—|–|-|no saving throw|no save|0+(?:\.0+)?%?|[+-]0+(?:\.0+)?%?)$/i.test(cleaned);
};

export function entryDetail(row,data={},key='',{npc=false}={}){
 if(key==='weapons'){
  const parts=weaponAttackParts(row,data,{npc}),usage=entryCalculations(row,data,key);
  let damageDetails,damageError;
  if(hasPreviewValue(row.damage)||hasPreviewValue(row.dmg))try{damageDetails=weaponDamageFormulas(row,data);}catch(error){damageError=error.message;}
  const pairs=values=>'<dl class="cs-pairs">'+values.map(([title,value])=>'<div><dt>'+e(title)+'</dt><dd>'+e(Array.isArray(value)?value.filter(hasPreviewValue).join(' · '):value)+'</dd></div>').join('')+'</dl>';
  const group=(title,values)=>{
   const visible=values.filter(([,value])=>hasPreviewValue(value));
   return visible.length?'<section><h3>'+e(title)+'</h3>'+pairs(visible)+'</section>':'';
  };
  const hasAttack=hasPreviewValue(row.attack_type)||hasPreviewValue(row.npcAttackBonus)||hasPreviewValue(row.attack_misc)||hasPreviewValue(row.attack_bonus_override);
  const hasSave=hasPreviewValue(row.saving_throw)||hasPreviewValue(row.save_type)||hasPreviewValue(row.save_dc_override);
  const tracksAmmo=usage.maxUses>0;
  return '<div class="cs-weapon-detail-grid">'+
   group('Weapon',[['Item Tag',row.sourceCategory],['Type',row.type],['Cost',row.cost],['Weight',hasPreviewValue(row.weight)?row.weight+' lb':null],['Quantity',row.amount??1]])+
   group('Attack',[['Attack Type',hasAttack?attackTypes[parts.type]:null],['Attack Stat',hasAttack&&!npc&&parts.ability!=='none'?parts.ability.toUpperCase():null],['Attack Bonus',hasAttack&&parts.total!==0?signed(parts.total):null]])+
   group('Damage',[['Damage Dice',row.damage||row.dmg],['Damage Stat',damageDetails?.ability&&damageDetails.abilityBonus!==0?damageDetails.ability.toUpperCase()+' '+signed(damageDetails.abilityBonus):null],['Extra Damage',row.extra_damage],['Roll',damageDetails?.normal],['Formula Error',damageError],['Critical Range',row.crit_range],['Critical Multiplier',row.crit_mult],['Damage Type',row.damage_types],['DR Bypass',row.dr_bypass]])+
   group('Ranged',[['Range',row.range],['Misfire',row.misfire]])+
   group('Ammunition',npc?[['Ammo Type',row.ammoType]]:[['Ammo Type',row.ammoType],['Ammo',tracksAmmo?usage.currentUses+' / '+usage.maxUses:null],['Max Ammo',tracksAmmo?usage.maxUses:null]])+
   group('Saves',[['Saving throw',row.saving_throw],['Save Type',hasSave?row.save_type:null],['On Success',hasSave?row.save_success:null],['Save DC',hasSave?row.save_dc_override:null]])+
   '</div>'+(hasPreviewValue(row.desc)?'<div class="cs-entry-prose"><section><h3>Description</h3><div class="cs-prose">'+formatSheetText(row.desc)+'</div></section></div>':'');
 }

 let calc='';if(key==='weapons'){const p=weaponAttackParts(row,data);calc='<section class="cs-entry-calcs"><dl class="cs-pairs"><div><dt>'+attackTypes[p.type]+' attack</dt><dd>'+signed(p.base)+' + Ability Mod adjustment '+signed(p.replacement)+' + weapon misc '+signed(p.misc)+' = '+signed(p.total)+'</dd></div></dl><p class="cs-caption">One roll includes attack and damage. Critical threats include confirmation and damage if confirmed.</p></section>';}if(['spells','activeAbilities','passiveAbilities','racialAbilities','feats'].includes(key))calc=calculationDetails(row,data,key);
 const labels={effect:'Effect',effect_type:'HP effect',save_dc_override:'Save DC override',attack_bonus_override:'Attack bonus override',ability_kind:'Ability category',sr_bonus:'SR check bonus',dr_bypass:'DR bypass tags',damage_types:'Damage Type',misfire:'Misfire',action_type:'Action type',sourceCategory:'Item Tag / Shop Category',damage:'Dice Roll',dmg:'Dice Roll',extra_damage:'Extra damage (not multiplied)',range:'Range',duration:'Duration',target:'Target',saving_throw:'Save',school:'School',spell_resist:'Spell resistance',attack_type:'Attack',type:'Type',uses:'Uses',crit_range:'Critical range',crit_mult:'Critical multiplier',acBonus:'Armor bonus',checkPenalty:'Check penalty',cost:'Cost',slot:'Slots',at_higher_lvls:'At higher levels'};
 const dice=String(row.damage||row.dmg||'');const rollable=/^\s*\d{1,2}d\d{1,4}(?:\s*[+-]\s*\d{1,6})?\s*$/i.test(dice);
 const proseRows=[['Description',row.desc],['Effect',row.effect],['At higher levels',row.at_higher_lvls]].filter(([,value])=>hasPreviewValue(value));
 const prose=weaponOrAbility(key)?(proseRows.length?'<div class="cs-entry-prose">'+proseRows.map(([title,text])=>'<section><h3>'+title+'</h3><div class="cs-prose">'+formatSheetText(text)+'</div></section>').join('')+'</div>':''):'<div class="cs-prose">'+formatSheetText(hasPreviewValue(row.desc)?row.desc:'No description.')+'</div>';

  const isAbility=abilityTabs.includes(key);
  const previewRow=isAbility?{...row,action_type:actionType(row.action_type??row.type)||''}:row;
  const available=Object.entries(labels).filter(([k])=>
    !(weaponOrAbility(key)&&['effect','at_higher_lvls'].includes(k))&&
    !(isAbility&&k==='type')&&
    !(isAbility&&k==='uses'&&abilityGroup(data,row,key))&&
    hasPreviewValue(previewRow[k]));
  const group=(title,keys)=>{
    const entries=available.filter(([k])=>keys.includes(k));
    return entries.length?'<section class="cs-entry-detail-group"><h3>'+title+'</h3><dl class="cs-pairs">'+entries.map(([k,label])=>'<div><dt>'+e(label)+'</dt><dd>'+e(Array.isArray(previewRow[k])?previewRow[k].filter(hasPreviewValue).join(' · '):previewRow[k])+'</dd></div>').join('')+'</dl></section>':'';
  };
  const priority=['action_type','effect_type','ability_kind','save_type','save_success','save_success_damage','attack_type','range','duration','target','saving_throw','school','spell_resist','type'];
  const rolls=['damage','dmg','extra_damage','misfire','crit_range','crit_mult','uses'];
  const other=available.map(([k])=>k).filter(k=>!priority.includes(k)&&!rolls.includes(k));
  const categories=['spells',...abilityTabs].includes(key);
  const visibleGroups=categories?group('Action & targeting',priority)+group('Attack & damage',rolls)+group('Other details',other):group('Details',available.map(([k])=>k));
  const grouped=visibleGroups?'<div class="cs-entry-meta-groups'+(categories?' cs-weapon-detail-grid':'')+'">'+visibleGroups+'</div>':'';
  return (!['items','weapons',...abilityTabs].includes(key)?'<button class="cs-icon" type="button" data-edit-entry="'+key+':'+(data[key]||[]).indexOf(row)+'" aria-label="Edit '+e(row.name)+'" title="Edit">✎</button>':'')+
    calc+(rollable&&!calc?'<button class="button cs-dice-button" type="button" data-damage-roll="'+e(dice)+'" data-damage-label="'+e(row.name||'Damage')+'">'+icons.dice+' Roll '+e(dice)+'</button>':'')+
    grouped+prose+(Array.isArray(row.attrs)&&row.attrs.some(a=>hasPreviewValue(a.val))?'<dl class="cs-pairs">'+row.attrs.filter(a=>hasPreviewValue(a.val)).map(a=>'<div><dt>'+e(a.name)+'</dt><dd>'+e(a.val)+'</dd></div>').join('')+'</dl>':'');
}

/** Read-only group preview using the same popup layout as individual abilities. */
export function abilityGroupPreview(group){
 const section=(title,rows)=>{
  const visible=rows.filter(([,value])=>hasPreviewValue(value));
  return visible.length?'<section class="cs-entry-detail-group"><h3>'+e(title)+'</h3><dl class="cs-pairs">'+visible.map(([name,value])=>'<div><dt>'+e(name)+'</dt><dd>'+e(Array.isArray(value)?value.filter(hasPreviewValue).join(' · '):value)+'</dd></div>').join('')+'</dl></section>':'';
 };
 const details=section('Details',[['Ability category',group.ability_kind]]);
 const combat=section('Combat',[
  ['Action type',actionType(group.action_type)||null],
  ['Range',group.range],['Duration',group.duration],['Target',group.target],
  ['HP effect',group.effect_type&&group.effect_type!=='none'?group.effect_type:undefined],
  ['Attack',group.attack_type&&group.attack_type!=='none'?(attackTypes[group.attack_type]||group.attack_type):undefined],
  ['Attack bonus',group.attack_bonus_override],['Extra attack bonus',group.attack_misc],
  ['Dice Roll',group.damage],['Damage type',group.damage_types]
 ]);
 const saves=section('Saves',[
  ['Saving throw',group.saving_throw],
  ['Save type',({none:'None',fort:'Fortitude',ref:'Reflex',will:'Will'})[group.save_type]],
  ['On successful save',hasPreviewValue(group.save_type)||hasPreviewValue(group.saving_throw)?({manual:'GM resolves',negates:'Negates',half:'Half effect',alternate:'Alternate dice'})[group.save_success]:null],
  ['Damage on save',group.save_success_damage],['Save DC',group.save_dc_override],
  ['DC formula',group.dc_formula],['Casting ability',group.casting_ability?String(group.casting_ability).toUpperCase():undefined],
  ['DC adjustment',group.dc_misc],['Caster level',group.caster_level],
  ['SR check bonus',group.sr_bonus],['Spell resistance',group.spell_resist]
 ]);
 const resources=Number(group.u_max)>0?section('Resources',[
  ['Shared uses',(group.u_curr??0)+' / '+(group.u_max??0)],
  ['Restore uses on rest',group.restoreOnLongRest!==false?'Yes':'No']
 ]):'';
 const prose=[['Description',group.desc],['Effect',group.effect],['At higher levels',group.at_higher_lvls]]
  .filter(([,value])=>hasPreviewValue(value))
  .map(([title,value])=>'<section><h3>'+e(title)+'</h3><div class="cs-prose">'+formatSheetText(value)+'</div></section>').join('');
 const link=hasPreviewValue(group.link)?String(group.link).trim():'';
 const panels=details+combat+saves+resources;
 return (panels?'<div class="cs-entry-meta-groups cs-weapon-detail-grid">'+panels+'</div>':'')+
  (prose?'<div class="cs-entry-prose">'+prose+'</div>':'')+
  (link?'<p class="cs-inventory-reference"><a href="'+e(safeSheetLink(link))+'" target="_blank" rel="noopener noreferrer">Source link</a></p>':'')+
  '<p class="cs-caption">Group settings are descriptive. Member abilities keep their own combat and save rules; only the usage pool is shared.</p>';
}

function skillRow(row,index,d,{favoriteOnly=false}={}){
 const name=skillDisplayName(row),locked=skillRequiresTraining(row)&&!skillCanRoll(row);
 const label=locked?'Trained only: add at least 1 skill rank before rolling '+name:'Roll '+name;
 const rankText='<small>'+e(String(row.stat||'').toUpperCase())+' · '+number(row.lvl??row.ranks)+' ranks'+(row.cs?' · class':'')+'</small>';
 return '<div class="cs-skill'+(locked?' cs-skill-untrained':'')+'"'+(locked?' data-training-locked="true"':'')+'>'+
  '<button type="button" class="cs-skill-roll" data-skill-index="'+index+'" aria-label="'+e(label)+'"'+(locked?' disabled aria-disabled="true"':'')+'>'+
   '<span>'+e(name)+(favoriteOnly?'':rankText)+'</span><strong>'+signed(skillTotal(row,d))+'</strong>'+icons.dice+'</button>'+
   '<button type="button" class="cs-favorite" data-favorite="skills:'+index+'" aria-label="'+e(row.favorite?'Unfavorite ':'Favorite ')+e(name)+'" aria-pressed="'+(row.favorite===true)+'">'+icons.favorites+'</button>'+
   '<button type="button" class="cs-icon" data-edit-entry="skills:'+index+'" aria-label="Edit '+e(name)+' ranks and modifiers" title="Edit skill ranks">✎</button></div>';
}
export function renderSkillRows(d,query=''){
 return '<div class="cs-skills">'+sheetSkills(d).map((row,index)=>({row,index}))
  .filter(({row})=>!isRetiredCraftSkill(row)&&skillDisplayName(row).toLowerCase().includes(query.toLowerCase()))
  .sort((a,b)=>skillDisplayName(a.row).localeCompare(skillDisplayName(b.row),undefined,{sensitivity:'base'}))
  .map(({row,index})=>skillRow(row,index,d)).join('')+'</div>';
}

function calculationDetails(row,data,key){
 try{
  const c=entryCalculations(row,data,key),spell=key==='spells';let damage='',damageError='';
  if(hasPreviewValue(row.damage)||hasPreviewValue(row.dmg)){try{damage=damageExpression(String(row.damage||row.dmg),c.ctx);diceTerms(damage);}catch(err){damageError=err.message;damage='';}}
  const savedFormula=row.save_dc_override!==undefined&&row.save_dc_override!==''&&row.save_dc_override!==null?
   'Manual DC: '+row.save_dc_override:row.dc_formula||(
    spell?'10 + spell level '+(c.level??'?')+' + '+c.stat.toUpperCase()+' modifier + '+number(row.dc_misc):'—');
  const hasDc=hasPreviewValue(c.dc);
  const details=[['Save DC',hasDc?c.dc:null],['DC source',hasDc?c.dcSource:null],['DC calculation',hasDc?savedFormula:null],...(spell?[['MP cost',c.mp===null?'Set spell level':c.mp],['Armor spell failure',c.spellFailure+'%'],['Caster level',c.ctx.CL??'Set caster level for this spell'],['Casting ability',c.stat.toUpperCase()],['Dispel check',c.dispel===null?'—':'1d20 '+signed(c.dispel)],['DC to dispel this spell',c.dispelDC??'—']]:[]),...(c.attack&&hasPreviewValue(c.attack.bonus)?[['Attack',c.attack.mode.replaceAll('_',' ')+' '+signed(c.attack.bonus)+(c.attack.manual?' (manual total)':'')]]:[]),...(damage?[['Dice Roll',damage]]:[]),...(c.range?[['Range',c.range]]:[]),...(abilityTabs.includes(key)&&!abilityGroup(data,row,key)&&c.maxUses>0?[['Usage',c.currentUses+' / '+c.maxUses]]:[])];
  const visible=details.filter(([,value])=>hasPreviewValue(value));
  if(!visible.length&&!(spell&&c.concentration!==null)&&!hasPreviewValue(row.link)&&!hasPreviewValue(damageError))return '';
  return '<section class="cs-entry-calcs"><dl class="cs-pairs">'+visible.map(([label,v])=>'<div><dt>'+e(label)+'</dt><dd>'+e(v)+'</dd></div>').join('')+'</dl><div class="cs-calculated-actions">'+(spell&&c.concentration!==null?'<button class="button" type="button" data-roll="'+e(row.name)+' concentration" data-bonus="'+c.concentration+'">Concentration '+signed(c.concentration)+'</button><button class="button" type="button" data-roll="'+e(row.name)+' caster level" data-bonus="'+c.ctx.CL+'">Caster level '+signed(c.ctx.CL)+'</button><button class="button" type="button" data-roll="'+e(row.name)+' dispel" data-bonus="'+c.dispel+'">Dispel '+signed(c.dispel)+'</button>':'')+(hasPreviewValue(row.link)?'<a class="cs-text-button" href="'+e(safeSheetLink(row.link))+'" target="_blank" rel="noopener noreferrer">Link ↗</a>':'')+'</div>'+(damageError?'<p class="cs-caption">'+e(damageError)+'</p>':'')+'</section>';
 }catch(err){return '<p class="cs-caption">'+e(err.message)+'</p>';}
}

export function renderItemCategories(data,selected='All'){
 return renderCategoryTiles(inventoryCategoryCounts(data.items),selected,{label:'Inventory categories',groups:false,iconOnly:true});
}
export function renderSpellLevels(data,selected='all'){
 return '<nav class="cs-spell-levels" role="tablist" aria-label="Spell levels"><button type="button" role="tab" tabindex="'+(selected==='all'?'0':'-1')+'" aria-selected="'+(selected==='all')+'" data-spell-level="all"><strong>All spells</strong><span>'+(data.spells||[]).length+' spells</span><small>All levels</small></button>'+Array.from({length:10},(_,level)=>{const rows=(data.spells||[]).filter(r=>levelOf(r.lvl)===level),calc=entryCalculations({lvl:level},data,'spells');return '<button type="button" role="tab" tabindex="'+(selected===level?'0':'-1')+'" aria-selected="'+(selected===level)+'" data-spell-level="'+level+'"><strong>'+(level===0?'Cantrip':'Level '+level)+'</strong><span>'+rows.length+' · DC '+(calc.dc??'—')+'</span><small>'+level+' MP</small></button>';}).join('')+'</nav>';
}
export function renderSkillBudget(data){
 const b=skillBudget(data),value=b.known?b.unused:'—';return '<section class="cs-skill-budget'+(b.unused<0?' cs-overspent':'')+'" aria-label="Skill point budget"><div><h2>Unused Skill Points</h2><strong data-unused-skills>'+value+'</strong></div><p class="cs-caption">'+(b.known?b.totalBudget+' available · '+b.ranks+' spent':b.ranks+' spent · Set INT and supported class levels')+'</p>'+(b.known?'<meter min="0" max="'+Math.max(1,b.totalBudget)+'" value="'+Math.max(0,b.unused)+'" aria-label="Remaining skill points"></meter>':'')+'<details><summary>Show skill point calculation</summary><dl class="cs-pairs">'+[['Class skill-point budget',b.classBudget??'Unavailable'],['Favored +1 skill selections',b.favoredSkill],['Total available',b.totalBudget??'Unavailable'],['Skill ranks spent',b.ranks],['Unused skill points',value]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+e(v)+'</dd></div>').join('')+'</dl>'+b.rows.map(r=>'<p class="cs-caption">'+e(r.className)+' · '+r.level+' levels: '+(r.total===null?'Missing class data or INT':r.skillBase+' + INT '+r.intMod+' → '+r.perLevel+'/level × '+r.level+' = '+r.total)+'</p>').join('')+(b.unused<0?'<p role="status">Ranks exceed the budget by '+(-b.unused)+'.</p>':'')+'</details></section>';
}

export function renderCombatDetails(data,kind){
 const s=sheetStats(data);
 if(kind==='attack')return '<div class="cs-popup-metrics">'+[['Melee',s.melee],['Ranged',s.ranged],['Touch attack',s.touchAttack],['Ranged touch',s.rangedTouch],['CMB',s.cmb]].map(([label,value])=>metric(label,value,{roll:true})).join('')+'</div><div class="cs-section-tools">'+edit('attack','attack and initiative bonuses')+'</div>';
 return '<div class="cs-popup-metrics">'+metric('Touch',s.touch)+metric('Flat-footed',s.flat)+metric('CMD',s.cmd)+'</div><p class="cs-caption">Equipped Armor Bonus: '+signed(s.encumbrance.armor.bodyBonus)+' armor + '+signed(s.encumbrance.armor.shieldBonus)+' shield = '+signed(s.encumbrance.armorBonus)+'. Max DEX to AC: '+(Number.isFinite(s.encumbrance.maxDex)?signed(s.encumbrance.maxDex):'unrestricted')+'.</p><div class="cs-section-tools">'+edit('defense','defense')+'<button class="cs-text-button" type="button" data-formula="AC">AC calculation</button></div>';
}
