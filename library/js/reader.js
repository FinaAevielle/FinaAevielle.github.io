const params=new URLSearchParams(location.search);
let bookId=params.get("book")||"demo";
const leftPage=document.getElementById("leftPage");
const rightPage=document.getElementById("rightPage");
const spread=document.getElementById("bookSpread");
const previousButton=document.getElementById("previousButton");
const nextButton=document.getElementById("nextButton");
const tocBackdrop=document.getElementById("tocBackdrop");
let book=null,pages=[],pageIndex=0,fontSize=15,turning=false;
let progressKey="aevielle-library-progress-"+bookId;
const isMobile=()=>window.matchMedia("(max-width: 650px)").matches;
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function formatInlineWords(words){
  let bold=false,italic=false,red=false;
  return words.map(raw=>{
    return raw.split(/(\[\[red\]\]|\[\[\/red\]\]|\*\*|\*)/g).filter(Boolean).map(token=>{
      if(token==="**"){bold=!bold;return "";}
      if(token==="*"){italic=!italic;return "";}
      if(token==="[[red]]"){red=true;return "";}
      if(token==="[[/red]]"){red=false;return "";}
      let output=escapeHTML(token);
      if(red)output='<span style="color:#c65b70;">'+output+'</span>';
      if(bold)output="<strong>"+output+"</strong>";
      if(italic)output="<em>"+output+"</em>";
      return output;
    }).join("");
  });
}
function makePages(chapter,part,measure){
  const result=[];
  const openingHTML='<p class="chapter-kicker">CHAPTER '+String(chapter.index+1).padStart(2,"0")+' · '+escapeHTML(part.label)+'</p><h2>'+escapeHTML(chapter.title)+'</h2>';
  let blocks=[],opening=true;
  const fits=()=>{measure.innerHTML=(opening?openingHTML:"")+blocks.join("");return measure.scrollHeight<=measure.clientHeight+1;};
  const savePage=()=>{if(opening||blocks.length)result.push({html:blocks.join(""),chapter:chapter.title,chapterIndex:chapter.index,partIndex:part.index,partTitle:part.title,partLabel:part.label,opening});blocks=[];opening=false;};
  (part.paragraphs||[]).forEach(paragraph=>{
    const raw=String(paragraph).trim();
    const forumQuote=/^\*{1,2}.*\*{1,2}$/.test(raw);
    let words=formatInlineWords(raw.split(/\s+/).filter(Boolean));
    const paragraphClass=forumQuote?' class="forum-quote"':"";
    if(!words.length)return;
    let current=[];
    words.forEach(word=>{
      if(!current.length){
        blocks.push("<p"+paragraphClass+">"+word+"</p>");
        if(fits()){current=[word];return;}
        blocks.pop();
        if(blocks.length)savePage();
        blocks.push("<p"+paragraphClass+">"+word+"</p>");
        if(fits())current=[word];else{savePage();current=[];}
        return;
      }
      const candidate=current.concat(word);
      blocks[blocks.length-1]="<p"+paragraphClass+">"+candidate.join(" ")+"</p>";
      if(fits()){current=candidate;return;}
      const carryCount=Math.min(3,current.length),carry=current.slice(-carryCount),keep=current.slice(0,-carryCount);
      if(keep.length)blocks[blocks.length-1]="<p"+paragraphClass+">"+keep.join(" ")+"</p>";else blocks.pop();
      if(blocks.length)savePage();else if(opening)savePage();
      current=carry.concat(word);
      blocks.push('<p class="continued">'+current.join(" ")+"</p>");
      if(!fits()){
        const first=current.shift();
        blocks[blocks.length-1]='<p class="continued">'+current.join(" ")+"</p>";
        if(!current.length)blocks.pop();
        savePage();current=first?[first]:[];
        if(current.length)blocks.push('<p class="continued">'+first+"</p>");
      }
    });
  });;
  if(opening||blocks.length)savePage();
  if(!result.length)result.push({html:"<p>This part is waiting for its words.</p>",chapter:chapter.title,chapterIndex:chapter.index,partIndex:part.index,partTitle:part.title,partLabel:part.label,opening:true});
  return result;
}
function buildPages(){
  pages=[];
  const measure=document.createElement("div");
  measure.className="page-inner pagination-measure";
  const reference=rightPage;
  const style=getComputedStyle(reference);
  measure.style.width=(reference.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight))+"px";
  measure.style.height=(reference.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom))+"px";
  measure.style.padding="0";
  measure.style.position="fixed";
  measure.style.left="-10000px";
  measure.style.top="0";
  measure.style.visibility="hidden";
  measure.style.fontSize=fontSize+"px";
  document.body.appendChild(measure);
  book.chapters.forEach((chapter,index)=>{
    chapter.index=index;
    const parts=chapter.parts||[{title:chapter.title,paragraphs:chapter.paragraphs||[]}];
    parts.forEach((part,partIndex)=>{
      part.index=partIndex;
      const roman=n=>{
        const values=[[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
        let value=n,result="";
        for(const [amount,symbol] of values)while(value>=amount){result+=symbol;value-=amount;}
        return result;
      };
      part.label="PART "+roman(partIndex+1);
      pages.push(...makePages(chapter,part,measure));
    });
  });
  measure.remove();
  if(!pages.length)pages=[{html:"<p>This book is waiting for its first chapter. ♡</p>",chapter:"A beginning",chapterIndex:0,opening:true}];
  const saved=Number(localStorage.getItem(progressKey)||0);
  pageIndex=Math.max(0,Math.min(pages.length-1,saved));
  render();
}
function pageHTML(page,number){
  if(!page)return "";
  return (page.opening?'<p class="chapter-kicker">CHAPTER '+String(page.chapterIndex+1).padStart(2,"0")+' · '+escapeHTML(page.partLabel||"")+'</p><h2>'+escapeHTML(page.chapter)+'</h2>':"")+page.html;
}
function chapterEndIndex(chapterIndex){
  for(let i=pages.length-1;i>=0;i--)if(pages[i].chapterIndex===chapterIndex)return i;
  return -1;
}
function nextChapterStart(chapterIndex){
  return pages.findIndex(page=>page.chapterIndex>chapterIndex);
}
function partEndIndex(page){
  for(let i=pages.length-1;i>=0;i--){
    if(pages[i].chapterIndex===page.chapterIndex&&pages[i].partIndex===page.partIndex)return i;
  }
  return -1;
}
function nextPartStart(page){
  return pages.findIndex(item=>item.chapterIndex>page.chapterIndex||
    (item.chapterIndex===page.chapterIndex&&item.partIndex>page.partIndex));
}
function previousPartEnd(page){
  let end=-1;
  for(let i=0;i<pages.length;i++){
    if(pages[i].chapterIndex<page.chapterIndex||
      (pages[i].chapterIndex===page.chapterIndex&&pages[i].partIndex<page.partIndex))end=i;
  }
  return end;
}
function render(){
  const mobile=isMobile();
  const current=pages[pageIndex];
  // Always derive the cover skin from the page currently displayed.
  // This also covers direct Contents navigation and initial saved progress,
  // not only animated page-turn transitions.
  const transitionCover=document.querySelector(".transition-cover");
  const finaBook=bookId==="fina-at-ten"||bookId==="classified-content-fina"||isPrivateBook;
  // The manuscript's I–IX sequence is stored as partIndex, not chapterIndex.
  const partNumber=Number(current?.partIndex)+1;
  const currentEra=!finaBook?"original":partNumber>=10?"ancient":partNumber>=5?"crimson":"original";
  transitionCover.classList.toggle("fina-late-cover",currentEra==="crimson");
  transitionCover.classList.toggle("fina-ancient-cover",currentEra==="ancient");
  if(currentEra==="original")transitionCover.classList.remove("fina-transition-blend");
  const left=mobile?null:current;
  const candidate=pages[mobile?pageIndex:pageIndex+1];
  const right=candidate&&(!left||(candidate.chapterIndex===left.chapterIndex&&candidate.partIndex===left.partIndex))?candidate:null;
  leftPage.innerHTML=left?pageHTML(left,pageIndex+1):"";
  rightPage.innerHTML=right?pageHTML(right,mobile?pageIndex+1:pageIndex+2):'<div class="page-inner"><p></p></div>';
  document.getElementById("leftNumber").textContent=left?String(pageIndex+1):"";
  document.getElementById("rightNumber").textContent=right?String(mobile?pageIndex+1:pageIndex+2):"";
  previousButton.disabled=pageIndex<=0;
  const step=mobile?1:2;
  const activePage=mobile?current:left;
  const end=activePage?chapterEndIndex(activePage.chapterIndex):-1;
  const chapterNext=activePage?nextChapterStart(activePage.chapterIndex):-1;
  const atChapterEnd=activePage&&pageIndex+step>end;
  nextButton.textContent="→";
  nextButton.disabled=!activePage||(atChapterEnd&&chapterNext<0);
  localStorage.setItem(progressKey,String(pageIndex));
  document.querySelectorAll(".page-inner").forEach(el=>el.style.fontSize=fontSize+"px");
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function transitionToBook(targetBookId){
  if(turning||!targetBookId||targetBookId===bookId)return;
  turning=true;
  const overlay=document.getElementById("chapterTransition");
  const cover=document.getElementById("transitionBook");
  const transitionCover=document.querySelector(".transition-cover");
  transitionCover.classList.remove("fina-late-cover","fina-transition-blend","fina-ancient-cover");
  overlay.classList.add("is-visible","book-closing");
  cover.classList.remove("book-opening","cover-slide-out","cover-slide-in","cover-slide-out-reverse","cover-slide-in-reverse");
  await wait(850);
  overlay.classList.remove("book-closing");
  cover.classList.add("cover-slide-out");
  await wait(650);
  let nextBook;
  try{
    const response=await fetch("data/"+encodeURIComponent(targetBookId)+".json?v=3",{cache:"no-store"});
    if(!response.ok)throw new Error("Book not found");
    nextBook=await response.json();
  }catch(error){
    cover.classList.remove("cover-slide-out");
    cover.classList.add("cover-slide-in");
    await wait(700);
    cover.classList.remove("cover-slide-in");
    cover.classList.add("book-opening");
    await wait(850);
    overlay.classList.remove("is-visible");
    cover.classList.remove("book-opening");
    turning=false;
    return;
  }
  bookId=targetBookId;
  progressKey="aevielle-library-progress-"+bookId;
  book=nextBook;
  document.title=book.title+" — Aevielle Library";
  document.getElementById("bookTitle").textContent=book.title;
  document.getElementById("bookByline").textContent=(book.author||"Aevielle")+" · "+(book.year||"");
  document.getElementById("transitionTitle").textContent=book.title;
  buildPages();
  cover.classList.remove("cover-slide-out");
  cover.classList.add("cover-slide-in");
  await wait(700);
  cover.classList.remove("cover-slide-in");
  cover.classList.add("book-opening");
  await wait(850);
  overlay.classList.remove("is-visible");
  cover.classList.remove("book-opening");
  turning=false;
}
async function transitionToChapter(targetIndex,direction=1){
  if(turning||targetIndex<0)return;
  turning=true;
  const overlay=document.getElementById("chapterTransition");
  const cover=document.getElementById("transitionBook");
  const transitionCover=document.querySelector(".transition-cover");
  const isFinaManuscript=bookId==="fina-at-ten"||bookId==="classified-content-fina"||isPrivateBook;
  const coverEra=page=>{
    if(!isFinaManuscript||!page)return "original";
    const partNumber=Number(page.partIndex)+1;
    if(partNumber>=10)return "ancient";
    if(partNumber>=5)return "crimson";
    return "original";
  };
  const sourceEra=coverEra(pages[pageIndex]);
  const targetEra=coverEra(pages[targetIndex]);
  transitionCover.classList.remove("fina-late-cover","fina-transition-blend","fina-ancient-cover");
  transitionCover.classList.toggle("fina-late-cover",sourceEra==="crimson");
  transitionCover.classList.toggle("fina-ancient-cover",sourceEra==="ancient");
  document.getElementById("transitionTitle").textContent=book.title;
  overlay.classList.add("is-visible","book-closing");
  cover.classList.remove("book-opening","cover-slide-out","cover-slide-in","cover-slide-out-reverse","cover-slide-in-reverse");
  await wait(850);
  overlay.classList.remove("book-closing");
  cover.classList.add(direction>0?"cover-slide-out":"cover-slide-out-reverse");
  await wait(650);
  cover.classList.remove("cover-slide-out","cover-slide-out-reverse");
  if((sourceEra==="original"&&targetEra==="crimson")||(sourceEra==="crimson"&&targetEra==="original"))transitionCover.classList.add("fina-transition-blend");
  cover.classList.add(direction>0?"cover-slide-in":"cover-slide-in-reverse");
  await wait(80);
  transitionCover.classList.toggle("fina-late-cover",targetEra==="crimson");
  transitionCover.classList.toggle("fina-ancient-cover",targetEra==="ancient");
  await wait(620);
  transitionCover.classList.remove("fina-transition-blend");
  cover.classList.remove("cover-slide-in","cover-slide-in-reverse");
  cover.classList.add("book-opening");
  await wait(850);
  pageIndex=targetIndex;
  transitionCover.classList.remove("fina-transition-blend");
  const finalEra=coverEra(pages[pageIndex]);
  transitionCover.classList.toggle("fina-late-cover",finalEra==="crimson");
  transitionCover.classList.toggle("fina-ancient-cover",finalEra==="ancient");
  render();
  overlay.classList.remove("is-visible","book-closing");
  cover.classList.remove("book-opening");
  turning=false;
}
function previousChapterEnd(chapterIndex){
  let end=-1;
  for(let i=0;i<pages.length;i++)if(pages[i].chapterIndex<chapterIndex)end=i;
  return end;
}
function turn(direction){
  if(turning)return;
  const step=isMobile()?1:2;
  const next=pageIndex+(direction*step);
  if(next>=pages.length)return;
  if(direction>0){
    if(next<0)return;
    const current=pages[pageIndex];
    const end=partEndIndex(current);
    if(next>end){
      const target=nextPartStart(current);
      if(target>=0){transitionToChapter(target,1);return;}
      return;
    }
  }else{
    const current=pages[pageIndex];
    const previousEnd=previousPartEnd(current);
    if(previousEnd>=0&&(next<0||
      pages[next].chapterIndex!==current.chapterIndex||
      pages[next].partIndex!==current.partIndex)){
      const target=isMobile()?previousEnd:Math.max(0,previousEnd-1);
      transitionToChapter(target,-1);
      return;
    }
    if(next<0)return;
  }
  turning=true;
  spread.classList.remove("turn-next","turn-prev");
  void spread.offsetWidth;
  spread.classList.add(direction>0?"turn-next":"turn-prev");
  setTimeout(()=>{pageIndex=next;render();spread.classList.remove("turn-next","turn-prev");turning=false;},560);
}
async function renderTOC(){
  const list=document.getElementById("tocList");
  list.innerHTML='<p class="toc-loading">Finding the books on this shelf…</p>';
  let shelf=[];
  try{
    const response=await fetch("data/books.json?v=1",{cache:"no-store"});
    if(!response.ok)throw new Error("Shelf unavailable");
    const data=await response.json();
    shelf=(data.books||[]).filter(item=>!item.classified);
  }catch(error){shelf=[];}
  const bookItems=shelf.map(item=>'<button class="toc-item toc-book-item '+(item.id===bookId?"is-current":"")+'" type="button" data-book="'+escapeHTML(item.id)+'"><span><strong>'+escapeHTML(item.title)+'</strong><small>'+escapeHTML(item.genre||"")+'</small></span><small>'+(item.id===bookId?"Currently reading":"Open ↗")+'</small></button>').join("");
  const chapterItems=book.chapters.map((chapter,index)=>{
    const parts=chapter.parts||[{title:chapter.title,paragraphs:chapter.paragraphs||[]}];
    return '<div class="toc-chapter"><div class="toc-chapter-title">'+String(index+1).padStart(2,"0")+' · '+escapeHTML(chapter.title)+'</div>'+parts.map((part,partIndex)=>'<button class="toc-item toc-part-item" type="button" data-chapter="'+index+'" data-part="'+partIndex+'"><span>'+escapeHTML(part.title)+'</span><small>Go to part ↗</small></button>').join("")+'</div>';
  }).join("");
  list.innerHTML='<div class="toc-section-heading">CHOOSE A BOOK</div>'+bookItems+'<div class="toc-section-heading toc-chapters-heading">IN THIS BOOK</div>'+chapterItems;
  list.querySelectorAll("[data-book]").forEach(button=>button.addEventListener("click",()=>{
    const targetBookId=button.dataset.book;
    if(targetBookId===bookId){tocBackdrop.hidden=true;return;}
    transitionToBook(targetBookId);
  }));
  list.querySelectorAll("[data-chapter]").forEach(button=>button.addEventListener("click",()=>{
    const index=Number(button.dataset.chapter),part=Number(button.dataset.part);
    const target=pages.findIndex(page=>page.chapterIndex===index&&page.partIndex===part);
    if(target<0)return;
    tocBackdrop.hidden=true;
    if(target!==pageIndex)transitionToChapter(target,target>pageIndex?1:-1);
  }));
}
previousButton.addEventListener("click",()=>turn(-1));
nextButton.addEventListener("click",()=>turn(1));
document.getElementById("tocButton").addEventListener("click",()=>{renderTOC();tocBackdrop.hidden=false;});
document.getElementById("closeToc").addEventListener("click",()=>tocBackdrop.hidden=true);
tocBackdrop.addEventListener("click",event=>{if(event.target===tocBackdrop)tocBackdrop.hidden=true;});
document.getElementById("smallerButton").addEventListener("click",()=>{fontSize=Math.max(12,fontSize-1);render();});
document.getElementById("largerButton").addEventListener("click",()=>{fontSize=Math.min(21,fontSize+1);render();});
document.getElementById("themeButton").addEventListener("click",()=>document.body.classList.toggle("night-paper"));
document.getElementById("fullscreenButton").addEventListener("click",async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen();}catch{}});
document.addEventListener("keydown",event=>{if(event.key==="ArrowRight")turn(1);if(event.key==="ArrowLeft")turn(-1);if(event.key==="Escape")tocBackdrop.hidden=true;});
let touchStart=0;
spread.addEventListener("touchstart",event=>{touchStart=event.changedTouches[0].clientX;},{passive:true});
spread.addEventListener("touchend",event=>{const delta=event.changedTouches[0].clientX-touchStart;if(Math.abs(delta)>45)turn(delta<0?1:-1);},{passive:true});
window.addEventListener("resize",render);
const PRIVATE_BOOK_ID=bookId,SUPABASE_URL="https://sbbgsetdxehjxzwozrta.supabase.co",SUPABASE_KEY="sb_publishable_xTOONVVg1cdGeFi6MQOz5g_IEv0YiI2";
const isPrivateBook=bookId==="fina-at-ten"||bookId==="classified-content-fina";
const gate=document.getElementById("classifiedGate"),loginButton=document.getElementById("classifiedGitHubLogin"),statusLine=document.getElementById("classifiedStatus");
let supabaseClient=null;
function gateStatus(message,error=false){statusLine.textContent=message;statusLine.classList.toggle("is-error",error);}
function showBook(data){book=data;bookId=data.id||PRIVATE_BOOK_ID;progressKey="aevielle-library-progress-"+bookId;gate.hidden=true;document.querySelector(".reader-shell").hidden=false;document.title=data.title+" — Aevielle Library";document.getElementById("bookTitle").textContent=data.title;document.getElementById("bookByline").textContent=(data.author||"Aevielle")+" · "+(data.year||"");document.getElementById("transitionTitle").textContent=data.title;buildPages();}
function showGate(message,error=false){
  gate.hidden=false;
  document.querySelector(".reader-shell").hidden=true;
  gateStatus(message,error);
}
async function loadReader(){
  const {data:{session},error:sessionError}=await supabaseClient.auth.getSession();
  if(sessionError)throw sessionError;
  if(!session){showGate("Sign in with the authorised GitHub account to enter the Reading Room.");return;}
  // A row visible here proves the session belongs to the one approved librarian.
  const {data:accessRows,error:accessError}=await supabaseClient.from("private_manuscripts").select("book_id").limit(1);
  if(accessError||!accessRows?.length){
    await supabaseClient.auth.signOut();
    showGate("This GitHub account is not authorised to enter the Reading Room.",true);
    return;
  }
  if(isPrivateBook){
    const {data,error}=await supabaseClient.from("private_manuscripts").select("manuscript").eq("book_id",PRIVATE_BOOK_ID).single();
    if(error||!data?.manuscript){
      showGate("The private archive could not be opened. Please try again.",true);
      return;
    }
    showBook(data.manuscript);
    return;
  }
  try{
    const response=await fetch("data/"+encodeURIComponent(bookId)+".json?v=3",{cache:"no-store"});
    if(!response.ok)throw new Error("Book not found");
    showBook(await response.json());
  }catch(error){
    document.getElementById("bookTitle").textContent="A quiet shelf";
    document.getElementById("bookByline").textContent="This book could not be found.";
    leftPage.innerHTML="";
    rightPage.innerHTML="<p>Return to the library and choose a story from the shelves. ♡</p>";
    previousButton.disabled=true;
    nextButton.disabled=true;
  }
}
document.querySelector(".classified-kicker").textContent="AEVIELLE LIBRARY · AUTHORISED ACCESS ONLY";
document.querySelector(".classified-cover-preview span").textContent="AEVIELLE READING ROOM";
document.querySelector(".classified-panel h1").textContent="A quiet room, kept private.";
document.querySelector(".classified-copy").textContent="The Reading Room is reserved for the authorised GitHub librarian account. The public catalogue remains open.";
if(!window.supabase){
  showGate("Secure sign-in could not load. Please refresh.",true);
}else{
  supabaseClient=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
  loginButton.addEventListener("click",async()=>{
    loginButton.disabled=true;
    gateStatus("Connecting to GitHub…");
    const {error}=await supabaseClient.auth.signInWithOAuth({provider:"github",options:{redirectTo:window.location.href,scopes:"read:user user:email"}});
    if(error){loginButton.disabled=false;gateStatus("GitHub sign-in could not start. Please try again.",true);}
  });
  loadReader().catch(()=>showGate("The Reading Room could not be reached. Please try again.",true));
}
