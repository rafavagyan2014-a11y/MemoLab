/* MemoLab AI & Pro extension. No paid service, no server-side model, no personal-data transfer. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const lang = document.documentElement.lang.slice(0,2) || 'hy';
const tx = window.MEMO_PLUS_I18N || {};
const T = {
 hy: {ready:'Մեմոն պատրաստ է օգնելու։',guide:'Ուղեցույցի ռեժիմ․ սա իրական ԱԲ չէ։ Ընտրիր խաղը կամ գրիր հարց։',aiReady:'Իրական ԱԲ-ն աշխատում է քո սարքում․ կարող ես հարցեր տալ։',unavailable:'Այս սարքում տեղային ԱԲ-ն չհաջողվեց միացնել։ Աշխատում է անվճար ուղեցույցը։',loading:'Տեղային ԱԲ մոդելը բեռնվում է։ Առաջին անգամ կարող է ներբեռնվել մեծ ֆայլ։',private:'Մի գրիր գաղտնաբառ, հասցե կամ առողջական տվյալներ։ ԱԲ-ն կարող է սխալվել։',nonogram:'Ճապոնական խաչբառում տողի կողքի թվերը ցույց են տալիս հաջորդական ներկված վանդակների խմբերը։ Օրինակ՝ 3,1 նշանակում է երեք ներկված վանդակ, առնվազն մեկ դատարկ և մեկ ներկված։',sudoku:'Սուդոկուում յուրաքանչյուր տողում, սյունակում և 3×3 քառակուսում 1–9 թվերը չպետք է կրկնվեն։ Սկսիր այն վանդակներից, որտեղ միայն մեկ թիվ է հնարավոր։',streak:'Streak-ի համար ամեն օր ավարտիր մեկ վարժություն՝ մուտք գործած հաշվով։ 16-րդ անընդմեջ օրը Pro-ն բացվում է անվճար։',memory:'Հիշողությունը մարզելու համար փորձիր 5 բառը հիշել, 30 վայրկյան անց կրկնել հակառակ հերթով։ Կարող ես նաև անել Սուդոկու կամ նոր լեզվի 5 բառ սովորել։',chat:'Ես հիմա պարզ ուղեցույց եմ, ոչ իրական AI։ Հարցրու՝ «Սուդոկու», «ճապոնական խաչբառ», «Streak» կամ «հիշողության վարժություն»։',watch:'Դիտորդ',stop:'Դադարեցնել դիտումը',noGames:'Այս պահին ընկերներիդ թույլատրված խաղեր չկան։',enablePrompt:'Թույլատրել Pro ընկերներին դիտել և գրել այս խաղում',agree:'Երկու խաղացողներն էլ պետք է համաձայնեն։',report:'Բողոքել',reportOk:'Բողոքն ուղարկվել է ադմինին։',proOnly:'Այս հնարավորությունը բացվում է Pro-ի հետ՝ 16-րդ օրը։',remember:'Հիշիր այս բառերի հերթականությունը (15 վայրկյան)․',reverse:'Գրիր բառերը հակառակ հերթով՝ բացատներով։',math:'Լուծիր 5 օրինակը։',submit:'Ստուգել',close:'Փակել',viewer:'Pro դիտորդներ',status:'Աշխատում է տեղային սարքում՝ առանց վճարովի API-ի։'},
 en: {ready:'Memo is ready to help.',guide:'Guided mode: this is not an AI model. Choose a game or ask a question.',aiReady:'The AI model is running locally on your device.',unavailable:'Local AI could not start on this device. Guided help is available.',loading:'Downloading a local AI model. The first download may be large.',private:'Do not share passwords, addresses or health information. AI can make mistakes.',nonogram:'In a nonogram, clues show consecutive runs of filled cells. For instance 3,1 means three filled cells, at least one blank, then one filled cell.',sudoku:'Every row, column, and 3×3 block in Sudoku must contain 1–9 without repetition. Start with cells that have one possible number.',streak:'Finish one exercise each day while signed in. Pro unlocks for free after 16 consecutive days.',memory:'Try remembering five words and saying them in reverse 30 seconds later. You can also practice Sudoku or learn five words in a new language.',chat:'I am currently a guided helper, not real AI. Ask about Sudoku, nonograms, Streak, or memory practice.',watch:'Spectator',stop:'Stop watching',noGames:'No games from your friends are currently shared.',enablePrompt:'Allow Pro friends to watch and chat in this game',agree:'Both players must opt in.',report:'Report',reportOk:'Report sent to admin.',proOnly:'Unlocks with Pro after 16 days.',remember:'Remember these words (15 seconds):',reverse:'Type them in reverse order separated by spaces.',math:'Solve five questions.',submit:'Check',close:'Close',viewer:'Pro spectators',status:'Runs on your device without a paid API.'},
 ru: {ready:'Мемо готов помочь.',guide:'Режим подсказок: это не языковая модель ИИ. Выбери игру или задай вопрос.',aiReady:'Модель ИИ работает на твоём устройстве.',unavailable:'Не удалось запустить локальный ИИ. Доступны обычные подсказки.',loading:'Загружается локальная модель ИИ. Первая загрузка может быть большой.',private:'Не сообщай пароли, адреса или данные о здоровье. ИИ может ошибаться.',nonogram:'В японском кроссворде числа обозначают группы закрашенных клеток. Например, 3,1 — три клетки, минимум одна пустая и одна закрашенная.',sudoku:'В каждой строке, столбце и квадрате 3×3 судоку не должно быть повторов 1–9. Начни с клеток с единственным возможным числом.',streak:'Каждый день заканчивай упражнение со своим аккаунтом. После 16 дней подряд Pro откроется бесплатно.',memory:'Попробуй запомнить пять слов и повторить их в обратном порядке через 30 секунд. Можно тренироваться на судоку или новых иностранных словах.',chat:'Сейчас я обычный помощник, не ИИ. Спроси про судоку, японский кроссворд, Streak или память.',watch:'Наблюдатель',stop:'Закончить просмотр',noGames:'Друзья пока не открывали игры для зрителей.',enablePrompt:'Разрешить Pro-друзьям смотреть и писать в этой игре',agree:'Оба игрока должны согласиться.',report:'Пожаловаться',reportOk:'Жалоба отправлена администратору.',proOnly:'Откроется вместе с Pro после 16 дней.',remember:'Запомни порядок слов (15 секунд):',reverse:'Напиши слова в обратном порядке через пробел.',math:'Реши пять примеров.',submit:'Проверить',close:'Закрыть',viewer:'Pro-зрители',status:'Работает на устройстве без платного API.'}
}[lang] || {};
function el(tag,text,parent,cls){const e=document.createElement(tag);if(text!==null&&text!==undefined)e.textContent=String(text);if(cls)e.className=cls;if(parent)parent.append(e);return e}
function makeBtn(txt,onclick,parent,cls='btn'){const b=el('button',txt,parent,cls);b.type='button';b.onclick=onclick;return b}

// Real AI is created only on a direct user gesture. No remote inference or API credentials.
let aiMode='guide',engine=null,builtin=null,aiBusy=false,aiError='',dialog=[{role:'system',content:'You are Memo, a gentle educational game helper for MemoLab. Reply succinctly in the user language, support Armenian, Russian and English. Offer memory games, Sudoku and nonogram tips, playful riddles. Do not claim medical expertise. Do not ask for identifying information. If unsure, say so.'}];
const aiLog=$('memoAiLog');
function bubble(text,mine=false){const b=el('div',text,aiLog,'memo-ai-bubble'+(mine?' mine':''));aiLog.scrollTop=aiLog.scrollHeight;return b}
function status(text){$('memoAiStatus').textContent=text}
// A visible diagnostics panel helps families know why a local model cannot run.
const aiDiagnostics=el('div',null,$('memoAiGuide').parentElement,'memo-ai-diagnostics');
aiDiagnostics.style.cssText='margin:.65rem 0;padding:.65rem;border:1px solid var(--line,#cbbda5);border-radius:10px;white-space:pre-line;font-size:.9rem;display:none';
const diagButton=makeBtn(lang==='hy'?'🔎 Ստուգել ԱԲ-ի հասանելիությունը':lang==='ru'?'🔎 Проверить поддержку ИИ':'🔎 Check AI compatibility',async()=>{
 diagButton.disabled=true;aiDiagnostics.style.display='block';
 const lines=[];
 lines.push('HTTPS: '+(location.protocol==='https:'?'✓':'✗'));
 lines.push('Browser: '+navigator.userAgent.match(/Chrome\/\d+|Edg\/\d+|Firefox\/\d+|Safari\/\d+/)?.[0]);
 lines.push('Native Prompt API: '+('LanguageModel' in window?'detected':'unavailable'));
 lines.push('WebGPU API: '+(navigator.gpu?'detected':'unavailable'));
 if(navigator.gpu){try{const adapter=await navigator.gpu.requestAdapter();lines.push('WebGPU adapter: '+(adapter?'ready':'not available'));if(adapter){const info=adapter.info;lines.push('GPU: '+(info?.vendor||'unknown'));const req=944.62;lines.push('Suggested model: Qwen2.5 0.5B / ~945 MB GPU memory');}}
 catch(e){lines.push('WebGPU error: '+String(e?.message||e).slice(0,160));}}
 if(aiError)lines.push('Last AI error: '+aiError);
 lines.push(lang==='hy'?'Աշխատանքի համար Chrome/Edge-ի արդիական տարբերակ և համապատասխան GPU է պետք։':lang==='ru'?'Нужны современный Chrome/Edge и совместимая видеокарта.':'A modern Chrome/Edge browser and compatible GPU are needed.');
 aiDiagnostics.textContent=lines.join('\n');diagButton.disabled=false;
},$('memoAiGuide').parentElement);
let riddlePending=false;
function guideReply(question){const q=question.toLocaleLowerCase();
 if(riddlePending){riddlePending=false;const right=/time|ժամանակ|врем/.test(q);return right?(lang==='hy'?'Ճիշտ է՝ ժամանակը։ Իսկ հիմա փորձիր Սուդոկու։':lang==='ru'?'Верно, время! Попробуй судоку.':'Correct, time! Try a Sudoku puzzle.'):(lang==='hy'?'Պատասխանը ժամանակն է։ Ցանկանո՞ւմ ես նոր հանելուկ։':lang==='ru'?'Ответ — время. Хочешь ещё загадку?':'The answer is time. Want another riddle?');}
 if(/հանելուկ|загадк|riddle|զրուց|поговор|talk|բարև|привет|hello/.test(q)){riddlePending=true;return lang==='hy'?'Հանելուկ․ Ի՞նչն է միշտ առաջ գնում, բայց երբեք հետ չի դառնում։':lang==='ru'?'Загадка: что всегда идёт вперёд и никогда не возвращается?':'Riddle: What always moves forward but never comes back?';}
if(/sudoku|սուդոկ|судоку/.test(q))return T.sudoku;if(/nonogram|ճապոն|խաչբառ|япон|кроссворд/.test(q))return T.nonogram;if(/streak|սթր|стрейк|pro|պրո|про/.test(q))return T.streak;if(/memory|հիշ|памят|упражнен/.test(q))return T.memory;return lang==='hy'?'Այս հարցի համար իրական ԱԲ-ն դեռ միացված չէ։ Սեղմիր «Միացնել իրական ԱԲ-ն», կամ ընտրիր վերևի թեմաներից մեկը։':lang==='ru'?'Для этого вопроса нужен настоящий ИИ. Нажми «Включить ИИ» или выбери одну из тем выше.':'This question needs the real AI model. Press “Enable AI” or choose a topic above.';}
const chips=lang==='ru'?['Судоку','Японский кроссворд','Streak','Упражнение на память']:lang==='en'?['Sudoku','Nonogram','Streak','Memory exercise']:['Սուդոկու','Ճապոնական խաչբառ','Streak','Հիշողության վարժություն'];
for(const q of chips)makeBtn(q,()=>{$('memoAiInput').value=q;$('memoAiForm').requestSubmit()},$('memoAiChips'));
bubble(T.ready);status(T.guide);$('memoAiNote').textContent=T.private;
$('memoAiGuide').onclick=()=>{aiMode='guide';status(T.guide)};
$('memoAiEnable').onclick=async()=>{
 if(aiBusy||aiMode==='ai')return;aiBusy=true;$('memoAiEnable').disabled=true;status(T.loading);
 try{
  // Native Chrome / Edge on-device Prompt API, when available.
  if('LanguageModel' in window){
   try {
    const availability=await LanguageModel.availability();
    if(availability!=='unavailable'){
     builtin=await LanguageModel.create({monitor:m=>m.addEventListener('downloadprogress',ev=>status(T.loading+' '+Math.round(ev.loaded*100)+'%'))});
     aiMode='ai';status(T.aiReady);bubble(T.aiReady);return;
    }
   }catch(nativeError){console.warn('Native model unavailable',nativeError?.message);builtin=null}
  }
  // Portable GPU fallback. Approx. 1 GB VRAM; model download is opt-in and cacheable.
  if(!navigator.gpu)throw Error('WebGPU is not available in this browser');
  const gpuAdapter=await navigator.gpu.requestAdapter();
  if(!gpuAdapter)throw Error('No compatible WebGPU graphics adapter found');
  const mod=await import('https://esm.run/@mlc-ai/web-llm');
  const modelId='Qwen2.5-0.5B-Instruct-q4f16_1-MLC';
  if(!mod.prebuiltAppConfig.model_list.some(m=>m.model_id===modelId))throw Error('Configured model not found in WebLLM');
  engine=await mod.CreateMLCEngine(modelId,{
    initProgressCallback:progress=>status(T.loading+' '+(progress.text||'').slice(0,140))
  });
  aiMode='ai';status(T.aiReady);bubble(T.aiReady);
 }catch(err){
  aiError=String(err?.message||err).slice(0,240);
  console.warn('Local AI unavailable:',aiError);
  aiMode='guide';status(T.unavailable+' '+aiError);
  bubble(lang==='hy'?'ԱԲ մոդելը չմիացավ։ Սեղմիր «Ստուգել ԱԲ-ի հասանելիությունը», որպեսզի տեսնես պատճառը։':lang==='ru'?'ИИ не запустился. Нажми «Проверить поддержку ИИ», чтобы узнать причину.':'AI did not start. Click “Check AI compatibility” to see the reason.');
 }
 finally{aiBusy=false;$('memoAiEnable').disabled=aiMode==='ai'}
};
$('memoAiForm').onsubmit=async e=>{
 e.preventDefault();if(aiBusy)return;const q=$('memoAiInput').value.trim().slice(0,500);if(!q)return;
 $('memoAiInput').value='';bubble(q,true);
 if(aiMode!=='ai'){
  const reply=guideReply(q);
  bubble(reply);
  return;
 }
 aiBusy=true;$('memoAiSend').disabled=true;const response=bubble('…');
 try{
  let answer='';
  if(builtin){answer=String(await builtin.prompt(q));}
  else if(engine){dialog.push({role:'user',content:q});const messages=[dialog[0],...dialog.slice(1).slice(-8)];const result=await engine.chat.completions.create({messages,temperature:0.6,max_tokens:250});answer=result.choices?.[0]?.message?.content||'';dialog.push({role:'assistant',content:answer});}
  response.textContent=answer.trim()||T.chat;
 }catch(err){
  aiError=String(err?.message||err).slice(0,240);
  response.textContent=T.unavailable+' '+aiError;
  aiMode='guide';status(T.unavailable);
 }
 finally{aiBusy=false;$('memoAiSend').disabled=false;aiLog.scrollTop=aiLog.scrollHeight}
};

// Pro members are authenticated by the server; UI-only checks cannot grant access.
let isPro=false,proUsername='',spectatorId='',spectatorTick=0,fetching=false,lastRooms=0,proMiniTimer=null;
function onMember(p){isPro=!!p?.pro&&!p.admin;proUsername=p?.username||'';$('memoMorePro').hidden=!isPro;}
const reverseWords={hy:['գիրք','ծով','աստղ','լույս','ծառ','քամի','ծաղիկ','երգ','գետ','ամպ','խաղ','ժպիտ'],en:['book','sea','star','light','tree','wind','flower','song','river','cloud','game','smile'],ru:['книга','море','звезда','свет','дерево','ветер','цветок','песня','река','облако','игра','улыбка']}[lang] || [];
function miniRoot(){clearTimeout(proMiniTimer);const root=$('memoProMiniResult');root.replaceChildren();if(!isPro){el('p',T.proOnly,root);return null}return root}
$('memoProReverse').onclick=()=>{
 const root=miniRoot();if(!root)return;
 const arr=[...reverseWords].sort(()=>Math.random()-.5).slice(0,8);
 el('p',T.remember,root);const display=el('h3',arr.join(' · '),root);
 const deadline=Date.now()+15000;const count=el('p','15 s',root);
 function tick(){const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));count.textContent=left+' s';if(left>0){proMiniTimer=setTimeout(tick,240);return}display.remove();count.remove();const form=el('form',null,root);const instruction=el('label',T.reverse,form);const input=el('input',null,instruction);input.required=true;input.maxLength=250;const submit=el('button',T.submit,form,'btn primary');submit.type='submit';form.onsubmit=e=>{e.preventDefault();const response=input.value.trim().toLocaleLowerCase().split(/[\s,;·]+/).filter(Boolean);const expected=[...arr].reverse();const score=expected.filter((w,i)=>w===response[i]).length;root.replaceChildren();el('h3',score+'/8',root);el('p',expected.join(' · '),root);if(typeof markDaily==='function')markDaily('words')};input.focus();}
 tick();
};
$('memoProMath').onclick=()=>{
 const root=miniRoot();if(!root)return;const a=Array.from({length:5},()=>[Math.floor(Math.random()*40)+11,Math.floor(Math.random()*40)+11]);
 const form=el('form',null,root);el('p',T.math,form);const inputs=[];
 for(let i=0;i<5;i++){const line=el('label',a[i][0]+' + '+a[i][1]+' = ',form);const input=el('input',null,line);input.type='number';input.required=true;input.style.maxWidth='90px';inputs.push(input)}
 const send=el('button',T.submit,form,'btn primary');send.type='submit';form.onsubmit=e=>{e.preventDefault();let score=a.filter(([x,y],i)=>Number(inputs[i].value)===x+y).length;root.replaceChildren();el('h3',score+'/5',root);if(typeof markDaily==='function')markDaily('numbers')};
};

function onRoomPaint(r){
 const root=$('onlineGame');if(!root||r.status!=='active')return;
 const b=el('div',null,root,'memo-pro-consent');b.id='memoProConsentBox';
 const label=el('label',null,b);const checkbox=el('input',null,label);checkbox.type='checkbox';checkbox.id='memoProConsentCheck';el('span',tx.consent||T.enablePrompt,label);
 const line=el('p',T.agree,b,'muted');line.id='memoProConsentStatus';
 const info=el('p','',b,'muted');info.id='memoProViewers';
 checkbox.checked=r.proConsent?.[onlineMe]===true;
 checkbox.onchange=async()=>{
  checkbox.disabled=true;
  try{let updated=await api('room/pro-consent',{id:r.id,enabled:checkbox.checked});onRoom(updated)}
  catch(e){line.textContent=e.message;checkbox.checked=!checkbox.checked}
  finally{checkbox.disabled=false}
 };
 onRoom(r);
}
function onRoom(r){
 const cb=$('memoProConsentCheck'),line=$('memoProConsentStatus'),v=$('memoProViewers');
 if(cb&&!cb.disabled)cb.checked=r.proConsent?.[onlineMe]===true;
 if(line)line.textContent=r.proConsent?.[r.a]&&r.proConsent?.[r.b] ? (lang==='hy'?'Երկու մասնակիցներն էլ թույլատրել են Pro դիտորդներին։':lang==='ru'?'Оба игрока разрешили наблюдение.':'Both players allow spectators.') : T.agree;
 if(v)v.textContent=r.proViewers?.length?T.viewer+': '+r.proViewers.join(', '):'';
}
async function onOnlineState(j){
 isPro=!!j.profile?.pro&&!j.profile.admin;proUsername=j.me||'';
 const box=$('memoProFriends');box.hidden=!isPro;
 if(!isPro){if(spectatorId)closeSpectator();return}
 if(Date.now()-lastRooms>8000){lastRooms=Date.now();try{const r=await api('pro/rooms');const list=$('memoProFriendRooms');list.replaceChildren();if(!r.rooms.length)el('p',tx.noRooms||T.noGames,list,'muted');
  for(const room of r.rooms){const row=el('div',null,list,'online-row');el('span',room.kind+' · '+room.a+' / '+room.b,row);makeBtn(tx.watch||T.watch,()=>openSpectator(room.id),row)}
 }catch(e){$('memoProFriendStatus').textContent=e.message}}
 if(spectatorId&&!fetching&&Date.now()-spectatorTick>1200){fetching=true;spectatorTick=Date.now();try{const r=await api('pro/room?id='+encodeURIComponent(spectatorId));drawSpectator(r)}catch(e){$('memoProFriendStatus').textContent=e.message;closeSpectator()}finally{fetching=false}}
}
async function openSpectator(id){closeSpectator();spectatorId=id;lastRooms=0;$('memoProFriendStatus').textContent='';try{let r=await api('pro/room?id='+encodeURIComponent(id));drawSpectator(r)}catch(e){$('memoProFriendStatus').textContent=e.message;closeSpectator()}}
function closeSpectator(){const old=spectatorId;spectatorId='';$('memoProSpectator').replaceChildren();if(old)api('pro/leave',{id:old}).catch(()=>{})}
function drawSpectator(r){
 if(r.id!==spectatorId)return;
 const root=$('memoProSpectator');root.replaceChildren();const panel=el('div',null,root,'memo-pro-spectator');
 el('h3',T.watch+' · '+r.a+' / '+r.b,panel);makeBtn(T.stop,closeSpectator,panel);
 if(r.kind==='chess'){
  const board=el('div',null,panel,'chess');
  if(typeof chessBoard==='function')chessBoard(board,r.history,-1,()=>{});
 }else {
  const n=r.kind==='nonogram'?r.puzzle.size:9;
  const board=el('div',null,panel,'memo-pro-miniboard');board.style.gridTemplateColumns=`repeat(${n},1fr)`;
  const vals=(r.values||r.puzzle),fixed=r.kind==='nonogram'?[]:r.puzzle;
  vals.forEach((v,i)=>{
   const cell=el('span',r.kind==='nonogram'?(v===2?'×':''):(v||''),board,(r.kind==='nonogram'&&v===1?'filled ':'')+(fixed[i]?'given':''));
  });
 }
 const note=el('p',lang==='hy'?'Հյուր ես․ խաղատախտակը փոխել չես կարող։':lang==='ru'?'Ты зритель, менять клетки нельзя.':'Spectator mode: you cannot change the board.',panel,'muted');
 const log=el('div',null,panel,'memo-pro-chatlog');
 for(const m of r.messages||[])el('p',m.by+': '+m.text,log);
 const form=el('form',null,panel,'row');const input=el('input',null,form);input.maxLength=300;input.required=true;input.placeholder=tx.prompt||'Message';const send=el('button',tx.send||'Send',form,'btn primary');send.type='submit';
 form.onsubmit=async e=>{e.preventDefault();send.disabled=true;try{await api('pro/message',{id:r.id,text:input.value.trim()});input.value='';const next=await api('pro/room?id='+encodeURIComponent(r.id));drawSpectator(next)}catch(e){note.textContent=e.message}finally{send.disabled=false}};
}
window.MemoPlus={onMember,onOnlineState,onRoom,onRoomPaint};
try{if(typeof memberProfile!=='undefined'&&memberProfile)onMember(memberProfile)}catch{}
})();
