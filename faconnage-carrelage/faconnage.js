(()=>{'use strict';
const profiles={bevel:{name:'Chanfrein à 45°',end:'Arête biseautée à 45°',label:'Chanfrein à 45°'},fine:{name:'Profil fin 5 mm',end:'Petit arrondi de finition',label:'Arrondi fin 5 mm'},round:{name:'Profil arrondi 10 mm',end:'Chant arrondi prononcé',label:'Arrondi 10 mm'}};
let profile='bevel',raf=0;const $=id=>document.getElementById(id);
function render(){raf=0;const track=$('track'),rect=track.getBoundingClientRect(),range=track.offsetHeight-innerHeight,p=Math.max(0,Math.min(1,-rect.top/Math.max(1,range)));
$('fill').style.width=(p*100)+'%';
const t=Math.max(0,Math.min(1,(p-.13)/.63)),x=140+675*t;
const enter=Math.max(0,Math.min(1,(p-.065)/.065)),exit=Math.max(0,Math.min(1,(p-.76)/.12));
const lift=260*(1-enter)+260*exit;
// Le disque est centré à x, y=253 ; son rayon de 52 px touche le chant en y=305.
$('tool').setAttribute('transform',`translate(${(x-79).toFixed(1)} ${(-lift).toFixed(1)})`);
$('wheel-spin').setAttribute('transform',`translate(79 253) rotate(${Math.round(p*3000)})`);
const cutting=p>=.13&&p<.76;
$('particles').setAttribute('transform',`translate(${x.toFixed(1)} 305)`);
$('particles').setAttribute('opacity',cutting?'.9':'0');
// Une zone usinée de gauche à droite révèle le V du chanfrein ou la courbe de l'arrondi sur la FACE VISIBLE du chant.
let face='',shadow='',highlight='',depth='',section='';
if(t>0){const v=x.toFixed(1);
if(profile==='bevel'){
face=`M140 305H${v}V328H140Z`;shadow=`M140 324H${v}V333H140Z`;highlight=`M140 328H${v}`;depth=`M140 306H${v}`;
section='M815 305L910 232L910 251L815 328Z';
}else if(profile==='fine'){
face=`M140 305H${v}V315Q${v} 322 ${Math.max(140,x-9)} 322H140Z`;shadow=`M140 318H${v}V324H140Z`;highlight=`M140 322H${v}`;depth=`M140 308H${v}`;
section='M815 305L910 232L910 241Q910 250 901 257L815 322Z';
}else{
face=`M140 305H${v}V327Q${v} 350 ${Math.max(140,x-25)} 350H140Z`;shadow=`M140 339H${v}V354H140Z`;highlight=`M140 350H${v}`;depth=`M140 311H${v}`;
section='M815 305L910 232L910 254Q910 276 889 292L815 350Z';
}}
$('profile-face').setAttribute('d',face);$('profile-shadow').setAttribute('d',shadow);$('profile-highlight').setAttribute('d',highlight);$('profile-depth').setAttribute('d',depth);
$('section-shape').setAttribute('d',section);$('section-reveal').setAttribute('opacity',p>.87?'1':'0');
$('profile-label').setAttribute('opacity',p>.87?'1':'0');$('profile-label-text').textContent=profiles[profile].label;
$('status').textContent=p<.13?'Carreau de trois-quarts face — approche du chant':p<.76?'La fraise avance : le profil apparaît sur le chant visible':p<.88?'La meuleuse se relève pour dévoiler la finition':'Profil terminé — vue sur le chant et la section';
$('result').textContent=p>.88?profiles[profile].end:'Progression : '+Math.round(p*100)+' %';
}
function request(){if(!raf)raf=requestAnimationFrame(render)}
document.querySelectorAll('[data-profile]').forEach(b=>b.addEventListener('click',()=>{profile=b.dataset.profile;document.querySelectorAll('[data-profile]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});$('name').textContent=profiles[profile].name;window.scrollTo({top:document.getElementById('track').offsetTop,behavior:'smooth'});request()}));
addEventListener('scroll',request,{passive:true});addEventListener('resize',request);render();
})();