'use strict';
// Node.js 18+; no third-party dependencies. Keep data directory persistent and private.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const C = (()=>{const module={exports:{}};
/* Standalone chess rules engine, shared by browser and server. */
(function(root){'use strict';
const dirs={n:[-33,-31,-18,-14,14,18,31,33],b:[-17,-15,15,17],r:[-16,-1,1,16],k:[-17,-16,-15,-1,1,15,16,17]},on=i=>i>=0&&i<128&&!(i&0x88),side=p=>!p||p==='.'?0:p===p.toUpperCase()?1:-1,sq=i=>'abcdefgh'[i&7]+(8-(i>>4)),key=m=>sq(m[0])+sq(m[1])+m[2];
function start(){let b=Array(128).fill('.');['rnbqkbnr','pppppppp','........','........','........','........','PPPPPPPP','RNBQKBNR'].forEach((r,i)=>[...r].forEach((p,j)=>b[i*16+j]=p));return {b,t:1,c:15,ep:-1,half:0,full:1};}
function attacked(s,target,by){for(let f=0;f<128;f++){if(!on(f)||side(s.b[f])!==by)continue;let p=s.b[f].toLowerCase();if(p==='p'){if(target===f-16*by-1||target===f-16*by+1)return true;continue}for(let d of dirs[p]||dirs.k)for(let t=f+d;on(t);t+=d){if(t===target)return true;if(s.b[t]!=='.'||p==='n'||p==='k')break}}return false}
const checked=(s,color=s.t)=>attacked(s,s.b.indexOf(color===1?'K':'k'),-color);
function apply(s,m){let [f,t,promo,flag]=m,b=s.b.slice(),piece=b[f],captured=b[t],c=s.c;b[f]='.';b[t]=promo?(s.t===1?promo.toUpperCase():promo):piece;if(flag==='ep')b[t+16*s.t]='.';if(flag==='castle'){let rf=t>f?f+3:f-4,rt=t>f?f+1:f-1;b[rt]=b[rf];b[rf]='.'}if(piece==='K')c&=~3;if(piece==='k')c&=~12;const bits={119:1,112:2,7:4,0:8};if(piece.toLowerCase()==='r')c&=~(bits[f]||0);if(captured.toLowerCase()==='r')c&=~(bits[t]||0);return {b,t:-s.t,c,ep:piece.toLowerCase()==='p'&&Math.abs(t-f)===32?(t+f)/2:-1,half:piece.toLowerCase()==='p'||captured!=='.'||flag==='ep'?0:s.half+1,full:s.full+(s.t===-1?1:0)}}
function pseudo(s){let out=[];for(let f=0;f<128;f++){if(!on(f)||side(s.b[f])!==s.t)continue;let p=s.b[f].toLowerCase();const add=(t,flag='')=>{if(s.b[t].toLowerCase()==='k')return;if(p==='p'&&((t>>4)===0||(t>>4)===7)){for(let q of ['q','r','b','n'])out.push([f,t,q,flag])}else out.push([f,t,'',flag])};if(p==='p'){let t=f-16*s.t;if(on(t)&&s.b[t]==='.'){add(t);let u=t-16*s.t;if((f>>4)===(s.t===1?6:1)&&s.b[u]==='.')add(u)}for(let d of [-1,1]){let u=t+d;if(!on(u))continue;if(side(s.b[u])===-s.t)add(u);else if(u===s.ep&&s.b[u]==='.'&&s.b[u+16*s.t]===(s.t===1?'p':'P'))add(u,'ep')}}else{for(let d of dirs[p]||dirs.k)for(let t=f+d;on(t);t+=d){if(side(s.b[t])===s.t)break;add(t);if(s.b[t]!=='.'||p==='n'||p==='k')break}let home=s.t===1?116:4,rook=s.t===1?'R':'r',bits=s.t===1?[1,2]:[4,8];if(p==='k'&&f===home&&!checked(s)){if((s.c&bits[0])&&s.b[f+3]===rook&&s.b[f+1]==='.'&&s.b[f+2]==='.'&&!attacked(s,f+1,-s.t)&&!attacked(s,f+2,-s.t))add(f+2,'castle');if((s.c&bits[1])&&s.b[f-4]===rook&&s.b[f-1]==='.'&&s.b[f-2]==='.'&&s.b[f-3]==='.'&&!attacked(s,f-1,-s.t)&&!attacked(s,f-2,-s.t))add(f-2,'castle')}}}return out}
const legal=s=>pseudo(s).filter(m=>!checked(apply(s,m),s.t));
function positionKey(s){return s.b.join('')+':'+s.t+':'+s.c+':'+(s.ep>=0&&legal(s).some(m=>m[3]==='ep')?s.ep:-1)}
function insufficient(s){let p=[];for(let i=0;i<128;i++)if(on(i)&&s.b[i]!=='.'&&s.b[i].toLowerCase()!=='k')p.push([s.b[i].toLowerCase(),((i>>4)+(i&7))%2]);return !p.length||(p.length===1&&['b','n'].includes(p[0][0]))||(p.every(x=>x[0]==='b')&&new Set(p.map(x=>x[1])).size===1)}
function status(h){let s=h[h.length-1],m=legal(s),c=checked(s);if(!m.length)return {done:true,text:c?(s.t===1?'Մատ․ հաղթեցին սևերը':'Մատ․ հաղթեցին սպիտակները'):'Ոչ-ոքի․ պատ'};if(insufficient(s)||s.half>=150||h.filter(x=>positionKey(x)===positionKey(s)).length>=5)return {done:true,text:'Ոչ-ոքի'};let claim=s.half>=100||h.filter(x=>positionKey(x)===positionKey(s)).length>=3;return {done:false,claim,text:(s.t===1?'Սպիտակների հերթն է':'Սևերի հերթն է')+(c?' · Շախ':'')}}
const values={p:100,n:320,b:330,r:500,q:900,k:0};function evaluate(s){let v=0;for(let i=0;i<128;i++)if(on(i)&&side(s.b[i])){let p=s.b[i].toLowerCase(),center=7-Math.abs((i&7)-3.5)-Math.abs((i>>4)-3.5);v+=side(s.b[i])*(values[p]+(p==='k'?0:center*5))}return v*s.t}
function ai(s,depth){const order=(s,ms)=>ms.sort((a,b)=>(values[s.b[b[1]].toLowerCase()]||0)-(values[s.b[a[1]].toLowerCase()]||0));function search(s,d,a,b){let ms=legal(s);if(!ms.length)return checked(s)?-100000-d:0;if(!d)return evaluate(s);let best=-Infinity;for(let m of order(s,ms)){let v=-search(apply(s,m),d-1,-b,-a);best=Math.max(best,v);a=Math.max(a,v);if(a>=b)break}return best}let best=-Infinity,chosen=null;for(let m of order(s,legal(s))){let v=-search(apply(s,m),depth-1,-Infinity,-best);if(v>best){best=v;chosen=m}}return chosen}
let api={start,legal,apply,key,side,sq,status,ai};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ChessRules=api;
})(typeof globalThis!=='undefined'?globalThis:this);

return module.exports;})();
const S = (()=>{const module={exports:{}};
(function(root){'use strict';function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}function generate(n=9,clues=30){let k=Math.sqrt(n),range=Array.from({length:n},(_,i)=>i),groups=()=>shuffle(Array.from({length:k},(_,i)=>i)).flatMap(g=>shuffle(Array.from({length:k},(_,i)=>g*k+i))),r=groups(),c=groups(),digits=shuffle(range.map(x=>x+1)),solution=r.flatMap(y=>c.map(x=>digits[(y*k+Math.floor(y/k)+x)%n])),puzzle=solution.slice();function count(v){let total=0;function go(){if(total>1)return;let pos=-1,opts=[];for(let i=0;i<v.length;i++)if(!v[i]){let y=Math.floor(i/n),x=i%n,used=new Set();for(let j=0;j<n;j++){used.add(v[y*n+j]);used.add(v[j*n+x]);used.add(v[(Math.floor(y/k)*k+Math.floor(j/k))*n+Math.floor(x/k)*k+j%k])}let a=digits.filter(d=>!used.has(d));if(!a.length)return;if(pos<0||a.length<opts.length){pos=i;opts=a;if(a.length===1)break}}if(pos<0){total++;return}for(let x of opts){v[pos]=x;go();v[pos]=0;if(total>1)return}}go();return total}let left=n*n;for(let i of shuffle(range.flatMap(y=>range.map(x=>y*n+x)))){if(left<=clues)break;let old=puzzle[i];puzzle[i]=0;if(count(puzzle.slice())===1)left--;else puzzle[i]=old}return {n,puzzle,solution}}let api={generate};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SudokuRules=api})(typeof globalThis!=='undefined'?globalThis:this);

return module.exports;})();
const NONOGRAMS=[
["11110","10010","11110","10000","10000"],
["11000","11000","11000","11110","11111"],
["11000","11000","11110","10010","10010"],
["11110","10011","10011","11110","00000"],
["01110","01010","01110","00110","00111"],
["11110","11110","00100","00100","00100"],
["00111","00101","00100","11100","11100"],
["11110","10010","11110","10100","10010"],
["11111","10000","11110","10000","10000"],
["01111","10000","10111","10001","01111"],
["0000110","0001010","0001111","1101110","1111110","0111100","0011000"],
["0111100","0100100","0111100","0001100","0001111","0001100","0001110"],
["0111000","0111000","0111000","0111000","0111110","0111111","0111111"],
["0001100","0001010","0111101","1100111","1111110","0111110","0011100"],
["0001000","0011000","0011100","0001000","0011100","0010100","0011100"],
["0001000","0011000","0111000","1111010","0001011","1111111","0111110"],
["1100000","1110110","0110101","0111111","0011110","0011100","0011110"],
["0011100","0111110","1111111","0001000","0001000","0101000","0011000"],
["0111000","1101100","1010100","1101101","0111101","0011111","0111111"],
["1100000","1100000","1100000","1111110","1111110","1100010","1100010"],
["0010100","0010100","0011101","1011111","1111111","0111110","0011100"],
["000001110","000011010","000011111","000011110","110111100","111111110","011111100","001111000","000110000"],
["000000101","000000111","000001101","000001111","000011110","100011110","100111110","111111110","001111110"],
["011110000","110011000","110011000","011110000","000110000","000111110","000110000","000111111","000110000"],
["011110000","011110000","011110000","011010000","011110000","011111000","011111110","011111111","011111111"],
["000000111","000001110","000011100","000111000","011110000","110111000","111111000","011110000","001100000"],
["000010000","000110000","001110000","011110100","111110110","000010111","111111111","011111110","001111100"],
["000001101","000011111","000011011","000111111","001111000","111111100","101111100","001000100","001100110"],
["001110000","001110110","111111111","100111001","101101101","101101101","100111001","111111111","000000000"],
["000011110","000110011","000110011","001111101","111011111","011111111","001111110","001111110","000111100"],
["001111000","011001100","110110110","110100110","011001101","001111101","000111111","001111111","011111110"],
["011111100","010000100","010000111","010000101","010000111","011111100","001111000","111111110","011111100"],
["000000000","001110000","001111000","011111100","011011110","111111111","111111111","011111111","000000000"],
["00000001110","00000011011","00000011111","00000011110","00000111100","11001111100","11111111100","01111111000","00111110000","00011110000","00011011000"],
["00000001001","00000001111","00000011011","00000011111","00000111110","10000111110","10001111110","11011111110","11111111110","00111111110","00011101110"],
["00000100000","00001100000","00011100000","00111100100","01111100110","11111100111","00000100000","11111111111","01111111110","00111111100","00011111000"],
["00000111100","00001100110","00001000010","00011111010","11011111110","01111111110","00111111110","00111111110","00011111100","00011111100","00001111000"],
["00011111000","00110001100","01101110110","11011011011","11011000011","01101111110","00110000101","00011111101","00000111111","00011111111","00111111110"],
["00000000000","00011100000","00011110000","00110111000","00111011100","01111101110","01111111111","11111111111","11111111111","01111111111","00000000000"],
["00011110000","00011110110","00111111110","11111111111","10001110001","10011011001","10010001001","10011011001","10001110001","11111111111","00000000000"],
["00000011100","00000111110","00000110110","00110111110","00011111110","00001110100","00000110000","00100110000","00111110000","00011110000","00000110000"],
["00000011001","00000111111","00000110111","00001111111","00011111000","00111111100","11111111100","10111111100","00110001100","00110001100","00111001110"]];
function runs(a){let out=[],n=0;for(let v of [...a,0]){if(v===1)n++;else if(n){out.push(n);n=0}}return out.length?out:[0]}
const nonoBags=new Map(),nonoLast=new Map();
function nonoPuzzle(d){
 let sizes=[5,7,9,11],n=sizes[Math.max(0,Math.min(3,Math.floor(Number(d)||0)))],bag=nonoBags.get(n);
 if(!bag||!bag.length){bag=NONOGRAMS.filter(x=>x.length===n);for(let i=bag.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}if(bag.length>1&&bag[bag.length-1]===nonoLast.get(n)){[bag[0],bag[bag.length-1]]=[bag[bag.length-1],bag[0]]}nonoBags.set(n,bag)}
 let p=bag.pop();nonoLast.set(n,p);let grid=p.map(s=>[...s].map(Number));return {size:n,rows:grid.map(runs),cols:grid[0].map((_,i)=>runs(grid.map(r=>r[i]))),solution:grid.flat()}
}
function nonoSolved(p,v){return v.length===p.size*p.size&&p.rows.every((r,i)=>String(r)===String(runs(v.slice(i*p.size,(i+1)*p.size))))&&p.cols.every((r,i)=>String(r)===String(runs(v.filter((_,j)=>j%p.size===i))))}

const dir=process.env.DATA_DIR||path.join(__dirname,'private-data'),file=path.join(dir,'garden.json');fs.mkdirSync(dir,{recursive:true,mode:0o700});
let db=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{users:{},friends:[],rooms:{},sessions:{}};
// Additive migration: preserve all existing accounts, sessions, cards and rooms.
if(!Array.isArray(db.feedback))db.feedback=[];
if(!Object.hasOwn(db,'memoryEvent'))db.memoryEvent=null;
const own=(o,k)=>Object.hasOwn(o,k),id=()=>crypto.randomBytes(24).toString('hex'),hash=x=>crypto.createHash('sha256').update(x).digest('hex');
function save(){const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(db),{mode:0o600});fs.renameSync(tmp,file)}
const fail=(status,msg)=>{throw Object.assign(new Error(msg),{status})};const validName=x=>typeof x==='string'&&/^[a-zA-Z0-9_]{3,24}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x.toLowerCase());const name=x=>validName(x)?x.toLowerCase():'';
// Admin is reserved and enabled only by a private environment variable.
const adminPassword=process.env.ADMIN_PASSWORD||'';
if(adminPassword && (adminPassword.length<12||adminPassword.length>128))throw Error('ADMIN_PASSWORD must contain 12–128 characters');
if(adminPassword){let x=own(db.users,'admin')?db.users.admin:null;if(!x||!x.adminConfigured||crypto.scryptSync(adminPassword,x.salt,64).toString('hex')!==x.hash){let salt=id();db.users.admin={salt,hash:crypto.scryptSync(adminPassword,salt,64).toString('hex'),adminConfigured:true,createdAt:Date.now()};for(let [k,v] of Object.entries(db.sessions))if(v.name==='admin')delete db.sessions[k];save();}}
const isAdmin=u=>u==='admin'&&!!adminPassword&&db.users.admin?.adminConfigured===true;
const skillKeys=['words','numbers','images','attention'];
const gameKeys=[...skillKeys,'sudoku','cross','language','poem','chess','logic','nonogram'];
const validScore=x=>Number.isInteger(x)&&x>=0&&x<=100;
// All streaks use the server's calendar in Armenia, never the client's clock.
const dayFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Yerevan',year:'numeric',month:'2-digit',day:'2-digit'});
const dayKey=(t=Date.now())=>{let q=Object.fromEntries(dayFormat.formatToParts(t).map(p=>[p.type,p.value]));return q.year+'-'+q.month+'-'+q.day};
const dayGap=(a,b)=>Math.round((Date.parse(a)-Date.parse(b))/86400000);
function activityView(x){let a=x.activity||{},today=dayKey(),last=a.last||null,gap=last?dayGap(today,last):Infinity;return {streak:gap<=1?(a.streak||0):0,best:a.best||0,days:a.days||0,last,today,pro:!!a.pro||x.manualPro===true,manualPro:x.manualPro===true,unlockedAt:a.unlockedAt||null,history:Array.isArray(a.history)?a.history:[],joined:x.createdAt||null}}
function markActivity(u){if(!u||isAdmin(u)||!own(db.users,u))return false;let x=db.users[u],a=x.activity||{},today=dayKey();if(a.last===today)return false;let gap=a.last?dayGap(today,a.last):Infinity;if(gap<0)return false;a.streak=gap===1?(a.streak||0)+1:1;a.best=Math.max(a.best||0,a.streak);a.days=(a.days||0)+1;a.last=today;a.history=[...(Array.isArray(a.history)?a.history:[]),today].slice(-60);if(a.streak>15&&!a.pro){a.pro=true;a.unlockedAt=Date.now()}x.activity=a;return true}
const profileData=u=>u?{username:u,admin:isAdmin(u),...activityView(db.users[u])}:null;
const proChallenges=new Map();
const cleanText=(v,max)=>typeof v==='string'&&v.trim().length<=max?v.trim():null;
const dateReal=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x+'T00:00:00Z').toISOString().slice(0,10)===x;
const validDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x));
const cleanSession=()=>{for(let [k,v] of Object.entries(db.sessions))if(v.until<Date.now())delete db.sessions[k]};
function session(req){let m=(req.headers.cookie||'').match(/(?:^|;\s*)garden=([a-f0-9]{48})(?:;|$)/);return m?hash(m[1]):''}
function cookie(req,res,token,maxAge){let secure=process.env.COOKIE_SECURE==='1'||!!process.env.RENDER_EXTERNAL_URL||req.socket.encrypted;res.setHeader('Set-Cookie',`garden=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure?'; Secure':''}`)}
function userSession(req,res,u){cleanSession();let token=id();delete db.sessions[session(req)];db.sessions[hash(token)]={name:u,until:Date.now()+7*86400000};save();cookie(req,res,token,7*86400)}
const rates=new Map();function limit(req,kind,max,ms){let k=(req.socket.remoteAddress||'unknown')+':'+kind,t=Date.now(),v=rates.get(k);if(!v||v.end<t)v={n:0,end:t+ms};v.n++;rates.set(k,v);if(v.n>max)fail(429,'Շատ հարցումներ։ Փորձիր ավելի ուշ։')}
setInterval(()=>{let t=Date.now();for(let [k,v]of rates)if(v.end<t)rates.delete(k)},60000).unref();
async function body(req){if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))fail(415,'Պահանջվում է JSON։');let chunks=[],n=0;for await(let c of req){n+=c.length;if(n>12000)fail(413,'Հարցումը չափազանց մեծ է։');chunks.push(c)}try{let b=JSON.parse(Buffer.concat(chunks));if(!b||typeof b!=='object'||Array.isArray(b))throw Error();return b}catch{fail(400,'Սխալ հարցում։')}}
const relation=(a,b)=>db.friends.find(x=>(x.a===a&&x.b===b)||(x.a===b&&x.b===a));
const member=(r,u)=>r&&(r.a===u||r.b===u);function room(x,u){let r=typeof x==='string'&&own(db.rooms,x)?db.rooms[x]:null;if(!member(r,u))fail(404,'Խաղը չի գտնվել։');return r}
const summary=r=>({id:r.id,a:r.a,b:r.b,kind:r.kind,status:r.status,version:r.version,result:r.result||'',createdAt:r.createdAt||null,updatedAt:r.updatedAt||null});
const proViewers=new Map(); // Ephemeral presence only; never persisted.
const proUnlocked=u=>!!u&&!isAdmin(u)&&!!db.users[u]&&activityView(db.users[u]).pro;
const proFriends=(r,u)=>[r.a,r.b].some(n=>relation(n,u)?.accepted);
const proAllowed=(r,u)=>!!r&&r.status==='active'&&proUnlocked(u)&&!member(r,u)&&proFriends(r,u)&&r.proConsent?.[r.a]===true&&r.proConsent?.[r.b]===true;
const proAudience=r=>[...proViewers.entries()].filter(([k,v])=>k.startsWith(r.id+':')&&v>Date.now()).map(([k])=>k.slice(r.id.length+1));
const watches=new Map();setInterval(()=>{for(let [k,v] of watches)if(v<Date.now())watches.delete(k);for(let [k,v] of proViewers)if(v<Date.now())proViewers.delete(k)},10000).unref(); const watched=r=>r.status==='active'&&(watches.get(r.id)||0)>Date.now();
const roomPublic=r=>({...summary(r),watched:watched(r),proConsent:r.proConsent||{},proViewers:proAudience(r),messages:r.messages||[],...(r.kind==='chess'?{history:r.history}:{puzzle:r.puzzle,...(['coop','nonogram'].includes(r.kind)?{values:r.values,authors:r.authors}: {})})});
function reply(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
function addMessage(r,u,t){if(typeof t!=='string'||!t.trim()||t.trim().length>300)fail(400,'Սխալ հարցում։');let last=(r.messages||[]).findLast(x=>x.by===u);if(last&&Date.now()-last.at<2200)fail(429,'Շատ հարցումներ։ Փորձիր ավելի ուշ։');r.messages=[...(r.messages||[]),{by:u,text:t.trim(),at:Date.now()}].slice(-60);save()}
const ok=res=>reply(res,200,{ok:true});
const server=http.createServer(async(req,res)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://esm.run https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://esm.run https://cdn.jsdelivr.net https://huggingface.co https://*.huggingface.co https://*.hf.co https://raw.githubusercontent.com https://github.com https://*.githubusercontent.com; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");try{let url=new URL(req.url,'http://localhost'),p=url.pathname;
if(p==='/api/memory-day'&&req.method==='GET'){res.setHeader('Access-Control-Allow-Origin','*');limit(req,'public-event',120,60000);return reply(res,200,{event:db.memoryEvent?.published?db.memoryEvent:null})}
if(p==='/healthz'&&req.method==='GET')return reply(res,200,{ok:true});
if(!p.startsWith('/api/')){const f={'/':'index.html','/index.html':'index.html','/en.html':'en.html','/ru.html':'ru.html','/memo-plus.js':'memo-plus.js'}[p];if(!f||!['GET','HEAD'].includes(req.method))fail(404,'Չի գտնվել։');res.writeHead(200,{'Content-Type':f.endsWith('.js')?'application/javascript; charset=utf-8':'text/html; charset=utf-8','Cache-Control':'no-cache'});res.end(req.method==='HEAD'?undefined:fs.readFileSync(path.join(__dirname,f),'utf8'));return}
if(req.method==='POST'){const expected=process.env.RENDER_EXTERNAL_URL||((process.env.COOKIE_SECURE==='1'?'https':'http')+'://'+req.headers.host);if(req.headers.origin!==expected)fail(403,'Հարցման աղբյուրը չի թույլատրվում։');}
limit(req,'api',600,60000);let u=db.sessions[session(req)];u=u&&u.until>Date.now()&&own(db.users,u.name)?u.name:'';if(u==='admin'&&!isAdmin(u))u='';let b={};if(req.method==='POST')b=await body(req);else if(req.method!=='GET')fail(405,'Չթույլատրված մեթոդ։');
if(p==='/api/register'||p==='/api/login'){if(req.method!=='POST')fail(405,'POST');limit(req,'auth',30,600000);let n=name(b.name),pw=b.password;if(!n||typeof pw!=='string'||pw.length<8||pw.length>128)fail(400,'Մականունը՝ 3–24 լատինատառ, թվեր կամ _։ Գաղտնաբառը՝ 8–128 նիշ։');if(n==='admin'&&(!adminPassword||p.endsWith('register')))fail(403,'Այս մականունը վերապահված է ադմինիստրատորին։');if(p.endsWith('register')){if(Object.keys(db.users).length>=500)fail(409,'Փորձնական հաշիվների սահմանաչափ։');if(own(db.users,n))fail(409,'Այս մականունն արդեն օգտագործվում է։');let salt=id();db.users[n]={salt,hash:crypto.scryptSync(pw,salt,64).toString('hex'),createdAt:Date.now()};}else{let x=own(db.users,n)?db.users[n]:null;let h=crypto.scryptSync(pw,x?x.salt:'dummy-garden-salt',64);if(!x||!crypto.timingSafeEqual(h,Buffer.from(x.hash,'hex')))fail(401,'Մականունը կամ գաղտնաբառը սխալ է։')}userSession(req,res,n);return ok(res)}
if(p==='/api/state'&&req.method==='GET')return reply(res,200,{me:u,admin:isAdmin(u),feedbackNew:isAdmin(u)?db.feedback.filter(x=>!x.resolved).length:0,profile:profileData(u),shareTraining:!!(u&&db.users[u].shareTraining),persistent:process.env.PERSISTENT_DATA==='1',friends:u?db.friends.filter(f=>f.a===u||f.b===u).map(f=>({name:f.a===u?f.b:f.a,status:f.accepted?'accepted':f.a===u?'outgoing':'incoming'})):[],rooms:u?Object.values(db.rooms).filter(r=>member(r,u)).map(summary):[]});
// Feedback accepts guests as well; no private contact information is required.
if(p==='/api/support/feedback'){if(req.method!=='POST')fail(405,'POST');limit(req,'feedback',5,600000);let message=cleanText(b.message,1500),category=b.category;if(!message||message.length<5||!['idea','bug','other'].includes(category))fail(400,'Սխալ հարցում։');if(db.feedback.length>=5000)fail(409,'Սերվերի սխալ։');db.feedback.push({id:id(),by:u||null,category,message,at:Date.now(),resolved:false});save();return ok(res)}
if(p==='/api/profile'&&req.method==='GET')return reply(res,200,{profile:profileData(u),shareTraining:!!(u&&db.users[u].shareTraining)});
if(!u)fail(401,'Նախ մուտք գործիր։');
if(p==='/api/activity'){if(req.method!=='POST')fail(405,'POST');if(b.user!==u||(!gameKeys.includes(b.kind)&&b.kind!=='test'))fail(400,'Սխալ հարցում։');if(markActivity(u))save();return reply(res,200,{profile:profileData(u)})}
if(p==='/api/pro/start'){if(req.method!=='POST')fail(405,'POST');if(!activityView(db.users[u]).pro)fail(403,'Pro-ն դեռ բացված չէ։');limit(req,'pro',40,600000);let digits=Array.from({length:16},()=>crypto.randomInt(0,10)).join(''),token=id();proChallenges.set(u,{token,digits,expires:Date.now()+300000});return reply(res,200,{token,digits,seconds:12})}
if(p==='/api/pro/finish'){if(req.method!=='POST')fail(405,'POST');if(!activityView(db.users[u]).pro)fail(403,'Pro-ն դեռ բացված չէ։');let c=proChallenges.get(u);if(!c||c.token!==b.token||c.expires<Date.now()||typeof b.answer!=='string'||!/^\d{1,16}$/.test(b.answer))fail(400,'Սխալ հարցում։');proChallenges.delete(u);let correct=[...c.digits].filter((v,i)=>v===b.answer[i]).length;if(markActivity(u))save();return reply(res,200,{correct,total:16,answer:c.digits,profile:profileData(u)})}
if(p==='/api/admin/pro'){
 if(!isAdmin(u))fail(403,'Միայն ադմինիստրատորի համար։');
 if(req.method!=='POST')fail(405,'POST');
 limit(req,'admin-pro',60,60000);
 let target=name(b.username);
 if(!target||target==='admin'||!own(db.users,target)||typeof b.enabled!=='boolean')fail(400,'Ընտրիր գոյություն ունեցող մասնակցին։');
 db.users[target].manualPro=b.enabled;
 save();
 return reply(res,200,{username:target,profile:profileData(target)});
}
if(p==='/api/admin/memory-day'){if(!isAdmin(u))fail(403,'Միայն ադմինիստրատորի համար։');if(req.method==='GET')return reply(res,200,{event:db.memoryEvent});if(req.method!=='POST')fail(405,'POST');if(b.action==='hide'){if(db.memoryEvent){db.memoryEvent.published=false;save()}return ok(res)}if(b.action!=='publish'||!dateReal(b.date)||typeof b.time!=='string'||(b.time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time)))fail(400,'Սխալ հարցում։');let translations={};for(let lang of ['hy','en','ru']){let q=b.translations?.[lang],title=cleanText(q?.title,100),message=cleanText(q?.message,1200);if(title===null||message===null||!!title!==!!message)fail(400,'Սխալ հարցում։');translations[lang]={title,message}}if(!Object.values(translations).some(t=>t.title&&t.message))fail(400,'Սխալ հարցում։');db.memoryEvent={id:id(),date:b.date,time:b.time,translations,published:true,publishedAt:Date.now()};save();return reply(res,200,{event:db.memoryEvent})}
if(p==='/api/admin/feedback'){if(!isAdmin(u))fail(403,'Միայն ադմինիստրատորի համար։');if(req.method==='GET')return reply(res,200,{feedback:db.feedback.slice().reverse()});if(req.method!=='POST')fail(405,'POST');let f=db.feedback.find(x=>x.id===b.id);if(!f||typeof b.resolved!=='boolean')fail(400,'Սխալ հարցում։');f.resolved=b.resolved;save();return ok(res)}

if(p.startsWith('/api/admin/')){if(!isAdmin(u))fail(403,'Միայն ադմինիստրատորի համար։');if(p==='/api/admin/leave'||p==='/api/admin/message'){if(req.method!=='POST')fail(405,'POST');let r=own(db.rooms,b.id)?db.rooms[b.id]:null;if(!r)fail(404,'Խաղը չի գտնվել։');if(p.endsWith('/leave')){watches.delete(r.id);return ok(res)}if(!watched(r))fail(409,'Խաղը չի ընթանում։');addMessage(r,u,b.text);return ok(res)}if(req.method!=='GET')fail(405,'GET');if(p==='/api/admin/overview')return reply(res,200,{users:Object.entries(db.users).filter(([name])=>name!=='admin').map(([name,x])=>({name,createdAt:x.createdAt||null,pro:activityView(x).pro,manualPro:x.manualPro===true,shareTraining:!!x.shareTraining,training:x.shareTraining?(x.training||[]):[],card:x.card||null})),rooms:Object.values(db.rooms).map(summary)});if(p==='/api/admin/room'){let key=url.searchParams.get('id');if(!own(db.rooms,key))fail(404,'Խաղը չի գտնվել։');let r=db.rooms[key];if(r.status==='active')watches.set(key,Date.now()+8000);return reply(res,200,roomPublic(r))}fail(404,'Չի գտնվել։')}
if(p==='/api/share/training'){if(req.method!=='POST')fail(405,'POST');if(b.user!==u||typeof b.enabled!=='boolean')fail(400,'Սխալ հարցում։');db.users[u].shareTraining=b.enabled;if(!b.enabled)delete db.users[u].training;save();return ok(res)}
if(p==='/api/share/result'){if(req.method!=='POST')fail(405,'POST');if(b.user!==u||!db.users[u].shareTraining)fail(403,'Արդյունքների կիսումը միացված չէ։');if(!gameKeys.includes(b.kind)||!validScore(b.score))fail(400,'Սխալ արդյունք։');limit(req,'training',120,60000);let x=db.users[u];x.training=[...(x.training||[]),{kind:b.kind,score:b.score,at:Date.now()}].slice(-100);save();return ok(res)}
if(p==='/api/share/card'){if(req.method!=='POST')fail(405,'POST');if(b.user!==u)fail(403,'Սխալ հաշիվ։');if(b.remove===true){delete db.users[u].card;save();return ok(res)}if(b.consent!==true||!Array.isArray(b.results)||b.results.length!==4||!skillKeys.every(k=>b.results.some(x=>x&&x.kind===k&&validScore(x.score)))||!Array.isArray(b.goals)||b.goals.length>4||!b.goals.every(x=>skillKeys.includes(x))||!(b.repeatDate===''||validDate(b.repeatDate))||!validDate(b.date))fail(400,'Սխալ քարտ։');db.users[u].card={results:b.results.map(x=>({kind:x.kind,score:x.score})),goals:b.goals,repeatDate:b.repeatDate,date:b.date,sharedAt:Date.now()};save();return ok(res)}
if(p==='/api/room'&&req.method==='GET'){let r=room(url.searchParams.get('id'),u);if(!['active','done'].includes(r.status))fail(409,'Հրավերը դեռ ընդունված չէ։');return reply(res,200,roomPublic(r))}
// Pro spectators are accepted friends, and BOTH players must explicitly allow it.
// Non-Pro accounts cannot call these endpoints, even by guessing room IDs.
if(p==='/api/pro/rooms'&&req.method==='GET'){if(!proUnlocked(u))fail(403,'Pro հասանելիություն չկա։');return reply(res,200,{rooms:Object.values(db.rooms).filter(r=>proAllowed(r,u)).map(summary).slice(-100)})}
if(p==='/api/pro/room'&&req.method==='GET'){let key=url.searchParams.get('id'),r=typeof key==='string'&&own(db.rooms,key)?db.rooms[key]:null;if(!proAllowed(r,u))fail(403,'Դիտելու թույլտվություն չկա։');proViewers.set(r.id+':'+u,Date.now()+10000);return reply(res,200,roomPublic(r))}
if(p==='/api/pro/leave'){if(req.method!=='POST')fail(405,'POST');if(typeof b.id==='string')proViewers.delete(b.id+':'+u);return ok(res)}
if(p==='/api/pro/message'){if(req.method!=='POST')fail(405,'POST');let r=typeof b.id==='string'&&own(db.rooms,b.id)?db.rooms[b.id]:null;if(!proAllowed(r,u))fail(403,'Դիտելու թույլտվություն չկա։');limit(req,'pro-chat',20,60000);proViewers.set(r.id+':'+u,Date.now()+10000);addMessage(r,u,b.text);return ok(res)}
if(req.method!=='POST')fail(405,'POST');
if(p==='/api/logout'){delete db.sessions[session(req)];save();cookie(req,res,'',0);return ok(res)}
if(p.startsWith('/api/friend/')){let n=name(b.name);if(!n||n==='admin'||n===u||!own(db.users,n))fail(404,'Ընկերը չի գտնվել։');let f=relation(u,n);if(p.endsWith('/add')){if(f)fail(409,'Ընկերության հայտ արդեն կա։');if(db.friends.filter(x=>x.a===u||x.b===u).length>=100)fail(409,'Ընկերների սահմանաչափ։');db.friends.push({a:u,b:n,accepted:false})}else if(p.endsWith('/accept')){if(!f||f.b!==u||f.accepted)fail(409,'Հայտը հասանելի չէ։');f.accepted=true}else if(p.endsWith('/remove')){db.friends=db.friends.filter(x=>x!==f)}else fail(404,'Չի գտնվել։');save();return ok(res)}
if(p==='/api/room/create'){let n=name(b.name),f=relation(u,n);if(!f||!f.accepted||!['chess','sudoku','coop','nonogram'].includes(b.kind))fail(400,'Ընտրիր ընդունված ընկերոջը և խաղը։');if(Object.values(db.rooms).length>=5000||Object.values(db.rooms).filter(r=>(member(r,u)||member(r,n))&&['pending','active'].includes(r.status)).length>=40||Object.values(db.rooms).filter(r=>member(r,n)&&['pending','active'].includes(r.status)).length>=20||Object.values(db.rooms).filter(r=>member(r,u)&&['pending','active'].includes(r.status)).length>=20)fail(409,'Չափազանց շատ ակտիվ խաղեր։');let r={id:id(),a:u,b:n,kind:b.kind,status:'pending',version:0,createdAt:Date.now(),updatedAt:Date.now(),proConsent:{[u]:false,[n]:false}};if(b.kind==='chess')r.history=[C.start()];else if(b.kind==='nonogram'){let {solution,...puzzle}=nonoPuzzle([0,1,2,3].includes(b.difficulty)?b.difficulty:1);r.puzzle=puzzle;r.values=Array(puzzle.size**2).fill(0);r.authors=Array(puzzle.size**2).fill('')}else{let v=S.generate(9,30);r.puzzle=v.puzzle;r.solution=v.solution;if(b.kind==='coop'){r.values=v.puzzle.slice();r.authors=Array(81).fill('')}}db.rooms[r.id]=r;save();return ok(res)}
if(p==='/api/room/pro-consent'){let r=room(b.id,u);if(r.status!=='active'||typeof b.enabled!=='boolean')fail(400,'Սխալ հարցում։');r.proConsent={...(r.proConsent||{}),[u]:b.enabled};r.version++;r.updatedAt=Date.now();if(!b.enabled){for(const k of proViewers.keys())if(k.startsWith(r.id+':'))proViewers.delete(k)}save();return reply(res,200,roomPublic(r))}
if(p==='/api/room/report'){let r=room(b.id,u);let item=(r.messages||[]).find(x=>x.at===b.at&&x.by===b.by);if(!item||item.by===u)fail(400,'Սխալ հաղորդագրություն։');limit(req,'report',6,3600000);db.feedback.push({id:id(),by:u,category:'other',message:'Խաղի հաղորդագրության բողոք · '+r.id+' · '+item.by+': '+item.text,at:Date.now(),resolved:false});save();return ok(res)}
if(p==='/api/room/message'){let r=room(b.id,u);if(r.status!=='active')fail(409,'Խաղը չի ընթանում։');limit(req,'game-chat',30,60000);addMessage(r,u,b.text);return ok(res)}
if(p.startsWith('/api/room/')){let r=room(b.id,u);if(p.endsWith('/accept')){if(r.b!==u||r.status!=='pending')fail(409,'Հրավերը հասանելի չէ։');r.status='active'}else if(p.endsWith('/decline')){if(r.status!=='pending')fail(409,'Հրավերն արդեն մշակված է։');r.status='declined'}else{if(r.status!=='active')fail(409,'Խաղը չի ընթանում։');if(p.endsWith('/move')||p.endsWith('/claim')){if(r.kind!=='chess'||b.version!==r.version)fail(409,'Թարմացրու խաղը։');let s=r.history.at(-1);if(s.t!==(r.a===u?1:-1))fail(409,'Քո հերթը չէ։');if(p.endsWith('/claim')){if(!C.status(r.history).claim)fail(400,'Ոչ-ոքիի պայմանը չի կատարվել։');r.status='done';r.result='Ոչ-ոքի'}else{let m=C.legal(s).find(m=>C.key(m)===b.move);if(!m)fail(400,'Անթույլատրելի քայլ։');r.history.push(C.apply(s,m));let st=C.status(r.history);if(st.done){r.status='done';r.result=st.text}}}else if(p.endsWith('/resign')){if(r.kind!=='chess')fail(400,'Սխալ խաղ։');r.status='done';r.result='Հաղթեց '+(r.a===u?r.b:r.a)}else if(p.endsWith('/nono-cell')){if(r.kind!=='nonogram'||!Number.isInteger(b.index)||b.index<0||b.index>=r.values.length||![0,1,2].includes(b.value)||b.previous!==r.values[b.index])fail(409,'Վանդակը փոխվել է կամ խմբագրումը թույլատրված չէ։');r.values[b.index]=b.value;r.authors[b.index]=b.value?u:'';if(nonoSolved(r.puzzle,r.values)){r.status='done';r.result='Ճապոնական խաչբառը լուծված է։'}}else if(p.endsWith('/cell')){if(r.kind!=='coop'||!Number.isInteger(b.index)||b.index<0||b.index>=81||r.puzzle[b.index]||!Number.isInteger(b.value)||b.value<0||b.value>9||!Number.isInteger(b.previous)||b.previous!==r.values[b.index])fail(409,'Վանդակը փոխվել է կամ խմբագրումը թույլատրված չէ։');r.values[b.index]=b.value;r.authors[b.index]=b.value?u:'';if(r.values.every((v,i)=>v===r.solution[i])){r.status='done';r.result='Միասին լուծեցիք սուդոկուն։'}}else if(p.endsWith('/solve')){if(r.kind!=='sudoku'||!Array.isArray(b.values)||b.values.length!==81||!b.values.every((x,i)=>Number.isInteger(x)&&x===r.solution[i]))fail(400,'Լուծումը դեռ ճիշտ չէ։');r.status='done';r.result='Հաղթեց '+u}else fail(404,'Չի գտնվել։')}if(r.status==='done'&&!p.endsWith('/resign')){markActivity(r.a);markActivity(r.b)}r.version++;r.updatedAt=Date.now();save();return ok(res)}
fail(404,'Չի գտնվել։');}catch(e){if(!e.status)console.error(e);if(!res.headersSent)reply(res,e.status||500,{error:e.status?e.message:'Սերվերի ներքին սխալ։'});else res.end()}});
server.listen(Number(process.env.PORT||3000),process.env.HOST||'0.0.0.0',()=>console.log('MemoLab listening on port '+(process.env.PORT||3000)));
