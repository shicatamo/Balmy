
(()=>{
const stage=$('.stage'),app=$('#app');
app.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')stage.classList.add('interacting')});
app.addEventListener('pointerleave',()=>stage.classList.remove('interacting'));
app.addEventListener('pointerdown',()=>stage.classList.add('dragging'),{passive:true});
for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,()=>stage.classList.remove('dragging'),{passive:true});
window.addEventListener('blur',()=>stage.classList.remove('interacting'));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&view==='compare')updateColor(false)});
// Pause on keyboard focus, on hover, during pointer gestures, and while hidden. CSS owns the timeline.
for(const d of $$('dialog')){const h=d.querySelector('h2');if(h){h.id=h.id||d.id+'Title';d.setAttribute('aria-labelledby',h.id)}}
restorePrefs();localizeMeta();$('#clearPrefs').onclick=()=>{try{localStorage.removeItem(prefKey)}catch(e){} location.reload()};
})();
