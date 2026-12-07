(function(){
  var K='sb_publishable_BYxqF1ViwTrfaI4RGhciVw_kgbt-pSA', SB='https://eosvftmiwndmctrqprtz.supabase.co/rest/v1/';
  var H={'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K,Prefer:'return=minimal'};
  // ---- campaign source (first touch): utm_* or src, kept for 30 days ----
  try{ var q=new URLSearchParams(location.search), u=['utm_source','utm_medium','utm_campaign','utm_content'].map(function(k){return q.get(k)||''});
    if(u[0]||q.get('src')){ var prev=JSON.parse(localStorage.getItem('uv_src')||'null'); if(!prev||Date.now()-prev.t>2592e6) localStorage.setItem('uv_src',JSON.stringify({v:(u[0]?u.join('/'):q.get('src')).slice(0,180),t:Date.now()})) } }catch(e){}
  function srcTag(){ try{ var o=JSON.parse(localStorage.getItem('uv_src')||'null'); return o&&o.v?o.v:(document.referrer?document.referrer.split('/')[2]:'direct') }catch(e){ return 'direct' } }
  function post(t,b){ return fetch(SB+t,{method:'POST',headers:H,body:JSON.stringify(b)}) }

  // ---- affiliate (?via=code), first touch, 30 days ----
  try{ var vq=(new URLSearchParams(location.search).get('via')||'').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,40);
    if(vq){ var pv=JSON.parse(localStorage.getItem('uv_via')||'null'); if(!pv||Date.now()-pv.t>2592e6) localStorage.setItem('uv_via',JSON.stringify({v:vq,t:Date.now()})) } }catch(e){}
  function viaTag(){ try{ var o=JSON.parse(localStorage.getItem('uv_via')||'null'); return o&&o.v&&Date.now()-o.t<2592e6?o.v:null }catch(e){ return null } }
  // ---- person-to-person invite (?ref=UVR-XXXX), first touch, 30 days ----
  try{ var rq=(new URLSearchParams(location.search).get('ref')||'').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,40);
    if(rq){ var pr=JSON.parse(localStorage.getItem('uv_ref')||'null'); if(!pr||Date.now()-pr.t>2592e6) localStorage.setItem('uv_ref',JSON.stringify({v:rq,t:Date.now()})) } }catch(e){}
  function refTag(){ try{ var o=JSON.parse(localStorage.getItem('uv_ref')||'null'); return o&&o.v&&Date.now()-o.t<2592e6?o.v:null }catch(e){ return null } }
  function sid(){ try{ var x=localStorage.getItem('uv_sid'); if(!x){ x=Math.random().toString(36).slice(2,12); localStorage.setItem('uv_sid',x) } return x }catch(e){ return 'nostore' } }
  window.UV={srcTag:function(){return srcTag()},via:viaTag,ref:refTag,sid:sid};

  // ---- activity tracking (first-party, anonymous) ----
  var dev=innerWidth<768?'mobile':(innerWidth<1100?'tablet':'desktop'), ref=(document.referrer&&document.referrer.indexOf(location.host)<0)?document.referrer.split('/')[2]:null;
  function ev(e,label){ try{ fetch(SB+'page_events',{method:'POST',keepalive:true,headers:H,body:JSON.stringify({session:sid(),event:e,path:location.pathname.slice(0,200),label:label?String(label).slice(0,120):null,source:srcTag(),via:viaTag(),ref:refTag(),referrer:ref,device:dev})}).catch(function(){}) }catch(x){} }
  window.UV.ev=ev;
  ev('page_view');
  document.addEventListener('click',function(e){
    var a=e.target.closest('a,button'); if(!a) return;
    if(a.matches('[data-share],[data-wa],[data-x],[data-sms],[data-mail],[data-copy]')) return ev('share_click',(a.dataset.where||a.textContent||'').trim());
    if(a.classList.contains('btn')||a.closest('.snav')) return ev('cta_click',(a.textContent||'').trim()+' > '+(a.getAttribute('href')||''));
    if(a.tagName==='A'&&a.host&&a.host!==location.host) ev('outbound',a.host);
  },true);
  var s50=0,s90=0; window.addEventListener('scroll',function(){ var h=document.documentElement, f=(h.scrollTop+innerHeight)/h.scrollHeight; if(!s50&&f>.5){s50=1;ev('scroll_50')} if(!s90&&f>.9){s90=1;ev('scroll_90')} },{passive:true});
  var hv=document.getElementById('snd'); if(hv) hv.addEventListener('click',function(){ev('video_play','sound on')});
  [].forEach.call(document.querySelectorAll('#hrs,#yrs,#rate'),function(i){ i.addEventListener('change',function(){ ev('calc_use',i.id+'='+i.value) },{once:true}) });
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
      post('participants',{email:em,updates_opt_in:true,via:viaTag(),source:((f.dataset.source||'join')+':'+location.pathname+'|'+srcTag()).slice(0,200)}).then(function(r){
        if(btn) btn.disabled=false;
        if(r.ok||r.status===409){ say(/^supporter-list/.test(f.dataset.source||'')?'You\'re on the supporter list. You\'ll hear first when backing opens. No money is accepted until then.':'You\'re in. You\'ll get every step of the Act and the Fund as it happens.'); inp.value=''; ls('uv_joined','1'); var si=document.getElementById('uv-slide'); if(si) si.remove();
          ev('join_submit',f.dataset.source||'join'); post('funnel_events',{event:'join',session:sid(),data:{src:f.dataset.source||'join',path:location.pathname}}).catch(function(){}) }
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
      d.innerHTML='<button type="button" class="uv-x" aria-label="Close">×</button><b>Not ready to sign?</b><p>Get the briefing: every step of the Act and the Fund. Come back to sign the Act and put your hours on record whenever you like.</p><form class="join-form" data-source="slide-in"><input type="email" placeholder="you@example.com" aria-label="Email" required><button class="btn" type="submit">Keep me posted</button></form><p class="join-msg" aria-live="polite"></p>';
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
      var inline=text.indexOf(url)>-1;
      if(navigator.share){ navigator.share(inline?{text:text}:{text:text,url:url}).catch(function(){}); return }
      var full=inline?text:text+' '+url; (navigator.clipboard?navigator.clipboard.writeText(full):Promise.reject()).then(function(){ var o=b.textContent; b.textContent='Copied ✓'; setTimeout(function(){b.textContent=o},1800) },function(){ prompt('Copy this:',full) });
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
      if(r.ok){ m.textContent='Thank you. Your message arrived, and you will get a reply by email.'; cf.reset(); if(opt) post('participants',{email:em0,updates_opt_in:true,source:'contact'}).catch(function(){}) }
      else m.textContent='Something went wrong. Please email hello@unveiled.pro.';
    },function(){ m.textContent='Connection problem. Please email hello@unveiled.pro.' });
  });


  // ---- gift / services / organization inquiry forms ----
  [].forEach.call(document.querySelectorAll('form.lead-form'),function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault(); var v=function(n){var el=f.querySelector('[name='+n+']');return el?(el.value||'').trim():''}, m=f.querySelector('.join-msg');
      if(!okEmail(v('email'))||!v('message')){ m.textContent='Add your email and a short message.'; return }
      var btn=f.querySelector('button[type=submit]'); btn.disabled=true; m.textContent='Sending…';
      var body={name:v('name')||null,email:v('email'),topic:v('topic')||f.dataset.topic||'other',organization:v('organization')||null,detail:(f.dataset.src&&v('amount')?('Large gift: '+v('amount')+' | '):'')+(v('detail')||'')||null,message:v('message')};
      post('contact_messages',body).then(function(r){ btn.disabled=false;
        if(r.ok){ m.textContent='Thank you. Maor or a member of the team will reply to you personally by email.'; f.reset(); post('participants',{email:body.email,first_name:body.name,updates_opt_in:true,source:f.dataset.src||('inquiry:'+body.topic)}).catch(function(){}); if(f.dataset.src) ev('large_gift_inquiry',v('amount')) }
        else m.textContent='Something went wrong. Please email hello@unveiled.pro.';
      },function(){ btn.disabled=false; m.textContent='Connection problem. Please email hello@unveiled.pro.' });
    });
  });
  // sms / email share links
  [].forEach.call(document.querySelectorAll('[data-sms]'),function(a){ a.href='sms:?&body='+encodeURIComponent(a.dataset.sms) });
  [].forEach.call(document.querySelectorAll('[data-mail]'),function(a){ a.href='mailto:?subject='+encodeURIComponent('Your AI hours deserve a record')+'&body='+encodeURIComponent(a.dataset.mail) });
  [].forEach.call(document.querySelectorAll('[data-copy]'),function(b){ b.addEventListener('click',function(){ var t=b.dataset.copy; post('funnel_events',{event:'share',session:'web',data:{path:location.pathname,where:'copy'}}).catch(function(){}); (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){var o=b.textContent;b.textContent='Copied ✓';setTimeout(function(){b.textContent=o},1800)},function(){prompt('Copy this:',t)}) }) });

  // ---- real counter, only once it means something ----
  if(document.querySelector('.f-count')) fetch(SB+'rpc/founding_registrations_count',{method:'POST',headers:{'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K},body:'{}'}).then(function(r){return r.json()}).then(function(n){ n=+n; if(n>=25){ [].forEach.call(document.querySelectorAll('.f-count'),function(el){el.textContent=n.toLocaleString('en-US')+' of 4,000 founding signers already on record';el.hidden=false}) } }).catch(function(){});
})();


/* v21 brand marks: the company's own logo beside its name, first mention per block (Maor 2026-12-02) */
(function(){
  if(/^\/legal\//.test(location.pathname)) return;
  var B='/movement/assets/ai-logos/';
  var MAP={OpenAI:['openai',1],ChatGPT:['openai',1],Anthropic:['anthropic',1],Claude:['claude',0],Google:['google',0],Gemini:['gemini',0],Meta:['meta',0],xAI:['grok',1],Grok:['grok',1]};
  var RX=/\b(OpenAI|ChatGPT|Anthropic|Claude|Google|Gemini|Meta|xAI|Grok)\b/;
  var SKIP='script,style,noscript,textarea,input,select,option,code,pre,svg,title,nav,header,.snav,.bm,[data-nobm],a.btn,.btn,button';
  var BLOCK='p,li,td,th,h1,h2,h3,h4,h5,h6,dd,dt,figcaption,blockquote,summary,div';
  var st=document.createElement('style');
  st.textContent='.bm{display:inline-block;width:1em;height:1em;vertical-align:-.14em;margin-right:.28em;flex:none}.bm-m{background:currentColor;-webkit-mask:var(--bm) center/contain no-repeat;mask:var(--bm) center/contain no-repeat}img.bm{object-fit:contain}';
  document.head.appendChild(st);
  function mark(name){ var m=MAP[name], el;
    if(m[1]){ el=document.createElement('span'); el.className='bm bm-m'; el.style.setProperty('--bm','url('+B+m[0]+'.svg)') }
    else { el=document.createElement('img'); el.className='bm'; el.src=B+m[0]+'.svg'; el.width=16; el.height=16; el.decoding='async' }
    el.setAttribute('aria-hidden','true'); el.alt=''; return el }
  function run(root){
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){ if(!RX.test(n.nodeValue)) return 2; var p=n.parentElement; if(!p||p.closest(SKIP)) return 2; return 1 }});
    var list=[],n; while((n=w.nextNode())) list.push(n);
    list.forEach(function(t){
      var blk=t.parentElement.closest(BLOCK)||t.parentElement;
      if(blk.querySelector('img[src*="ai-logos/"]:not(.bm)')) return;
      var done=blk.__bm||(blk.__bm={});
      var s=t.nodeValue, out=document.createDocumentFragment(), last=0, re=new RegExp(RX.source,'g'), m, hit=false;
      while((m=re.exec(s))){ var key=MAP[m[1]][0]; if(done[key]) continue; done[key]=1; hit=true;
        out.appendChild(document.createTextNode(s.slice(last,m.index)));
        var wrap=document.createElement('span'); wrap.style.whiteSpace='nowrap'; wrap.appendChild(mark(m[1])); wrap.appendChild(document.createTextNode(m[1])); out.appendChild(wrap);
        last=m.index+m[1].length }
      if(!hit) return; out.appendChild(document.createTextNode(s.slice(last))); t.parentNode.replaceChild(out,t);
    });
  }
  var main=document.querySelector('main')||document.body;
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){run(main)}); else run(main);
  // trademark line in the footer
  var f=document.querySelector('footer'); if(f&&!f.querySelector('.tm-note')){ var p=document.createElement('p'); p.className='tm-note'; p.style.cssText='font-size:12px;opacity:.7;margin:14px 0 0;max-width:none';
    p.textContent='OpenAI, ChatGPT, Anthropic, Claude, Google, Gemini, Meta, xAI and Grok names and logos belong to their owners and are used only to identify them. The Singularity Act is independent and not affiliated with or endorsed by any AI company.'; f.appendChild(p) }
})();

/* v22 amount slider (Maor 2026-12-03): no presets, no default, fast log-style scale, type-any-amount field */
(function(){
  var V=[10,15,20,25,35,50,75,100,150,200,250,350,500,750,1000,1500,2000,2500,3500,5000,7500,10000,15000,25000,50000];
  var css='.amt{display:grid;gap:12px}.amt-big{font-family:var(--serif,Georgia,serif);font-size:clamp(40px,7vw,56px);line-height:1;color:var(--ink,#16112b);font-weight:600;min-height:1.05em}.amt-big.amt-empty{color:var(--faint,#A8A29E);font-size:clamp(22px,3.4vw,28px);font-family:inherit;font-weight:600}'
   +'.amt input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:10px;border-radius:999px;background:linear-gradient(90deg,var(--violet,#6C3CE0) var(--p,0%),var(--border,#E7E2DA) var(--p,0%));outline:none;margin:6px 0;touch-action:pan-y}'
   +'.amt input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:30px;height:30px;border-radius:50%;background:#fff;border:3px solid var(--violet,#6C3CE0);box-shadow:0 4px 14px rgba(61,31,122,.3);cursor:grab}'
   +'.amt input[type=range]::-moz-range-thumb{width:26px;height:26px;border-radius:50%;background:#fff;border:3px solid var(--violet,#6C3CE0);cursor:grab}'
   +'.amt.amt-unset input[type=range]::-webkit-slider-thumb{border-color:var(--violet-lll,#A78BFA);animation:amtp 1.6s ease-in-out infinite}@keyframes amtp{50%{box-shadow:0 0 0 10px rgba(108,60,224,.15)}}'
   +'.amt-ticks{position:relative;height:16px;font-size:12px;color:var(--muted,#6F6862);font-weight:600;margin-top:-4px}.amt-ticks span{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap}.amt-ticks span:first-child{transform:none}.amt-ticks span:last-child{transform:translateX(-100%)}'
   +'.amt-type{display:flex;align-items:center;gap:8px;border:1px solid var(--border,#E7E2DA);border-radius:12px;padding:0 14px;background:var(--paper,#fff);min-height:50px}.amt-type span{font-weight:700;color:var(--muted,#6F6862)}.amt-type input{border:0;outline:0;flex:1;font:600 17px/1 inherit;min-width:0;background:transparent;color:inherit}'
   +'.amt-type label{font-size:13px;color:var(--muted,#6F6862);white-space:nowrap}';
  var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);
  function fmt(v){ return '$'+Math.round(v).toLocaleString('en-US') }
  window.UVAmt=function(root,onChange){
    root.classList.add('amt','amt-unset');
    root.innerHTML='<div class="amt-big amt-empty" aria-live="polite">Slide to choose your amount</div>'
     +'<input type="range" min="0" max="'+(V.length-1)+'" step="1" value="0" aria-label="Amount">'
     +'<div class="amt-ticks">'+[[10,'$10'],[100,'$100'],[1000,'$1k'],[5000,'$5k'],[50000,'$50k+']].map(function(k){ var i=V.indexOf(k[0]), p=i/(V.length-1); return '<span style="left:calc('+(p*100)+'% + '+(15-30*p)+'px)">'+k[1]+'</span>' }).join('')+'</div>'
     +'<div class="amt-type"><span>$</span><input inputmode="numeric" placeholder="Or type any amount" aria-label="Type any amount"></div>';
    var big=root.querySelector('.amt-big'), r=root.querySelector('input[type=range]'), t=root.querySelector('.amt-type input'), val=0;
    function paint(i){ r.style.setProperty('--p',(i/(V.length-1)*100)+'%') }
    function set(v,from){ val=v||0; root.classList.toggle('amt-unset',!val); big.classList.toggle('amt-empty',!val);
      big.textContent=val?(fmt(val)+(from==='r'&&r.value==V.length-1?'+':'')):'Slide to choose your amount'; onChange&&onChange(val) }
    function onR(){ var i=+r.value; paint(i); t.value=''; set(V[i],'r') }
    r.addEventListener('input',onR); r.addEventListener('pointerdown',function(){ if(!val) setTimeout(onR,0) },{passive:true});
    t.addEventListener('input',function(){ var v=Math.round(parseFloat(t.value.replace(/[^0-9.]/g,''))||0); if(v){ var i=0; while(i<V.length-1&&V[i+1]<=v) i++; r.value=i; paint(i) } set(v>=1?v:0,'t') });
    paint(0); return { get:function(){ return val } };
  };
})();
