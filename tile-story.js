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
  const layers={bare:section.querySelector(".tile-story-bare"),glue:section.querySelector(".tile-story-glue"),fresh:section.querySelector(".tile-story-new"),grout:section.querySelector(".tile-story-grout"),hammer:section.querySelector(".tile-story-hammer"),level:section.querySelector(".tile-story-level"),trowel:section.querySelector(".tile-story-trowel"),sponge:section.querySelector(".tile-story-sponge"),complete:section.querySelector(".tile-story-complete")};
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
  // Pose synchronisée au scroll : le peigne dépose de véritables sillons,
  // puis les carreaux descendent un par un sur le lit de colle.
  const bed=section.querySelector(".tile-story-adhesive-bed");
  const laid=section.querySelector(".tile-story-laid-tiles");
  const joints=section.querySelector(".tile-story-joints");
  const glueStrips=[],newTiles=[],jointLines=[];
  const tileWidth=128,tileHeight=80;
  if(bed&&laid&&joints){
    // Quatre passes verticales du haut vers le bas, sans changer de sens.
    for(let col=0;col<4;col++){
      const x=64+col*tileWidth;
      const strip=make("g",{},bed);
      make("rect",{x,y:58,width:tileWidth,height:320,fill:"#a9a59b"},strip);
      for(let ridge=x+7;ridge<x+tileWidth;ridge+=12){
        make("path",{d:"M"+ridge+" 58 V378",stroke:"#eae5da","stroke-width":6,"stroke-linecap":"butt"},strip);
        make("path",{d:"M"+(ridge+3)+" 58 V378",stroke:"#66645e","stroke-width":3,opacity:.75},strip);
      }
      glueStrips.push(strip);
    }
    for(let row=0;row<4;row++){
      const y=58+row*tileHeight;
      for(let col=0;col<4;col++){
        const x=64+col*tileWidth;
        const group=make("g",{},laid);
        make("rect",{x:x+2,y:y+2,width:tileWidth-4,height:tileHeight-4,rx:1,fill:(row+col)%3===0?"#d0d0cb":"#dddcd5",stroke:"#b7b7b0","stroke-width":1.5},group);
        make("path",{d:"M"+(x+18)+" "+(y+19)+" l42 -6 m19 46 l29 -9",stroke:"#c2c1bb","stroke-width":1.5,fill:"none",opacity:.75},group);
        group.style.opacity="0";
        newTiles.push({group,row,col,x,y});
      }
    }
    for(let row=0;row<4;row++)for(let col=0;col<4;col++){
      const x=64+col*tileWidth,y=58+row*tileHeight;
      const line=make("rect",{x:x+1,y:y+1,width:tileWidth-2,height:tileHeight-2,fill:"none",stroke:"#f5f0e9","stroke-width":4},joints);
      jointLines.push(line);
    }
  }
  function renderInstallation(value){
    const p=clamp(value);
    // 0–45 % : les dents du peigne avancent du haut vers le bas,
    // révélant derrière elles les sillons du mortier-colle.
    // 45–100 % : les carreaux se posent dans le même ordre, en laissant les sillons visibles devant.
    const glueProgress=clamp(p/.45);
    const placementProgress=clamp((p-.45)/.55);
    glueStrips.forEach((strip,i)=>{
      const local=clamp(glueProgress*4-i);
      strip.style.opacity=String(local>0?1:0);

      const clipHeight=(320*local).toFixed(2);
      // Un masque SVG indépendant révèle progressivement les stries sous le peigne.
      const mask=strip._mask;
      if(mask)mask.setAttribute("height",clipHeight);
    });
    newTiles.forEach((tile,i)=>{
      const local=clamp(placementProgress*newTiles.length-i);
      tile.group.style.opacity=String(local===0?0:1);
      tile.group.setAttribute("transform","translate(0 "+(-24*(1-local)).toFixed(2)+")");
    });
    if(layers.trowel){
      if(p<.45){
        const position=Math.min(glueProgress*4,3.999999);
        const row=Math.floor(position);
        const fraction=position-row;
        // X stays fixed throughout each pass; only Y increases as the user scrolls.
        layers.trowel.setAttribute("transform","translate("+(64+row*128+64)+" "+(58+fraction*320)+")");
      }else{
        layers.trowel.setAttribute("transform","translate(610 390)");
      }
      layers.trowel.style.translate="0 0";
      layers.trowel.style.transform="none";
      layers.trowel.style.opacity=String(p<.45?1:0);
    }
  }
  // clipPath local à chaque bande pour que la colle ne précède jamais le peigne
  const defs=section.querySelector(".tile-story-scene defs");
  glueStrips.forEach((strip,i)=>{
    const clip=make("clipPath",{id:"tile-glue-clip-"+i},defs);
    make("rect",{class:"tile-story-glue-mask",x:64+i*128,y:58,width:128,height:0},clip);
    strip.setAttribute("clip-path","url(#tile-glue-clip-"+i+")");
    strip.appendChild(make("rect",{x:64+i*128,y:58,width:128,height:320,fill:"transparent"},strip));
    strip._mask=clip.querySelector("rect");
  });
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
    renderInstallation(active<3?0:active===3?phase:1);
    jointLines.forEach(line=>line.style.opacity=String(active<4?0:active===4?clamp(phase*3):1));
    show(layers.hammer,active===1?1:0);
    // Le niveau se pose progressivement, puis la bulle se centre entre les repères.
    if(layers.level){
      const p=clamp(active===2?phase:0);
      show(layers.level,active===2?clamp(p*6):0);
      const arrival=clamp(p/.35);
      const y=215-95*(1-arrival);
      const angle=(1-arrival)*-7;
      layers.level.setAttribute("transform","translate(320 "+y.toFixed(1)+") rotate("+angle.toFixed(1)+")");
      const bubble=layers.level.querySelector(".tile-story-level-bubble");
      if(bubble)bubble.setAttribute("transform","translate("+((1-clamp((p-.35)/.45))*-13).toFixed(1)+" 0)");
    }


    if(active!==3)show(layers.trowel,0);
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
