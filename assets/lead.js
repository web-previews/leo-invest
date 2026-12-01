/* Спільна логіка заявок для landing.html і quiz.html (index.html має свою, вбудовану) */
window.LEO=(function(){
  var L={
    endpoint:'https://leads.uno-agency.com/webhook/site',   // прийом заявок (UNO Leads). Порожньо = тестовий режим, нічого не надсилається
    key:'c70773977a8ea03177822ce44ef12b6d31f64ce8483d114c',        // ключ джерела заявок (публічний за природою; безпека на сервері: домени, ліміти, захист від ботів)
    pixel:'1451009406385452', // Meta Pixel Leo Invest (ID не секрет). Токен CAPI лишається ТІЛЬКИ на сервері, не тут
    done:'<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#2FB4B5"/><path d="m18 33 9.5 9.5L46 23" stroke="#151515" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><h2>Дякуємо, заявку отримано</h2><p>Ми звʼяжемося з вами і надішлемо пропозицію.</p>',
    check:'<svg viewBox="0 0 24 24" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
  };
  /* Meta Pixel: не вантажимо лише на локалхості (щоб розробка не сміттила піксель клієнта); ?px=1 примусово вмикає й там */
  var previewHost=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if(L.pixel && (!previewHost || /[?&]px=1\b/.test(location.search))){
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init',L.pixel); fbq('track','PageView');
  }
  var ck=function(n){return (document.cookie.split(';').map(function(c){return c.trim()}).find(function(c){return c.indexOf(n+'=')===0})||'').split('=')[1]||''};
  L.esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  L.validName=function(v){return /^\p{L}[\p{L}\p{M}'’ʼ\- ]{1,59}$/u.test(v.trim())};
  L.validPhone=function(v){var d=v.replace(/\D/g,'');return /^[0-9+\-() ]+$/.test(v.trim())&&d.length>=7&&d.length<=15};
  /* жодного слова на новому рядку самого: склеюємо два останні слова */
  L.glue=function(root){
    root.querySelectorAll('p,li,h1,h2,h3,b,span,label,legend').forEach(function(el){
      if(el.children.length) return;
      var t=el.textContent; if(t.trim().split(/\s+/).length<3) return;
      el.textContent=t.replace(/\s+(\S+)\s*$/,' $1');
    });
  };
  /* fields: імʼя, телефон, відповіді. Повертає Promise<true|false> */
  L.send=async function(fields){
    var eventId='lead_'+Date.now()+'_'+(Math.random().toString(36)+'000000').slice(2,8);
    /* Lead в піксель лише після успішної відправки; eventID той самий, що йде на сервер (дедуплікація з CAPI) */
    var fire=function(){ try{ if(typeof fbq==='function') fbq('track','Lead',{content_name:'leo-invest'},{eventID:eventId}); }catch(e){} };
    var q=new URLSearchParams(location.search), utm={};
    ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid'].forEach(function(k){ if(q.get(k)) utm[k]=q.get(k) });
    var hp=document.getElementById('hp');
    var payload=Object.assign({key:L.key,event_id:eventId,page:location.href.split('?')[0],ua:navigator.userAgent,fbp:ck('_fbp'),fbc:ck('_fbc'),utm:utm,hp:hp?hp.value:''},fields);
    if(!L.endpoint){ console.info('[leo-invest] тестовий режим, заявку не надіслано:',payload); fire(); return true; }
    for(var a=1;a<=3;a++){
      try{
        var c=new AbortController(), t=setTimeout(function(){c.abort()},25000);
        var r=await fetch(L.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:c.signal}); clearTimeout(t);
        if(r.ok){ fire(); return true; } console.error('lead HTTP',r.status,'спроба',a);
      }catch(e){ console.error('lead',e,'спроба',a) }
      await new Promise(function(res){setTimeout(res,a*1000)});
    }
    return false;
  };
  return L;
})();
