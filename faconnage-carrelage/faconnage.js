(()=>{'use strict';
const profiles={bevel:{name:'Chanfrein à 45°',end:'Arête biseautée à 45°',label:'Chanfrein à 45°'},fine:{name:'Profil fin 5 mm',end:'Petit arrondi de finition',label:'Arrondi fin 5 mm'},round:{name:'Profil arrondi 10 mm',end:'Chant arrondi prononcé',label:'Arrondi 10 mm'}};
const stages=[{from:0,name:'Présentation du carreau',description:'Carreau brut — chant à façonner'},{from:.13,name:'Approche de la fraise',description:'La fraise diamantée se positionne sur le chant'},{from:.25,name:'Façonnage du chant',description:'La fraise avance et enlève progressivement la matière'},{from:.79,name:'Contrôle de la finition',description:'La meuleuse se relève pour contrôler le profil'},{from:.91,name:'Profil terminé',description:'Le chant façonné est entièrement visible'}];
let profile='bevel',raf=0;const $=id=>document.getElementById(id),clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
function render(){raf=0;const track=$('track'),rect=track.getBoundingClientRect(),range=track.offsetHeight-innerHeight,p=clamp(-rect.top/Math.max(1,range));$('fill').style.width=(p*100).toFixed(2)+'%';
const stageIndex=stages.reduce((i,step,j)=>p>=step.from?j:i,0);$('faconnage-counter').textContent=String(stageIndex+1).padStart(2,'0')+' / 05';$('faconnage-caption').textContent=stages[stageIndex].name;$('status').textContent=stages[stageIndex].description;
const cutting=clamp((p-.25)/.54),x=140+675*cutting;
const approach=ease((p-.13)/.12),retract=ease((p-.79)/.12),lift=255*(1-approach)+255*retract;
// Le bord inférieur du disque (y=253+52) touche exactement le chant supérieur (y=305).
$('tool').setAttribute('transform',`translate(${(x-79).toFixed(2)} ${(-lift).toFixed(2)})`);
$('wheel-spin').setAttribute('transform',`translate(79 253) rotate(${Math.round(p*3600)})`);
const active=p>.25&&p<.79;
$('particles').setAttribute('transform',`translate(${x.toFixed(2)} 305)`);
$('particles').setAttribute('opacity',active?String(.5+.4*Math.abs(Math.sin(cutting*60))):'0');
$('inspection').setAttribute('opacity',String(ease((p-.79)/.08)*(1-ease((p-.93)/.05))));
let face='',shadow='',highlight='',depth='',section='';
if(cutting>0){const v=x.toFixed(2),left=140;
if(profile==='bevel'){face=`M140 305H${v}V328H140Z`;shadow=`M140 324H${v}V333H140Z`;highlight=`M140 328H${v}`;depth=`M140 306H${v}`;section='M815 305L910 232L910 251L815 328Z'}
else if(profile==='fine'){face=`M140 305H${v}V315Q${v} 322 ${Math.max(left,x-9)} 322H140Z`;shadow=`M140 318H${v}V324H140Z`;highlight=`M140 322H${v}`;depth=`M140 308H${v}`;section='M815 305L910 232L910 241Q910 250 901 257L815 322Z'}
else{face=`M140 305H${v}V327Q${v} 350 ${Math.max(left,x-25)} 350H140Z`;shadow=`M140 339H${v}V354H140Z`;highlight=`M140 350H${v}`;depth=`M140 311H${v}`;section='M815 305L910 232L910 254Q910 276 889 292L815 350Z'}}
$('profile-face').setAttribute('d',face);$('profile-shadow').setAttribute('d',shadow);$('profile-highlight').setAttribute('d',highlight);$('profile-depth').setAttribute('d',depth);$('section-shape').setAttribute('d',section);
const reveal=ease((p-.91)/.07);$('section-reveal').setAttribute('opacity',String(reveal));$('profile-label').setAttribute('opacity',String(reveal));$('profile-label-text').textContent=profiles[profile].label;
$('result').textContent=p>=.91?profiles[profile].end:active?'Chant façonné : '+Math.round(cutting*100)+' %':stages[stageIndex].name;
}
function request(){if(!raf)raf=requestAnimationFrame(render)}
document.querySelectorAll('[data-profile]').forEach(button=>button.addEventListener('click',()=>{profile=button.dataset.profile;document.querySelectorAll('[data-profile]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});$('name').textContent=profiles[profile].name;const target=document.getElementById('track');window.scrollTo({top:target.getBoundingClientRect().top+window.scrollY,behavior:'smooth'});request()}));
addEventListener('scroll',request,{passive:true});addEventListener('resize',request);render();
})();