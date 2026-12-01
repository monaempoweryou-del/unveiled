(function(){
  var K='sb_publishable_BYxqF1ViwTrfaI4RGhciVw_kgbt-pSA', SB='https://eosvftmiwndmctrqprtz.supabase.co/rest/v1/';
  var H={'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K,Prefer:'return=minimal'};
  // ---- campaign source (first touch): utm_* or src, kept for 30 days ----
  try{ var q=new URLSearchParams(location.search), u=['utm_source','utm_medium','utm_campaign','utm_content'].map(function(k){return q.get(k)||''});
    if(u[0]||q.get('src')){ var prev=JSON.parse(localStorage.getItem('uv_src')||'null'); if(!prev||Date.now()-prev.t>2592e6) localStorage.setItem('uv_src',JSON.stringify({v:(u[0]?u.join('/'):q.get('src')).slice(0,180),t:Date.now()})) } }catch(e){}
  function srcTag(){ try{ var o=JSON.parse(localStorage.getItem('uv_src')||'null'); return o&&o.v?o.v:(document.referrer?document.referrer.split('/')[2]:'direct') }catch(e){ return 'direct' } }
  function post(t,b){ return fetch(SB+t,{method:'POST',headers:H,body:JSON.stringify(b)}) }
  function okEmail(e){ return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e||'') }
  function ls(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v) }catch(e){ return null } }

  // ---- join the movement (email list) ----
  function wireJoin(f){
    if(f._w) return; f._w=1;
    f.addEventListener('submit',function(e){
      e.preventDefault(); var inp=f.querySelector('input[type=email]'), msg=f.parentNode.querySelector('.join-msg')||f.querySelector('.join-msg'), em=(inp.value||'').trim();
      function say(t){ if(msg) msg.textContent=t }
      if(!okEmail(em)){ say('Please enter a valid email.'); return }
      var btn=f.querySelector('button'); if(btn) btn.disabled=true; say('Saving…');
      post('participants',{email:em,updates_opt_in:true,source:((f.dataset.source||'join')+':'+location.pathname+'|'+srcTag()).slice(0,200)}).then(function(r){
        if(btn) btn.disabled=false;
        if(r.ok||r.status===409){ say('You\'re in. Thank you for standing with us. Watch your inbox for founding updates.'); inp.value=''; ls('uv_joined','1'); var si=document.getElementById('uv-slide'); if(si) si.remove();
          post('funnel_events',{event:'join',session:'web',data:{src:f.dataset.source||'join',path:location.pathname}}).catch(function(){}) }
        else say('Something went wrong. Please try again.');
      },function(){ if(btn) btn.disabled=false; say('Connection problem. Please try again.') });
    });
  }
  [].forEach.call(document.querySelectorAll('form.join-form'),wireJoin);

  // ---- one gentle slide-in (home + essays), once per visitor ----
  var p=location.pathname, eligible=(p==='/'||p.indexOf('/blog/')===0||p==='/mission/'||p==='/updates/');
  if(eligible && !ls('uv_joined') && !ls('uv_slide_seen')){
    var shown=false;
    window.addEventListener('scroll',function onS(){
      if(shown) return; var h=document.documentElement, frac=(h.scrollTop+innerHeight)/h.scrollHeight;
      if(frac<0.6||document.body.classList.contains('in-flow')) return; shown=true; window.removeEventListener('scroll',onS); ls('uv_slide_seen','1');
      var d=document.createElement('aside'); d.id='uv-slide'; d.className='uv-slide'; d.setAttribute('aria-label','Join the movement');
      d.innerHTML='<button type="button" class="uv-x" aria-label="Close">×</button><b>Not ready to register?</b><p>Join the movement. Get founding updates, research findings and ways to take part.</p><form class="join-form" data-source="slide-in"><input type="email" placeholder="you@example.com" aria-label="Email" required><button class="btn" type="submit">Join the movement</button></form><p class="join-msg" aria-live="polite"></p>';
      document.body.appendChild(d); wireJoin(d.querySelector('form'));
      d.querySelector('.uv-x').addEventListener('click',function(){ d.remove() });
      requestAnimationFrame(function(){ d.classList.add('on') });
    },{passive:true});
  }

  // ---- share buttons ----
  [].forEach.call(document.querySelectorAll('[data-share]'),function(b){
    b.addEventListener('click',function(){
      var text=b.dataset.share, url=b.dataset.url||'https://unveiled.pro/';
      post('funnel_events',{event:'share',session:'web',data:{path:location.pathname,where:b.dataset.where||''}}).catch(function(){});
      if(navigator.share){ navigator.share({text:text,url:url}).catch(function(){}); return }
      var full=text+' '+url; (navigator.clipboard?navigator.clipboard.writeText(full):Promise.reject()).then(function(){ var o=b.textContent; b.textContent='Copied ✓'; setTimeout(function(){b.textContent=o},1800) },function(){ prompt('Copy this:',full) });
    });
  });
  [].forEach.call(document.querySelectorAll('[data-wa]'),function(a){ a.href='https://wa.me/?text='+encodeURIComponent(a.dataset.wa) });
  [].forEach.call(document.querySelectorAll('[data-x]'),function(a){ a.href='https://twitter.com/intent/tweet?text='+encodeURIComponent(a.dataset.x) });

  // ---- contact form ----
  var cf=document.getElementById('contact-form');
  if(cf) cf.addEventListener('submit',function(e){
    e.preventDefault(); var g=function(id){return (document.getElementById(id).value||'').trim()}, m=document.getElementById('cf-msg');
    if(!okEmail(g('cf-email'))||!g('cf-text')){ m.textContent='Add your email and a message.'; return }
    m.textContent='Sending…'; var em0=g('cf-email'), opt=document.getElementById('cf-optin').checked;
    post('contact_messages',{name:g('cf-name')||null,email:g('cf-email'),topic:g('cf-topic')||'other',message:g('cf-text')}).then(function(r){
      if(r.ok){ m.textContent='Thank you. Your message reached us, and we\'ll reply by email.'; cf.reset(); if(opt) post('participants',{email:em0,updates_opt_in:true,source:'contact'}).catch(function(){}) }
      else m.textContent='Something went wrong. Please email hello@unveiled.pro.';
    },function(){ m.textContent='Connection problem. Please email hello@unveiled.pro.' });
  });


  // ---- gift / services / organization inquiry forms ----
  [].forEach.call(document.querySelectorAll('form.lead-form'),function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault(); var v=function(n){var el=f.querySelector('[name='+n+']');return el?(el.value||'').trim():''}, m=f.querySelector('.join-msg');
      if(!okEmail(v('email'))||!v('message')){ m.textContent='Add your email and a short message.'; return }
      var btn=f.querySelector('button[type=submit]'); btn.disabled=true; m.textContent='Sending…';
      var body={name:v('name')||null,email:v('email'),topic:v('topic')||f.dataset.topic||'other',organization:v('organization')||null,detail:v('detail')||null,message:v('message')};
      post('contact_messages',body).then(function(r){ btn.disabled=false;
        if(r.ok){ m.textContent='Thank you. Maor or a member of the team will reply to you personally by email.'; f.reset(); post('participants',{email:body.email,first_name:body.name,updates_opt_in:true,source:'inquiry:'+body.topic}).catch(function(){}) }
        else m.textContent='Something went wrong. Please email hello@unveiled.pro.';
      },function(){ btn.disabled=false; m.textContent='Connection problem. Please email hello@unveiled.pro.' });
    });
  });
  // sms / email share links
  [].forEach.call(document.querySelectorAll('[data-sms]'),function(a){ a.href='sms:?&body='+encodeURIComponent(a.dataset.sms) });
  [].forEach.call(document.querySelectorAll('[data-mail]'),function(a){ a.href='mailto:?subject='+encodeURIComponent('Your AI hours deserve a record')+'&body='+encodeURIComponent(a.dataset.mail) });
  [].forEach.call(document.querySelectorAll('[data-copy]'),function(b){ b.addEventListener('click',function(){ var t=b.dataset.copy; post('funnel_events',{event:'share',session:'web',data:{path:location.pathname,where:'copy'}}).catch(function(){}); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){var o=b.textContent;b.textContent='Copied ✓';setTimeout(function(){b.textContent=o},1800)},function(){prompt('Copy this:',t)}) }) });

  // ---- real counter, only once it means something ----
  if(document.querySelector('.f-count')) fetch(SB+'rpc/founding_registrations_count',{method:'POST',headers:{'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K},body:'{}'}).then(function(r){return r.json()}).then(function(n){ n=+n; if(n>=25){ [].forEach.call(document.querySelectorAll('.f-count'),function(el){el.textContent=n.toLocaleString('en-US')+' of 1,000 founding contributors on record';el.hidden=false}) } }).catch(function(){});
})();
