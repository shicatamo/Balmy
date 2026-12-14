(()=>{
'use strict';
const input=document.querySelector('#verify-input'),result=document.querySelector('#verify-result'),digest=document.querySelector('#verify-digest');
if(!input||!result||!digest)return;
const ru=document.documentElement.lang==='ru';
const message=(en,r)=>ru?r:en;
const show=(state,text)=>{result.dataset.state=state;result.textContent=text};
if(!globalThis.crypto?.subtle||!window.isSecureContext){show('error',message('Verification requires a secure HTTPS connection.','Для проверки необходимо защищённое HTTPS-соединение.'));return}
input.disabled=false;
input.addEventListener('change',async()=>{
 const file=input.files?.[0];if(!file)return;
 input.disabled=true;digest.hidden=true;digest.textContent='';
 try{
  if(file.size===0||file.size>128*1024*1024){show('error',message('Choose a non-empty file under 128 MB.','Выбери непустой файл размером до 128 МБ.'));return}
  show('checking',message('Calculating SHA-256…','Вычисляем SHA-256…'));
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
  digest.textContent=hash;digest.hidden=false;
  const cards=[...document.querySelectorAll('.download-card')];
  const match=cards.find(c=>c.querySelector('code')?.textContent.trim().toLowerCase()===hash);
  if(match){const name=match.querySelector('.filename').textContent.trim();show('match',message('Matches the current official package: ','Совпадает с официальным файлом текущего релиза: ')+name)}
  else show('mismatch',message('No match with the current release. It may be another version or an altered file. Do not run it until verified.','Сумма не совпадает с текущим релизом. Возможно, это другая версия или изменённый файл. Не запускай его до проверки.'));
 }catch{show('error',message('Unable to verify this file.','Не удалось проверить файл.'))}
 finally{input.value='';input.disabled=false}
});
})();
