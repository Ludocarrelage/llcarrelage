(()=>{'use strict';
const $=id=>document.getElementById(id),track=$('track');if(!track)return;
const clamp=n=>Math.max(0,Math.min(1,n));
const profiles={bevel:{name:'Chanfrein à 45°',end:'Arête biseautée à 45°',label:'Chanfrein à 45°',depth:13},fine:{name:'Profil fin 5 mm',end:'Petit arrondi de finition',label:'Arrondi fin 5 mm',depth:7},round:{name:'Profil arrondi 10 mm',end:'Chant arrondi prononcé',label:'Arrondi 10 mm',depth:17}};
let profile='bevel',raf=0;
function render(){raf=0;const rect=track.getBoundingClientRect(),distance=Math.max(1,track.offsetHeight-window.innerHeight),p=clamp(-rect.top/distance);$('fill').style.width=(p*100).toFixed(2)+'%';
const progress=clamp((p-.09)/.79);
// Bord diagonal du carreau : angle avant (433,425) vers angle arrière droit (899,205).
const x=433+466*progress,y=425-220*progress;
const lift=p<.09?175*(1-clamp(p/.09)):p>.88?175*clamp((p-.88)/.12):0;
// L'axe de la meuleuse suit exactement la pente du long chant (-25,3°).
// Calcul du point bas réel du disque après rotation de son groupe : centre tourné + rayon 45.
const angle=Math.atan2(205-425,899-433);
const centerX=94*Math.cos(angle)+45*Math.sin(angle);
const centerY=94*Math.sin(angle)-45*Math.cos(angle);
// Le disque touche le chant suivant sa normale, même quand l'outil est incliné.
const normalX=-Math.sin(angle),normalY=Math.cos(angle);
const contactLocalX=centerX+45*normalX;
const contactLocalY=centerY+45*normalY;
// Le disque conserve le même angle que l'arête, calculé sur les deux sommets réels.
$('tool-angle').setAttribute('transform',`rotate(${(angle*180/Math.PI).toFixed(4)} 0 0)`);
$('tool').setAttribute('transform',`translate(${(x-contactLocalX).toFixed(2)} ${(y-contactLocalY-lift).toFixed(2)})`);
$('wheel-spin').setAttribute('transform',`translate(94 -45) rotate(${(progress*3600).toFixed(1)})`);
const active=p>=.09&&p<=.88;
$('particles').setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)})`);$('particles').setAttribute('opacity',active&&progress>0&&progress<1?'.85':'0');
const depth=profiles[profile].depth,px=x.toFixed(2),py=y.toFixed(2),bottom=(y+depth).toFixed(2);
// Le profil progresse exactement derrière la fraise sur le long chant incliné.
let face='',shadow='',highlight='',detail='';
if(progress>0){
face=`M433 425L${px} ${py}L${px} ${bottom}L433 ${425+depth}Z`;
shadow=`M433 ${425+depth-3}L${px} ${(y+depth-3).toFixed(2)}L${px} ${bottom}L433 ${425+depth}Z`;
highlight=`M433 ${425+depth}L${px} ${bottom}`;
detail=profile==='bevel'?highlight:profile==='fine'?`M433 427L${px} ${(y+2).toFixed(2)}`:`M433 432L${px} ${(y+7).toFixed(2)}`;
}
$('profile-face').setAttribute('d',face);$('profile-shadow').setAttribute('d',shadow);$('profile-highlight').setAttribute('d',highlight);$('profile-depth').setAttribute('d',detail);
$('section-shape').setAttribute('d',`M899 205L899 ${205+depth}`);
const reveal=p>.94?'1':'0';$('section-reveal').setAttribute('opacity',reveal);$('profile-label').setAttribute('opacity',reveal);$('profile-label-text').textContent=profiles[profile].label;
$('inspection').setAttribute('opacity',p>.88&&p<.94?'1':'0');
const stage=p<.09?0:p<.17?1:p<.82?2:p<.94?3:4;
const names=['Présentation du carreau','Contact de la fraise','Façonnage du chant','Contrôle de la finition','Profil terminé'];
$('faconnage-counter').textContent=String(stage+1).padStart(2,'0')+' / 05';$('faconnage-caption').textContent=names[stage];
$('status').textContent=stage===2?'La meuleuse suit le chant diagonal au rythme de votre défilement':names[stage];
$('result').textContent=p>.94?profiles[profile].end:'Façonnage : '+Math.round(progress*100)+' %';
}
function request(){if(!raf)raf=requestAnimationFrame(render)}
document.querySelectorAll('[data-profile]').forEach(button=>button.addEventListener('click',()=>{profile=button.dataset.profile;document.querySelectorAll('[data-profile]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});$('name').textContent=profiles[profile].name;request()}));
const comparison=$('faconnage-compare');
if(comparison){const updateComparison=()=>{const v=Number(comparison.value),x=640*v/100;$('compare-mask-rect').setAttribute('width',x.toFixed(1));$('compare-divider').setAttribute('x1',x);$('compare-divider').setAttribute('x2',x);$('compare-handle').setAttribute('cx',x);$('compare-handle-arrows').setAttribute('transform',`translate(${x-320} 0)`);$('faconnage-compare-value').textContent=v+' %';const d=profile==='bevel'?'M263 260L582 140':profile==='fine'?'M263 254Q270 254 276 249L582 134':'M263 263Q276 262 283 251L582 137';$('compare-profile').setAttribute('d',d)};comparison.addEventListener('input',updateComparison);document.querySelectorAll('[data-profile]').forEach(button=>button.addEventListener('click',updateComparison));updateComparison()}
addEventListener('scroll',request,{passive:true});addEventListener('resize',request);addEventListener('pageshow',request);render();
})();