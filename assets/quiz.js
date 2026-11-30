/* Квіз Leo Invest: 2 питання + контакти. Спільний для quiz.html та index.html.
   Потребує lead.js. Розмітка: <form id="qf"><div id="qbody"></div><input id="hp" class="hp"></form>.
   Варіант сторінки береться з data-variant на тезі script. */
(function(){
  var variant=(document.currentScript&&document.currentScript.dataset.variant)||'quiz';
  var privacy=(document.currentScript&&document.currentScript.dataset.privacy)||'privacy.html';
  var steps=[
    {id:'experience', type:'single', title:'Чи є у вас досвід інвестування?', opts:['Так','Ні'], cols:2},
    {id:'amount', type:'single', title:'Яку суму участі в проєкті ви розглядаєте?', opts:['Від $20 000','Від $50 000','Від $100 000','Ще вирішую']},
    {id:'contacts', type:'form', title:'Куди надіслати пропозицію?', sub:'Залиште контакти, і ми звʼяжемося з вами.'}
  ];
  var esc=LEO.esc, body=document.getElementById('qbody'), form=document.getElementById('qf'), cur=0, busy=false,
      ans={experience:'',amount:'',name:'',phone:''};

  function render(){
    var s=steps[cur], total=steps.length, html='';
    html+='<div class="q-top"><span>Крок '+(cur+1)+' з '+total+'</span><span>Leo Invest</span></div>';
    html+='<div class="bar" aria-hidden="true"><i style="transform:scaleX('+((cur+1)/total)+')"></i></div>';
    html+='<h2 class="q-t">'+esc(s.title)+'</h2>'+(s.sub?'<p class="q-s">'+esc(s.sub)+'</p>':'<p class="q-s" style="margin:0 0 14px"></p>');
    if(s.type==='single'){
      html+='<fieldset class="opts'+(s.cols===2?' g2':'')+'"><legend class="sr">'+esc(s.title)+'</legend>';
      s.opts.forEach(function(o){
        html+='<label class="opt"><input type="radio" name="'+s.id+'" value="'+esc(o)+'"'+(ans[s.id]===o?' checked':'')+'/><span class="mark">'+LEO.check+'</span><span>'+esc(o)+'</span></label>';
      });
      html+='</fieldset>';
    } else {
      html+='<input class="fld" id="nm" type="text" placeholder="Ваше імʼя" autocomplete="name" value="'+esc(ans.name)+'" required/>';
      html+='<input class="fld" id="ph" type="tel" placeholder="Телефон, +380 XX XXX XX XX" autocomplete="tel" inputmode="tel" value="'+esc(ans.phone)+'" required/>';
    }
    html+='<p class="err" id="err" role="alert"></p>';
    html+='<div class="q-nav"><button type="button" class="back" id="back" aria-label="Назад"'+(cur===0?' hidden':'')+'>←</button>'+(s.type==='form'?'<button type="button" class="btn" id="next">Отримати пропозицію</button>':'')+'</div>';
    if(s.type==='form') html+='<p class="fine">Натискаючи кнопку, ви погоджуєтесь з <a href="'+esc(privacy)+'" target="_blank" rel="noopener">політикою конфіденційності</a>.</p>';
    body.innerHTML=html; LEO.glue(body);
    bind(s);
  }

  function bind(s){
    var err=document.getElementById('err');
    document.getElementById('back').addEventListener('click',function(){ if(cur>0){cur--;render()} });
    if(s.type==='single'){
      body.querySelectorAll('input[name="'+s.id+'"]').forEach(function(i){ i.addEventListener('change',function(){ ans[s.id]=i.value; setTimeout(function(){ cur++; render(); },220); }); });
      form.onsubmit=function(e){e.preventDefault()};
    } else {
      var btn=document.getElementById('next');
      btn.addEventListener('click',function(){ submit(err,btn) });
      form.onsubmit=function(e){e.preventDefault(); submit(err,btn)};
      document.getElementById('nm').focus({preventScroll:true});
    }
  }

  async function submit(err,btn){
    if(busy) return;
    var nm=document.getElementById('nm').value, ph=document.getElementById('ph').value; ans.name=nm; ans.phone=ph; err.textContent='';
    if(!LEO.validName(nm)){ err.textContent='Введіть ваше імʼя (мінімум 2 літери).'; document.getElementById('nm').focus(); return }
    if(!LEO.validPhone(ph)){ err.textContent='Введіть номер телефону у форматі +380 XX XXX XX XX.'; document.getElementById('ph').focus(); return }
    busy=true; btn.disabled=true; btn.textContent='Надсилаємо…';
    var ok=await LEO.send({variant:variant,name:nm.trim(),phone:ph.trim(),experience:ans.experience,amount:ans.amount});
    busy=false;
    if(ok){ body.innerHTML='<div class="done">'+LEO.done+'</div>'; LEO.glue(body); form.onsubmit=function(e){e.preventDefault()}; }
    else { btn.disabled=false; btn.textContent='Отримати пропозицію'; err.textContent='Не вдалося надіслати. Спробуйте ще раз або напишіть нам напряму.'; }
  }

  render();
})();
