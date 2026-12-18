(() => {
  const header=document.querySelector(".site-header");
  const toggle=document.querySelector(".menu-toggle");
  const links=document.querySelector(".nav-links");
  const updateHeader=()=>header?.classList.toggle("scrolled",window.scrollY>18);
  updateHeader();window.addEventListener("scroll",updateHeader,{passive:true});
  toggle?.addEventListener("click",()=>{const open=links.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));});
  links?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{links.classList.remove("open");toggle?.setAttribute("aria-expanded","false");}));
  const canvas=document.getElementById("stardust"),ctx=canvas?.getContext("2d");
  if(canvas&&ctx&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    let stars=[];
    const resize=()=>{const dpr=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);stars=Array.from({length:Math.min(65,Math.floor(innerWidth/20))},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.25+.25,a:Math.random()*.45+.12,s:Math.random()*.12+.025,p:Math.random()*6}));};
    resize();addEventListener("resize",resize,{passive:true});
    let frame;const draw=()=>{ctx.clearRect(0,0,innerWidth,innerHeight);for(const s of stars){s.y-=s.s;s.p+=.012;if(s.y<0)s.y=innerHeight;ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fillStyle="rgba(205,226,239,"+(s.a*(.65+.35*Math.sin(s.p)))+")";ctx.fill();}frame=requestAnimationFrame(draw);};draw();
    document.addEventListener("visibilitychange",()=>{if(document.hidden)cancelAnimationFrame(frame);else draw();});
  }
  document.addEventListener("click",e=>{const target=e.target.closest("a,button");if(!target||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const mark=document.createElement("span");mark.className="sparkle";mark.textContent="✧";mark.style.left=e.clientX+"px";mark.style.top=e.clientY+"px";document.body.append(mark);setTimeout(()=>mark.remove(),1050);});
  const audio=document.getElementById("audio"),play=document.getElementById("playButton"),status=document.getElementById("trackStatus"),fill=document.getElementById("progressFill");
  play?.addEventListener("click",async()=>{if(!audio?.getAttribute("src")){status.textContent="No audio file is available yet.";return;}if(audio.paused){try{await audio.play();}catch{status.textContent="Unable to play the audio file.";}}else audio.pause();});
  audio?.addEventListener("play",()=>{play.textContent="Ⅱ";play.setAttribute("aria-label","Pause music");status.textContent="Now playing";});
  audio?.addEventListener("pause",()=>{play.textContent="▶";play.setAttribute("aria-label","Play music");if(!audio.ended)status.textContent="Paused";});
  audio?.addEventListener("ended",()=>{play.textContent="▶";status.textContent="Finished — play again?";fill.style.width="0%";});
  audio?.addEventListener("timeupdate",()=>{if(audio.duration)fill.style.width=(audio.currentTime/audio.duration*100)+"%";});
  const year=document.getElementById("year");if(year)year.textContent=new Date().getFullYear();
})();