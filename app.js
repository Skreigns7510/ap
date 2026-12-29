const S=SITE,$=s=>document.querySelector(s),all=s=>document.querySelectorAll(s),calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
all("[data-s]").forEach(e=>e.textContent=S[e.dataset.s]); document.title=S.name+" | Interior design";
all(".wa").forEach(a=>{a.href="https://wa.me/"+S.whatsapp;a.target="_blank";a.rel="noopener"});
$("#email").textContent=S.email;$("#email").href="mailto:"+S.email;$("#insta").href=S.instagram;
$("#h1").innerHTML=S.headline.split(" ").map(w=>`<span class="word">${w}</span>`).join(" ");
$("#media").innerHTML=S.heroVideo&&!calm?`<video src="${S.heroVideo}" poster="${S.heroImage}" autoplay muted loop playsinline></video>`:`<img src="${S.heroImage}" alt="">`;
$("#portrait").src=S.portrait;
$("#expertise").innerHTML=S.expertise.map(x=>`<li>${x}</li>`).join("");
$("#stats").innerHTML=S.stats.map(([n,l])=>`<p><b data-n="${n}">${n}</b>${l}</p>`).join("");
$("#timeline").innerHTML=S.timeline.map(([y,t,d])=>`<li><h3>${y}</h3><div><h3>${t}</h3><p>${d}</p></div></li>`).join("");
$("#services").innerHTML=S.services.map((n,i)=>{const p=PROJECTS[i%PROJECTS.length];const src=(/plan|elevation|detail/i.test(n)?p.plans[0]:p.renders[0])||p.cover;return `<figure><img loading="lazy" src="${src}" alt="${n}"><figcaption>${n}</figcaption></figure>`}).join("");
const soft=S.software.map(([n,l])=>`<span>${l?`<img src="${l}" alt="">`:""}</span>`).join("");$("#soft").innerHTML=soft+soft;

function grid(cat){
  $("#grid").innerHTML=PROJECTS.map((p,i)=>cat&&p.category!==cat?"":`<button class="card" data-i="${i}"><div class="frame"><img loading="lazy" src="${p.cover}" alt="${p.name}"></div><h3>${p.name}</h3><small>${p.category}, ${p.location}, ${p.year}. ${p.status}</small><span>${p.description}</span></button>`).join("");
  if(window.gsap&&!calm){gsap.from(".card",{y:50,opacity:0,stagger:.1,duration:.9,clearProps:"all",scrollTrigger:{trigger:"#grid",start:"top 85%"}})}
}
$("#filters").innerHTML=["All",...new Set(PROJECTS.map(p=>p.category))].map((c,i)=>`<button class="${i?"":"on"}">${c}</button>`).join("");
$("#filters").onclick=e=>{const b=e.target.closest("button");if(!b)return;all("#filters button").forEach(x=>x.classList.toggle("on",x===b));grid(b.textContent==="All"?"":b.textContent)};
grid("");
$("#grid").onclick=e=>{const c=e.target.closest(".card");if(c)location.hash="project-"+c.dataset.i};

const G=[["photos","Completed photographs","photos"],["renders","3D renders","slider"],["plans","2D floor plans","draw"],["elevations","Architectural elevations","draw"],["furniture","Furniture elevations","draw"],["ceiling","Ceiling plans","draw"],["technical","Technical drawings","draw"],["materials","Material and texture boards","masonry"]];
function show(){
  const m=location.hash.match(/^#project-(\d+)$/),d=$("#detail"),i=m?+m[1]:-1,p=PROJECTS[i];
  if(!p){if(d.open)d.close();return}
  const n=PROJECTS.length,sec=(t,c,h)=>`<div class="g ${c}"><h2>${t}</h2>${h}</div>`;
  d.innerHTML=`<div class="bar"><a href="#projects">Close project</a><span>${p.status}</span></div><img class="cover" src="${p.cover}" alt="${p.name}">
  <div class="g"><h2>${p.name}</h2><p>${p.description}</p><div class="facts">${[["Location",p.location],["Type",p.category],["Area",p.area],["Year",p.year]].map(([k,v])=>`<p><small>${k}</small><br>${v}</p>`).join("")}</div><h3>Design concept</h3><p>${p.concept}</p></div>`
  +G.map(([k,t,c])=>p[k]?.length?sec(t,c==="draw"?"draw":"",`<div class="${c}">${p[k].map(s=>`<img loading="lazy" src="${s}" alt="${t}: ${p.name}">`).join("")}</div>`):"").join("")
  +(p.videos?.length?sec("Walkthrough","",p.videos.map(v=>`<video src="${v}" controls muted playsinline preload="metadata"></video>`).join("")):"")
  +(p.beforeAfter?.length?sec("Before and after","",p.beforeAfter.map(b=>`<div class="ba"><img loading="lazy" src="${b.before}" alt="Before"><img loading="lazy" src="${b.after}" alt="After"><input type="range" value="50" aria-label="Compare: before on the left, after on the right"></div>`).join("")):"")
  +`<div class="bar"><a href="#project-${(i+n-1)%n}">Previous: ${PROJECTS[(i+n-1)%n].name}</a><a href="#project-${(i+1)%n}">Next: ${PROJECTS[(i+1)%n].name}</a></div>`;
  if(!d.open)d.showModal();d.scrollTop=0;
}
addEventListener("hashchange",show);show();
$("#detail").addEventListener("close",()=>{if(location.hash.startsWith("#project-"))location.hash="projects"});
$("#detail").oninput=e=>{e.target.previousElementSibling.style.clipPath=`inset(0 0 0 ${e.target.value}%)`};
$("#detail").onclick=e=>{if(e.target.matches(".g img")&&!e.target.closest(".ba")){$("#zoom img").src=e.target.src;$("#zoom").showModal()}};
$("#zoom").onclick=()=>$("#zoom").close();
$("#menu").onclick=()=>$("#menu").setAttribute("aria-expanded",$("#nav").classList.toggle("open"));
$("#nav nav").onclick=()=>$("#nav").classList.remove("open");
addEventListener("scroll",()=>{$("#nav").classList.toggle("solid",scrollY>60);let on="home";all("main section[id]").forEach(s=>{if(s.getBoundingClientRect().top<innerHeight/2)on=s.id});all("nav a").forEach(a=>a.classList.toggle("on",a.hash==="#"+on))},{passive:true});
if(window.gsap&&!calm){
  gsap.registerPlugin(ScrollTrigger);
  gsap.from(".word",{yPercent:80,opacity:0,stagger:.12,duration:1.2,ease:"power3.out"});
  gsap.to("#media",{yPercent:15,ease:"none",scrollTrigger:{trigger:"#home",start:"top top",end:"bottom top",scrub:true}});
  gsap.utils.toArray("h2:not(dialog h2)").forEach(h=>gsap.from(h,{y:40,opacity:0,duration:1,scrollTrigger:{trigger:h,start:"top 88%"}}));
 all("[data-n]").forEach(e=>{let c={v:0};gsap.to(c,{v:+e.dataset.n,duration:2,ease:"power2.out",snap:{v:1},onUpdate:()=>e.textContent=Math.round(c.v)+"+",scrollTrigger:{trigger:e,start:"top 90%",once:true}})});
}
