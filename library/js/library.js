const grid=document.getElementById("bookGrid");
const searchInput=document.getElementById("searchInput");
const filterButtons=[...document.querySelectorAll(".filter-chip")];
let books=[];
let activeFilter="all";
document.getElementById("year").textContent=new Date().getFullYear();

function coverMarkup(book){
  if(book.classified){
    return '<div class="cover classified-cover" role="img" aria-label="Black silhouette of veiled Fina behind crossed chains"><div class="classified-blur" aria-hidden="true"><span>THE LITTLE THINGS WE KEEP</span><span>PRIVATE RECORDS · RESTRICTED</span><span>ARCHIVE 01</span></div><div class="classified-portrait" aria-hidden="true"><svg viewBox="0 0 220 250" focusable="false"><path class="portrait-hair" d="M48 235C25 196 22 145 34 93 42 48 69 17 111 14c52-4 83 37 82 91-1 47-6 85-29 130l-20-10H66z"/><path class="portrait-veil" d="M37 67C51 26 84 8 117 12c47 5 72 38 75 83l-18 11c-14-31-36-49-63-53-23-4-46 5-64 26z"/><path class="portrait-face" d="M70 71c11-20 29-30 48-29 28 2 45 22 44 48-1 29-17 51-40 54-20 2-39-15-47-36-5-13-9-25-5-37z"/><path class="portrait-body" d="M35 250c3-48 21-77 52-89l27-9 27 9c32 12 49 41 52 89z"/><path class="portrait-lace" d="M31 72c30-39 68-53 111-40 23 7 39 23 52 47l-12 10c-18-28-38-42-65-43-29-1-53 13-75 39z"/></svg><span class="portrait-lily">✿</span><span class="portrait-gem">◇</span></div><span class="classified-chain classified-chain-one" aria-hidden="true"></span><span class="classified-chain classified-chain-two" aria-hidden="true"></span><div class="classified-stamp">CLASSIFIED CONTENT : FINA</div><span class="classified-corner">SEALED FILE</span></div>';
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
