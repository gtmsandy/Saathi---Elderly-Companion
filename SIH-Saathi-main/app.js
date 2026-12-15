import { DOMAINS, nextLevel, domainScores, activityTrend, mergeData, hindiIntent, englishIntent } from './core.js';

const $app = document.querySelector('#app');
const STORE = 'saathi-data-v1';
const domainMeta = {
  memory: { icon: '🧺', en: 'Memory basket', hi: 'यादों की टोकरी', desc: 'Remember familiar objects', descHi:'पहचानी चीज़ों को याद रखें' },
  attention: { icon: '🔎', en: 'Find the fruit', hi: 'फल खोजें', desc: 'Spot and select the target', descHi:'सही चीज़ पहचानें' },
  routine: { icon: '🪴', en: 'Daily steps', hi: 'दिनचर्या के कदम', desc: 'Put daily moments in order', descHi:'रोज़ के काम सही क्रम में रखें' },
  pattern: { icon: '🧩', en: 'Pattern garden', hi: 'पैटर्न बगीचा', desc: 'Complete a simple pattern', descHi:'अगली चीज़ पहचानें' }
};
const labels = {
  en: { patient:'My day', companion:'Companion', games:'Games', caregiver:'Caregiver', settings:'Settings', start:'Start a game', today:'Today', reminders:'Today’s reminders', mark:'Mark done', done:'Done', voice:'Voice guide', speak:'Hear this', listen:'Speak a command', next:'Next round', finish:'Finish', back:'Back', add:'Add reminder', save:'Save reminder', delete:'Delete', sync:'Family sync', name:'Name', time:'Time', category:'Category', title:'Reminder', notes:'Notes', date:'Date', signIn:'Connect family', signOut:'Disconnect', create:'Create family', connect:'Connect', code:'Family code', passphrase:'Passphrase', decline:'Activity has been lower recently', declineBody:'The recent game scores are lower than earlier sessions. Check in gently and discuss changes with a healthcare professional if concerned. This is not a diagnosis.', noTrend:'Play on at least six different days to see a meaningful activity trend.', sample:'Load sample demo activity', clearSample:'Remove sample activity', language:'Language', voiceOn:'Speak game prompts', notification:'Enable reminders', online:'Online', offline:'Offline', welcome:'A familiar day, together.', lead:'Gentle games, everyday reminders, and a clear view for the people who care.', explore:'Explore games', ready:'Ready when you are', helper:'I can read today’s reminders, guide a game, or listen for an English command.', achievements:'Your practice', completed:'games played', avg:'recent average', todayDone:'reminders done', practice:'A little practice, your way', careTitle:'Caregiver overview', careSub:'Understand engagement over time and help plan the day.', score:'Recent score', attempts:'Sessions', last:'Last played', noData:'No sessions yet', addFirst:'Start with a gentle game. Scores describe activity in this app, not clinical ability.', noReminders:'No reminders added yet.', howWorks:'How the guide works', privacy:'Stored on this device until you connect a family account.', listening:'Listening for English…', unsupported:'Speech recognition is unavailable in this browser. The buttons and touch controls still work.', voiceMissing:'A voice for the selected language is unavailable. Text guidance remains available.', tryAgain:'Try again', completedGame:'Well done for practising!', correct:'That is right!', incorrect:'That is okay. Let’s try the next one together.', tapReady:'I’m ready', check:'Check answer', week:'Recent activity', manage:'Manage reminders', latest:'Recent sessions', days:'days', patientName:'What should we call you?', saveName:'Save name', createDesc:'Create a private family space to sync this device with a caregiver device.', connectDesc:'Enter the same code and passphrase on the caregiver device.', serverUnavailable:'Sync server is unavailable. Your data remains on this device.', syncNow:'Sync now', synced:'Synced', demoNotice:'Synthetic activity stays on this device and shows only in the sample view.' },
  hi: { patient:'मेरा दिन', companion:'बातचीत', games:'खेल', caregiver:'देखभाल', settings:'सेटिंग', start:'खेल शुरू करें', today:'आज', reminders:'आज की याद दिलाने वाली बातें', mark:'पूरा हुआ', done:'हो गया', voice:'आवाज़ साथी', speak:'सुनें', listen:'बोलकर बताएं', next:'अगला दौर', finish:'समाप्त', back:'वापस', add:'याद जोड़ें', save:'याद सहेजें', delete:'हटाएं', sync:'परिवार सिंक', name:'नाम', time:'समय', category:'प्रकार', title:'याद', notes:'नोट', date:'तारीख', signIn:'परिवार जोड़ें', signOut:'डिस्कनेक्ट', create:'परिवार बनाएं', connect:'जोड़ें', code:'परिवार कोड', passphrase:'पासफ्रेज़', decline:'हाल में गतिविधि कम रही है', declineBody:'हाल के खेल अंक पहले से कम हैं। प्यार से बात करें और चिंता हो तो स्वास्थ्य विशेषज्ञ से सलाह लें। यह निदान नहीं है।', noTrend:'गतिविधि का रुझान देखने के लिए कम से कम छह अलग दिनों में खेलें।', sample:'नमूना गतिविधि जोड़ें', clearSample:'नमूना गतिविधि हटाएं', language:'भाषा', voiceOn:'खेल के निर्देश बोलें', notification:'याद की अनुमति दें', online:'ऑनलाइन', offline:'ऑफ़लाइन', welcome:'हर दिन, साथ-साथ।', lead:'सहज खेल, रोज़ की यादें, और अपनों के लिए एक साफ़ नज़र।', explore:'खेल देखें', ready:'जब आप तैयार हों', helper:'मैं आज की यादें पढ़ सकता हूँ, खेल में मदद कर सकता हूँ, या हिंदी में आपकी बात सुन सकता हूँ।', achievements:'आपका अभ्यास', completed:'खेल खेले', avg:'हाल का औसत', todayDone:'यादें पूरी', practice:'थोड़ा अभ्यास, अपने तरीके से', careTitle:'देखभाल की झलक', careSub:'समय के साथ गतिविधि समझें और दिन की योजना बनाएं।', score:'हाल का अंक', attempts:'सत्र', last:'आख़िरी खेल', noData:'अभी कोई खेल नहीं', addFirst:'सहज खेल से शुरुआत करें। अंक केवल इस ऐप की गतिविधि बताते हैं, स्वास्थ्य का निदान नहीं।', noReminders:'अभी कोई याद नहीं जोड़ी गई।', howWorks:'आवाज़ साथी कैसे काम करता है', privacy:'परिवार अकाउंट जोड़ने तक जानकारी इसी डिवाइस में रहती है।', listening:'हिंदी सुन रहा हूँ…', unsupported:'इस ब्राउज़र में बोलकर आदेश देना उपलब्ध नहीं है। बटन और स्पर्श काम करते हैं।', voiceMissing:'चुनी हुई भाषा की आवाज़ उपलब्ध नहीं है। लिखे हुए निर्देश मौजूद हैं।', tryAgain:'फिर कोशिश करें', completedGame:'अभ्यास के लिए शाबाश!', correct:'बिल्कुल सही!', incorrect:'कोई बात नहीं। अगला प्रयास साथ करते हैं।', tapReady:'मैं तैयार हूँ', check:'उत्तर जाँचें', week:'हाल की गतिविधि', manage:'यादों का प्रबंधन', latest:'हाल के सत्र', days:'दिन', patientName:'आपको किस नाम से बुलाएं?', saveName:'नाम सहेजें', createDesc:'इस डिवाइस को देखभाल करने वाले के डिवाइस से जोड़ने के लिए निजी पारिवारिक स्थान बनाएं।', connectDesc:'दूसरे डिवाइस पर यही कोड और पासफ्रेज़ डालें।', serverUnavailable:'सिंक सर्वर उपलब्ध नहीं है। आपकी जानकारी इस डिवाइस में सुरक्षित है।', syncNow:'अभी सिंक करें', synced:'सिंक हो गया', demoNotice:'बनावटी गतिविधि इसी डिवाइस पर रहती है और केवल नमूना दृश्य में दिखती है।' }
};
const tr = key => (labels[state.language] || labels.en)[key] || labels.en[key] || key;
const loc = (en,hi) => state.language==='hi'?hi:en;
const locale = () => state.language==='hi'?'hi-IN':'en-IN';
const profileName = () => ['Asha','आशा'].includes(state.profile?.name) ? loc('Asha','आशा') : state.profile?.name || loc('Friend','मित्र');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const localDay = date => new Date(date).toLocaleDateString('en-CA');
const day = () => localDay(new Date());
const isDone = key => typeof state.checks[key] === 'object' ? !!state.checks[key].done : !!state.checks[key];
const categoryIcons = { medicine:'💊', hydration:'🥛', activity:'🌿', appointment:'🩺' };
const categoryLabel = category => ({medicine:loc('medicine','दवा'),hydration:loc('hydration','पानी'),activity:loc('daily activity','दिनचर्या'),appointment:loc('appointment','मुलाक़ात')}[category]||category);
const defaultReminders = () => [
  ['medicine','Morning medicine','सुबह की दवा','08:00'], ['hydration','Drink a glass of water','एक गिलास पानी पिएँ','10:00'],
  ['activity','Afternoon walk','दोपहर की सैर','16:00'], ['appointment','Health check-in','स्वास्थ्य की मुलाक़ात','18:00']
].map(([category,title,titleHi,time]) => ({ id:uid(), category,title,titleHi,time,active:true,updatedAt:now() }));
const initial = { profile:{name:'Asha',updatedAt:now()},language:'en',voice:true,reminders:defaultReminders(),sessions:[],checks:{},conversation:[],conversationClearedAt:'',family:null,demoMode:false };
let state;
try { state = { ...initial, ...JSON.parse(localStorage.getItem(STORE) || '{}') }; } catch { state = initial; }
state.language = state.language === 'hi' ? 'hi' : 'en';
const newSharingId = () => `SAATHI-${Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('').toUpperCase().match(/.{8}/g).join('-')}`;
state.userId ||= newSharingId();
state.conversation ||= [];
localStorage.setItem(STORE, JSON.stringify(state));
let view = 'patient';
let game = null;
let inviteCode = null;
let toastTimer;
let listening = false;
let recognition;
let playing;
let companionStatus = null;
let companionBusy = false;
let companionError = null;
let companionRecording = null;
let companionShareReminders = false;
let companionAutoSpeak = true;
let companionAudio;
let joinError = null;
let joinBusy = false;
const save = () => { localStorage.setItem(STORE, JSON.stringify(state)); if (state.family?.role !== 'viewer' && state.family) queueSync(); };
const toast = (message, error = false) => { document.querySelector('.toast')?.remove(); const el=document.createElement('div'); el.className='toast'; el.role='status'; el.textContent=message; if(error) el.style.background='#8d342d'; document.body.append(el); clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.remove(),4500); };

function hindiClips(message) {
  if(message.startsWith('आज की यादें।')) return ['reminders',...[
    ['सुबह की दवा','medicine'],['एक गिलास पानी','water'],['दोपहर की सैर','walk'],['स्वास्थ्य की मुलाक़ात','appointment']
  ].filter(([phrase])=>message.includes(phrase)).map(([,clip])=>clip)];
  const exact={
    'नमस्ते! मैं साथी हूँ। आपका दिन अच्छा हो।':'hello',
    'इन चीज़ों को याद रखें। फिर तैयार बटन दबाएँ।':'remember',
    'कौन-सी चीज़ आपने अभी देखी?':'remember-question',
    'इन कामों को सही क्रम में छूएँ।':'routine',
    'इस क्रम में अगला क्या आएगा?':'pattern',
    'बिल्कुल सही!':'correct',
    'कोई बात नहीं। अगला प्रयास साथ करते हैं।':'retry',
    'अभ्यास के लिए शाबाश!':'done',
    'आज की सभी यादें पूरी हो गई हैं।':'reminders-done',
    'आप कह सकते हैं: याददाश्त खेल, ध्यान खेल, दवा की याद, या वापस।':'help'
  };
  return exact[message]?[exact[message]]:message.startsWith('सभी ')&&message.endsWith(' छूएँ।')?['attention']:[];
}
function playClips(clips) {
  playing?.pause();
  const next=()=>{const clip=clips.shift();if(!clip)return;playing=new Audio(`/voice/${clip}.wav`);playing.onended=next;playing.play().catch(()=>toast(loc('Tap Hear this to play the prompt.','निर्देश सुनने के लिए सुनें दबाएँ।'),true));};
  next();
}
function speak(message, force=false, overrideLang=null) {
  if (!state.voice && !force) return false;
  const lang = overrideLang || (state.language === 'hi' ? 'hi-IN' : 'en-IN');
  const prefix = lang.split('-')[0].toLowerCase();
  if (!('speechSynthesis' in window)) {const clips=lang==='hi-IN'?hindiClips(message):[];if(clips.length){playClips(clips);return true;}return false;}
  const voices = speechSynthesis.getVoices();
  const voice = voices.find(v => v.lang.toLowerCase().replace('_','-') === lang.toLowerCase()) || voices.find(v => v.lang.toLowerCase().replace('_','-').startsWith(prefix));
  if (!voice && lang === 'hi-IN') { const clips=hindiClips(message);if(clips.length){playClips(clips);return true;}toast(tr('voiceMissing'), true);return false; }
  if (!voice && lang !== 'en-IN') { toast(tr('voiceMissing'), true); return false; }
  playing?.pause();
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(message);
  utterance.lang = lang; if(voice) utterance.voice=voice; utterance.rate=.82; utterance.pitch=1;
  speechSynthesis.speak(utterance);
  return true;
}
function promptText() { return game?.prompt || tr('helper'); }
function readToday() {
  const items=state.reminders.filter(r=>r.active && !r.deleted && !isDone(`${day()}:${r.id}`));
  const message=items.length?loc(`Today's reminders. ${items.map(reminderTitle).join('. ')}`,`आज की यादें। ${items.map(reminderTitle).join('। ')}`):loc('All reminders are done for today.','आज की सभी यादें पूरी हो गई हैं।');
  speak(message,true);
}
function listen() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return toast(tr('unsupported'),true);
  if (listening) { recognition?.stop(); return; }
  recognition = new SpeechRecognition(); recognition.lang=state.language==='en'?'en-IN':'hi-IN'; recognition.interimResults=false; recognition.maxAlternatives=1;
  recognition.onresult=e=>{ const heard=e.results[0][0].transcript.toLowerCase(); toast(`${loc('Heard','सुना')}: ${heard}`); command(heard); };
  recognition.onerror=()=>toast(tr('unsupported'),true);
  recognition.onend=()=>{ listening=false; render(); };
  try { recognition.start(); listening=true; render(); } catch { toast(tr('unsupported'),true); }
}
function command(text) {
  const intent=state.language==='en'?englishIntent(text):hindiIntent(text);
  if(intent==='reminders')return readToday();
  if(DOMAINS.includes(intent))return startGame(intent);
  if(intent==='next'&&game?.feedback)return advanceGame();
  if(intent==='back'){game=null;view='patient';render();return;}
  speak(loc('You can say: memory game, attention game, reminders, or go back.','आप कह सकते हैं: याददाश्त खेल, ध्यान खेल, दवा की याद, या वापस।'),true);
}

function header() {
  const nav=state.family?.role==='viewer'
    ?[['caregiver',tr('caregiver')],['settings',tr('settings')]]
    :state.family?.joined
      ?[['caregiver',tr('caregiver')],['companion',tr('companion')],['settings',tr('settings')]]
      :[['patient',tr('patient')],['companion',tr('companion')],['games',tr('games')],['caregiver',tr('caregiver')],['settings',tr('settings')]];
  return `<header class="topbar"><div class="brand"><span class="brand-icon">✳</span><span>${loc('saathi','साथी')}<small>${loc('MEMORY COMPANION','स्मृति सहायक')}</small></span></div><nav class="nav" aria-label="${loc('Primary navigation','मुख्य मार्गदर्शन')}">${nav.map(([id,label])=>`<button class="nav-link ${id==='companion'?'companion-link':''} ${view===id?'active':''}" data-action="nav" data-view="${id}">${label}</button>`).join('')}</nav><div class="top-actions"><span class="pill">● ${navigator.onLine?tr('online'):tr('offline')}</span><select class="lang-select" aria-label="${tr('language')}" id="language"><option value="en" ${state.language==='en'?'selected':''}>English</option><option value="hi" ${state.language==='hi'?'selected':''}>हिन्दी</option></select></div></header><nav class="mobile-nav" aria-label="${loc('Mobile navigation','मोबाइल मार्गदर्शन')}">${nav.map(([id,label])=>`<button class="${id==='companion'?'companion-link':''} ${view===id?'active':''}" data-action="nav" data-view="${id}">${label}</button>`).join('')}</nav>`;
}
function prototypeTag() { return `<small class="prototype-tag">${loc('SIH prototype','SIH प्रोटोटाइप')}</small>`; }
function footer() { return `<footer class="footer"><span>${prototypeTag()} ${loc('SAATHI · Built for gentle everyday support','साथी · हर दिन सहज सहयोग')}</span><span>${loc('Game scores are not a medical assessment.','खेल के अंक चिकित्सकीय जाँच नहीं हैं।')} ${state.family ? loc('Family sync enabled.','परिवार सिंक चालू है।') : tr('privacy')}</span></footer>`; }
function gameCards() { return `<div class="grid four">${DOMAINS.map(domain=>{const m=domainMeta[domain];const level=nextLevel(state.sessions,domain);return `<button class="card game-card" data-action="start" data-domain="${domain}" style="text-align:left;color:inherit"><span class="eyebrow">0${DOMAINS.indexOf(domain)+1} / ${loc('LEVEL','स्तर')} ${level}</span><span class="card-icon" aria-hidden="true">${m.icon}</span><span class="card-title">${esc(m[state.language]||m.en)}</span><span class="card-desc">${esc(state.language==='hi'?m.descHi:m.desc)}</span><span class="card-foot"><span class="tiny">${tr('start')}</span><span class="arrow">↗</span></span></button>`}).join('')}</div>`; }
function reminderTitle(r) { return state.language==='hi' && r.titleHi ? r.titleHi : r.title; }
function reminderTranslationFields() {
  const languages={en:loc('English title','अंग्रेज़ी नाम'),hi:loc('Hindi title','हिंदी नाम')};
  return Object.entries(languages).filter(([lang])=>lang!==state.language).map(([lang,label])=>`<div class="field"><label class="field-label" for="r-title-${lang}">${label} (${loc('optional','वैकल्पिक')})</label><input id="r-title-${lang}" name="title${lang[0].toUpperCase()+lang.slice(1)}" maxlength="80" placeholder="${loc('Add a translation','अनुवाद लिखें')}"></div>`).join('');
}
function reminderRows(limit=false,manage=false) {
  const items=[...state.reminders].filter(r=>r.active&&!r.deleted).sort((a,b)=>a.time.localeCompare(b.time));
  return items.slice(0,limit||items.length).map(r=>{const done=isDone(`${day()}:${r.id}`);return `<div class="reminder-row"><div class="reminder-icon" aria-hidden="true">${categoryIcons[r.category]||'🔔'}</div><div class="reminder-main"><strong>${esc(reminderTitle(r))}</strong><small>${esc(r.time)} · ${esc(categoryLabel(r.category))} ${r.notes?`· ${esc(r.notes)}`:''}</small></div>${manage?`<button class="small-link danger" data-action="delete-reminder" data-id="${esc(r.id)}">${tr('delete')}</button>`:`<button class="button ${done?'soft':'alt'}" data-action="check-reminder" data-id="${esc(r.id)}" aria-label="${tr('mark')} ${esc(reminderTitle(r))}">${done?'✓ '+tr('done'):tr('mark')}</button>`}</div>`}).join('') || `<p class="empty">${tr('noReminders')}</p>`;
}
function assistant() { return `<div class="assistant-card"><div><span class="eyebrow">✦ ${tr('voice')}</span><div class="assistant-orb ${listening?'breathing':''}" aria-hidden="true">✳</div><h2>${tr('ready')}</h2><p>${tr('helper')}</p></div><div class="assistant-actions"><button class="button" data-action="read-today">▶ ${tr('speak')}</button><button class="button alt" data-action="listen">🎙 ${listening?tr('listening'):tr('listen')}</button></div></div>`; }
function patientPage() {
  const scores=domainScores(state.sessions.filter(s=>!s.demo));const played=state.sessions.filter(s=>!s.demo).length;const avg=Object.values(scores).filter(n=>n!==null);const active=state.reminders.filter(r=>r.active&&!r.deleted);const done=active.filter(r=>isDone(`${day()}:${r.id}`)).length;
  return `<section class="hero"><div class="hero-copy"><span class="eyebrow">✳ ${tr('today')} · ${new Date().toLocaleDateString(locale(),{weekday:'long',day:'numeric',month:'long'})}</span><h1>${tr('welcome')}<br><span style="color:#397157">${esc(profileName())}.</span></h1><p class="lead">${tr('lead')}</p><button class="button" data-action="nav" data-view="games">${tr('explore')} <span>↗</span></button></div><div class="hero-art" aria-hidden="true"><div class="art-mark">🌼</div><div class="art-caption">${loc('SMALL STEPS, BRIGHTER DAYS','छोटे कदम, खुशहाल दिन')} <span>↗</span></div></div></section>${companionFeature()}<div class="grid three"><div class="card"><span class="eyebrow">${tr('achievements')}</span><div class="stat">${played}</div><span class="muted">${tr('completed')}</span></div><div class="card"><span class="eyebrow">${tr('avg')}</span><div class="stat">${avg.length?Math.round(avg.reduce((a,b)=>a+b,0)/avg.length)+'%':'—'}</div><span class="muted">${tr('score')}</span></div><div class="card"><span class="eyebrow">${tr('todayDone')}</span><div class="stat">${done}/${active.length}</div><div class="progress"><span style="width:${active.length?done/active.length*100:0}%"></span></div></div></div><div class="section-head"><div><span class="eyebrow">01 / ${loc('DAILY RHYTHM','रोज़ का साथ')}</span><h2>${tr('reminders')}</h2></div><button class="button alt" data-action="nav" data-view="caregiver">${tr('manage')} ↗</button></div><div class="grid two"><div class="card">${reminderRows()}</div>${assistant()}</div><div class="section-head"><div><span class="eyebrow">02 / ${loc('PLAY & PRACTISE','खेल और अभ्यास')}</span><h2>${tr('practice')}</h2></div><p>${loc('Four gentle ways to practise, with difficulty that responds to recent play.','चार सहज खेल, जिनका स्तर आपके अभ्यास के साथ बदलता है।')}</p></div>${gameCards()}`;
}
function companionFeature() {
  return `<section class="companion-feature"><div class="companion-feature-icon" aria-hidden="true">✦</div><div><span class="eyebrow">${loc('NEW · VOICE COMPANION','नया · आवाज़ साथी')}</span> ${prototypeTag()}<h2>${loc('A conversation, whenever you need one.','जब मन करे, दिल से बात करें।')}</h2><p>${loc('Speak or type in Hindi or English. Saathi listens, responds, and stays with the conversation.','हिंदी या अंग्रेज़ी में बोलें या लिखें। साथी आपकी बात सुनता है और जवाब देता है।')}</p></div><button class="button companion-cta" data-action="nav" data-view="companion">${loc('Talk to Saathi','साथी से बात करें')} ↗</button></section>`;
}
function companionLanguage() { return state.language==='hi'?'hi':'en'; }
function companionPage() {
  const hi=state.language==='hi';
  const language=companionLanguage();
  const speech=companionStatus?.speech?.[language];
  const mode=companionStatus?.model ? `${esc(companionStatus.modelName||'Saathi AI')} · ${loc('ready','तैयार')}` : loc('AI service is offline','AI सेवा बंद है');
  const welcome=hi?'नमस्ते! मैं साथी हूँ। आप मुझसे जो चाहें बात कर सकते हैं।': 'Hello! I’m Saathi. What would you like to talk about today?';
  const visibleConversation=state.conversation.filter(turn=>turn.language===language);
  const rows=visibleConversation.length?visibleConversation.map(turn=>`<div class="chat-row ${turn.role==='user'?'from-user':'from-saathi'}"><span class="chat-who">${turn.role==='user'?loc('YOU','आप'):loc('SAATHI','साथी')}</span><div class="chat-bubble">${esc(turn.content)}</div>${turn.mode==='demo'?`<small>${loc('Guided demo reply','सीमित डेमो जवाब')}</small>`:turn.mode==='safety'?`<small>${loc('Safety guidance','सुरक्षा सलाह')}</small>`:''}</div>`).join(''):`<div class="chat-row from-saathi"><span class="chat-who">${loc('SAATHI','साथी')}</span><div class="chat-bubble">${welcome}</div></div>`;
  return `<div class="companion-page"><div class="companion-heading"><div><span class="eyebrow">✦ ${loc('YOUR CONVERSATION SPACE','आपकी बातचीत की जगह')}</span> ${prototypeTag()}<h1>${loc('Talk with Saathi','साथी से बात करें')}</h1><p>${loc('A patient, friendly AI companion for everyday conversation in Hindi and English.','हिंदी और अंग्रेज़ी में रोज़ की बातों के लिए एक शांत और अपनापन भरा AI साथी।')}</p></div><div class="companion-orb" aria-hidden="true">✳</div></div><div class="companion-layout"><section class="chat-panel" aria-label="${loc('Conversation','बातचीत')}"><div class="chat-top"><div><strong>${loc('Saathi is here','साथी यहाँ है')}</strong><span class="chat-presence">● ${mode}</span></div><button class="small-link" data-action="companion-clear" ${companionBusy?'disabled':''}>${loc('Clear chat','बातचीत मिटाएँ')}</button></div>${companionStatus && !companionStatus.model?`<div class="model-notice" role="status">${loc('The conversation model is unavailable. Add your GROQ_API_KEY in .env and restart the server.','बातचीत का AI मॉडल उपलब्ध नहीं है। .env में GROQ_API_KEY जोड़ें और सर्वर दोबारा शुरू करें।')}</div>`:''}${companionError?`<div class="model-notice error" role="alert">${esc(companionError)}</div>`:''}<div class="chat-messages" id="chat-messages" role="log" aria-live="polite">${rows}${companionBusy?`<div class="chat-row from-saathi"><div class="chat-bubble">${loc('Thinking…','सोच रहा हूँ…')}</div></div>`:''}</div><form id="companion-form" class="chat-compose"><label class="sr-only" for="companion-message">${loc('Your message','आपकी बात')}</label><input id="companion-message" name="message" maxlength="1000" autocomplete="off" placeholder="${loc('Type what is on your mind…','जो मन में है, यहाँ लिखें…')}" ${companionBusy?'disabled':''} required><button class="button" type="submit" ${companionBusy?'disabled':''}>${loc('Send','भेजें')} ↗</button></form><div class="mic-row"><button class="button alt mic-button ${companionRecording?'recording':''}" data-action="companion-mic" ${companionBusy?'disabled':''}>🎙 ${companionRecording?loc('Stop listening','सुनना रोकें'):loc('Speak to Saathi','बोलकर बात करें')}</button><button class="button soft" data-action="companion-replay" ${!visibleConversation.some(t=>t.role==='assistant')?'disabled':''}>▶ ${loc('Hear reply','जवाब सुनें')}</button></div></section><aside class="companion-aside"><div class="card"><span class="eyebrow">${loc('HOW IT WORKS','यह कैसे काम करता है')}</span><h3>${loc('Your voice, your pace','आपकी आवाज़, आपकी रफ़्तार')}</h3><p>${loc('Tap the microphone, speak in Hindi or English, then tap again. You can always type instead.','माइक दबाएँ, हिंदी या अंग्रेज़ी में बोलें, फिर रोकने के लिए दोबारा दबाएँ। आप लिख भी सकते हैं।')}</p><label class="check-row" style="margin:10px 0"><input id="companion-autospeak" type="checkbox" ${companionAutoSpeak?'checked':''}> ${loc('Speak replies aloud automatically','जवाब अपने आप बोलकर सुनाएँ')}</label><p class="tiny">${speech?.asr?loc('Voice recognition connected via AI service.','AI सेवा से आवाज़ पहचान चालू है।'):loc('Speech input uses your browser if available.','बोलकर बात करने के लिए ब्राउज़र की सुविधा इस्तेमाल होगी।')} ${speech?.tts?loc('Free Hindi and English voice replies ready.','हिंदी और अंग्रेज़ी आवाज़ में जवाब तैयार हैं।'):loc('Voice replies use your device voice if available.','जवाब आपके डिवाइस की आवाज़ में सुनाई देंगे, यदि उपलब्ध हो।')}</p></div><div class="card"><span class="eyebrow">${loc('PRIVACY & CARE','गोपनीयता और देखभाल')}</span><label class="check-row"><input id="companion-share" type="checkbox" ${companionShareReminders?'checked':''}> ${loc('Share today’s reminders in this chat','आज की यादें इस बातचीत में साझा करें')}</label><p class="tiny">${loc('Your message goes to the AI service for a reply. Chat is saved on this device and syncs with trusted devices when ID sharing is active. When voice recognition is active, microphone audio is sent to the server for transcription. Saathi is AI and cannot provide medical advice or emergency help.','जवाब के लिए आपका संदेश AI सेवा को भेजा जाता है। बातचीत इस डिवाइस में सहेजी जाती है और ID शेयरिंग चालू होने पर जुड़े डिवाइस से सिंक होती है। आवाज़ पहचान चालू होने पर माइक की आवाज़ सर्वर को भेजी जाती है। साथी AI है, डॉक्टर या आपातकालीन सेवा नहीं।')}</p></div></aside></div></div>`;
}
async function loadCompanionStatus(){try{companionStatus=await api('/companion/status');if(view==='companion')render();}catch{companionStatus={model:false,speech:{}};if(view==='companion')render();}}
function companionReminders(){return companionShareReminders?state.reminders.filter(r=>r.active&&!r.deleted).map(r=>({title:reminderTitle(r),time:r.time})).slice(0,8):[];}
async function sendCompanion(message){
  if(companionBusy||!message)return;
  const language=companionLanguage();
  const history=state.conversation.filter(turn=>turn.language===language).slice(-10).map(({role,content})=>({role,content}));
  const turn={id:uid(),role:'user',language,content:message,date:now()};
  state.conversation.push(turn);save();companionError=null;companionBusy=true;render();
  let answer;
  try{
    const result=await api('/companion/reply',{method:'POST',body:JSON.stringify({message,language,history,reminders:companionReminders()})});
    answer={id:uid(),role:'assistant',language,content:result.text,mode:result.mode||'model',date:now()};
    state.conversation.push(answer);state.conversation=state.conversation.slice(-200);save();
  }catch{
    state.conversation=state.conversation.filter(item=>item.id!==turn.id);save();
    companionError=loc('The AI service could not answer. Please try again shortly.','AI सेवा जवाब नहीं दे पाई। थोड़ी देर बाद फिर कोशिश करें।');
    loadCompanionStatus();
  }finally{
    companionBusy=false;render();document.querySelector('#chat-messages')?.scrollTo(0,999999);
    const input=document.querySelector('#companion-message');if(input){if(!answer)input.value=message;input.focus();}
  }
  if(answer && companionAutoSpeak)playCompanion(answer.content);
}

async function playCompanion(message){const language=/[\u0900-\u097F]/.test(String(message||''))?'hi':companionLanguage();companionAudio?.pause();if(companionStatus?.speech?.[language]?.tts){try{const response=await fetch('/api/companion/speak',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({language,text:message})});if(response.ok){const url=URL.createObjectURL(await response.blob());companionAudio=new Audio(url);companionAudio.onended=()=>URL.revokeObjectURL(url);await companionAudio.play();return;}}catch{}}speak(message,true,language==='hi'?'hi-IN':'en-IN');}
function wavBase64(samples, sampleRate){const targetRate=16000, ratio=sampleRate/targetRate, count=Math.floor(samples.length/ratio), buffer=new ArrayBuffer(44+count*2), view=new DataView(buffer);const word=(offset,value)=>{for(let i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i));};word(0,'RIFF');view.setUint32(4,36+count*2,true);word(8,'WAVE');word(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,targetRate,true);view.setUint32(28,targetRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);word(36,'data');view.setUint32(40,count*2,true);for(let i=0;i<count;i++){const sample=Math.max(-1,Math.min(1,samples[Math.floor(i*ratio)]));view.setInt16(44+i*2,sample<0?sample*32768:sample*32767,true);}const bytes=new Uint8Array(buffer);let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(binary);}
async function toggleCompanionMic(){if(companionRecording){await companionRecording.stop();return;}companionAudio?.pause();const language=companionLanguage();if(companionStatus?.speech?.[language]?.asr){try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});const context=new AudioContext();const source=context.createMediaStreamSource(stream);const processor=context.createScriptProcessor(4096,1,1);const chunks=[];processor.onaudioprocess=event=>chunks.push(new Float32Array(event.inputBuffer.getChannelData(0)));source.connect(processor);processor.connect(context.destination);const start=Date.now();companionRecording={stop:async()=>{clearTimeout(companionRecording?.timer);processor.disconnect();source.disconnect();stream.getTracks().forEach(track=>track.stop());await context.close();companionRecording=null;render();if(Date.now()-start<350)return;const samples=new Float32Array(chunks.reduce((n,c)=>n+c.length,0));let at=0;for(const chunk of chunks){samples.set(chunk,at);at+=chunk.length;}try{const result=await api('/companion/transcribe',{method:'POST',body:JSON.stringify({language,audioContent:wavBase64(samples,context.sampleRate)})});if(result.text)sendCompanion(result.text);}catch(error){toast(error.message,true);}}};companionRecording.timer=setTimeout(()=>companionRecording?.stop(),9000);render();return;}catch{toast(loc('Microphone access is unavailable.','माइक की अनुमति नहीं मिली।'),true);return;}}const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Recognition){toast(loc('Speech input is unavailable here. Please type your message.','बोलकर लिखना उपलब्ध नहीं है। कृपया अपनी बात लिखें।'),true);return;}const recognition=new Recognition();recognition.lang=language==='hi'?'hi-IN':'en-IN';recognition.interimResults=false;recognition.onresult=event=>{const text=event.results[0][0].transcript.trim();if(text)sendCompanion(text);};recognition.onerror=()=>toast(loc('I could not hear clearly. Please try again or type.','आवाज़ साफ़ नहीं सुन पाया। फिर बोलें या लिखें।'),true);recognition.onend=()=>{companionRecording=null;if(view==='companion')render();};companionRecording={stop:async()=>recognition.stop()};try{recognition.start();render();}catch{companionRecording=null;toast(loc('Microphone is unavailable.','माइक उपलब्ध नहीं है।'),true);}}

function gamesPage() { return `<div class="section-head"><div><span class="eyebrow">${loc('PLAY AT YOUR OWN PACE','अपनी गति से खेलें')}</span><h1>${tr('practice')}</h1></div><p>${loc('No timer. No pressure. Every round can be replayed aloud.','कोई समय सीमा नहीं। कोई दबाव नहीं। हर निर्देश फिर सुन सकते हैं।')}</p></div>${gameCards()}<div class="status">${tr('addFirst')}</div>${assistant()}`; }

const random = arr => arr[Math.floor(Math.random()*arr.length)];
const shuffle = arr => [...arr].sort(()=>Math.random()-.5);
const objects=[['🥭','आम','mango'],['🪷','कमल','lotus'],['☕','चाय','tea'],['🪁','पतंग','kite'],['🦏','गैंडा','rhino'],['🌺','फूल','flower'],['🎋','बाँस','bamboo']];
const routines=[{id:'morning',steps:[['🌅','जागना','Wake up'],['🪥','दाँत साफ़ करना','Brush teeth'],['🥣','नाश्ता','Eat breakfast']]},{id:'tea',steps:[['💧','पानी भरना','Fill water'],['🍵','चाय बनाना','Make tea'],['☕','चाय पीना','Drink tea']]},{id:'plant',steps:[['🪴','पौधा देखना','Look at plant'],['🚿','पानी देना','Water plant'],['🌿','पौधा बढ़ना','Plant grows']]}];
const objectLabel = item => state.language==='hi'?item[1]:item[2];
function updateGamePrompt() {
  if(!game || game.phase==='complete') return;
  if(game.domain==='memory') game.prompt=game.phase==='preview'
    ? loc('Remember these objects. Press ready when you are.','इन चीज़ों को याद रखें। फिर तैयार बटन दबाएँ।')
    : loc('Which object did you just see?','कौन-सी चीज़ आपने अभी देखी?');
  if(game.domain==='attention') game.prompt=loc(`Find all ${game.data.target[2]} in the grid.`,`सभी ${game.data.target[1]} छूएँ।`);
  if(game.domain==='routine') game.prompt=loc('Tap these daily steps in the right order.','इन कामों को सही क्रम में छूएँ।');
  if(game.domain==='pattern') game.prompt=loc('What comes next in this pattern?','इस क्रम में अगला क्या आएगा?');
}
function startGame(domain) { game={domain,level:nextLevel(state.sessions,domain),round:0,correct:0,phase:'ready',feedback:null}; view='game'; buildRound(); render(); }
function buildRound() {
  if(!game)return;
  const {domain,level}=game;game.phase='play';game.feedback=null;game.selected=[];game.chosen=null;
  if(domain==='memory'){
    const shown=shuffle(objects).slice(0,Math.min(2+level,5));const target=random(shown);const foil=shuffle(objects.filter(o=>!shown.includes(o))).slice(0,3);
    game.data={shown,target,options:shuffle([target,...foil])};game.phase='preview';
    game.prompt=state.language==='hi'?'इन चीज़ों को याद रखें। फिर तैयार बटन दबाएँ।':'Remember these objects. Press ready when you are.';
  } else if(domain==='attention'){
    const target=random(objects.slice(0,4));const other=random(objects.filter(o=>o!==target));const size=level===1?6:level===2?9:12;const positions=shuffle(Array.from({length:size},(_,i)=>i)).slice(0,level+1);
    game.data={target,options:Array.from({length:size},(_,i)=>positions.includes(i)?target:other),answer:positions};
    game.prompt=state.language==='hi'?`सभी ${target[1]} छूएँ।`:`Find all ${target[2]} in the grid.`;
  } else if(domain==='routine'){
    const routine=random(routines);game.data={steps:routine.steps,options:shuffle(routine.steps)};
    game.prompt=state.language==='hi'?'इन कामों को सही क्रम में छूएँ।':'Tap these daily steps in the right order.';
  } else {
    const pair=shuffle(objects).slice(0,level===3?3:2);const length=level===1?3:level===2?4:5;const sequence=Array.from({length},(_,i)=>pair[i%pair.length]);const answer=pair[length%pair.length];
    game.data={sequence,answer,options:shuffle([answer,...shuffle(objects.filter(o=>!pair.includes(o))).slice(0,3)])};
    game.prompt=state.language==='hi'?'इस क्रम में अगला क्या आएगा?':'What comes next in this pattern?';
  }
  if(state.voice) speak(game.prompt);
}
function answer(value) {
  if(!game||game.feedback||game.phase==='preview')return;
  const {domain,data}=game;let correct=false;
  if(domain==='memory'||domain==='pattern') { game.chosen=value;correct=value===(domain==='memory'?data.target[0]:data.answer[0]); }
  if(domain==='attention') { const n=Number(value);game.selected=game.selected.includes(n)?game.selected.filter(x=>x!==n):[...game.selected,n];render();return; }
  if(domain==='routine') { game.selected.push(value); if(game.selected.length<data.steps.length){render();return;} correct=game.selected.every((v,i)=>v===data.steps[i][0]); }
  finishRound(correct);
}
function finishRound(correct) { if(!game)return;game.feedback=correct?'correct':'incorrect';if(correct)game.correct++;speak(correct?tr('correct'):tr('incorrect'));render(); }
function advanceGame() { if(!game)return; if(game.round<2){game.round++;buildRound();render();}else finishGame(); }
function finishGame(){ if(!game)return; const score=Math.round(game.correct/3*100);state.sessions.push({id:uid(),domain:game.domain,score,level:game.level,date:now()});save();const finished=game;game={...finished,phase:'complete',score};render();speak(tr('completedGame')); }
function roundDetail() {
  if(game.feedback!=='incorrect')return '';
  const d=game.data;
  if(game.domain==='memory'||game.domain==='pattern'){
    const picked=d.options.find(o=>o[0]===game.chosen);
    const answer=game.domain==='memory'?d.target:d.answer;
    return loc(`You chose ${objectLabel(picked)}. The answer is ${objectLabel(answer)}.`,`आपने ${objectLabel(picked)} चुना। सही उत्तर ${objectLabel(answer)} है।`);
  }
  if(game.domain==='routine')return loc(`The right order is: ${d.steps.map(objectLabel).join(' → ')}.`,`सही क्रम है: ${d.steps.map(objectLabel).join(' → ')}।`);
  return loc(`Find every ${objectLabel(d.target)} in the grid.`,`सभी ${objectLabel(d.target)} चुनें।`);
}
function gamePage() {
  if(!game)return patientPage();const m=domainMeta[game.domain];
  if(game.phase==='complete')return `<div class="game-stage"><div class="game-top"><button class="button alt" data-action="nav" data-view="patient">← ${tr('back')}</button><span class="eyebrow">${loc('SESSION COMPLETE','सत्र पूरा हुआ')}</span></div><div class="game-panel text-center"><div style="font-size:6rem">🌼</div><h1>${tr('completedGame')}</h1><p>${m[state.language]||m.en} · ${game.score}% · ${loc('Level','स्तर')} ${game.level}</p><p class="muted">${tr('addFirst')}</p><div class="assistant-actions" style="justify-content:center"><button class="button" data-action="start" data-domain="${game.domain}">${tr('tryAgain')}</button><button class="button alt" data-action="nav" data-view="patient">${tr('finish')}</button></div></div></div>`;
  let content='';const d=game.data;
  if(game.domain==='memory')content=game.phase==='preview'?`<div class="sequence">${d.shown.map(o=>`<div class="sequence-item"><span class="big-symbol">${o[0]}</span><br>${objectLabel(o)}</div>`).join('')}</div><button class="button" data-action="memory-ready">${tr('tapReady')} →</button>`:`<div class="options">${d.options.map(o=>`<button class="option ${game.feedback?(o[0]===d.target[0]?'correct':o[0]===game.chosen?'wrong':''):''}" data-action="answer" data-value="${o[0]}" ${game.feedback?'disabled':''}><span class="emoji">${o[0]}</span>${objectLabel(o)}</button>`).join('')}</div>`;
  if(game.domain==='attention')content=`<div class="options" style="grid-template-columns:repeat(${game.level===3?4:3},1fr)">${d.options.map((o,i)=>`<button class="option ${game.feedback?(game.selected.includes(i)&&!d.answer.includes(i)?'wrong':d.answer.includes(i)?'correct':''):game.selected.includes(i)?'selected':''}" data-action="answer" data-value="${i}" aria-pressed="${game.selected.includes(i)}" aria-label="${objectLabel(o)} ${i+1}" ${game.feedback?'disabled':''}><span class="emoji">${o[0]}</span></button>`).join('')}</div><button class="button" data-action="check-attention" ${game.feedback?'disabled':''}>${tr('check')}</button>`;
  if(game.domain==='routine')content=`<div class="sequence">${d.steps.map((o,i)=>`<div class="sequence-item ${game.selected[i]?'':'empty'} ${game.feedback==='incorrect'&&game.selected[i]!==o[0]?'wrong':''}">${game.selected[i]||i+1}</div>`).join('')}</div><div class="options">${d.options.map(o=>`<button class="option" data-action="answer" data-value="${o[0]}" ${game.selected.includes(o[0])||game.feedback?'disabled':''}><span class="emoji">${o[0]}</span>${objectLabel(o)}</button>`).join('')}</div>`;
  if(game.domain==='pattern')content=`<div class="sequence">${d.sequence.map(o=>`<div class="sequence-item big-symbol">${o[0]}</div>`).join('')}<div class="sequence-item empty big-symbol">?</div></div><div class="options">${d.options.map(o=>`<button class="option ${game.feedback?(o[0]===d.answer[0]?'correct':o[0]===game.chosen?'wrong':''):''}" data-action="answer" data-value="${o[0]}" ${game.feedback?'disabled':''}><span class="emoji">${o[0]}</span>${objectLabel(o)}</button>`).join('')}</div>`;
  return `<div class="game-stage"><div class="game-top"><button class="button alt" data-action="nav" data-view="games">← ${tr('back')}</button><span class="eyebrow">${m.icon} ${m[state.language]||m.en} · ${loc('LEVEL','स्तर')} ${game.level}</span></div><div class="progress" aria-label="${loc('Round','दौर')} ${game.round+1} / 3"><span style="width:${game.round/3*100}%"></span></div><div class="game-panel" style="margin-top:14px"><span class="eyebrow">${loc('ROUND','दौर')} 0${game.round+1} / 03 · ${loc('NO TIMER','बिना समय सीमा')}</span><h2 class="game-prompt">${esc(game.prompt)}</h2><p class="game-sub">${game.domain==='attention'?loc('Tap each matching object, then check your answer.','मिलती हुई सभी चीज़ें चुनें, फिर उत्तर जाँचें।'):loc('Take your time. You can hear the instruction again.','आराम से करें। निर्देश फिर सुन सकते हैं।')}</p>${content}${game.feedback?`<div class="feedback ${game.feedback==='incorrect'?'bad':''}" role="status">${game.feedback==='correct'?tr('correct'):tr('incorrect')} ${esc(roundDetail())}</div>`:''}<div class="stage-footer"><button class="button alt" data-action="speak-prompt">▶ ${tr('speak')}</button>${game.feedback?`<button class="button" data-action="advance">${game.round===2?tr('finish'):tr('next')} →</button>`:''}</div></div></div>`;
}

function chart(sessions) {
  const real=sessions.slice(-12);
  if(!real.length)return `<p class="empty">${tr('noData')}</p>`;
  const points=real.map((s,i)=>`${30+i*(540/Math.max(1,real.length-1))},${160-s.score*1.25}`).join(' ');
  return `<svg class="chart" viewBox="0 0 600 190" role="img" aria-label="${loc('Recent game scores, from 0 to 100 percent','हाल के खेल अंक, ० से १०० प्रतिशत')}"><line x1="30" y1="160" x2="575" y2="160" stroke="#9cad9e"/><line x1="30" y1="97" x2="575" y2="97" stroke="#d1d9cc" stroke-dasharray="5"/><line x1="30" y1="35" x2="575" y2="35" stroke="#d1d9cc" stroke-dasharray="5"/><polyline fill="none" stroke="#235b49" stroke-width="4" points="${points}"/>${real.map((s,i)=>`<circle cx="${30+i*(540/Math.max(1,real.length-1))}" cy="${160-s.score*1.25}" r="5" fill="#edaa54" stroke="#182820" stroke-width="2"><title>${esc(domainMeta[s.domain]?.[state.language]||s.domain)}: ${s.score}%</title></circle>`).join('')}<text x="5" y="39" font-size="12">100</text><text x="10" y="164" font-size="12">0</text></svg>`;
}
function caregiverPage() {
  const visible=state.sessions.filter(s=>!!s.demo===!!state.demoMode);const scores=domainScores(visible);const trend=activityTrend(visible,!!state.demoMode);const total=visible.length;
  const alert=trend?.lower?`<div class="alert" role="status"><h3>↘ ${state.demoMode?loc('SAMPLE · ','नमूना · '):''}${tr('decline')}</h3><p>${state.demoMode?loc('This is a fictional example of an activity alert.','यह गतिविधि चेतावनी का काल्पनिक उदाहरण है।'):tr('declineBody')}</p><span class="tiny">${loc('Earlier','पहले')} ${trend.earlier}% · ${loc('recent','हाल में')} ${trend.recent}%</span></div>`:`<div class="alert neutral"><h3>◷ ${tr('week')}</h3><p>${tr('noTrend')}</p></div>`;
  return `<div class="care-hero"><div><span class="eyebrow">${state.family?.joined?loc('JOINED FAMILY SPACE','जुड़ा हुआ पारिवारिक स्थान'):loc('FAMILY VIEW','परिवार की झलक')} / ${esc(profileName())}</span> ${prototypeTag()}<h1>${tr('careTitle')}</h1><p class="lead">${tr('careSub')}</p></div><button class="button alt" data-action="nav" data-view="settings">${tr('sync')} ↗</button></div>${state.demoMode?`<div class="status warning"><strong>${loc('SAMPLE SCENARIO','नमूना परिदृश्य')}</strong> — ${loc('These synthetic scores demonstrate the interface only.','ये बनावटी अंक केवल इंटरफ़ेस दिखाते हैं।')} <button class="small-link" data-action="clear-sample">${loc('Exit sample','नमूना बंद करें')}</button></div>`:''}${alert}<div class="grid three"><div class="card"><span class="eyebrow">${tr('attempts')}</span><div class="stat">${total}</div><span class="muted">${loc('completed games','पूरे किए गए खेल')}</span></div><div class="card"><span class="eyebrow">${tr('avg')}</span><div class="stat">${total?Math.round(visible.slice(-5).reduce((a,s)=>a+s.score,0)/Math.min(total,5))+'%':'—'}</div><span class="muted">${loc('last five sessions','पिछले पाँच सत्र')}</span></div><div class="card"><span class="eyebrow">${tr('last')}</span><div class="stat" style="font-size:1.7rem">${total?new Date(visible.at(-1).date).toLocaleDateString(locale()):'—'}</div><span class="muted">${loc('on this device or synced','इस डिवाइस या सिंक से')}</span></div></div><div class="grid two" style="margin-top:16px"><div class="card"><span class="eyebrow">${tr('week')}</span><h3>${loc('Game activity over time','समय के साथ खेल गतिविधि')}</h3>${chart(visible)}<p class="tiny">${loc('Scores reflect in-app play only, not dementia progression or a diagnosis.','अंक केवल इस ऐप के खेल बताते हैं, डिमेंशिया की प्रगति या निदान नहीं।')}</p></div><div class="card"><span class="eyebrow">${loc('FOUR DOMAINS','चार तरह के खेल')}</span><h3>${loc('Recent practice by domain','हर खेल में हाल का अभ्यास')}</h3>${DOMAINS.map(d=>`<div class="bar-row"><span>${domainMeta[d][state.language]||domainMeta[d].en}</span><div class="bar-track"><div class="bar-fill" style="width:${scores[d]||0}%"></div></div><strong>${scores[d]===null?'—':scores[d]+'%'}</strong></div>`).join('')}<p class="tiny">${loc('Average of up to five recent sessions in each game.','हर खेल के पिछले पाँच सत्रों तक का औसत।')}</p></div></div><div class="section-head"><div><span class="eyebrow">${loc('DAILY SUPPORT','रोज़ का सहयोग')}</span><h2>${tr('manage')}</h2></div></div><div class="grid two"><div class="card"><h3>${tr('reminders')}</h3>${reminderRows(false,true)}</div><div class="card"><h3>${tr('add')}</h3><form id="reminder-form"><div class="form-row"><div class="field"><label class="field-label" for="r-category">${tr('category')}</label><select id="r-category" name="category"><option value="medicine">💊 ${categoryLabel("medicine")}</option><option value="hydration">🥛 ${categoryLabel("hydration")}</option><option value="activity">🌿 ${categoryLabel("activity")}</option><option value="appointment">🩺 ${categoryLabel("appointment")}</option></select></div><div class="field"><label class="field-label" for="r-time">${tr('time')}</label><input id="r-time" name="time" type="time" required value="09:00"></div></div><div class="field"><label class="field-label" for="r-title">${tr('title')}</label><input id="r-title" name="title" maxlength="80" required placeholder="${loc('e.g. Morning medicine','जैसे सुबह की दवा')}"></div>${reminderTranslationFields()}<div class="field"><label class="field-label" for="r-notes">${tr('notes')}</label><input id="r-notes" name="notes" maxlength="120" placeholder="${loc('Optional short note','वैकल्पिक छोटा नोट')}"></div><button class="button" type="submit">+ ${tr('save')}</button></form></div></div><div class="section-head"><div><span class="eyebrow">${loc('ACTIVITY LOG','गतिविधि सूची')}</span><h2>${tr('latest')}</h2></div></div><div class="card">${visible.slice(-8).reverse().map(s=>`<div class="reminder-row"><div class="reminder-icon">${domainMeta[s.domain]?.icon||'🌼'}</div><div class="reminder-main"><strong>${domainMeta[s.domain]?.[state.language]||domainMeta[s.domain]?.en||s.domain}</strong><small>${new Date(s.date).toLocaleString(locale())} · ${loc('Level','स्तर')} ${s.level} ${s.demo?loc('· SAMPLE DEMO','· नमूना'):''}</small></div><strong>${s.score}%</strong></div>`).join('')||`<p class="empty">${tr('noData')}</p>`}</div>`;
}
function sharedSpaceCard() {
  const active=!!state.family?.shared;
  return `<section class="shared-space card"><div class="shared-space-head"><div><span class="eyebrow">✦ ${loc('SHARED SAATHI SPACE','साझा साथी स्थान')}</span> ${prototypeTag()}<h2>${loc('One ID. One shared space.','एक ID, एक साझा जगह।')}</h2><p>${loc('Open Saathi on another device and enter this ID to use the same profile, games, reminders and conversations. Changes appear on both devices while online.','दूसरे डिवाइस पर साथी खोलें और यह ID डालें। प्रोफ़ाइल, खेल, यादें और बातचीत दोनों जगह साझा होंगी। इंटरनेट पर बदलाव दोनों जगह दिखेंगे।')}</p></div><span class="shared-status">${active?loc('● Sync active','● सिंक चालू'):loc('○ Local only — enable below first','○ अभी केवल इस डिवाइस पर')}</span></div><label class="field-label" for="my-sharing-id">${loc('Your unique sharing ID','आपकी विशेष शेयरिंग ID')}</label><div class="shared-id-row"><input id="my-sharing-id" readonly value="${esc(state.userId)}" aria-label="${loc('Your unique sharing ID','आपकी विशेष शेयरिंग ID')}"><button class="button alt" data-action="copy-shared">${loc('Copy ID','ID कॉपी करें')}</button></div>${active?`<p class="tiny">${loc('This ID gives full access. Share it privately only with someone you trust.','यह ID पूरी पहुँच देती है। इसे केवल भरोसेमंद व्यक्ति से निजी रूप से साझा करें।')}</p>`:`<div class="shared-activate"><p>${loc('Tap Enable ID sharing first before entering this ID on another device.','दूसरे डिवाइस पर यह ID डालने से पहले यहाँ ID शेयरिंग चालू करें दबाएँ।')}</p><button class="button" data-action="enable-shared">${loc('Enable ID sharing','ID शेयरिंग चालू करें')}</button></div>`}<hr class="separator"><h3>${loc('Join an existing shared space','मौजूदा साझा जगह से जुड़ें')}</h3><form id="join-shared" class="join-shared"><label class="field-label" for="join-sharing-id">${loc('Sharing ID from the other device','दूसरे डिवाइस की शेयरिंग ID')}</label><div class="shared-id-row"><input id="join-sharing-id" name="sharingId" required maxlength="60" placeholder="SAATHI-XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX" autocomplete="off" spellcheck="false"><button class="button alt" type="submit" ${joinBusy?'disabled':''}>${joinBusy?loc('Joining…','जुड़ रहा है…'):loc('Join space','जुड़ें')}</button></div></form>${joinError?`<div class="status error" role="alert">${esc(joinError)}</div>`:''}<p class="tiny">${loc('Joining opens the streamlined family view and replaces this device’s local space. Copy your ID first if you need it later.','जुड़ने पर परिवार के लिए ज़रूरी दृश्य खुलता है और इस डिवाइस की स्थानीय जगह बदल जाती है। ज़रूरत हो तो पहले अपनी ID कॉपी कर लें।')}</p></section>`;
}
async function enableShared(){if(!navigator.onLine){toast(tr('serverUnavailable'),true);return;}joinError=null;try{const result=await api('/shared',{method:'POST',body:JSON.stringify({id:state.userId,data:state})});state.family={code:result.code,token:result.token,role:'editor',shared:true,joined:false};save();render();toast(loc('Your shared space is ready.','आपकी साझा जगह तैयार है।'));}catch(error){toast(error.message,true);}}
async function joinShared(form){
  const raw=String(new FormData(form).get('sharingId')||'').replace(/\s+/g,'').toUpperCase();
  if(!navigator.onLine){joinError=tr('serverUnavailable');render();toast(joinError,true);return;}
  if(!/^SAATHI-[A-F0-9]{8}(?:-[A-F0-9]{8}){3}$/.test(raw)){
    joinError=loc('Invalid sharing ID format. Expected SAATHI-XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX.','शेयरिंग ID का प्रारूप सही नहीं है। SAATHI-XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX जैसा कोड डालें।');
    render();return;
  }
  joinError=null;joinBusy=true;render();
  try{
    const response=await fetch('/api/shared-session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:raw})});
    const result=await response.json().catch(()=>({}));
    if(!response.ok){
      const msg=response.status===404
        ? loc('Sharing ID was not found on this server. Make sure the first device tapped "Enable ID sharing" first.','यह शेयरिंग ID इस सर्वर पर नहीं मिली। सुनिश्चित करें कि पहले डिवाइस ने "ID शेयरिंग चालू करें" दबाया था।')
        : apiError(result.error||`HTTP ${response.status}`);
      throw Error(msg);
    }
    const dataRes=await fetch('/api/data',{headers:{Authorization:`Bearer ${result.token}`}});
    if(!dataRes.ok)throw Error(tr('serverUnavailable'));
    const remote=(await dataRes.json()).data;
    const language=state.language;
    state={...initial,...remote,userId:result.code,language,family:{code:result.code,token:result.token,role:'editor',shared:true,joined:true},demoMode:false};
    localStorage.setItem(STORE,JSON.stringify(state));
    view='caregiver';
    joinBusy=false;
    render();
    loadCompanionStatus();
    toast(loc('Shared space connected.','साझा जगह जुड़ गई।'));
  }catch(error){
    joinBusy=false;
    joinError=error.message||tr('serverUnavailable');
    render();
    const input=document.querySelector('#join-sharing-id');if(input)input.value=raw;
    toast(joinError,true);
  }
}
function settingsPage() {
  if(state.family?.role==='viewer') return `<div class="section-head"><div><span class="eyebrow">${loc('CARE TEAM','देखभाल दल')}</span><h1>${tr('settings')}</h1></div></div><div class="card" style="max-width:650px"><h3>${loc('Read-only family view','केवल देखने की अनुमति')}</h3><p>${loc('You can review activity and reminders. Changes must be made by the family caregiver.','आप गतिविधि और यादें देख सकते हैं। बदलाव परिवार का देखभालकर्ता करेगा।')}</p><button class="button alt" data-action="disconnect">${tr('signOut')}</button></div>`;
  const careAccess=state.family?`<div class="card" style="margin-top:16px"><span class="eyebrow">${loc('CARE TEAM ACCESS','देखभाल दल की अनुमति')}</span><h3>${loc('Invite a health worker to view activity','स्वास्थ्य कर्मी को गतिविधि दिखाएं')}</h3><p>${loc('This one-use invite expires in seven days. The health worker can review activity and reminders but cannot edit them. Share it only with someone you trust.','यह एक बार का कोड सात दिन में समाप्त होगा। स्वास्थ्य कर्मी गतिविधि और यादें देख सकते हैं, बदल नहीं सकते।')}</p>${inviteCode?`<div class="sync-code">${esc(inviteCode)}</div>`:''}<button class="button alt" data-action="create-invite">${loc('Create one-use invite','एक बार का कोड बनाएं')}</button></div>`:`<div class="card" style="margin-top:16px"><span class="eyebrow">${loc('CARE TEAM ACCESS','देखभाल दल की अनुमति')}</span><h3>${loc('Open a read-only care view','केवल देखने वाली झलक खोलें')}</h3><form id="connect-viewer"><div class="field"><label class="field-label" for="viewer-invite">${loc('One-use invite code','एक बार का आमंत्रण कोड')}</label><input id="viewer-invite" name="invite" required maxlength="32" autocomplete="off"></div><button class="button alt" type="submit">${tr('connect')}</button></form></div>`;
  if(state.family?.joined) return `<div class="section-head"><div><span class="eyebrow">${loc('JOINED FAMILY SPACE','जुड़ा हुआ पारिवारिक स्थान')} / ${esc(profileName())}</span><h1>${tr('settings')}</h1></div></div><section class="shared-space card"><div class="shared-space-head"><div><span class="eyebrow">✦ ${loc('CONNECTED SPACE','जुड़ा हुआ स्थान')}</span><h2>${esc(profileName())}</h2><p>${loc('You are connected to this shared space. You can view activity, manage reminders, and chat in Companion.','आप इस साझा स्थान से जुड़े हैं। आप गतिविधि देख सकते हैं, यादें जोड़ सकते हैं और बातचीत कर सकते हैं।')}</p></div><span class="shared-status">${loc('● Sync active','● सिंक चालू')}</span></div><label class="field-label" for="my-sharing-id">${loc('Shared space ID','साझा स्थान ID')}</label><div class="shared-id-row"><input id="my-sharing-id" readonly value="${esc(state.family.code)}"><button class="button alt" data-action="copy-shared">${loc('Copy ID','ID कॉपी करें')}</button></div><div class="assistant-actions" style="margin-top:16px"><button class="button" data-action="sync-now">↻ ${tr('syncNow')}</button><button class="button alt" data-action="disconnect">${loc('Leave shared space','साझा स्थान छोड़ें')}</button></div></section>${careAccess}`;
  return `<div class="section-head"><div><span class="eyebrow">${loc('MAKE IT YOURS','अपना साथी बनाएं')}</span><h1>${tr('settings')}</h1></div></div>${sharedSpaceCard()}<div class="grid two"><div class="card"><h3>${tr('patientName')}</h3><form id="profile-form"><div class="field"><label class="field-label" for="p-name">${tr('name')}</label><input id="p-name" name="name" required maxlength="40" value="${esc(profileName())}"></div><button class="button" type="submit">${tr('saveName')}</button></form><hr class="separator"><h3>${tr('voice')} ${prototypeTag()}</h3><label class="check-row"><input id="voice-toggle" type="checkbox" ${state.voice?'checked':''}> ${tr('voiceOn')}</label><p class="muted">${loc('Voice guidance follows the selected language. English uses your device voice; main Hindi prompts are bundled offline. Speech commands may require internet.','आवाज़ के निर्देश चुनी हुई भाषा में हैं। मुख्य हिंदी निर्देश ऑफ़लाइन उपलब्ध हैं। बोलकर आदेश देने के लिए इंटरनेट लग सकता है।')}</p><div class="assistant-actions"><button class="button alt" data-action="test-voice">▶ ${loc('Test English voice','हिंदी आवाज़ जाँचें')}</button><button class="button alt" data-action="listen">🎙 ${tr('listen')}</button></div><hr class="separator"><button class="button soft" data-action="notify">${tr('notification')}</button> ${prototypeTag()}<p class="tiny">${loc('Reminders appear while this app is open. Browser notifications require permission and may not fire when the app is closed.','ऐप खुला होने पर याद की सूचना दिखाई देती है। बंद ऐप में सूचना की गारंटी नहीं है।')}</p></div><div class="card"><span class="eyebrow">${loc('FAMILY CONNECTION','परिवार से जुड़ें')}</span><h3>${state.family?tr('sync'):loc('Code and passphrase option','कोड और पासफ्रेज़ विकल्प')}</h3><p>${state.family?tr('createDesc'):loc('Already use a family code? You can still connect that way. New spaces can use the sharing ID above.','पहले से परिवार कोड है? उससे भी जुड़ सकते हैं। नई जगह के लिए ऊपर दी गई शेयरिंग ID इस्तेमाल करें।')}</p>${state.family?`<div class="sync-code">${esc(state.family.code)}</div><p class="tiny">${state.family.shared?loc('This sharing ID grants full access to your trusted family member.','यह शेयरिंग ID आपके भरोसेमंद परिजन को पूरी पहुँच देती है।'):loc('Share the code and your chosen passphrase only with your caregiver.','कोड और पासफ्रेज़ केवल अपने देखभालकर्ता से साझा करें।')}</p><div class="assistant-actions"><button class="button" data-action="sync-now">↻ ${tr('syncNow')}</button><button class="button alt" data-action="disconnect">${tr('signOut')}</button></div>`:`<form id="create-family"><div class="field"><label class="field-label" for="create-pass">${tr('passphrase')} ${loc('(at least 10 characters)','(कम से कम 10 अक्षर)')}</label><input id="create-pass" name="passphrase" type="password" minlength="10" required autocomplete="new-password"></div><button class="button" type="submit">${tr('create')}</button></form><hr class="separator"><p>${tr('connectDesc')}</p><form id="connect-family"><div class="field"><label class="field-label" for="family-code">${tr('code')}</label><input id="family-code" name="code" required maxlength="16" autocapitalize="characters"></div><div class="field"><label class="field-label" for="family-pass">${tr('passphrase')}</label><input id="family-pass" name="passphrase" type="password" required autocomplete="current-password"></div><button class="button alt" type="submit">${tr('connect')}</button></form>`}<hr class="separator"><h3>${loc('Demo tools','नमूना साधन')}</h3><p class="muted">${tr('demoNotice')}</p><div class="assistant-actions"><button class="button soft" data-action="sample">${tr('sample')}</button><button class="button alt" data-action="clear-sample">${tr('clearSample')}</button></div></div></div>${careAccess}<div class="status">${state.family?loc('Shared online with your trusted devices.','आपके भरोसेमंद डिवाइस के साथ ऑनलाइन साझा है।'):tr('privacy')} ${loc('For real-world use, obtain clinical review and consent.','वास्तविक उपयोग से पहले विशेषज्ञ समीक्षा और सहमति लें।')}</div>`;
}
function render() {
  if(state.family?.role==='viewer'&&!['caregiver','settings'].includes(view))view='caregiver';
  if(state.family?.joined&&!['caregiver','companion','settings'].includes(view))view='caregiver';
  const activeChatInput = document.activeElement?.id === 'companion-message';
  const draftChat = activeChatInput ? document.activeElement.value : null;
  document.documentElement.lang=state.language;
  document.title=`${loc('Saathi','साथी')} — ${view==='game'?tr('games'):tr(view)}`;
  $app.innerHTML=`<div class="shell">${header()}<main class="main">${view==='patient'?patientPage():view==='games'?gamesPage():view==='companion'?companionPage():view==='game'?gamePage():view==='caregiver'?caregiverPage():settingsPage()}</main>${footer()}</div>`;
  if(state.family?.role==='viewer'){const form=$app.querySelector('#reminder-form');if(form){const grid=form.closest('.grid');form.closest('.card').remove();grid?.style.setProperty('grid-template-columns','1fr');}$app.querySelectorAll('[data-action="delete-reminder"]').forEach(el=>el.remove());}
  if(activeChatInput){const nextInput=document.querySelector('#companion-message');if(nextInput){nextInput.value=draftChat;nextInput.focus();}}
}

let syncTimer;
function queueSync(){ clearTimeout(syncTimer); syncTimer=setTimeout(sync,1200); }
function apiError(message) {
  if(state.language==='en') return message;
  const known={
    'Invalid sharing ID.':'शेयरिंग ID गलत है।',
    'This sharing ID is already in use.':'यह शेयरिंग ID पहले से उपयोग में है।',
    'Sharing ID was not found.':'यह शेयरिंग ID नहीं मिली।',
    'Passphrase must be 10–200 characters.':'पासफ्रेज़ 10 से 200 अक्षरों का होना चाहिए।',
    'Too many attempts. Try again in 15 minutes.':'बहुत प्रयास हुए। 15 मिनट बाद फिर कोशिश करें।',
    'Invalid family code or passphrase.':'परिवार कोड या पासफ्रेज़ गलत है।',
    'Invalid or expired care-team invite.':'आमंत्रण कोड गलत है या समाप्त हो गया है।',
    'Caregiver access is required.':'देखभालकर्ता की अनुमति चाहिए।',
    'Connect your family account again.':'परिवार अकाउंट फिर से जोड़ें।',
    'This care-team access is read only.':'यह अनुमति केवल देखने के लिए है।'
  };
  return known[message]||'अनुरोध पूरा नहीं हुआ। फिर कोशिश करें।';
}
async function api(path, options={}) { let response;try{response=await fetch(`/api${path}`,{...options,headers:{'Content-Type':'application/json',...(state.family?{'Authorization':`Bearer ${state.family.token}`}:{})}});}catch{throw Error(tr('serverUnavailable'));}const body=await response.json().catch(()=>({}));if(!response.ok)throw Error(apiError(body.error||`HTTP ${response.status}`));return body; }
async function sync(){if(!state.family||!navigator.onLine)return;try{const remote=await api('/data');if(state.family.role==='viewer'){state={...state,...remote.data,family:state.family};localStorage.setItem(STORE,JSON.stringify(state));render();return;}const demos=state.sessions.filter(s=>s.demo);const merged=mergeData(state,remote.data||{});const saved=await api('/data',{method:'PUT',body:JSON.stringify({data:{profile:merged.profile,reminders:merged.reminders,sessions:merged.sessions.filter(s=>!s.demo),checks:merged.checks,conversation:merged.conversation,conversationClearedAt:merged.conversationClearedAt}})});state={...merged,...saved.data,sessions:[...(saved.data.sessions||[]),...demos].sort((a,b)=>a.date.localeCompare(b.date)),demoMode:state.demoMode,family:state.family};localStorage.setItem(STORE,JSON.stringify(state));render();}catch(e){toast(e.message||tr('serverUnavailable'),true);}}
async function familyAction(type,form) { const values=Object.fromEntries(new FormData(form));try{const path=type==='create'?'/family':type==='viewer'?'/viewer-session':'/session';const result=await api(path,{method:'POST',body:JSON.stringify(values)});state.family={code:result.code,token:result.token,role:result.role||'editor'};if(type==='viewer')view='caregiver';save();await sync();render();toast(tr('synced'));}catch(e){toast(e.message||tr('serverUnavailable'),true);} }
function notificationCheck(){if(!('Notification' in window)||Notification.permission!=='granted')return;const current=new Date();const hhmm=current.toTimeString().slice(0,5);for(const r of state.reminders){const key=`${day()}:${r.id}`;if(r.active&&!r.deleted&&r.time===hhmm&&!isDone(key)&&!sessionStorage.getItem(`notified:${key}`)){new Notification(reminderTitle(r),{body:r.notes||loc('Saathi reminder','साथी की याद'),icon:'/icon.svg'});sessionStorage.setItem(`notified:${key}`,'1');}}}

$app.addEventListener('click',async event=>{const button=event.target.closest('[data-action]');if(!button)return;const action=button.dataset.action;
  if(action==='nav'){view=button.dataset.view;game=null;render();scrollTo(0,0);if(view==='companion')loadCompanionStatus();}
  if(action==='companion-mic')toggleCompanionMic();
  if(action==='companion-clear'){companionError=null;state.conversation=[];state.conversationClearedAt=now();save();render();}
  if(action==='companion-replay'){const last=[...state.conversation].reverse().find(item=>item.role==='assistant'&&item.language===companionLanguage());if(last)playCompanion(last.content);}
  if(action==='start')startGame(button.dataset.domain);
  if(action==='speak-prompt')speak(promptText(),true);
  if(action==='memory-ready'){game.phase='play';updateGamePrompt();render();speak(game.prompt);}
  if(action==='answer')answer(button.dataset.value);
  if(action==='check-attention'&&game&&!game.feedback){const a=[...game.selected].sort((x,y)=>x-y).join(',');const b=[...game.data.answer].sort((x,y)=>x-y).join(',');finishRound(a===b);}
  if(action==='advance')advanceGame();
  if(action==='check-reminder'){const key=`${day()}:${button.dataset.id}`;state.checks[key]={done:!isDone(key),updatedAt:now()};save();render();}
  if(action==='delete-reminder'&&state.family?.role!=='viewer'){const item=state.reminders.find(r=>r.id===button.dataset.id);if(item){item.deleted=true;item.updatedAt=now();save();render();}}
  if(action==='read-today')readToday();
  if(action==='listen')listen();
  if(action==='test-voice')speak(loc('Hello! I am Saathi. Have a good day.','नमस्ते! मैं साथी हूँ। आपका दिन अच्छा हो।'),true);
  if(action==='notify'){if(!('Notification' in window))toast(loc('Notifications are unavailable in this browser.','इस ब्राउज़र में सूचनाएँ उपलब्ध नहीं हैं।'),true);else {const permission=await Notification.requestPermission();toast(permission==='granted'?loc('Reminders enabled while the app is open.','ऐप खुला होने पर याद की सूचना चालू है।'):loc('Notification permission was not granted.','सूचना की अनुमति नहीं मिली।'));}}
  if(action==='sync-now'){await sync();toast(tr('synced'));}
  if(action==='enable-shared')enableShared();
  if(action==='copy-shared'){const idToCopy=state.family?.code||state.userId;try{await navigator.clipboard.writeText(idToCopy);toast(state.family?.shared?loc('Sharing ID copied.','शेयरिंग ID कॉपी हो गया।'):loc('ID copied. Tap "Enable ID sharing" first before sharing with another device.','ID कॉपी हो गई। दूसरे डिवाइस से जोड़ने से पहले "ID शेयरिंग चालू करें" दबाएँ।'));}catch{toast(loc('Select and copy the ID shown above.','ऊपर दी गई ID चुनकर कॉपी करें।'),true);}}
  if(action==='disconnect'){if(state.family?.role==='viewer'||state.family?.joined)state={...initial,profile:{name:'Asha',updatedAt:now()},reminders:defaultReminders(),sessions:[],checks:{},userId:newSharingId(),language:state.language,family:null};else {state.family=null;state.userId=newSharingId();}inviteCode=null;joinError=null;view='patient';save();render();}
  if(action==='create-invite'){try{const result=await api('/viewer',{method:'POST',body:'{}'});inviteCode=result.invite;render();}catch(e){toast(e.message,true);}}
  if(action==='sample'){if(state.sessions.some(s=>s.demo)){state.demoMode=true;view='caregiver';save();render();return;}for(let i=7;i>0;i--){const date=new Date();date.setDate(date.getDate()-i);for(const domain of DOMAINS)state.sessions.push({id:uid(),domain,level:1,score:Math.min(100,35+i*9+(DOMAINS.indexOf(domain)%3)*4),date:date.toISOString(),demo:true});}state.demoMode=true;view='caregiver';save();render();}
  if(action==='clear-sample'){state.sessions=state.sessions.filter(s=>!s.demo);state.demoMode=false;save();render();}
});
$app.addEventListener('submit',event=>{event.preventDefault();const form=event.target;const formId=form.getAttribute('id');const values=Object.fromEntries(new FormData(form));if(formId==='companion-form'){const message=String(values.message||'').trim();if(message)sendCompanion(message);return;}if(formId==='profile-form'&&state.family?.role!=='viewer'){state.profile={name:values.name.trim(),updatedAt:now()};save();render();toast(loc('Saved.','सहेजा गया।'));}if(formId==='reminder-form'&&state.family?.role!=='viewer'){const titles={en:values.titleEn?.trim()||values.title.trim(),hi:values.titleHi?.trim()||values.title.trim()};titles[state.language]=values.title.trim();state.reminders.push({id:uid(),category:values.category,time:values.time,notes:values.notes||'',title:titles.en,titleHi:titles.hi,active:true,updatedAt:now()});save();render();toast(loc('Reminder saved.','याद सहेजी गई।'));}if(formId==='join-shared')joinShared(form);if(formId==='create-family')familyAction('create',form);if(formId==='connect-family')familyAction('connect',form);if(formId==='connect-viewer')familyAction('viewer',form);});
$app.addEventListener('change',event=>{if(event.target.id==='language'){playing?.pause();if('speechSynthesis' in window)speechSynthesis.cancel();document.querySelector('.toast')?.remove();state.language=event.target.value==='hi'?'hi':'en';companionAudio?.pause();updateGamePrompt();save();render();}if(event.target.id==='companion-share'){companionShareReminders=event.target.checked;}if(event.target.id==='companion-autospeak'){companionAutoSpeak=event.target.checked;}if(event.target.id==='voice-toggle'){state.voice=event.target.checked;save();}});
if('speechSynthesis' in window)speechSynthesis.addEventListener?.('voiceschanged',()=>{});
window.addEventListener('online',()=>{render();sync();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state.family)sync();});
setInterval(()=>{if(state.family&&navigator.onLine&&!document.hidden&&!document.activeElement?.matches('input,textarea,select'))sync();},15_000);window.addEventListener('offline',render);
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
setInterval(notificationCheck,30_000);notificationCheck();render();if(state.family&&navigator.onLine)sync();loadCompanionStatus();
