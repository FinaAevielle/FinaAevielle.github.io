const SUPABASE_URL="https://sbbgsetdxehjxzwozrta.supabase.co",SUPABASE_KEY="sb_publishable_xTOONVVg1cdGeFi6MQOz5g_IEv0YiI2",BOOK_ID="the-little-things-we-keep";
const client=window.supabase?.createClient(SUPABASE_URL,SUPABASE_KEY);
const $=id=>document.getElementById(id);
let manuscript=null,chapterIndex=0,partIndex=0,reviews=[],dirty=false;
function status(message,error=false){$("saveStatus").textContent=message;$("saveStatus").style.color=error?"#e2a5a5":"#a9cbdc";}
function currentPart(){return manuscript?.chapters?.[chapterIndex]?.parts?.[partIndex];}
function markDirty(){dirty=true;status("Unsaved changes · remember to save.");}
function fillSelectors(){
 $("chapterSelect").innerHTML=manuscript.chapters.map((c,i)=>'<option value="'+i+'">'+(i+1)+". "+esc(c.title)+'</option>').join("");
 $("chapterSelect").value=chapterIndex;fillParts();
}
function fillParts(){
 const c=manuscript.chapters[chapterIndex];$("partSelect").innerHTML=c.parts.map((p,i)=>'<option value="'+i+'">'+esc(p.title)+'</option>').join("");$("partSelect").value=partIndex;renderPart();
}
function renderPart(){
 const p=currentPart();$("partTitle").textContent=p.title;$("partStats").textContent=(p.paragraphs||[]).length+" paragraphs";
 $("paragraphEditor").innerHTML=(p.paragraphs||[]).map((value,i)=>'<div class="paragraph-row"><span class="paragraph-number">'+String(i+1).padStart(2,"0")+'</span><textarea aria-label="Paragraph '+(i+1)+'" data-index="'+i+'">'+esc(value)+'</textarea><button class="remove-paragraph" data-remove="'+i+'" title="Remove paragraph" aria-label="Remove paragraph">×</button></div>').join("");
 $("paragraphEditor").querySelectorAll("textarea").forEach(el=>el.addEventListener("input",()=>{p.paragraphs[Number(el.dataset.index)]=el.value;markDirty();}));
 $("paragraphEditor").querySelectorAll("[data-remove]").forEach(el=>el.addEventListener("click",()=>{if(!confirm("Remove this paragraph?"))return;p.paragraphs.splice(Number(el.dataset.remove),1);markDirty();renderPart();}));
}
function esc(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function loadReviews(){
 const {data,error}=await client.from("private_manuscript_reviews").select("*").eq("book_id",BOOK_ID).order("created_at",{ascending:false});
 if(error){$("reviewList").textContent="Review notes are unavailable.";return;}reviews=data||[];renderReviews();
}
function renderReviews(){
 $("reviewList").innerHTML=reviews.map(r=>'<article class="review-card"><div class="review-meta"><span>'+esc(r.category)+'</span><span>'+new Date(r.created_at).toLocaleDateString()+'</span></div><p>'+esc(r.note)+'</p><button data-resolve="'+r.id+'">'+(r.resolved?"Reopen note":"Mark resolved")+'</button>　<button data-delete="'+r.id+'">Delete</button></article>').join("")||'<p class="muted">No notes yet. Leave the first thought here. ♡</p>';
 $("reviewList").querySelectorAll("[data-resolve]").forEach(b=>b.onclick=async()=>{const r=reviews.find(x=>x.id===b.dataset.resolve);const {error}=await client.from("private_manuscript_reviews").update({resolved:!r.resolved}).eq("id",r.id);if(error)alert(error.message);else loadReviews();});
 $("reviewList").querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this note?"))return;const {error}=await client.from("private_manuscript_reviews").delete().eq("id",b.dataset.delete);if(error)alert(error.message);else loadReviews();});
}
async function start(){
 const {data:{session},error}=await client.auth.getSession();if(error)throw error;
 if(!session){$("authGate").hidden=false;return;}
 const {data,error:readError}=await client.from("private_manuscripts").select("manuscript").eq("book_id",BOOK_ID).single();
 if(readError||!data?.manuscript){$("authGate").hidden=false;$("authStatus").textContent="This GitHub account is not authorised.";await client.auth.signOut();return;}
 manuscript=data.manuscript;$("authGate").hidden=true;$("workspace").hidden=false;$("logoutButton").hidden=false;$("bookTitle").textContent=manuscript.title;fillSelectors();await loadReviews();status("Manuscript loaded · all five Parts are here.");
}
$("loginButton").onclick=async()=>{ $("loginButton").disabled=true;$("authStatus").textContent="Connecting to GitHub…";const {error}=await client.auth.signInWithOAuth({provider:"github",options:{redirectTo:new URL('author.html', 'https://finaaevielle.github.io/library/').href,scopes:"read:user user:email"}});if(error){$("loginButton").disabled=false;$("authStatus").textContent=error.message;}};
$("logoutButton").onclick=async()=>{if(dirty&&!confirm("You have unsaved changes. Sign out anyway?"))return;await client.auth.signOut();location.reload();};
$("chapterSelect").onchange=()=>{chapterIndex=Number($("chapterSelect").value);partIndex=0;fillParts();};
$("partSelect").onchange=()=>{partIndex=Number($("partSelect").value);renderPart();};
$("addParagraphButton").onclick=()=>{currentPart().paragraphs.push("");markDirty();renderPart();const a=$("paragraphEditor").querySelector("textarea:last-of-type");a?.focus();};
$("addPartButton").onclick=()=>{const title=prompt("New Part title (for example, Part VI — A New Beginning):");if(!title?.trim())return;manuscript.chapters[chapterIndex].parts.push({title:title.trim(),paragraphs:[]});partIndex=manuscript.chapters[chapterIndex].parts.length-1;markDirty();fillParts();};
$("saveButton").onclick=async()=>{if(!dirty){status("Everything is already saved.");return;}const b=$("saveButton");b.disabled=true;status("Saving your manuscript…");const {error}=await client.from("private_manuscripts").update({manuscript,updated_at:new Date().toISOString()}).eq("book_id",BOOK_ID);b.disabled=false;if(error){status("Save failed: "+error.message,true);return;}dirty=false;status("Saved securely · "+new Date().toLocaleString());$("lastSaved").textContent="Last saved "+new Date().toLocaleString();};
$("addReviewButton").onclick=async()=>{const note=$("reviewInput").value.trim();if(!note)return;const {error}=await client.from("private_manuscript_reviews").insert({book_id:BOOK_ID,chapter_index:chapterIndex,part_index:partIndex,note,category:$("reviewCategory").value});if(error){alert("Could not save note: "+error.message);return;}$("reviewInput").value="";await loadReviews();};
$("backupButton").onclick=()=>{const blob=new Blob([JSON.stringify(manuscript,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="the-little-things-we-keep-backup.json";a.click();URL.revokeObjectURL(url);};
if(!client){$("authStatus").textContent="Secure sign-in could not load. Refresh the page."; }else start().catch(e=>$("authStatus").textContent="Could not open the archive: "+e.message);
window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue="";}});
