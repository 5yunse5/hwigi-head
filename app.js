
const DEFAULT_WORKS=[["나의 히어로 아카데미아", 2016, "액션 / 히어로", "개성이 당연한 세계에서 히어로를 꿈꾸는 아이들의 이야기.", "캐릭터들의 관계와 뜨거운 성장 서사가 좋아서 오래 아끼는 작품.", "", ""], ["진격의 거인", 2013, "다크 판타지", "거대한 벽 안에서 살아가는 인류와 거인의 비밀.", "처음 볼 때와 다시 볼 때의 감상이 완전히 달라지는 작품.", "", ""], ["프리파라", 2014, "아이돌 / 판타지", "노래와 패션, 우정이 가득한 프리파라의 무대.", "의상과 무대, 캐릭터까지 전부 소중한 추억.", "", ""], ["골든 카무이", 2018, "모험 / 역사", "홋카이도를 무대로 금괴를 둘러싼 인물들의 모험.", "인물들의 관계와 시대 분위기가 매력적이다.", "", ""], ["메이드 인 어비스", 2017, "모험 / 판타지", "거대한 구멍 어비스를 탐험하는 아이들의 여정.", "아름다움과 잔혹함이 공존하는 독특한 세계.", "", ""], ["신세기 에반게리온", 1995, "SF / 메카", "사도와 싸우는 소년소녀들의 이야기.", "상징과 연출을 곱씹게 되는 작품.", "", ""], ["요괴워치", 2014, "코미디 / 판타지", "일상 속 요괴들과 함께하는 유쾌한 모험.", "어릴 때의 기억이 가득 담긴 작품.", "", ""], ["나루토", 2002, "액션 / 닌자", "호카게를 꿈꾸는 소년 나루토의 성장 이야기.", "캐릭터들의 성장과 관계가 기억에 남는다.", "", ""], ["그대들은 어떻게 살 것인가", 2023, "판타지", "신비한 세계로 들어간 소년의 여정.", "이미지와 공간의 감각이 인상적이었다.", "", ""]];
const WORK_KEY="hwigiHeadWorksV2", MAIN_KEY="hwigiHeadMainV2", GUEST_KEY="archiveGuestbook";
const PASS="hwigi", periods=["2006 - 2012","2013 - 2018","2019 - 2021","2022 - 2024","2025~"];
let works=JSON.parse(localStorage.getItem(WORK_KEY)||"null")||DEFAULT_WORKS;
works=works.map(w=>{while(w.length<7)w.push("");return w});
let mainSaved=JSON.parse(localStorage.getItem(MAIN_KEY)||"{}"), editing=false, selectedCard=null, coverData="", cloudReady=false;
let guests=JSON.parse(localStorage.getItem(GUEST_KEY)||"[]");
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function saveWorks(){localStorage.setItem(WORK_KEY,JSON.stringify(works))}
async function saveMainCloud(){await window.hwigiCloud.write("main",{works,mainSaved,guests:JSON.parse(localStorage.getItem(GUEST_KEY)||"[]")});}
function renderCards(){
 const cards=$("#cards"),active=window.activePeriod||"ALL";
 cards.innerHTML=works.filter(w=>active==="ALL"||w[6]===active).map((w,i)=>`<a class="card" data-work-index="${works.indexOf(w)}" href="detail.html?title=${encodeURIComponent(w[0])}" style="animation-delay:${i*25}ms">${w[5]?`<img class="card-cover" src="${w[5]}" alt="">`:""}<span class="card-year">${esc(w[6]||"시기 미설정")}</span><b class="card-title">${esc(w[0])}</b></a>`).join("");
}
window.activePeriod="ALL";
const fy=$("#years");if(fy)["ALL",...periods].forEach(p=>{let b=document.createElement("button");b.textContent=p;b.className=p==="ALL"?"active":"";b.onclick=()=>{window.activePeriod=p;$$(".filters button").forEach(x=>x.classList.toggle("active",x===b));renderCards()};fy.append(b)});
function toast(t){const e=$("#toast");e.textContent=t;e.classList.add("show");setTimeout(()=>e.classList.remove("show"),1800)}
function readFile(file,cb){if(!file)return;const r=new FileReader();r.onload=()=>cb(r.result);r.readAsDataURL(file)}
function makeImageFrame(img){
 let frame=img.closest('.image-frame');
 if(!frame){frame=document.createElement('span');frame.className='image-frame';frame.contentEditable='false';img.parentNode.insertBefore(frame,img);frame.append(img)}
 img.draggable=false;img.classList.add('editable-image');img.style.width='100%';img.style.height='100%';img.style.display='block';
 frame.style.width=frame.style.width||'180px';frame.style.height=frame.style.height||'140px';
 if(frame.dataset.bound==='1')return frame;frame.dataset.bound='1';
 frame.addEventListener('pointerdown',e=>{if(!editing||e.target!==img)return;const r=frame.getBoundingClientRect();if(e.clientX>r.right-18&&e.clientY>r.bottom-18)return;e.preventDefault();const sx=e.clientX,sy=e.clientY,ox=parseFloat(frame.style.left)||0,oy=parseFloat(frame.style.top)||0;frame.setPointerCapture(e.pointerId);const move=ev=>{frame.style.position='relative';frame.style.left=(ox+ev.clientX-sx)+'px';frame.style.top=(oy+ev.clientY-sy)+'px'};const up=()=>{frame.removeEventListener('pointermove',move);frame.removeEventListener('pointerup',up);frame.removeEventListener('pointercancel',up)};frame.addEventListener('pointermove',move);frame.addEventListener('pointerup',up);frame.addEventListener('pointercancel',up)});
 return frame;
}
function enableImageManipulation(img){makeImageFrame(img)}
function insertMainImage(src,range){
 const host=range?.commonAncestorContainer?.nodeType===1?range.commonAncestorContainer:range?.commonAncestorContainer?.parentElement;
 const target=host?.closest?.('[data-edit-id]');if(!target||!document.body.contains(target)){toast('이미지를 넣을 위치를 먼저 클릭해줘');return}
 const frame=document.createElement('span');frame.className='image-frame';frame.contentEditable='false';frame.style.width='180px';
 const img=document.createElement('img');img.src=src;img.alt='';img.className='placed-main-image editable-image';frame.append(img);
 try{range.insertNode(frame)}catch{target.append(frame)}makeImageFrame(img);frame.dataset.newImage='true';
}

function loadGuests(){
 const entries=JSON.parse(localStorage.getItem(GUEST_KEY)||"[]");
 $("#entries").innerHTML=entries.map((e,i)=>`<div class="entry"><b>${esc(e.n)}</b><p>${esc(e.m)}</p><button class="guest-delete" data-i="${i}" aria-label="delete">×</button></div>`).join("")||"첫 방명록을 남겨줘! ☆";
 $$(".guest-delete").forEach(b=>b.style.display=editing?"inline-block":"none");
 $$(".guest-delete").forEach(b=>b.onclick=()=>{let a=JSON.parse(localStorage.getItem(GUEST_KEY)||"[]");a.splice(+b.dataset.i,1);localStorage.setItem(GUEST_KEY,JSON.stringify(a));loadGuests();saveMainCloud().catch(console.error)});
}
$("#form").onsubmit=e=>{e.preventDefault();let a=JSON.parse(localStorage.getItem(GUEST_KEY)||"[]");a.unshift({n:$("#name").value||"guest",m:$("#message").value});localStorage.setItem(GUEST_KEY,JSON.stringify(a.slice(0,100)));e.target.reset();loadGuests();saveMainCloud().catch(console.error);toast("방명록이 등록됐어 ☆")};
let visits=Number(localStorage.getItem("hwiVisits")||0)+1;localStorage.setItem("hwiVisits",visits);$("#counter").textContent=String(visits).padStart(6,"0");

/* Persist every editable text fragment and arbitrary inserted images */
function applySavedMain(){
 for(const [id,html] of Object.entries(mainSaved.texts||{})){let el=document.querySelector(`[data-edit-id="${id}"]`);if(el)el.innerHTML=html}
 if(mainSaved.profileImage&&$("#webringProfile"))$("#webringProfile").innerHTML=`<img class="ring-profile-image editable-image" src="${mainSaved.profileImage}" alt="">`;
}
function assignEditIds(){
 const selectors=[".hero-logo strong",".hero-logo .subtitle","#introSection h3","#introSection p:nth-of-type(1)","#introSection p:nth-of-type(2)",".badges",".profile small",".ticker-track span:first-child",".gallery-head b",".gallery-head small",".gallery-foot",".thought-label","#thoughtText",".guest h2",".guest .hint",".webring h2",".ring-card b",".counter","footer"];
 selectors.forEach((sel,i)=>{const el=$(sel);if(el)el.dataset.editId="main-"+i});
 $$(".side-char span,.side-char small,.side-char strong,.bubbles i").forEach((el,i)=>el.dataset.editId="decor-"+i);
}
assignEditIds();
$$("body h1,body h2,body h3,body p,body small,body b,body strong,body span,body footer,body .counter,body button").forEach((el,i)=>{if(!el.closest("#inlineEditorBar")&&!el.closest("#entries")&&!el.dataset.editId)el.dataset.editId="auto-"+i});
let autoId=1000;const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_ELEMENT);while(walker.nextNode()){const el=walker.currentNode;if(el.children.length===0&&el.textContent.trim()&&!el.closest("script,style,#entries,#form")&&!el.dataset.editId)el.dataset.editId="leaf-"+(autoId++);}
applySavedMain();
function startMainEdit(){
 if(editing)return;editing=true;document.body.classList.add("editing-main");
 $$('[data-edit-id]').forEach(el=>{el.contentEditable='true';el.spellcheck=false});
 $$('.guest-delete').forEach(b=>b.style.display='inline-block');
 const bar=document.createElement('div');bar.id='inlineEditorBar';bar.className='inline-editor-bar';
 bar.innerHTML=`<b>HWIGI EDIT</b><button id="addWork">＋ 작품</button><input id="workTitle" placeholder="작품 카드 선택" aria-label="작품 제목"><select id="workPeriod" aria-label="감상 시기"><option value="">시기 미설정</option>${periods.map(p=>`<option>${p}</option>`).join('')}</select><button id="applyWork">적용</button><button id="coverWork">카드 사진 변경</button><button id="removeCoverWork">카드 사진 삭제</button><button id="profilePhoto">웹링 사진 변경</button><button id="removeProfilePhoto">웹링 사진 삭제</button><button id="deleteWork">작품 삭제</button><span class="editor-spacer"></span><button id="saveMain">저장</button><button id="finishMain" class="primary">수정 마치기</button>`;
 document.body.append(bar);
 $('#addWork').onclick=()=>{const title=prompt('작품 제목');if(!title)return;const rec=[title,new Date().getFullYear(),'','','','',''];works.push(rec);saveWorks();renderCards();saveMainCloud().catch(console.error);toast('작품을 추가했어. 카드를 눌러 정보를 수정해줘')};
 $('#applyWork').onclick=applySelectedWork;$('#deleteWork').onclick=deleteSelectedWork;
 $('#removeCoverWork').onclick=()=>{if(!selectedCard){toast('먼저 작품 카드를 선택해줘');return}if(!selectedCard[5]){toast('이 작품 카드에는 사진이 없어');return}selectedCard[5]='';saveWorks();renderCards();saveMainCloud().catch(console.error);toast('작품 카드 사진을 삭제했어')};
 $('#removeProfilePhoto').onclick=()=>{if(!mainSaved.profileImage){toast('등록된 웹링 사진이 없어');return}mainSaved.profileImage='';const slot=$('#webringProfile');if(slot)slot.innerHTML='';localStorage.setItem(MAIN_KEY,JSON.stringify(mainSaved));saveMainCloud().catch(console.error);toast('웹링 사진을 삭제했어')};
 $('#coverWork').onclick=()=>{if(!selectedCard){toast('먼저 작품 카드를 선택해줘');return}const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>readFile(f.files[0],src=>{selectedCard[5]=src;saveWorks();renderCards();saveMainCloud().catch(console.error);toast('작품 카드 이미지 변경 완료')});f.click()};
 $('#profilePhoto').onclick=()=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>readFile(f.files[0],src=>{const slot=$('#webringProfile');slot.innerHTML=`<img class="ring-profile-image" src="${src}" alt="">`;mainSaved.profileImage=src;localStorage.setItem(MAIN_KEY,JSON.stringify(mainSaved));saveMainCloud().catch(console.error);toast('웹링 프로필 사진 변경 완료')});f.click()};
 $('#saveMain').onclick=saveMain;
 $('#finishMain').onclick=()=>{try{saveMain()}catch(err){console.error(err);toast('저장하지 못한 내용이 있을 수 있어')}finally{editing=false;document.body.classList.remove('editing-main');$('#inlineEditorBar')?.remove();$('#selectionTools')?.remove();$$('[contenteditable="true"]').forEach(el=>el.contentEditable='false');loadGuests();resetIdle()}};
 $('#cards').onclick=e=>{const c=e.target.closest('.card');if(!editing||!c)return;e.preventDefault();$$('.card').forEach(x=>x.classList.remove('selected-for-edit'));c.classList.add('selected-for-edit');selectedCard=works[Number(c.dataset.workIndex)];$('#workTitle').value=selectedCard?.[0]||'';$('#workPeriod').value=selectedCard?.[6]||''};
}
function setupSelectionTools(){
 document.addEventListener('selectionchange',()=>{
  if(!editing)return;const sel=window.getSelection();if(!sel||sel.isCollapsed||!sel.rangeCount)return;
  const node=sel.anchorNode?.parentElement;if(!node||!node.closest('[contenteditable="true"]'))return;
  let tools=$('#selectionTools');if(!tools){tools=document.createElement('div');tools.id='selectionTools';tools.className='selection-tools';tools.innerHTML='<button data-cmd="bold"><b>B</b></button><button data-cmd="italic"><i>I</i></button><button data-cmd="underline"><u>U</u></button><input type="color" aria-label="글자색"><select aria-label="글자 크기"><option value="2">작게</option><option value="3" selected>보통</option><option value="4">크게</option><option value="5">아주 크게</option></select>';document.body.append(tools);
   tools.querySelectorAll('button').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>document.execCommand(b.dataset.cmd,false,null)});
   tools.querySelector('input').oninput=e=>document.execCommand('foreColor',false,e.target.value);
   tools.querySelector('select').onchange=e=>document.execCommand('fontSize',false,e.target.value);
  }
  const r=sel.getRangeAt(0).getBoundingClientRect();tools.style.left=Math.max(8,Math.min(innerWidth-tools.offsetWidth-8,r.left+r.width/2-tools.offsetWidth/2))+'px';tools.style.top=Math.max(8,r.top+scrollY-48)+'px';tools.style.display='flex';
 });
}
function applySelectedWork(){if(!selectedCard){toast("먼저 작품 카드를 선택해줘");return}selectedCard[0]=$("#workTitle").value.trim()||selectedCard[0];selectedCard[6]=$("#workPeriod").value;saveWorks();renderCards();saveMainCloud().catch(console.error);toast("작품 정보 수정됨")}
function deleteSelectedWork(){if(!selectedCard){toast("먼저 작품 카드를 선택해줘");return}if(!confirm(selectedCard[0]+" 작품을 삭제할까?"))return;works=works.filter(w=>w!==selectedCard);selectedCard=null;saveWorks();renderCards();saveMainCloud().catch(console.error)}
function saveMain(){
 const texts={};$$("[data-edit-id]").forEach(el=>texts[el.dataset.editId]=el.innerHTML);
 mainSaved.texts=texts;
 localStorage.setItem(MAIN_KEY,JSON.stringify(mainSaved));saveWorks();saveMainCloud().then(()=>toast("메인 페이지 수정 내용이 모든 기기에 저장됐어 ☆")).catch(err=>{console.error(err);toast("클라우드 저장 실패. Supabase 권한 설정을 확인해줘")})
}
async function askPassword(){
 if(!cloudReady){toast("클라우드 연결을 준비 중이야. 잠시만 기다려줘");return}
 const email=prompt("관리자 이메일을 입력해줘");if(!email)return;
 const password=prompt("관리자 비밀번호를 입력해줘");if(!password)return;
 try{await window.hwigiCloud.login(email,password);startMainEdit()}catch(err){console.error(err);toast("로그인 실패: 이메일과 비밀번호를 확인해줘")}
}
document.addEventListener("keydown",e=>{if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==="o"){e.preventDefault();askPassword()}});
loadGuests();renderCards();setupSelectionTools();
(async()=>{
 try{
  const cloud=await window.hwigiCloud.read("main");
  if(cloud){if(Array.isArray(cloud.works))works=cloud.works.map(w=>{while(w.length<7)w.push("");return w});if(cloud.mainSaved)mainSaved=cloud.mainSaved;if(Array.isArray(cloud.guests))localStorage.setItem(GUEST_KEY,JSON.stringify(cloud.guests));localStorage.setItem(WORK_KEY,JSON.stringify(works));localStorage.setItem(MAIN_KEY,JSON.stringify(mainSaved));applySavedMain();loadGuests();renderCards();}else{await saveMainCloud()}
 }catch(err){console.error("Cloud load failed",err);toast("클라우드 내용을 불러오지 못했어")}
 cloudReady=true;
})();

/* Idle cloud drift: only on the public main page */
let idleTimer,cloudLevel=0;const cloud=document.createElement("div");cloud.id="idleClouds";cloud.innerHTML='<div class="cloud-bank"></div><div class="cloud-bank second"></div>';document.body.append(cloud);
function resetIdle(){clearTimeout(idleTimer);cloud.classList.remove("visible");cloudLevel=0;idleTimer=setTimeout(()=>{if(!editing)cloud.classList.add("visible")},5000)}
["mousemove","scroll","keydown","click","touchstart"].forEach(ev=>addEventListener(ev,resetIdle,{passive:true}));resetIdle();
function faceMotion(){ $$(".mini-face,.side-char span").forEach((el,i)=>{el.classList.add("face-animated");el.style.animationDelay=(i*.4)+"s"}) }faceMotion();
