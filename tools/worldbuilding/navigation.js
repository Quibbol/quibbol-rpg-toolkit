function setFloatingNav(open){
  const panel=document.getElementById("floatingNav");
  const button=document.getElementById("floatingNavButton");
  if(!panel || !button) return;
  panel.classList.toggle("open",Boolean(open));
  button.textContent=open ? "×" : "☰";
  button.title=open ? "Cerrar índice" : "Abrir índice";
  button.setAttribute("aria-label",button.title);
}

function toggleFloatingNav(){
  const panel=document.getElementById("floatingNav");
  if(!panel) return;
  setFloatingNav(!panel.classList.contains("open"));
}


function getNavigationOffset(){
  const selectors=[
    "header",
    ".app-header",
    ".topbar",
    ".top-bar",
    ".sticky-header",
    "[data-app-header]"
  ];

  let navigationOffset=16;
  let headerBottom=0;

  selectors.forEach(selector=>{
    document.querySelectorAll(selector).forEach(element=>{
      const style=getComputedStyle(element);
      const rect=element.getBoundingClientRect();
      const isVisible=style.display!=="none" && style.visibility!=="hidden" && rect.height>0;
      const isRelevant=style.position==="fixed" || style.position==="sticky" || selector==="header";

      if(isVisible && isRelevant){
        navigationOffset=Math.max(navigationOffset,Math.ceil(rect.height)+16);

        if(rect.bottom>0 && rect.top<=0){
          headerBottom=Math.max(headerBottom,Math.ceil(rect.bottom));
        }else if(style.position==="fixed" || style.position==="sticky"){
          headerBottom=Math.max(headerBottom,Math.ceil(rect.bottom));
        }
      }
    });
  });

  const buttonTop=Math.max(14,headerBottom+12);
  const panelTop=buttonTop+58;

  document.documentElement.style.setProperty("--nav-scroll-offset",`${navigationOffset}px`);
  document.documentElement.style.setProperty("--floating-nav-button-top",`${buttonTop}px`);
  document.documentElement.style.setProperty("--floating-nav-panel-top",`${panelTop}px`);

  return navigationOffset;
}

function navigateTo(targetId){
  const target=document.getElementById(targetId);
  if(!target) return;

  const offset=getNavigationOffset();
  const targetTop=target.getBoundingClientRect().top + window.scrollY - offset;

  window.scrollTo({
    top:Math.max(0,targetTop),
    behavior:"smooth"
  });
}

function floatingNavItem(targetId,label,sub=false){
  return `
    <button type="button"
      class="floating-nav-link ${sub ? "sub" : ""}"
      data-nav-target="${escapeAttr(targetId)}"
      onclick="navigateTo('${escapeAttr(targetId)}')">
      <span class="floating-nav-dot"></span>
      <span>${escapeHtml(label)}</span>
    </button>
  `;
}

function renderFloatingNav(){
  const container=document.getElementById("floatingNavContent");
  if(!container) return;

  const events=(state.events || []).map(ev=>
    floatingNavItem(`event-${ev.id}`,ev.name || "Evento sin título")
  ).join("");

  const regions=(state.regions || []).map(region=>
    floatingNavItem(`region-${region.id}`,region.name || "Región sin nombre")
  ).join("");


  container.innerHTML=`
    <div class="floating-nav-group">
      <div class="floating-nav-label">Secciones</div>
      ${floatingNavItem("section-events","Grandes eventos")}
      ${floatingNavItem("section-regions","Estado de las regiones")}
      ${floatingNavItem("section-calendar","Calendario")}

    </div>
    <div class="floating-nav-group">
      <div class="floating-nav-label">Eventos</div>
      ${events || '<div class="floating-nav-empty">No hay eventos.</div>'}
    </div>
    <div class="floating-nav-group">
      <div class="floating-nav-label">Regiones</div>
      ${regions || '<div class="floating-nav-empty">No hay regiones.</div>'}
    </div>
  `;
  updateFloatingNavActive();
}

function updateFloatingNavActive(){
  const links=[...document.querySelectorAll("[data-nav-target]")];
  const activationLine=getNavigationOffset()+8;
  let active=null;
  let best=-Infinity;

  links.forEach(link=>{
    const target=document.getElementById(link.dataset.navTarget);
    if(!target) return;
    const top=target.getBoundingClientRect().top;
    if(top<=activationLine && top>best){
      best=top;
      active=link;
    }
  });

  if(!active){
    active=links.find(link=>{
      const target=document.getElementById(link.dataset.navTarget);
      return target && target.getBoundingClientRect().top>=0;
    }) || null;
  }

  links.forEach(link=>link.classList.toggle("active",link===active));
}

let floatingNavFrame=0;
window.addEventListener("scroll",()=>{
  cancelAnimationFrame(floatingNavFrame);
  floatingNavFrame=requestAnimationFrame(updateFloatingNavActive);
},{passive:true});

window.addEventListener("resize",()=>{
  getNavigationOffset();
  updateFloatingNavActive();
},{passive:true});

window.addEventListener("load",()=>{
  getNavigationOffset();
  updateFloatingNavActive();
});

document.addEventListener("click",(event)=>{
  const panel=document.getElementById("floatingNav");
  const button=document.getElementById("floatingNavButton");
  if(!panel || !button || !panel.classList.contains("open")) return;

  const clickedInsidePanel=panel.contains(event.target);
  const clickedToggle=button.contains(event.target);

  if(!clickedInsidePanel && !clickedToggle){
    setFloatingNav(false);
  }
});
