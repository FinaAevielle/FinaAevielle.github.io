const grid=document.getElementById("bookGrid");
const searchInput=document.getElementById("searchInput");
const filterButtons=[...document.querySelectorAll(".filter-chip")];
let books=[];
let activeFilter="all";
document.getElementById("year").textContent=new Date().getFullYear();

function coverMarkup(book){
  if(book.classified){
    return '<div class="cover classified-cover" aria-label="Classified Content Fina — sealed artwork"><img src="assets/classified-fina.png" alt="A deliberately blurred, sealed artwork teaser" loading="lazy"><span class="classified-stamp">CLASSIFIED CONTENT : FINA</span></div>';
  }
  if(book.coverStyle==="little-things"){
    return '<div class="cover little-things-cover" role="img" aria-label="The Little Things We Keep book cover"><span class="ltc-stars" aria-hidden="true">✦　·　☾　·　✧</span><span class="ltc-library-mark" aria-hidden="true">✧ AEVIELLE LIBRARY ✧</span><div class="ltc-art" aria-hidden="true"><span class="ltc-orbit"></span><span class="ltc-moon">☾</span><span class="ltc-glow"></span><span class="ltc-figure figure-one"></span><span class="ltc-figure figure-two"></span><span class="ltc-figure figure-three"></span><span class="ltc-figure figure-four"></span><span class="ltc-shelf"></span></div><span class="ltc-title">The Little<br><em>Things</em> We Keep</span><span class="ltc-byline">A STORY BY AEVIELLE</span><span class="ltc-bottom-star">✧　☾　✧</span></div>';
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
