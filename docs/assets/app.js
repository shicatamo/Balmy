(function(){
  var archNote=document.querySelector('[data-arch-hint]');
  if(archNote&&navigator.userAgentData&&navigator.userAgentData.getHighEntropyValues){
    navigator.userAgentData.getHighEntropyValues(['architecture']).then(function(ua){
      if(ua&&ua.architecture==='arm'){
        archNote.hidden=false;
      }
    }).catch(function(){});
  }
})();
