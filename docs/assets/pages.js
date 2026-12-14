(()=>{
const key='balmy-site-preferences-v1',themeQuery=matchMedia('(prefers-color-scheme: light)'),motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
let prefs={};try{prefs=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
const palette=['#94d4f4','#c4addb','#9ccdb6','#e4bc94','#aebceb','#d5dbe2'];let index=Math.max(0,palette.indexOf(prefs.accent)),timer=0;
const ru=document.documentElement.lang==='ru',button=document.querySelector('[data-page-theme]');
const save=()=>{try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}};
const apply=()=>{const light=prefs.theme==='light'||(!['light','dark'].includes(prefs.theme)&&themeQuery.matches);document.body.classList.toggle('light',light);document.body.classList.toggle('no-motion',prefs.motion===false);document.body.style.setProperty('--brand-accent',palette[index]);button.setAttribute('aria-pressed',String(light));document.querySelectorAll('meta[name=theme-color]').forEach(x=>x.content=light?'#e2ebf3':'#101820')};
const tick=()=>{clearTimeout(timer);if(document.hidden||prefs.autoAccent===false||prefs.motion===false||motionQuery.matches)return;timer=setTimeout(()=>{index=(index+1)%palette.length;document.body.style.setProperty('--brand-accent',palette[index]);tick()},40000)};
button.addEventListener('click',()=>{prefs.theme=document.body.classList.contains('light')?'dark':'light';save();apply();tick()});
document.querySelectorAll('[data-page-language]').forEach(a=>a.addEventListener('click',()=>{prefs.languageMode=ru?'en':'ru';save()}));
themeQuery.addEventListener('change',apply);motionQuery.addEventListener('change',tick);document.addEventListener('visibilitychange',tick);apply();tick();
})();