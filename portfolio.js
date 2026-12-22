'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const toggle=$('#menu-toggle'), nav=$('#menu');
function menu(open){
  nav.classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
}
toggle.onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);toggle.focus()}});
const sections=all('main section[id]');
function activeNav(){
  const current=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.33).pop();
  const id=['project','laundrymate','projects'].includes(current?.id)?'projects':current?.id;
  const max=document.documentElement.scrollHeight-innerHeight;
  $('.reading').style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/(max||1)))+')';
  all('#menu a').forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  $('header').classList.toggle('scrolled',scrollY>36);
}
addEventListener('scroll',activeNav,{passive:true});activeNav();
function switchGroup(key,onpress){
  const buttons=all('[data-'+key+']');
  buttons.forEach(btn=>btn.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    onpress(btn.dataset[key]);
  });
}
switchGroup('path',choice=>{all('.career').forEach(el=>el.hidden=el.id!==choice)});
switchGroup('filter',choice=>{all('[data-skill]').forEach(el=>el.hidden=choice!=='all'&&choice!==el.dataset.skill)});
all('#skills tbody td').forEach(td=>td.setAttribute('data-label',all('#skills thead th')[td.cellIndex].textContent));
const policy=[
  ['Connection refused','The app should stop before sending any credentials over plain HTTP. A secure connection must come first, even for the owner.'],
  ['Sign-in required','The connection is encrypted, but the service has no valid session. It needs a verified identity before checking who owns the booking.'],
  ['Cancellation refused','Mira is signed in, but the booking belongs to Aina. The service must check ownership before it changes a record.'],
  ['Cancellation allowed','Aina is signed in over HTTPS and owns this booking. The service can cancel this slot without accessing anyone’s wellness data.']
];
function policyStep(actor,transport){
  if(transport!=='secure')return 0;
  if(actor==='guest')return 1;
  return actor==='owner'?3:2;
}
function decide(){
  const actor=$('input[name=actor]:checked').value;
  const index=policyStep(actor,$('input[name=transport]:checked').value);
  $('.route').dataset.step=String(index);
  ['tls','session','match'].forEach((id,i)=>{
    const el=$('#'+id);
    el.textContent=i<index?'Pass':i===index?'Fail':'Skipped';
    el.dataset.state=el.textContent;
  });
  $('#result').classList.toggle('pass',index===3);
  $('#verdict').textContent=policy[index][0];$('#explain').textContent=policy[index][1];
}
all('.experiment input').forEach(input=>input.onchange=decide);
addEventListener('pageshow',decide);decide();
// Independent expected labels for each combination of user and connection.
function checkDecisions(){
  const cases=[
    ['owner','Aina · Owner','Cancellation allowed'],
    ['other','Mira · Teammate','Cancellation refused'],
    ['guest','Signed out','Sign-in required']
  ];
  const target=$('#check-results');
  let passed=0;
  target.replaceChildren();
  for(const [role,label,overTLS] of cases){
    const card=document.createElement('article');
    const name=document.createElement('h3');
    name.textContent=label;
    card.append(name);
    for(const [connection,scheme,expected] of [
      ['secure','HTTPS',overTLS],['plain','HTTP','Connection refused']
    ]){
      const actual=policy[policyStep(role,connection)][0];
      const result=document.createElement('p');
      const kind=document.createElement('b');
      kind.textContent=scheme+' · ';
      result.append(kind,actual);
      if(actual===expected)passed++;
      else result.append(' (expected “'+expected+'”)');
      card.append(result);
    }
    target.append(card);
  }
  $('#check-summary').textContent=passed+' of 6 decisions match the expected policy.';
}
checkDecisions();
const quiz=[
 {title:'Mira is signed in over HTTPS. May she cancel Aina’s booking?',options:['Yes, she is a teammate','No, Aina owns it','Yes, the connection is secure'],correct:1,why:'The service has verified Mira’s identity. It still needs to check who owns this particular booking. The record must stay unchanged.',ref:'security',label:'Try the booking policy'},
 {title:'Aina owns the booking. Her phone can only reach the service over plain HTTP. What should the app do?',options:['Wait for HTTPS','Send her password first','Trust campus Wi-Fi'],correct:0,why:'The app should stop before sending credentials or a session token. A trusted location cannot protect an unencrypted request.',ref:'future',label:'Read about Zero Trust'},
 {title:'Which information belongs in a cancellation response?',options:['The team’s wellness scores','The owner’s session token','The booking ID and its new status'],correct:2,why:'Only the authorised booking result is needed. Sharing wellness details or a session token would expose information the task does not require.',ref:'skills',label:'See my data-handling goals'}
];
let current=0,score=0,locked=false;
const ans=$('#answers'),feedback=$('#response'),next=$('#advance'),question=$('#qtitle');
function showQuestion(){
 question.focus({preventScroll:true});
 const panel=$('#challenge'), rect=panel.getBoundingClientRect();
 if(rect.top<$('header').getBoundingClientRect().bottom || rect.bottom>innerHeight){
   panel.scrollIntoView({block:'start',behavior:'instant'});
 }
}
function startQuestion(move){
 locked=false;
 const item=quiz[current];
 $('#qnum').textContent='Question '+(current+1)+' of '+quiz.length;
 $('#qprogress').value=current;
 question.textContent=item.title;ans.replaceChildren();feedback.replaceChildren();next.hidden=true;
 item.options.forEach((t,i)=>{
   const b=document.createElement('button');b.type='button';b.textContent=t;
   b.onclick=()=>{
    if(locked)return;
    locked=true;
    const ok=i===item.correct;if(ok)score++;
    Array.from(ans.children).forEach((btn,idx)=>{
      btn.setAttribute('aria-disabled','true');
      if(idx===item.correct)btn.classList.add('ok');
      else if(idx===i)btn.classList.add('miss');
    });
    $('#qprogress').value=current+1;
    const phrase=document.createElement('strong'), explanation=document.createElement('p');
    phrase.textContent=ok?'Correct. ':'Answer: '+item.options[item.correct]+'. ';
    explanation.append(phrase,item.why);
    const related=document.createElement('a');related.href='#'+item.ref;related.className='textlink';related.textContent=item.label;
    feedback.replaceChildren(explanation,related);
    next.textContent=current===quiz.length-1?'See my score':'Next question';next.hidden=false;
    if(next.getBoundingClientRect().bottom>innerHeight)next.scrollIntoView({block:'nearest'});
   };
   ans.append(b);
 });
 if(move)showQuestion();
}
next.onclick=()=>{
 if(current===quiz.length){current=score=0;startQuestion(true);return}
 if(++current<quiz.length){startQuestion(true);return}
 question.textContent='You scored '+score+' out of '+quiz.length+'.';
 $('#qnum').textContent='Challenge complete';
 ans.replaceChildren();feedback.textContent='A secure connection protects the request. A session identifies the caller. The booking rule decides what they may change.';
 next.textContent='Try again';showQuestion();
};
startQuestion(false);

const albumData={
 "najwa": [
  "najwa",
  "Portrait",
  "Najwa Ellyna",
  "I’m a Computer Science student, a basketball player and the person behind this portfolio.",
  "45% 50%"
 ],
 "google": [
  "google",
  "Google Hackathon",
  "At Google Malaysia",
  "I came here with Team Phantomic to pitch a way for students to find a court and someone to play with.",
  "50% 46%"
 ],
 "google-pitch": [
  "google-pitch",
  "Google Hackathon · 21 October 2025",
  "Pitching at Google Malaysia",
  "I led Team Phantomic in the public university final of the Gemini No-Code Hackathon. The panel included the Country Director for Google for Education in Malaysia and Brunei. Presenting gave me confidence. The judges’ comments reminded me how much I could learn by listening.",
  "60% 48%"
 ],
 "google-group": [
  "google-group",
  "Google Hackathon",
  "The hackathon group photo",
  "Team Phantomic and I joined the other participants at Google Malaysia for the 2025 Gemini No-Code Hackathon. We presented Campus Sports Buddy in the public university final.",
  "50% 50%"
 ],
 "phantomic": [
  "phantomic",
  "Google Hackathon",
  "Team Phantomic",
  "I led the UniSZA team through proposal screening and the national final of the 2025 Gemini No-Code Hackathon. We were one of ten public university teams in the national final.",
  "49% 66%"
 ],
 "hackathon": [
  "hackathon",
  "Google Hackathon",
  "Receiving my certificate",
  "Receiving my certificate at Google Malaysia after presenting Campus Sports Buddy with Team Phantomic. The idea grew out of a problem I knew from playing basketball.",
  "49% 71%"
 ],
 "dean-stage": [
  "dean-stage",
  "Academic excellence",
  "Dean’s Award",
  "Semester I, 2025/2026 at UniSZA. My programming and database modules now help me trace what happens between tapping a button and changing a record.",
  "50% 52%"
 ],
 "dean-portrait": [
  "dean-portrait",
  "Academic excellence",
  "After the ceremony",
  "An afternoon with my Dean’s Award. I’m completing my Computer Science degree with a current CGPA of 3.86 and a JPA PIDN scholarship.",
  "50% 45%"
 ],
 "top-trophy": [
  "top-trophy",
  "Top Coders Malaysia",
  "First place at UniSZA",
  "I placed first among UniSZA participants and qualified for the national final of Top Coders Malaysia 2026.",
  "55% 69%"
 ],
 "top-hamper": [
  "top-hamper",
  "Top Coders Malaysia",
  "A hamper to take home",
  "That’s me hugging the hamper at Top Coders Malaysia. I solved the challenges in Python, placed first among the UniSZA participants and qualified for the national final.",
  "50% 70%"
 ],
 "top-team": [
  "top-team",
  "Top Coders Malaysia",
  "With the participants",
  "Competing under a time limit made it important to agree on what a problem is really asking before trying to solve it.",
  "50% 57%"
 ],
 "top-solo": [
  "top-solo",
  "Top Coders Malaysia",
  "The result, up close",
  "I solved timed problems using Python. One habit I want to carry into software testing is checking unusual inputs before calling a solution complete.",
  "49% 78%"
 ],
 "forum": [
  "forum",
  "Leadership",
  "The forum floor",
  "Hearing a problem discussed from several perspectives is useful preparation for chairing a meeting. I try to finish a discussion with a clear decision and a person responsible for it.",
  "50% 76%"
 ],
 "meeting": [
  "meeting",
  "Leadership",
  "Away from the stage",
  "A quieter moment over a drink. In committee work, I find it useful to leave space for people who are more comfortable sharing ideas in a smaller conversation.",
  "52% 51%"
 ],
 "podium": [
  "podium",
  "Sport & achievements",
  "On the podium with FIK",
  "I represented my faculty in basketball at SAF for three years and played handball. Team sport is where the idea of a shared court booking became personal for me.",
  "50% 63%"
 ],
 "outdoors": [
  "outdoors",
  "Sport & achievements",
  "Time outdoors",
  "My interest in recreation goes beyond competitive sport. Sometimes it’s a walk to the water and a quiet break on the rocks.",
  "50% 58%"
 ],
 "volunteer": [
  "volunteer",
  "Community engagement",
  "Behind the event",
  "Working alongside other volunteers taught me to pass on updates clearly. One missed detail at a registration table can affect everyone waiting behind it.",
  "50% 49%"
 ],
 "sport-volunteer": [
  "sport-volunteer",
  "Community engagement",
  "Helping at a sports booth",
  "A shift at an activity booth means making the first step easy for someone who has never taken part. I want the first screen of my apps to do that too.",
  "48% 53%"
 ],
 "intro-ai": [
  "intro-ai",
  "Certifications",
  "Introduction to AI",
  "Google, delivered through Coursera on 13 November 2026. I use this foundation to think about which tasks suit AI and which decisions need an explicit rule.",
  "50% 50%"
 ],
 "prompting": [
  "prompting",
  "Certifications",
  "Start Writing Prompts like a Pro",
  "Google, delivered through Coursera on 13 November 2026. For a booking example, I’d give an assistant fictional inputs and compare its suggestions with a written access policy.",
  "50% 50%"
 ],
 "disney": [
  "disney",
  "Beyond the Code",
  "Disneyland after dark",
  "One of my favourite kinds of evening, with the lights on and a castle in the background.",
  "50% 60%"
 ],
 "skyline": [
  "skyline",
  "Beyond the Code",
  "By the city lights",
  "A pause at the waterfront to watch the city light up.",
  "50% 56%"
 ],
 "books": [
  "books",
  "Beyond the Code",
  "A bookshop stop",
  "Give me a little spare time in a new place and I’ll happily spend it between the bookshelves.",
  "50% 52%"
 ]
};
// The guide and gallery use native dialogs so keyboard focus stays inside.
const guide=$('#directory'),viewer=$('#viewer'),film=$('#film');
$('#guide').onclick=()=>guide.showModal();
$('#closedirectory').onclick=()=>guide.close();
all('#directory a').forEach(a=>a.onclick=()=>{
 guide.close();
 if(a.hash==='#certificates')filterAlbum(7);
});
[viewer,guide].forEach(d=>d.addEventListener('click',e=>{
 if(e.target!==d)return;
 const box=d.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)d.close();
}));
switchGroup('shelf',tag=>{all('[data-record]').forEach(el=>el.hidden=el.dataset.record!==tag);});
const groupButtons=all('[data-set]'),photographs=all('#album figure');
let subset=0,expanded=false;
function filterAlbum(value){
 subset=Number(value);expanded=subset!==0;
 groupButtons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.set)===subset)));
 showSet();
}
function showSet(){
 const selected=photographs.filter(f=>!subset||Number(f.dataset.index)===subset);
 const list=expanded?selected:selected.slice(0,8);
 photographs.forEach(f=>f.hidden=!list.includes(f));
 $('#count').textContent='Showing '+list.length+' of '+selected.length+' photos';
 $('#viewall').hidden=!!subset;
 $('#viewall').firstChild.nodeValue=expanded?'Show fewer photos ':'Show all photos ';
 $('#viewall').setAttribute('aria-expanded',String(expanded));
}
groupButtons.forEach(b=>b.onclick=()=>{
 filterAlbum(b.dataset.set);
 if(b.id || groupButtons.some(item=>item.id && '#'+item.id===location.hash)){
   history.replaceState(null,'','#'+(b.id||'evidence'));
 }
});
$('#viewall').onclick=()=>{expanded=!expanded;showSet();if(!expanded)$('#evidence').scrollIntoView()};
filterAlbum(0);
const captions=[
 ['Campus Sports Buddy & Challenge App','An AI-assisted platform for finding teammates, booking facilities and joining challenges.'],
 ['Meet our team','I led a five-person team of students and lecturers at iRISE.'],
 ['What makes it different','A booking, a skill-based match and a challenge can be part of the same student experience.'],
 ['System architecture','Six modules cover profiles, facilities, matching, leaderboards, wellness and a community wall.'],
 ['Framework design','AppSheet handles input, Google Workspace supports storage, and Gemini assists with matching and evaluation.'],
 ['User flow · Booking','The student selects a facility and a time. The system checks availability before recording the booking.'],
 ['User flow · Wellness','The separate check-in flow is why I want to limit what a booking request can read.'],
 ['App demo','The team presentation shows how to use the interface, including a facility reservation at 04:32.'],
 ['Individual impact','The team proposed easier bookings and more regular participation.'],
 ['Community impact','The design aims to make it easier for students of different skill levels to participate.'],
 ['National impact','These were the team’s proposed wider benefits, which would need evidence from a real rollout.'],
 ['Commercial potential','Options we explored included university licensing and tools for sports facilities.'],
 ['Closing slide','Campus Sports Buddy & Challenge App · UniSZA · iRISE 2026']
];
const photo=$('#fullphoto'),frame=$('.viewer-image'),bigger=$('#bigger');
let items=[],cursor=0,deck=false,zoomed=false;
function zoom(on){
 zoomed=on;frame.classList.toggle('zoom',on);
 bigger.firstChild.nodeValue=on?'Zoom out ':'Zoom in ';
 if(on)requestAnimationFrame(()=>{frame.scrollLeft=(frame.scrollWidth-frame.clientWidth)/2;frame.scrollTop=(frame.scrollHeight-frame.clientHeight)/2});
}
function present(){
 zoom(false);
 let page=items[cursor],title,copy,url,label;
 if(deck){
  [title,copy]=captions[page];url='slides/s-'+String(page+1).padStart(2,'0')+'.webp';label='iRISE 2026 · Presentation';
 }else{
  [,label,title,copy]=albumData[page];url='assets/'+page+'.webp';
 }
 photo.alt=title;photo.src=url;$('#vlabel').textContent=label;
 $('#fulltitle').textContent=title;$('#fulltext').textContent=copy;
 $('#vnum').textContent=(cursor+1)+' / '+items.length;
 const link=$('#fullasset');link.href=deck?'assets/irise-slides.pdf#page='+(page+1):url;
 link.firstChild.nodeValue=deck?'Open PDF ':'Open image ';
 viewer.scrollTop=0;
}
function openViewer(list,key,slides=false){
 film.pause();items=list;cursor=Math.max(0,list.indexOf(key));deck=slides;
 present();viewer.showModal();$('#close').focus({preventScroll:true});
}
const sequence=photographs.map(el=>el.querySelector('button').dataset.photo);
function eventSequence(featured){
 const group=photographs[sequence.indexOf(featured)].dataset.index;
 return [featured,...sequence.filter((key,i)=>key!==featured && photographs[i].dataset.index===group)];
}
const teamPhotos=eventSequence('phantomic'),coderPhotos=eventSequence('top-trophy');
all('[data-photo]').forEach(b=>b.onclick=()=>{
 const key=b.dataset.photo;
 let list=sequence;
 if(b.closest('#beyond'))list=['disney','skyline','books'];
 else if(b.closest('#album')){
   if(subset)list=photographs.filter(el=>Number(el.dataset.index)===subset).map(el=>el.querySelector('button').dataset.photo);
 }else if(teamPhotos.includes(key))list=teamPhotos;
 else if(coderPhotos.includes(key))list=coderPhotos;
 openViewer(list,key);
});
const showDeck=page=>openViewer(captions.map((x,i)=>i),page,true);
$('#slides').onclick=()=>showDeck(0);
all('[data-slide]').forEach(b=>b.onclick=()=>showDeck(Number(b.dataset.slide)));
function step(n){cursor=(cursor+n+items.length)%items.length;present()}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#close').onclick=()=>viewer.close();
$('#expand').onclick=()=>viewer.classList.toggle('wide');
viewer.onclose=()=>viewer.classList.remove('wide');
photo.onclick=bigger.onclick=()=>zoom(!zoomed);
viewer.addEventListener('keydown',e=>{
 if(!zoomed&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}
});
let start=null;
frame.addEventListener('touchstart',e=>{start=e.touches.length===1&&!zoomed?e.touches[0]:null},{passive:true});
frame.addEventListener('touchend',e=>{if(!start||zoomed)return;const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;if(Math.abs(dx)>60&&Math.abs(dy)<50)step(dx<0?1:-1);start=null},{passive:true});
// Keep video traffic optional. The poster and the slide viewer work independently.
const chapterButtons=all('[data-time]'),play=$('#startfilm');
function playChapter(seconds){
 film.currentTime=seconds;
 play.hidden=true;
 film.play().catch(()=>{if(film.paused)play.hidden=false;});
}
play.onclick=()=>playChapter(0);
film.addEventListener('play',()=>play.hidden=true);
film.addEventListener('ended',()=>play.hidden=false);
chapterButtons.forEach(b=>b.onclick=()=>playChapter(Number(b.dataset.time)));
film.addEventListener('timeupdate',()=>{
 const mark=chapterButtons.filter(b=>Number(b.dataset.time)<=film.currentTime).pop();
 chapterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===mark)));
});
film.addEventListener('error',()=>{
 if($('#fallback'))return;
 play.hidden=true;
 const a=document.createElement('a');a.href=film.src;a.textContent='Open the presentation video';a.id='fallback';a.className='btn solid';a.target='_blank';a.rel='noopener';$('#stage').append(a);
});
// The full plan is readable before enhancement and in print.
const milestones=all('#months article');
const toggleAll=$('#allmonths');
const planBookmarks=new Map([
 ['january','security-foundations'],['february','privacy-review'],['march','access-testing'],
 ['april','security-community'],['may','security-community'],['june','publish-case-study']
]);
function syncPlanControl(){
 const full=milestones.every(step=>step.classList.contains('selected'));
 toggleAll.setAttribute('aria-expanded',String(full));
 toggleAll.querySelector('span').textContent=full?'Collapse all goals':'Expand all goals';
}
function setStep(step,open){
 step.querySelector('.month-head').setAttribute('aria-expanded',String(open));
 step.querySelector('.goal').hidden=!open;
 step.classList.toggle('selected',open);
}
function openLinkedStep(id){
 const step=milestones.find(item=>item.id===id);
 if(!step)return;
 setStep(step,true);
 syncPlanControl();
 return step;
}
const initialStep=milestones.find(item=>item.id===(planBookmarks.get(location.hash.slice(1))||location.hash.slice(1)))||milestones[0];
milestones.forEach(step=>{
 const heading=step.querySelector('h3'),panel=step.querySelector('.goal');
 const button=document.createElement('button');
 button.type='button';
 button.className='month-head';
 panel.id=step.id+'-goal';
 button.setAttribute('aria-controls',panel.id);
 button.append(...heading.childNodes);
 heading.append(button);
 setStep(step,step===initialStep);
 button.addEventListener('click',()=>{
   setStep(step,panel.hidden);
   syncPlanControl();
 });
});
toggleAll.hidden=false;
syncPlanControl();
toggleAll.addEventListener('click',()=>{
 const open=toggleAll.getAttribute('aria-expanded')!=='true';
 milestones.forEach(step=>setStep(step,open));
 syncPlanControl();
});
// The same link can be followed again after manually closing its goal.
all('a.month').forEach(link=>link.addEventListener('click',event=>{
 if(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)openLinkedStep(link.hash.slice(1));
}));
function route(){
 let hash=location.hash.slice(1);
 if(hash==='policy-checks')$('#policy-checks').open=true;
 if(planBookmarks.has(hash)){
   hash=planBookmarks.get(hash);
   history.replaceState(null,'','#'+hash);
 }
 const linkedStep=openLinkedStep(hash);
 if(linkedStep)linkedStep.scrollIntoView({block:'start'});
 const category=groupButtons.find(button=>button.id && button.id===hash);
 if(category){filterAlbum(category.dataset.set);$('#evidence').scrollIntoView({block:'start'})}
}
all('a[href="#certificates"]').forEach(a=>a.onclick=ev=>{
 ev.preventDefault();if(guide.open)guide.close();history.pushState(null,'','#certificates');route();
});
window.addEventListener('hashchange',route);route();
const compare=$('#careers .compare'),policyDetails=$('#policy-checks');
let printState;
$('#print').onclick=()=>window.print();
window.addEventListener('beforeprint',()=>{
 if(printState)return;
 printState={compare:compare.open,policyOpen:policyDetails.open,
   openGoals:milestones.map(step=>step.classList.contains('selected'))};
 compare.open=true;policyDetails.open=true;
 milestones.forEach(step=>setStep(step,true));
 syncPlanControl();
});
window.addEventListener('afterprint',()=>{
 if(!printState)return;
 compare.open=printState.compare;policyDetails.open=printState.policyOpen;
 milestones.forEach((step,i)=>setStep(step,printState.openGoals[i]));
 syncPlanControl();
 printState=null;
});
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
if(!reduced.matches){
 const canvas=$('.dust');
 for(let i=0;i<40;i++){
  const s=document.createElement('i');s.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*91+'%;animation-delay:-'+Math.random()*6+'s';canvas.append(s);
 }
 const hero=$('.hero');
 hero.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  const r=hero.getBoundingClientRect(),x=(e.clientX/r.width-.5)*9,y=((e.clientY-r.top)/r.height-.5)*9;
  hero.style.setProperty('--shift',x+'px');hero.style.setProperty('--lift',y+'px');
 });
}
$('#highlights .simple').addEventListener('click',()=>{
 filterAlbum(0);expanded=true;showSet();
});
