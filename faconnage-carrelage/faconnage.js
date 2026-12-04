(()=>{'use strict';
const $=id=>document.getElementById(id);
const track=$('track'),tool=$('tool'),wheel=$('wheel-spin'),particles=$('particles'),fill=$('fill');
if(!track||!tool||!wheel||!particles||!fill)return;
const clamp=n=>Math.max(0,Math.min(1,n));
const profiles={bevel:{name:'Chanfrein à 45°',end:'Arête biseautée à 45°',label:'Chanfrein à 45°'},fine:{name:'Profil fin 5 mm',end:'Petit arrondi de finition',label:'Arrondi fin 5 mm'},round:{name:'Profil arrondi 10 mm',end:'Chant arrondi prononcé',label:'Arrondi 10 mm'}};
const steps=[['Présentation du carreau','Le chant du carreau est visible'],['Contact de la fraise','Le disque diamanté touche le bord'],['Façonnage en cours','La meuleuse avance avec votre défilement'],['Finition du chant','La meuleuse termine son passage'],['Résultat final','Le profil usiné est visible']];
let profile='bevel',raf=0;
function render(){
raf=0;
// La section est fixe pendant le défilement; chaque pixel de scroll déplace la fraise.
const rect=track.getBoundingClientRect();
const distance=Math.max(1,track.offsetHeight-window.innerHeight);
const p=clamp(-rect.top/distance);
fill.style.width=(p*100).toFixed(2)+'%';
// Déplacement linéaire : pas de pause ou de mouvement autonome.
const cut=clamp((p-.08)/.82);
const x=140+675*cut;
// Projection du bord avant après rotation de -12 degrés autour de (500,320).
const radians=-12*Math.PI/180;
const contactX=500+Math.cos(radians)*(x-500)-Math.sin(radians)*(305-320);
const contactY=320+Math.sin(radians)*(x-500)+Math.cos(radians)*(305-320);
const atStart=p<.08,atEnd=p>.90;
// Le disque est tangent au chant dès le début du passage et le reste jusqu'au bout.
// Centre du disque (x,253), rayon 52 : bord inférieur exactement à y=305.
const lift=atStart?160*(1-clamp(p/.08)):atEnd?160*clamp((p-.90)/.10):0;
tool.setAttribute('transform',`translate(${(contactX-79).toFixed(2)} ${(contactY-305-lift).toFixed(2)})`);
wheel.setAttribute('transform',`translate(79 253) rotate(${(cut*2600).toFixed(1)})`);
const touching=p>=.08&&p<=.90;
particles.setAttribute('transform',`translate(${contactX.toFixed(2)} ${contactY.toFixed(2)})`);
particles.setAttribute('opacity',touching&&cut>0&&cut<1?'.9':'0');
const stage=p<.08?0:p<.15?1:p<.78?2:p<.92?3:4;
$('faconnage-counter').textContent=String(stage+1).padStart(2,'0')+' / 05';
$('faconnage-caption').textContent=steps[stage][0];
$('status').textContent=steps[stage][1];
let face='',shadow='',highlight='',depth='',section='';
if(cut>0){
const v=x.toFixed(2);
if(profile==='bevel'){face=`M140 305H${v}V328H140Z`;shadow=`M140 324H${v}V333H140Z`;highlight=`M140 328H${v}`;depth=`M140 306H${v}`;section='M815 305L910 232L910 251L815 328Z'}
else if(profile==='fine'){face=`M140 305H${v}V315Q${v} 322 ${Math.max(140,x-9)} 322H140Z`;shadow=`M140 318H${v}V324H140Z`;highlight=`M140 322H${v}`;depth=`M140 308H${v}`;section='M815 305L910 232L910 241Q910 250 901 257L815 322Z'}
else{face=`M140 305H${v}V327Q${v} 350 ${Math.max(140,x-25)} 350H140Z`;shadow=`M140 339H${v}V354H140Z`;highlight=`M140 350H${v}`;depth=`M140 311H${v}`;section='M815 305L910 232L910 254Q910 276 889 292L815 350Z'}
}
$('profile-face').setAttribute('d',face);
$('profile-shadow').setAttribute('d',shadow);
$('profile-highlight').setAttribute('d',highlight);
$('profile-depth').setAttribute('d',depth);
$('section-shape').setAttribute('d',section);
$('section-reveal').setAttribute('opacity',p>.94?'1':'0');
$('profile-label').setAttribute('opacity',p>.94?'1':'0');
$('profile-label-text').textContent=profiles[profile].label;
$('inspection').setAttribute('opacity',p>.9&&p<.95?'1':'0');
$('result').textContent=p>.94?profiles[profile].end:'Façonnage : '+Math.round(cut*100)+' %';
}
function request(){if(!raf)raf=requestAnimationFrame(render)}
document.querySelectorAll('[data-profile]').forEach(button=>button.addEventListener('click',()=>{
profile=button.dataset.profile;
document.querySelectorAll('[data-profile]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button))});
$('name').textContent=profiles[profile].name;
request();
}));
window.addEventListener('scroll',request,{passive:true});
window.addEventListener('resize',request);
window.addEventListener('pageshow',request);
render();
})();