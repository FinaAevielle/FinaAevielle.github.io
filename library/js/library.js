const grid=document.getElementById("bookGrid");
const searchInput=document.getElementById("searchInput");
const filterButtons=[...document.querySelectorAll(".filter-chip")];
let books=[];
let activeFilter="all";
document.getElementById("year").textContent=new Date().getFullYear();

function coverMarkup(book){
  if(book.classified){
    return '<button class="cover classified-cover" type="button" data-classified-artwork aria-label="Open the Classified Content Fina artwork"><img src="assets/classified-fina.png" alt="A veiled black silhouette surrounded by lavender flowers, crystals and crossed chains" loading="lazy"><span class="classified-view-hint" aria-hidden="true">VIEW SEALED ARTWORK</span></button>';
  }
  const tone=["rose","navy","sage"].includes(book.coverTone)?book.coverTone:"";
  return '<div class="cover '+tone+'"><span class="cover-moon">☾</span><div><div class="cover-title">'+escapeHTML(book.title)+'</div><div class="cover-subtitle">'+escapeHTML(book.coverLine||"A STORY BY AEVIELLE")+'</div></div></div>';
}
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){
  const q=searchInput.value.trim().toLowerCase();
  const visible=books.filter(book=>{
    const matchesFilter=activeFilter==="all"||book.genre===activeFilter;
    const haystack=[book.title,book.description,book.genre].join(" ").toLowerCase();
    return matchesFilter&&haystack.includes(q);
  });
  if(!visible.length){
    grid.innerHTML='<div class="empty-state"><strong>The shelves are quiet for now.</strong><span>No stories match this little search. Try another word or filter. ♡</span></div>';
    return;
  }
  grid.innerHTML=visible.map(book=>{
    const action=book.classified?'<span class="sealed-action">Access restricted <span aria-hidden="true">⌑</span></span>':'<a href="reader.html?book='+encodeURIComponent(book.id)+'">Open book ↗</a>';
    return '<article class="book-card'+(book.classified?' classified-card':'')+'">'+coverMarkup(book)+'<div class="book-meta"><span class="genre">'+escapeHTML(book.genre||"Other")+'</span><h3>'+escapeHTML(book.title)+'</h3><p>'+escapeHTML(book.description||"A story waiting to be discovered.")+'</p><div class="book-actions"><span>'+escapeHTML(book.status||"Available")+'</span>'+action+'</div></div></article>';
  }).join("");
  grid.querySelectorAll("[data-classified-artwork]").forEach(button=>button.addEventListener("click",()=>{
    const overlay=document.createElement("div");
    overlay.className="classified-lightbox";
    overlay.setAttribute("role","dialog");
    overlay.setAttribute("aria-modal","true");
    overlay.setAttribute("aria-label","Classified Content Fina artwork");
    overlay.innerHTML='<button class="classified-lightbox-close" type="button" aria-label="Close artwork">×</button><img src="assets/classified-fina.png" alt="A veiled black silhouette surrounded by lavender flowers, crystals and crossed chains">';
    document.body.appendChild(overlay);
    const close=()=>{overlay.remove();document.removeEventListener("keydown",onKey);};
    const onKey=e=>{if(e.key==="Escape")close();};
    overlay.addEventListener("click",e=>{if(e.target===overlay||e.target.closest(".classified-lightbox-close"))close();});
    document.addEventListener("keydown",onKey);
    overlay.querySelector(".classified-lightbox-close").focus();
  }));
}
filterButtons.forEach(button=>button.addEventListener("click",()=>{
  activeFilter=button.dataset.filter;
  filterButtons.forEach(item=>item.classList.toggle("active",item===button));
  render();
}));
searchInput.addEventListener("input",render);
fetch("data/books.json").then(response=>{if(!response.ok)throw new Error("catalog unavailable");return response.json();}).then(data=>{books=Array.isArray(data.books)?data.books:[];render();}).catch(()=>{
  grid.innerHTML='<div class="empty-state"><strong>The catalogue could not be opened.</strong><span>Please refresh the page in a moment. ♡</span></div>';
});
