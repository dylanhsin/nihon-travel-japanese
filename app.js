import {categories,phrases,dialogs,fastPhrases} from './data.js';
import {japaneseToHangul} from './pronunciation.js';

const $=s=>document.querySelector(s), state={lang:localStorage.getItem('tabi-lang')||'zh',page:'home',category:'all',query:'',shadowIndex:0,dialog:null,dialogIndex:0,liveCategory:'shopping',recorder:null,recorded:null};
const saved=()=>JSON.parse(localStorage.getItem('tabi-favs')||'[]'), learned=()=>JSON.parse(localStorage.getItem('tabi-learned')||'[]');
const today=()=>new Date().toLocaleDateString('en-CA');
const todayCount=()=>JSON.parse(localStorage.getItem('tabi-today')||'{"date":"","ids":[]}');
const T={
 zh:{name:'日本旅行日語',subtitle:'旅行時就能直接開口的日語',home:'首頁',learn:'句庫',favorites:'收藏',shadow:'跟讀',dialog:'對話',live:'現場',today:'今日學習',todayHint:'每天一點點，旅途中自在開口',scenes:'旅遊情境',all:'全部句子',search:'搜尋日文、假名、中文或韓文',favoritesTitle:'我的收藏',favoritesEmpty:'還沒有收藏句子，按句子旁的♡就能收進來。',learned:'已學習句數',saved:'收藏數',day:'今日學習',progress:'整體進度',phrases:'句',start:'開始今日學習',browse:'瀏覽全部句子',shadowTitle:'跟讀練習',shadowHint:'先聽一遍，再錄下自己的發音。多練幾次就會更順口。',play:'播放日語',slow:'慢速播放',record:'開始錄音',stop:'停止錄音',playMine:'播放我的錄音',recordUnsupported:'這個瀏覽器目前不支援錄音。請用最新版 Chrome，並允許麥克風權限。',recordDenied:'無法使用麥克風，請檢查網站權限後再試。',next:'下一句',previous:'上一句',dialogs:'情境對話',dialogHint:'一段一段聽，跟著角色練習。',liveTitle:'現場使用',liveHint:'點一下就播放。日文會在裝置上直接顯示。',offline:'句子離線可看；語音使用裝置提供的日語語音。',install:'加到主畫面',installed:'已安裝或可從瀏覽器選單安裝',noResults:'沒有找到相關句子。',count:'句',categoryCount:'這個情境',voices:'日語語音',settings:'設定',newDay:'每天學一點，今天已記錄',open:'打開',homeCard:'每日一課',searchResults:'搜尋結果',speakTip:'選擇語速，點播放即可重聽。',recordTip:'錄音只保留在目前頁面，不會上傳。',dialogStep:'對話',done:'已完成',startShadow:'開始跟讀',showKana:'假名',listen:'聽',menu:'主要功能',pronunciation:'韓文近似發音'},
 ko:{name:'애진의 일본 여행 일본어',subtitle:'여행할 때 바로 말하는 일본어',home:'홈',learn:'문장',favorites:'즐겨찾기',shadow:'따라 말하기',dialog:'대화',live:'현장 사용',today:'오늘의 학습',todayHint:'매일 조금씩, 여행지에서 자신 있게 말해요',scenes:'여행 상황',all:'전체 문장',search:'일본어, 가나, 중국어 또는 한국어 검색',favoritesTitle:'내 즐겨찾기',favoritesEmpty:'아직 저장한 문장이 없어요. 문장 옆 ♡를 눌러 저장하세요.',learned:'학습한 문장',saved:'즐겨찾기',day:'오늘 학습',progress:'전체 진행률',phrases:'문장',start:'오늘의 학습 시작',browse:'전체 문장 보기',shadowTitle:'따라 말하기 연습',shadowHint:'먼저 듣고 내 발음을 녹음해 보세요. 여러 번 연습할수록 자연스러워져요.',play:'일본어 재생',slow:'느리게 재생',record:'녹음 시작',stop:'녹음 중지',playMine:'내 녹음 듣기',recordUnsupported:'이 브라우저에서는 녹음을 지원하지 않아요. 최신 Chrome을 사용하고 마이크 권한을 허용해 주세요.',recordDenied:'마이크를 사용할 수 없어요. 사이트 권한을 확인한 뒤 다시 시도해 주세요.',next:'다음 문장',previous:'이전 문장',dialogs:'상황별 대화',dialogHint:'한 문장씩 듣고 역할에 맞춰 연습해 보세요.',liveTitle:'현장 사용',liveHint:'누르면 바로 재생돼요. 일본어 문장은 화면에 크게 표시됩니다.',offline:'문장은 오프라인에서 볼 수 있어요. 음성은 기기의 일본어 음성을 사용합니다.',install:'홈 화면에 추가',installed:'이미 설치했거나 브라우저 메뉴에서 설치할 수 있어요',noResults:'일치하는 문장이 없어요.',count:'문장',categoryCount:'이 상황에는',voices:'일본어 음성',settings:'설정',newDay:'매일 조금씩, 오늘 학습을 기록했어요',open:'열기',homeCard:'오늘의 한마디',searchResults:'검색 결과',speakTip:'속도를 선택하고 재생을 눌러 반복해서 들어 보세요.',recordTip:'녹음은 현재 페이지에만 저장되며 업로드되지 않아요.',dialogStep:'대화',done:'완료',startShadow:'따라 말하기 시작',showKana:'가나',listen:'듣기',menu:'주요 메뉴',pronunciation:'한글식 발음'}
};
const t=k=>T[state.lang][k]||k, tr=p=>p[state.lang];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cat=id=>categories.find(c=>c.id===id);
function pronunciationGuide(kana){return state.lang==='ko'?`<div class="ko-pronunciation"><span class="ko-pronunciation-label">${t('pronunciation')}:</span><strong>${esc(japaneseToHangul(kana))}</strong></div>`:'';}
const speechManager={synth:window.speechSynthesis||null,active:null,request:0,voices:[],voiceWait:null,queueTimer:null,watchdog:null};
function refreshVoices(){
 if(!speechManager.synth)return;
 speechManager.voices=speechManager.synth.getVoices()||[];
 const job=speechManager.active;
 if(job&&job.waitingVoices&&!job.started&&!job.queued&&speechManager.voices.length){
  const voice=pickJapaneseVoice();
  if(voice){clearTimeout(speechManager.voiceWait);speechManager.voiceWait=null;job.utterance.voice=voice;launchSpeech(job);}
 }
}
function pickJapaneseVoice(){return speechManager.voices.find(v=>v.lang?.toLowerCase()==='ja-jp')||speechManager.voices.find(v=>v.lang?.toLowerCase().startsWith('ja'))||null;}
if(speechManager.synth){
 refreshVoices();
 if(speechManager.synth.addEventListener)speechManager.synth.addEventListener('voiceschanged',refreshVoices);
 else speechManager.synth.onvoiceschanged=refreshVoices;
}
function launchSpeech(job){
 if(speechManager.active!==job||job.queued)return;
 job.queued=true;job.waitingVoices=false;clearTimeout(speechManager.voiceWait);speechManager.voiceWait=null;
 const synth=speechManager.synth;
 try{
  synth.resume();synth.speak(job.utterance);
  clearTimeout(speechManager.watchdog);
  speechManager.watchdog=window.setTimeout(()=>{if(speechManager.active===job){synth.cancel();speechManager.active=null;}},30000);
 }catch{if(speechManager.active===job){speechManager.active=null;toast(state.lang==='zh'?'日語語音播放失敗，請再點一次播放。':'일본어 음성을 재생하지 못했어요. 다시 눌러 주세요.');}}
}
function speak(text,rate=1){
 const synth=speechManager.synth,Utterance=window.SpeechSynthesisUtterance;
 if(!synth||!Utterance){toast(state.lang==='zh'?'此裝置沒有提供日語語音播放功能。':'이 기기에서는 일본어 음성 재생을 지원하지 않아요.');return;}
 clearTimeout(speechManager.queueTimer);clearTimeout(speechManager.voiceWait);clearTimeout(speechManager.watchdog);
 const request=++speechManager.request;
 // Cancel the old utterance, then leave a brief task boundary before queuing the next one.
 try{synth.cancel();synth.resume();}catch{}
 const utterance=new Utterance(String(text));
 utterance.lang='ja-JP';utterance.rate=Math.max(.5,Math.min(1.2,Number(rate)||1));utterance.pitch=1;utterance.volume=1;
 const voice=pickJapaneseVoice();if(voice)utterance.voice=voice;
 const job={request,utterance,started:false,queued:false};speechManager.active=job;
 utterance.onstart=()=>{if(speechManager.active===job)job.started=true;};
 const finish=()=>{if(speechManager.active===job){clearTimeout(speechManager.watchdog);clearTimeout(speechManager.voiceWait);speechManager.active=null;}};
 utterance.onend=finish;
 utterance.onerror=event=>{if(speechManager.active!==job)return;finish();if(!['canceled','interrupted'].includes(event.error))toast(state.lang==='zh'?'日語語音播放失敗，請再點一次播放。':'일본어 음성을 재생하지 못했어요. 다시 눌러 주세요.');};
 speechManager.queueTimer=window.setTimeout(()=>{
  if(speechManager.active!==job||job.queued)return;
  refreshVoices();
  const readyVoice=pickJapaneseVoice();if(readyVoice){utterance.voice=readyVoice;launchSpeech(job);return;}
  // Samsung Internet can populate voices asynchronously. Wait briefly, then fall back to ja-JP.
  job.waitingVoices=true;
  speechManager.voiceWait=window.setTimeout(()=>{if(speechManager.active===job&&!job.queued)launchSpeech(job);},650);
  if(speechManager.voices.length)launchSpeech(job); // No Japanese voice: keep lang=ja-JP as a valid fallback.
 },80);
}
let toastTimer;function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2400);}
function markLearned(id){const list=learned();if(!list.includes(id)){list.push(id);localStorage.setItem('tabi-learned',JSON.stringify(list));}let rec=todayCount();if(rec.date!==today())rec={date:today(),ids:[]};if(!rec.ids.includes(id))rec.ids.push(id);localStorage.setItem('tabi-today',JSON.stringify(rec));}
function play(p,rate=1){speak(p.ja,rate);markLearned(p.id);}
function toggleFav(id){let a=saved();a=a.includes(id)?a.filter(x=>x!==id):[...a,id];localStorage.setItem('tabi-favs',JSON.stringify(a));render();}
function categoryChips(active='all'){return `<div class="chips">${`<button class="chip ${active==='all'?'active':''}" data-category="all">${t('all')}</button>`+categories.map(c=>`<button class="chip ${active===c.id?'active':''}" data-category="${c.id}">${esc(tr(c))}</button>`).join('')}</div>`;}
function phraseCard(p,extra=''){const fav=saved().includes(p.id);return `<article class="phrase-card ${extra}"><div class="phrase-copy"><div class="japanese">${esc(p.ja)}</div>${pronunciationGuide(p.kana)}<div class="translation">${esc(p[state.lang])}</div><div class="phrase-category">${esc(tr(cat(p.category)))}</div></div><div class="phrase-actions"><button class="icon-btn sound" aria-label="${t('play')}" data-play="${p.id}">🔊</button><button class="icon-btn fav ${fav?'on':''}" aria-label="${t('favorites')}" data-fav="${p.id}">${fav?'♥':'♡'}</button></div></article>`;}
function getFiltered(){const q=state.query.trim().toLocaleLowerCase();return phrases.filter(p=>(state.category==='all'||p.category===state.category)&&(!q||[p.ja,p.kana,p.zh,p.ko].some(v=>v.toLocaleLowerCase().includes(q))));}
function renderHome(){let rec=todayCount();if(rec.date!==today())rec={date:today(),ids:[]};const done=learned().length;const pct=Math.min(100,Math.round(done/phrases.length*100));return `<section class="hero"><div class="hero-copy"><div class="eyebrow">✿ ${t('today')}</div><h1>${t('todayHint')}</h1><p>${state.lang==='zh'?'用短短幾分鐘，準備下一段日本旅程。':'짧은 몇 분으로 다음 일본 여행을 준비해요.'}</p><button class="primary" data-goto="shadow">${t('start')} <span>→</span></button></div><div class="hero-ill" aria-hidden="true">🌸<span>✈️</span></div></section>
<section class="stats"><div><span class="stat-icon">📖</span><b>${done}</b><small>${t('learned')}</small></div><div><span class="stat-icon">♡</span><b>${saved().length}</b><small>${t('saved')}</small></div><div><span class="stat-icon">☀️</span><b>${rec.ids.length}</b><small>${t('day')}</small></div></section><section class="progress-card"><div><b>${t('progress')}</b><span>${done} / ${phrases.length}</span></div><div class="progress-track"><i style="width:${pct}%"></i></div></section>
<section class="section"><div class="section-heading"><div><div class="eyebrow">${t('scenes')}</div><h2>${state.lang==='zh'?'今天想去哪裡？':'오늘은 어디로 갈까요?'}</h2></div><button class="text-link" data-goto="learn">${t('browse')} →</button></div><div class="scene-grid">${categories.map((c,i)=>`<button class="scene-card tone-${i%5}" data-open-category="${c.id}"><span class="scene-emoji">${['✈️','🛫','🏨','🍱','☕','🛍️','🏪','🚃','⛩️','🩹'][i]}</span><span>${esc(tr(c))}</span><small>${phrases.filter(p=>p.category===c.id).length} ${t('count')}</small></button>`).join('')}</div></section>
<section class="section quick-links"><button data-goto="live"><span>⚡</span><div><b>${t('liveTitle')}</b><small>${t('liveHint')}</small></div><span>→</span></button><button data-goto="dialogs"><span>💬</span><div><b>${t('dialogs')}</b><small>${t('dialogHint')}</small></div><span>→</span></button></section><section class="offline-note">☁️ ${t('offline')}</section>`;}
function renderLearn(){const list=getFiltered();return `<section class="page-title"><div class="eyebrow">${t('learn')}</div><h1>${state.category==='all'?t('scenes'):esc(tr(cat(state.category)))}</h1><p>${list.length} ${t('count')} · ${t('speakTip')}</p></section><div class="search-wrap"><span>⌕</span><input id="search" value="${esc(state.query)}" placeholder="${t('search')}" autocomplete="off"></div>${categoryChips(state.category)}<div class="phrase-list">${list.length?list.map(p=>phraseCard(p)).join(''):`<div class="empty">${t('noResults')}</div>`}</div>`;}
function renderFavorites(){const ids=saved();const list=phrases.filter(p=>ids.includes(p.id));return `<section class="page-title"><div class="eyebrow">♡ ${t('favorites')}</div><h1>${t('favoritesTitle')}</h1><p>${list.length} ${t('count')}</p></section>${list.length?`<div class="phrase-list">${list.map(p=>phraseCard(p)).join('')}</div>`:`<div class="empty-card"><div>♡</div><p>${t('favoritesEmpty')}</p><button class="primary" data-goto="learn">${t('browse')}</button></div>`}`;}
function renderShadow(){const p=phrases[state.shadowIndex%phrases.length];return `<section class="page-title"><div class="eyebrow">🎧 ${t('shadow')}</div><h1>${t('shadowTitle')}</h1><p>${t('shadowHint')}</p></section><div class="shadow-card"><div class="shadow-index">${state.shadowIndex+1} / ${phrases.length}</div><div class="shadow-jp">${esc(p.ja)}</div>${pronunciationGuide(p.kana)}<div class="translation">${esc(p[state.lang])}</div><div class="shadow-controls"><button class="sound-button" data-shadow-play="normal">🔊 ${t('play')}</button><button class="sound-button soft" data-shadow-play="slow">🐢 ${t('slow')}</button></div><div class="record-controls">${!state.recorder?`<button class="primary" data-record>${t('record')}</button>`:`<button class="primary recording" data-stop>${t('stop')}</button>`}${state.recorded?`<button class="sound-button" data-play-recording>${t('playMine')} ▶</button>`:''}</div><div class="small-note">${t('recordTip')}</div></div><div class="step-controls"><button class="secondary" data-step="-1">← ${t('previous')}</button><button class="secondary" data-step="1">${t('next')} →</button></div>`;}
function renderDialogs(){if(state.dialog){const d=state.dialog, line=d.lines[state.dialogIndex];return `<section class="page-title"><button class="back-link" data-dialog-back>← ${t('dialogs')}</button><div class="eyebrow">💬 ${esc(tr(cat(d.category)))}</div><h1>${esc(d.title[state.lang])}</h1><p>${t('dialogStep')} ${state.dialogIndex+1} / ${d.lines.length}</p></section><div class="dialog-card"><div class="speaker">${esc(line[0])}</div><div class="japanese">${esc(line[1])}</div>${pronunciationGuide(line[2])}<div class="translation">${esc(line[state.lang==='zh'?3:4])}</div><button class="sound-button" data-dialog-play>🔊 ${t('play')}</button></div><div class="step-controls"><button class="secondary" data-dialog-step="-1" ${state.dialogIndex===0?'disabled':''}>← ${t('previous')}</button><button class="secondary" data-dialog-step="1">${state.dialogIndex===d.lines.length-1?t('done'):t('next')} →</button></div>${d.lines.map((l,i)=>`<button class="dialog-line ${i===state.dialogIndex?'current':''}" data-dialog-index="${i}"><b>${esc(l[0])}</b><span class="dialog-line-copy"><span>${esc(l[1])}</span>${pronunciationGuide(l[2])}</span></button>`).join('')}`;}
return `<section class="page-title"><div class="eyebrow">💬 ${t('dialogs')}</div><h1>${t('dialogs')}</h1><p>${t('dialogHint')}</p></section><div class="dialog-grid">${dialogs.map((d,i)=>`<button class="dialog-tile tone-${i%5}" data-dialog="${d.id}"><span>${['🏨','🍣','☕','🛍️','🏪','🚉','🚕','✈️'][i]}</span><b>${esc(d.title[state.lang])}</b><small>${d.lines.length} ${t('dialogStep')}</small></button>`).join('')}</div>`;}
function renderLive(){const curated=fastPhrases.filter(p=>p.category===state.liveCategory).map(q=>phrases.find(p=>p.ja===q.ja)).filter(Boolean);const used=new Set(curated.map(p=>p.ja));const list=[...curated,...phrases.filter(p=>p.category===state.liveCategory&&!used.has(p.ja))];return `<section class="page-title live-heading"><div class="eyebrow">⚡ ${t('liveTitle')}</div><h1>${t('liveTitle')}</h1><p>${t('liveHint')}</p></section>${categoryChips(state.liveCategory)}<div class="live-list">${list.map(p=>`<div class="live-row"><button class="live-phrase" data-play="${p.id}"><span class="live-jp">${esc(p.ja)}</span>${pronunciationGuide(p.kana)}<small>${esc(p[state.lang])}</small><span class="live-sound">🔊</span></button><button class="live-favorite ${saved().includes(p.id)?'on':''}" data-fav="${p.id}" aria-label="${t('favorites')}">${saved().includes(p.id)?'♥':'♡'}</button></div>`).join('')}</div>`;}
function render(){document.documentElement.lang=state.lang==='zh'?'zh-Hant':'ko';$('#brand-name').textContent=t('name');$('#brand-subtitle').textContent=t('subtitle');$('#language').value=state.lang;const pages={home:renderHome,learn:renderLearn,favorites:renderFavorites,shadow:renderShadow,dialogs:renderDialogs,live:renderLive};$('#app').innerHTML=pages[state.page]();const nav=[['home','⌂'],['learn','▤'],['shadow','◉'],['dialogs','▤'],['favorites','♡'],['live','⚡']];$('#nav').innerHTML=nav.map(([id,icon])=>`<button class="nav-item ${state.page===id?'active':''}" data-goto="${id}"><span>${icon}</span><small>${t(id)}</small></button>`).join('');}

$('#language').addEventListener('change',e=>{state.lang=e.target.value;localStorage.setItem('tabi-lang',state.lang);render();});
document.addEventListener('click',async e=>{const btn=e.target.closest('button');if(!btn)return;
 if(btn.dataset.goto){state.page=btn.dataset.goto;state.query='';state.category='all';state.dialog=null;render();window.scrollTo(0,0);}
 if(btn.dataset.openCategory){state.page='learn';state.category=btn.dataset.openCategory;state.query='';render();window.scrollTo(0,0);}
 if(btn.dataset.category){if(state.page==='live')state.liveCategory=btn.dataset.category==='all'?'shopping':btn.dataset.category;else state.category=btn.dataset.category;render();}
 if(btn.dataset.fav){e.stopPropagation();toggleFav(btn.dataset.fav);}
 if(btn.dataset.play){const p=phrases.find(x=>x.id===btn.dataset.play);if(p)play(p);}
 if(btn.dataset.shadowPlay){const p=phrases[state.shadowIndex%phrases.length];play(p,btn.dataset.shadowPlay==='slow'?.72:1);}
 if(btn.dataset.step){state.shadowIndex=(state.shadowIndex+Number(btn.dataset.step)+phrases.length)%phrases.length;render();}
 if(btn.dataset.dialog){state.dialog=dialogs.find(d=>d.id===btn.dataset.dialog);state.dialogIndex=0;render();}
 if(btn.hasAttribute('data-dialog-back')){state.dialog=null;render();}
 if(btn.dataset.dialogIndex!==undefined){state.dialogIndex=Number(btn.dataset.dialogIndex);render();}
 if(btn.dataset.dialogStep){state.dialogIndex=Math.max(0,Math.min(state.dialog.lines.length-1,state.dialogIndex+Number(btn.dataset.dialogStep)));render();}
 if(btn.hasAttribute('data-dialog-play'))speak(state.dialog.lines[state.dialogIndex][1]);
 if(btn.hasAttribute('data-record'))await startRecording();
 if(btn.hasAttribute('data-stop'))stopRecording();
 if(btn.hasAttribute('data-play-recording')&&state.recorded){const a=new Audio(state.recorded);a.play();}
});
document.addEventListener('input',e=>{if(e.target.id==='search'){const pos=e.target.selectionStart;state.query=e.target.value;render();const input=$('#search');input.focus();input.setSelectionRange(pos,pos);}});
async function startRecording(){if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast(t('recordUnsupported'));return;}try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});const mr=new MediaRecorder(stream),chunks=[];mr.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};mr.onstop=()=>{const blob=new Blob(chunks,{type:mr.mimeType||'audio/webm'});if(state.recorded)URL.revokeObjectURL(state.recorded);state.recorded=URL.createObjectURL(blob);stream.getTracks().forEach(x=>x.stop());state.recorder=null;render();};state.recorder=mr;mr.start();render();}catch{toast(t('recordDenied'));}}
function stopRecording(){if(state.recorder?.state==='recording')state.recorder.stop();}
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register(new URL('./sw.js',import.meta.url)).catch(()=>{}));
render();

