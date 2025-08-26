// [MIRA-TOOLS] tidig theme-boot (körs i <head>)
(function(){
  try {
    var calm = localStorage.getItem('MIRA_CALM_MODE') === '1';
    document.documentElement.setAttribute('data-theme', calm ? 'calm' : 'normal');
  } catch(e) {
    document.documentElement.setAttribute('data-theme', 'normal');
  }
})();