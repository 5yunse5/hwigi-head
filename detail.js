
const DEFAULTS=[["나의 히어로 아카데미아", 2016, "액션 / 히어로", "개성이 당연한 세계에서 히어로를 꿈꾸는 아이들의 이야기.", "캐릭터들의 관계와 뜨거운 성장 서사가 좋아서 오래 아끼는 작품.", "", ""], ["진격의 거인", 2013, "다크 판타지", "거대한 벽 안에서 살아가는 인류와 거인의 비밀.", "처음 볼 때와 다시 볼 때의 감상이 완전히 달라지는 작품.", "", ""], ["프리파라", 2014, "아이돌 / 판타지", "노래와 패션, 우정이 가득한 프리파라의 무대.", "의상과 무대, 캐릭터까지 전부 소중한 추억.", "", ""], ["골든 카무이", 2018, "모험 / 역사", "홋카이도를 무대로 금괴를 둘러싼 인물들의 모험.", "인물들의 관계와 시대 분위기가 매력적이다.", "", ""], ["메이드 인 어비스", 2017, "모험 / 판타지", "거대한 구멍 어비스를 탐험하는 아이들의 여정.", "아름다움과 잔혹함이 공존하는 독특한 세계.", "", ""], ["신세기 에반게리온", 1995, "SF / 메카", "사도와 싸우는 소년소녀들의 이야기.", "상징과 연출을 곱씹게 되는 작품.", "", ""], ["요괴워치", 2014, "코미디 / 판타지", "일상 속 요괴들과 함께하는 유쾌한 모험.", "어릴 때의 기억이 가득 담긴 작품.", "", ""], ["나루토", 2002, "액션 / 닌자", "호카게를 꿈꾸는 소년 나루토의 성장 이야기.", "캐릭터들의 성장과 관계가 기억에 남는다.", "", ""], ["그대들은 어떻게 살 것인가", 2023, "판타지", "신비한 세계로 들어간 소년의 여정.", "이미지와 공간의 감각이 인상적이었다.", "", ""]],WORK_KEY="hwigiHeadWorksV2",BOOK_KEY="hwigiHeadBookV2",PASS="hwigi";
let works=JSON.parse(localStorage.getItem(WORK_KEY)||"null")||DEFAULTS;works=works.map(w=>{while(w.length<7)w.push("");return w});
const title=new URLSearchParams(location.search).get("title"),work=works.find(w=>w[0]===title);
let bookData=JSON.parse(localStorage.getItem(BOOK_KEY)||"{}"),saved=bookData[title]||{},pages=saved.pages||null,cloudReady=false;
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const left=$("#leftPage"),right=$("#rightPage"),book=$("#book"),num=$("#pageNumber"),prev=$("#prevPage"),next=$("#nextPage");
let page=0,busy=false,editing=false,selectedImageFrame=null;
const starter=[
{left:`<div class="book-cover"><div class="cover-star">★</div><p>HWIGI'S ANIMATION JOURNAL</p><h1>${esc(title||"UNKNOWN MEMORY")}</h1><p>${work?.[1]||""}　·　${esc(work?.[2]||"")}</p><div class="cover-star">☆</div></div>`,right:`<div class="book-kicker">CONTENTS / 01</div><h2>이 작품에 대하여</h2><p>${esc(work?.[3]||"작품에 대한 이야기를 적어줘.")}</p><div class="book-note">휘기의 기억을 한 장씩 넘겨봐.</div>`},
{left:`<div class="book-kicker">MY MEMORY / 02</div><h2>휘기의 감상</h2><p>${esc(work?.[4]||"이 작품을 보며 느꼈던 감상을 기록해 봐.")}</p>`,right:`<div class="book-cover"><div class="cover-star">☆</div><p>END OF THIS MEMORY</p><h2>다음 기억을 찾아서</h2><p>THE END ★</p></div>`},
{left:`<div class="book-cover"><div class="cover-star">★</div><h1>${esc(title||"MEMORY")}</h1><p>BACK COVER</p></div>`,right:`<div class="book-kicker">THANK YOU</div><h2>읽어줘서 고마워!</h2><p>휘기의 머릿속에는 아직 더 많은 기억이 있어.</p><a href="index.html">HWIGI'S HEAD로 돌아가기 →</a>`}
];
if(!pages)pages=starter;
function paint(){left.innerHTML=pages[page].left;right.innerHTML=pages[page].right;num.textContent=`${String(page+1).padStart(2,"0")} / ${pages.length}`;prev.disabled=page===0;next.disabled=page===pages.length-1;left.contentEditable=right.contentEditable=editing?"true":"false";[left,right].forEach(x=>{x.classList.toggle("editing",editing);if(editing)x.querySelectorAll("img").forEach(enableBookImage)})}
function capture(){if(editing)pages[page]={left:left.innerHTML,right:right.innerHTML}}
function turn(dir){if(busy||page+dir<0||page+dir>=pages.length)return;if(editing){capture();page+=dir;paint();return}busy=true;const sheet=document.createElement("div");sheet.className="turn-sheet "+(dir>0?"next":"prev");const front=document.createElement("div"),back=document.createElement("div");front.className="sheet-front";back.className="sheet-back";front.innerHTML=dir>0?right.innerHTML:left.innerHTML;back.innerHTML=dir>0?pages[page+1].left:pages[page-1].right;sheet.append(front,back);book.append(sheet);book.classList.add("turning");sheet.addEventListener("animationend",()=>{page+=dir;paint();sheet.remove();book.classList.remove("turning");busy=false},{once:true})}
prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);left.onclick=()=>{if(!editing)turn(-1)};right.onclick=()=>{if(!editing)turn(1)};
async function save(){capture();bookData[title]={pages};try{localStorage.setItem(BOOK_KEY,JSON.stringify(bookData));await window.hwigiCloud.write("book:"+title,{pages});toast("책 내용이 모든 기기에 저장됐어 ☆");return true}catch(err){console.error(err);toast("클라우드 저장 실패. Supabase 권한 설정을 확인해줘");return false}}
function toast(t){let x=$("#bookToast");if(!x){x=document.createElement("div");x.id="bookToast";x.className="toast";document.body.append(x)}x.textContent=t;x.classList.add("show");setTimeout(()=>x.classList.remove("show"),1800)}
function enableBookImage(img){
 let frame=img.closest('.image-frame');if(!frame){frame=document.createElement('span');frame.className='image-frame';frame.contentEditable='false';img.parentNode.insertBefore(frame,img);frame.append(img)}
 img.draggable=false;img.style.display='block';img.style.width='100%';img.style.height='100%';img.style.objectFit='contain';
 frame.style.width=frame.style.width||img.getAttribute('width')||'180px';frame.style.height=frame.style.height||img.getAttribute('height')||'140px';frame.style.position='relative';frame.classList.toggle('is-editing',editing);
 frame.onclick=e=>{if(!editing)return;e.preventDefault();e.stopPropagation();selectBookImage(frame)};
 if(frame.dataset.bound==='1')return;frame.dataset.bound='1';
 frame.addEventListener('pointerdown',e=>{if(!editing||e.target!==img)return;const r=frame.getBoundingClientRect();if(e.clientX>r.right-20&&e.clientY>r.bottom-20)return;e.preventDefault();const sx=e.clientX,sy=e.clientY,ox=parseFloat(frame.dataset.x||'0'),oy=parseFloat(frame.dataset.y||'0');frame.setPointerCapture(e.pointerId);const move=ev=>{const x=ox+ev.clientX-sx,y=oy+ev.clientY-sy;frame.dataset.x=x;frame.dataset.y=y;frame.style.transform=`translate(${x}px,${y}px)`};const up=()=>{frame.removeEventListener('pointermove',move);frame.removeEventListener('pointerup',up);frame.removeEventListener('pointercancel',up)};frame.addEventListener('pointermove',move);frame.addEventListener('pointerup',up);frame.addEventListener('pointercancel',up)});
}
function selectBookImage(frame){
 document.querySelectorAll(".image-frame.selected-book-image").forEach(x=>x.classList.remove("selected-book-image"));
 selectedImageFrame=frame;frame.classList.add("selected-book-image");
 const del=document.getElementById("bookDeleteImage");if(del)del.disabled=false;
}
function deleteSelectedBookImage(){
 if(!selectedImageFrame||!selectedImageFrame.isConnected){toast("삭제할 사진을 먼저 선택해줘");return}
 selectedImageFrame.remove();selectedImageFrame=null;const del=document.getElementById("bookDeleteImage");if(del)del.disabled=true;toast("사진을 삭제했어");
}
function insertBookImage(src,range){
 const host=range?.commonAncestorContainer?.nodeType===1?range.commonAncestorContainer:range?.commonAncestorContainer?.parentElement;
 if(!host||!book.contains(host)){toast('이미지를 넣을 페이지를 먼저 클릭해줘');return}
 const frame=document.createElement('span');frame.className='image-frame is-editing';frame.contentEditable='false';frame.style.width='180px';frame.style.height='140px';const img=document.createElement('img');img.src=src;img.alt='';img.className='book-edit-image';frame.append(img);
 try{range.insertNode(frame)}catch{host.append(frame)}enableBookImage(img);
}

async function beginEdit(){
 if(!cloudReady){toast("클라우드 연결을 준비 중이야");return}
 const email=prompt("관리자 이메일을 입력해줘");if(!email)return;const password=prompt("관리자 비밀번호를 입력해줘");if(!password)return;
 try{await window.hwigiCloud.login(email,password)}catch(err){console.error(err);toast("로그인 실패: 이메일과 비밀번호를 확인해줘");return}
 editing=true;document.body.classList.add("editing-book");paint();
 let bar=document.createElement("div");bar.id="bookInlineBar";bar.className="inline-editor-bar book-toolbar";
 bar.innerHTML=`<b>BOOK EDIT</b><button data-cmd="bold"><b>B</b></button><button data-cmd="italic"><i>I</i></button><button data-cmd="underline"><u>U</u></button><select id="bookSize" aria-label="글자 크기"><option value="2">작게</option><option value="3" selected>보통</option><option value="4">크게</option><option value="5">아주 크게</option><option value="6">제목</option></select><input id="bookColor" type="color" value="#52616b" aria-label="글자색"><button id="bookAddPage">＋ 페이지</button><button id="bookImage">이미지</button><button id="bookDeleteImage" disabled>사진 삭제</button><span class="editor-spacer"></span><button id="bookSave">저장</button><button id="bookFinish" class="primary">수정 마치기</button>`;
 document.body.append(bar);
 bar.querySelectorAll("button,input,select").forEach(b=>b.addEventListener("mousedown",e=>{if(b.tagName==='BUTTON')e.preventDefault()}));bar.querySelectorAll("[data-cmd]").forEach(b=>b.onclick=()=>document.execCommand(b.dataset.cmd,false,null));
 $("#bookSize").onchange=e=>document.execCommand("fontSize",false,e.target.value);
 $("#bookColor").oninput=e=>document.execCommand("foreColor",false,e.target.value);
 $("#bookAddPage").onclick=()=>{capture();pages.splice(page+1,0,{left:"<h2>새 페이지</h2><p>여기에 내용을 작성해줘.</p>",right:"<p></p>"});page++;paint()};
 $("#bookImage").onclick=()=>{const sel=window.getSelection();const savedRange=sel&&sel.rangeCount?sel.getRangeAt(0).cloneRange():null;let f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{const file=f.files[0];if(!file)return;const r=new FileReader();r.onload=()=>insertBookImage(r.result,savedRange);r.readAsDataURL(file)};f.click()};
 $("#bookDeleteImage").onclick=deleteSelectedBookImage;
 $("#bookSave").onclick=save;$("#bookFinish").onclick=()=>{try{save()}finally{editing=false;selectedImageFrame=null;document.body.classList.remove("editing-book");document.querySelectorAll(".image-frame").forEach(frame=>frame.classList.remove("is-editing","selected-book-image"));bar.remove();paint()}};
}
document.addEventListener("keydown",e=>{if(editing&&selectedImageFrame&&(e.key==="Delete"||e.key==="Backspace")&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();deleteSelectedBookImage();return}if(e.ctrlKey&&e.shiftKey&&e.key.toLowerCase()==="o"){e.preventDefault();if(prompt("비밀번호")===PASS&&!editing)beginEdit()}});
if(work)document.title=title+" | HWIGI'S HEAD";paint();
(async()=>{try{const remote=await window.hwigiCloud.read("book:"+title);if(remote&&Array.isArray(remote.pages)){pages=remote.pages;bookData[title]={pages};localStorage.setItem(BOOK_KEY,JSON.stringify(bookData));paint()}}catch(err){console.error("Book cloud load failed",err);toast("책 내용을 클라우드에서 불러오지 못했어")}cloudReady=true})();
/* pointer glitter */
let last=0;function sparkle(x,y,type){let s=document.createElement("span");s.className="pointer-spark "+type;s.textContent=type==="star"?"★":"";s.style.left=x+"px";s.style.top=y+"px";s.style.setProperty("--dx",(Math.random()*34-17)+"px");s.style.setProperty("--dy",(Math.random()*-34-6)+"px");document.body.append(s);setTimeout(()=>s.remove(),800)}
document.addEventListener("mousemove",e=>{let n=performance.now();if(n-last>42){last=n;sparkle(e.clientX,e.clientY,Math.random()>.55?"star":"dot")}});
document.addEventListener("click",e=>{for(let i=0;i<6;i++)sparkle(e.clientX+(Math.random()-.5)*18,e.clientY+(Math.random()-.5)*18,i%2?"star":"dot")});
