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
  // Chaque carreau est un élément SVG indépendant : le burineur le fracture
  // puis le retire au rythme exact du défilement (réversible).
  const ns="http://www.w3.org/2000/svg";
  const oldTiles=section.querySelector(".tile-story-old-tiles");
  const debris=section.querySelector(".tile-story-debris");
  const hammer=layers.hammer;
  const tiles=[];
  const shards=[];
  const columns=8,rows=5,size=64;
  const make=(tag,attrs,parent)=>{
    const node=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,String(value));
    parent.appendChild(node);
    return node;
  };
  if(oldTiles&&debris){
    for(let row=0;row<rows;row++){
      for(let col=0;col<columns;col++){
        const index=row*columns+(row%2===0?col:columns-1-col);
        const x=64+col*size,y=58+row*size;
        const group=make("g",{"data-tile-index":index},oldTiles);
        make("rect",{x:x+2,y:y+2,width:60,height:60,fill:((row+col)%3===0?"#ae9983":"#baa58f"),stroke:"#84776b","stroke-width":3},group);
        make("path",{d:"M"+(x+10)+" "+(y+11)+" l23 17 -8 19 m16 -34 l12 8",fill:"none",stroke:"#8d7b6c","stroke-width":1.5},group);
        const pieces=[];
        for(let k=0;k<4;k++){
          const angle=(k*90+index*17)*Math.PI/180;
          const px=x+32,py=y+32;
          const piece=make("path",{d:"M"+px+" "+py+" l"+(Math.cos(angle)*14).toFixed(1)+" "+(Math.sin(angle)*14).toFixed(1)+" l"+(Math.cos(angle+1.4)*12).toFixed(1)+" "+(Math.sin(angle+1.4)*12).toFixed(1)+" Z",fill:k%2?"#a18c78":"#d3bda5",stroke:"#7f6d5f","stroke-width":1.2},debris);
          pieces.push({node:piece,dx:Math.cos(angle)*25,dy:Math.sin(angle)*25});
        }
        tiles.push({index,x,y,group,pieces});
      }
    }
    tiles.sort((a,b)=>a.index-b.index);
  }
  const impact=make("g",{"class":"tile-story-impact"},debris);
  for(let k=0;k<9;k++){
    const angle=k*Math.PI*2/9;
    make("path",{d:"M0 0 L"+(Math.cos(angle)*17).toFixed(1)+" "+(Math.sin(angle)*17).toFixed(1),stroke:k%2?"#f7d9a1":"#fff7e6","stroke-width":2.5,"stroke-linecap":"round"},impact);
  }
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  function renderRemoval(value){
    const amount=clamp(value)*tiles.length;
    const current=Math.min(tiles.length-1,Math.floor(amount));
    for(const tile of tiles){
      const local=clamp(amount-tile.index);
      tile.group.style.opacity=String(1-clamp(local*3));
      tile.group.setAttribute("transform","translate(0 "+(-local*10).toFixed(1)+")");
      tile.pieces.forEach(({node,dx,dy})=>{
        const visibility=local>0&&local<1&&!reduced.matches?Math.sin(local*Math.PI):0;
        node.style.opacity=String(visibility);
        node.setAttribute("transform","translate("+((dx*local).toFixed(1))+" "+((dy*local-16*local).toFixed(1))+")");
      });
    }
    if(hammer){
      const tile=tiles[current];
      if(tile){
        // Pointe du burin au centre du carreau en cours de dépose.
        const x=tile.x+32+51,y=tile.y+32-95;
        hammer.setAttribute("transform","translate("+x+" "+y+") rotate(28)");
        hammer.style.translate="0 "+(reduced.matches?0:Math.sin(amount*Math.PI*4)*6).toFixed(1)+"px";
        impact.setAttribute("transform","translate("+(tile.x+32)+" "+(tile.y+32)+")");
        impact.style.opacity=String(!reduced.matches&&value>0&&value<1?Math.max(0,1-Math.abs(amount-Math.round(amount))*2):0);
      }
    }
  }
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
    show(layers.bare,0);
    renderRemoval(active<1?0:active===1?phase:1);
    show(layers.glue,clamp((active-3)*3+phase*3));
    show(layers.fresh,clamp((active-3)*2+phase*2));
    show(layers.grout,clamp((active-4)*3+phase*3));
    show(layers.hammer,active===1?1:0);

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
