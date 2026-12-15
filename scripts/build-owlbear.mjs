import {mkdir,readFile,writeFile,cp} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
export async function buildOwlbear(output,origin){
 const directory=output+'/owlbear';await mkdir(directory,{recursive:true});
 await cp(new URL('../public/owlbear/',import.meta.url),directory,{recursive:true});
 const url=new URL(origin);if(url.protocol!=='https:'||url.origin!==origin)throw Error('Owlbear requires an exact HTTPS origin.');
 const manifest=JSON.parse(await readFile(directory+'/manifest.json','utf8'));
 manifest.homepage_url=origin+'/';
 manifest.icon=origin+'/owlbear/icon.svg';
 manifest.action.icon=origin+'/owlbear/sheet-action.svg';
 manifest.action.popover=origin+'/owlbear/index.html';
 manifest.background_url=origin+'/owlbear/background.html';
 await writeFile(directory+'/manifest.json',JSON.stringify(manifest,null,2)+'\n');
 for(const name of ['action','connect','sheet','background','party-overlay','party-ac-editor','initiative','battle-add'])await build({entryPoints:[fileURLToPath(new URL('../src/owlbear/'+name+'.mjs',import.meta.url))],bundle:true,format:'esm',platform:'browser',target:'es2022',minify:true,outfile:directory+'/'+name+'.js'});
 const head='<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><link rel="icon" href="/owlbear/icon.svg"><link rel="stylesheet" href="/owlbear/owlbear.css">';
 await writeFile(directory+'/index.html',`<!doctype html><html lang="en"><head>${head}<title>Cosmos · Owlbear</title><script type="module" src="/owlbear/action.js"></script></head><body>
 <main class="extension-panel"><h1 class="cosmos-title"><img src="/owlbear/icon.svg" alt="">Cosmos</h1>

 <nav class="cosmos-tabs" role="tablist" aria-label="Cosmos">
 <button role="tab" id="tab-character" aria-controls="panel-character" data-panel-tab="character" aria-selected="true">Character</button>
 <button role="tab" id="tab-initiative" aria-controls="panel-initiative" data-panel-tab="initiative" aria-selected="false" tabindex="-1">Initiative</button>
 <button role="tab" id="tab-settings" aria-controls="panel-settings" data-panel-tab="settings" aria-selected="false" tabindex="-1">Settings</button></nav>
 <section role="tabpanel" id="panel-initiative" aria-labelledby="tab-initiative" class="initiative-tab" data-panel-view="initiative" hidden><div class="initiative-panel" data-initiative-panel><header class="battle-heading">Initiative</header><div class="battle-scroll"><table><thead><tr><th aria-label="Initiative">Init</th><th>Name</th><th>HP</th><th>MP</th><th>AC</th></tr></thead><tbody></tbody></table><p data-empty>No combatants in this scene</p></div><footer><button data-turn="-1" aria-label="Previous turn" hidden>‹</button><strong data-round>Round 1</strong><button data-turn="1" aria-label="Next turn" hidden>›</button></footer><div class="combat-end-row"><button type="button" class="combat-end-button" data-end-battle hidden>End Battle</button></div><section class="combat-approvals" data-combat-approvals hidden><h2>GM validation requests</h2><div data-combat-approval-list></div></section></div></section>
 <section role="tabpanel" id="panel-settings" aria-labelledby="tab-settings" class="settings-panel" data-panel-view="settings" hidden>
 <div class="settings-group">
  <label class="setting-line">Roll visibility <select data-roll-audience><option value="everyone">Everyone</option><option value="self">Only me</option><option value="dm">Me and GM</option></select></label>
  <label class="setting-line">Simple hit/miss<input type="checkbox" data-simple-hit-miss></label>
 </div>
 <details class="cosmos-admin-settings" data-admin-settings hidden><summary>Admin settings</summary>
  <section class="cosmos-admin" data-admin-controls hidden>
   <header><strong>Party</strong><span data-tracker-status>Connecting…</span></header>
   <label class="setting-line">Show party<input type="checkbox" data-layout="party"></label>
   <div class="party-options">
    <label>Size<select data-layout="partySize"><option value="large">Large</option><option value="medium" selected>Medium</option><option value="small">Small</option><option value="compact">Compact</option></select></label>
    <label>Position<select data-layout="partyDock"><option value="top">Top</option><option value="bottom">Bottom</option><option value="left">Left</option><option value="right">Right</option></select></label>
    <label>Per row<select data-layout="partyColumns"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select></label>
   </div>
   <h3>Tokens</h3>
   <label class="setting-line">HP bars<input type="checkbox" data-layout="initiative"></label>
   <label class="setting-line">Show NPC HP to players<input type="checkbox" data-layout="npcHp"></label>
   <label class="setting-line">Suggest targets<input type="checkbox" data-recommend-target></label>
   <h3>Combat</h3>
   <label class="setting-line">Auto-apply damage and healing<input type="checkbox" data-combat-validation="autoHp" checked></label>
   <label class="setting-line">GM approval · Weapons<input type="checkbox" data-combat-validation="weapon"></label>
   <label class="setting-line">GM approval · Abilities and spells<input type="checkbox" data-combat-validation="ability"></label>
  </section>
 </details>
 <details class="history-disclosure" data-history-details><summary>Roll history</summary><div class="roll-panel"><header class="history-toolbar"><strong>Recent rolls</strong><button data-refresh-history aria-label="Refresh roll history" title="Refresh">↻</button></header><p data-history-status role="status"></p><ol class="roll-history" data-roll-history></ol><button type="button" class="history-more" data-roll-load-more hidden>Load 5 more</button></div></details>
 <details class="history-disclosure combat-history" data-combat-history><summary>Combat history</summary><div class="history-contents"><ol data-combat-events></ol><p class="cosmos-panel-note" data-combat-empty>No combat events yet.</p><button type="button" class="history-more" data-combat-load-more hidden>Load 5 more</button></div></details>
 </section>
 <section role="tabpanel" id="panel-character" aria-labelledby="tab-character" class="character-panel" data-panel-view="character"><p class="extension-status" role="status" data-status>Waiting for Owlbear…</p><div class="connect-prompt" data-connect-prompt><button class="primary" data-connect>Connect Cosmos account</button></div><div class="character-roster" data-character-roster><div class="character-grid" data-characters></div><section data-npc-group hidden><h2>NPCs</h2><div class="character-grid" data-npc-characters></div></section></div><div class="sheet-frames" data-sheet-frames hidden></div></section><dialog class="extension-sheet-picker" data-sheet-picker aria-label="Open character sheet"><h2>Open another character</h2><div class="sheet-picker-search-row"><label class="sheet-picker-search">Find sheet <input type="search" data-sheet-search maxlength="80" placeholder="Character or NPC name" autocomplete="off"></label><button type="button" data-sheet-search-go>Search</button></div><p data-sheet-search-status role="status"></p><div class="sheet-picker-list" data-sheet-choices></div><form method="dialog"><button type="submit">Cancel</button></form></dialog>
 </main><button class="panel-resize" data-resize aria-label="Resize panel. Drag, or use arrow keys; hold Shift for larger steps." title="Drag to resize">◢</button></body></html>`);
 await writeFile(directory+'/connect.html','<!doctype html><html lang="en"><head>'+head+'<title>Connect Cosmos to Owlbear</title><script type="module" src="/owlbear/connect.js"></script></head><body><main class="connect-card"><h1>Connect your Cosmos account</h1><p role="status">Checking sign-in…</p><div class="connect-actions"><a class="button primary" href="/signin.html" target="_blank" rel="noopener">Sign in to Cosmos</a><a class="button" href="/account.html" target="_blank" rel="noopener">Finish profile</a><button data-check-signin>Check sign-in</button></div><p class="connect-note">Sign in, then check your connection. This window closes after connecting.</p></main></body></html>');
 let sheet=await readFile(output+'/sheet.html','utf8');
 sheet=sheet.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/\b(href|src)="(?!https?:|\/|#)([^"]+)"/g,'$1="/$2"').replace('<body ','<body data-owlbear-sheet="true" ').replace('</head>','<link rel="stylesheet" href="/owlbear/sheet.css"><script type="module" src="/owlbear/sheet.js"></script></head>');
 await writeFile(directory+'/sheet.html',sheet);
 await writeFile(directory+'/sheet.css','body[data-owlbear-sheet]{min-width:0}body[data-owlbear-sheet] [data-delete-character],body[data-owlbear-sheet] .cs-sheet-tabs{display:none!important}');
 await mkdir(directory+'/party',{recursive:true});
 const partyHead='<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><link rel="icon" href="/owlbear/party-icon.svg"><link rel="stylesheet" href="/owlbear/party.css">';
 await writeFile(directory+'/background.html','<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Cosmos background</title><script type="module" src="/owlbear/background.js"></script></head><body></body></html>');
 await writeFile(directory+'/party/overlay.html',`<!doctype html><html lang="en" class="portrait-strip"><head>${partyHead}<title>Cosmos party</title><script type="module" src="/owlbear/party-overlay.js"></script></head><body class="overlay-body"><header class="party-title-bar"><span>Party</span></header><main class="status-cards" data-status-cards></main></body></html>`);
 await writeFile(directory+'/party/ac-edit.html',`<!doctype html><html lang="en"><head>${partyHead}<title>Cosmos · Edit AC</title><script type="module" src="/owlbear/party-ac-editor.js"></script></head><body class="party-ac-popup"><header><strong>Edit defenses</strong><button type="button" data-ac-close aria-label="Close AC editor">×</button></header><p data-ac-character></p><form data-ac-form hidden><div class="party-ac-grid"><label>AC<input name="ac" type="number" step="1" min="-9999999" max="9999999" required></label><label>Touch<input name="touch" type="number" step="1" min="-9999999" max="9999999" required></label><label>Flat-footed<input name="flat" type="number" step="1" min="-9999999" max="9999999" required></label><label>CMD<input name="cmd" type="number" step="1" min="-9999999" max="9999999" required></label></div><button type="submit">Save defenses</button></form><p data-ac-status role="status">Connecting…</p></body></html>`);
 await writeFile(directory+'/initiative.html',`<!doctype html><html lang="en"><head>${partyHead}<title>Cosmos initiative</title><script type="module" src="/owlbear/initiative.js"></script></head><body class="initiative-body"><main class="initiative-panel"><header class="battle-heading">Initiative</header><div class="battle-scroll"><table><thead><tr><th aria-label="Initiative">Init</th><th>Name</th><th>HP</th><th>MP</th><th>AC</th></tr></thead><tbody></tbody></table><p data-empty>No combatants</p></div><footer><button data-turn="-1" aria-label="Previous turn" hidden>‹</button><strong data-round>Round 1</strong><button data-turn="1" aria-label="Next turn" hidden>›</button></footer><div class="combat-end-row"><button type="button" data-end-battle hidden>End Battle</button></div><section data-combat-approvals hidden><div data-combat-approval-list></div></section><details data-combat-history><summary>Combat history</summary><ol data-combat-events></ol><p data-combat-empty>No combat events yet.</p><button data-combat-load-more hidden>Load 5 more</button></details></main></body></html>`);
 await writeFile(directory+'/battle-add.html',`<!doctype html><html lang="en"><head>${partyHead}<title>Add to battle</title><script type="module" src="/owlbear/battle-add.js"></script></head><body><form class="battle-setup"><h1 data-name></h1><label>Sheet<select name="npcId"><option value="">Manual stats</option></select></label><fieldset><label>HP <input name="hp" type="number" min="0" max="9999999" placeholder="Untracked"></label><label>MP <input name="mp" type="number" value="0" min="0" max="9999999" required></label><label>AC <input name="ac" type="number" value="10" min="-9999999" max="9999999" required></label><label>Initiative <input name="initiative" type="number" value="0" min="-9999" max="9999" required></label></fieldset><p role="status"></p><button type="submit" disabled>Add to battle</button></form></body></html>`);
 console.log('Built Cosmos Owlbear extension at /owlbear/manifest.json.');
 console.log('Built unified Cosmos party and initiative displays.');
}
