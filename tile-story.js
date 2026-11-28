"use strict";
(() => {
  const section=document.querySelector(".tile-story");
  if(!section)return;
  const visual=section.querySelector(".tile-story-visual");
  const steps=[...section.querySelectorAll(".tile-story-step")];
  const caption=document.getElementById("tileStoryCaption");
  const counter=document.getElementById("tileStoryCounter");
  const progress=document.getElementById("tileStoryProgress");
  const labels=["L’ancien carrelage","Dépose au burineur","Préparation du support","Pose du nouveau carrelage","Jointoiement et nettoyage","Le sol terminé"];
  const layers={bare:section.querySelector(".tile-story-bare"),glue:section.querySelector(".tile-story-glue"),fresh:section.querySelector(".tile-story-new"),grout:section.querySelector(".tile-story-grout"),hammer:section.querySelector(".tile-story-hammer"),trowel:section.querySelector(".tile-story-trowel"),sponge:section.querySelector(".tile-story-sponge"),complete:section.querySelector(".tile-story-complete")};
  const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
  let scheduled=false;
  function update(){
    scheduled=false;
    const midpoint=window.innerHeight*.55;
    let active=0;
    for(let i=0;i<steps.length;i++){if(steps[i].getBoundingClientRect().top<=midpoint)active=i;}
    const current=steps[active];
    const rect=current.getBoundingClientRect();
    const phase=clamp((midpoint-rect.top)/Math.max(rect.height,1));
    const show=(el,opacity)=>{if(el)el.style.opacity=String(clamp(opacity));};
    visual.dataset.stage=String(active);
    show(layers.bare,clamp((active-1)*3+phase*3));
    show(layers.glue,clamp((active-3)*3+phase*3));
    show(layers.fresh,clamp((active-3)*2+phase*2));
    show(layers.grout,clamp((active-4)*3+phase*3));
    show(layers.hammer,active===1?1:0);
    if(layers.hammer)layers.hammer.style.translate=active===1?`${Math.round(Math.sin(phase*Math.PI*10)*7)}px ${Math.round(phase*14-7)}px`:"0 0";
    show(layers.trowel,active===3?1:0);
    if(layers.trowel)layers.trowel.style.translate=active===3?`${Math.round((phase-.5)*95)}px 0`:"0 0";
    show(layers.sponge,active===4?1:0);
    if(layers.sponge)layers.sponge.style.translate=active===4?`${Math.round((phase-.5)*95)}px 0`:"0 0";
    show(layers.complete,active===5?clamp(phase*3):0);
    steps.forEach((step,i)=>step.classList.toggle("is-active",i===active));
    if(caption)caption.textContent=labels[active];
    if(counter)counter.textContent=String(active+1).padStart(2,"0")+" / 06";
    if(progress)progress.style.width=((active+phase)/steps.length*100)+"%";
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update);}}
  addEventListener("scroll",schedule,{passive:true});
  addEventListener("resize",schedule,{passive:true});
  update();
})();
