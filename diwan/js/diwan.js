/* افتتاحية العين + بحث وتصنيف الديوان.
   مصدر هذا الملف: ~/workspace/tools/diwan.js — الباني ينسخه إلى
   diwan/js/diwan.js، فعدّله هناك لا في الناتج.
   الافتتاحية (قرار عمر 17 كانون الأول 2026): أُلغي إطار الصفحة
   نهائيًا — لا إطار ولا قناع قصّ ولا تمرير مقيّد بعد الافتتاحية.
   العين المتجهة تُرسم كحبر (بلا نبض) ثم تتحول بـMorphSVG مصغّرةً
   إلى حدّ مربع البحث نفسه: يُقاس موضع #q وحجمه من DOM عند التشغيل
   فيطابق مسارُها المستطيلَ المستدير (14px) تمامًا على الهاتف
   وسطح المكتب، وتظهر اللوحة والقائمة أثناء التحول، ثم تلمع العين
   برتقالية لحظة فوق الحدّ وتتلاشى بينما يظهر حدّ البحث الطبيعي
   تحتها. أثناء الافتتاحية حدّ #q شفاف (html.splash في diwan.css)
   حتى لا يظهر حدّان. الافتتاحية تنعاد مع كل تحميل/تحديث للصفحة؛
   تقليل الحركة وحده يعرض الصفحة مباشرة بلا افتتاحية. التمرير
   مقفول حتى تنتهي الافتتاحية كلها (أو تُتخطى بالنقر). */
(function(){
  var AYN_D=document.getElementById('ayn').getAttribute('d');
  var q=document.getElementById('q');
  var content=document.getElementById('content');
  /* قفل التمرير حتى تنتهي الافتتاحية كلها: الشكل في diwan.css
     (html.splash: جسم ثابت + touch-action none)، وهنا منع إضافي
     للعجلة/اللمس/مفاتيح التمرير، وinert على المحتوى حتى لا يصل
     التركيز (Tab) لمربع البحث أو الروابط فيمرّر المتصفح إليها.
     يُفكّ القفل في finish() فقط: اكتمال، أو نقر تخطٍّ، أو تقليل
     حركة (لا قفل عنده أصلًا). */
  function lockScroll(){
    if(content)content.inert=true;
    q.disabled=true;
  }
  function unlockScroll(){
    if(content)content.inert=false;
    q.disabled=false;
  }
  function toTop(){
    try{window.scrollTo({top:0,left:0,behavior:'instant'});}
    catch(e){window.scrollTo(0,0);}
  }
  ['wheel','touchmove'].forEach(function(ev){
    window.addEventListener(ev,function(e){
      if(document.documentElement.classList.contains('splash'))e.preventDefault();
    },{passive:false});
  });
  window.addEventListener('keydown',function(e){
    if(!document.documentElement.classList.contains('splash'))return;
    if([' ','ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].indexOf(e.key)>-1)e.preventDefault();
  });
  var RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tl=null, finished=false, starting=false;
  var VW=0, VH=0, SEARCH_D='';
  function probeSvh(){
    var probe=document.createElement('div');
    probe.style.cssText='position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
    document.body.appendChild(probe);
    var h=probe.offsetHeight;
    probe.remove();
    return h;
  }
  function roundedRect(x,y,w,h,r){
    var x2=x+w, y2=y+h;
    return 'M'+(x+r)+','+y+' H'+(x2-r)+' A'+r+','+r+' 0 0 1 '+x2+','+(y+r)+
           ' V'+(y2-r)+' A'+r+','+r+' 0 0 1 '+(x2-r)+','+y2+
           ' H'+(x+r)+' A'+r+','+r+' 0 0 1 '+x+','+(y2-r)+
           ' V'+(y+r)+' A'+r+','+r+' 0 0 1 '+(x+r)+','+y+' Z';
  }
  /* يقيس الشاشة ومربع البحث ويعيد مسار العين ممركزًا على الشاشة.
     يُستدعى والمحتوى بموضعه النهائي (بلا إزاحة ظهور) والتمرير صفر،
     فإحداثيات #q من getBoundingClientRect تطابق إحداثيات #geo
     الثابت أعلى الشاشة. الارتفاع بـ100svh ثابت لا يقفز مع شريط
     المتصفح، والعين تختفي بعد الافتتاحية فلا إطار يلاحق التمرير. */
  function layout(){
    VW=window.innerWidth;
    VH=probeSvh()||window.innerHeight;
    var svg=document.getElementById('geo');
    svg.setAttribute('viewBox','0 0 '+VW+' '+VH);
    svg.setAttribute('preserveAspectRatio','none');
    var r=q.getBoundingClientRect();
    /* المسار على منتصف سماكة الحدّ (inset نصف بكسل) ونصف قطر
       13.5 = حواف البحث 14px ناقص نصف السماكة، فيجلس فوق الحدّ
       الحقيقي تمامًا لا داخله ولا خارجه. */
    SEARCH_D=roundedRect(
      Math.round((r.left+0.5)*10)/10, Math.round((r.top+0.5)*10)/10,
      Math.round((r.width-1)*10)/10, Math.round((r.height-1)*10)/10, 13.5);
    // scale the 400x700 mockup canvas to fit, centred on screen
    var s=Math.min(VW/400,VH/700), ox=(VW-400*s)/2, oy=(VH-700*s)/2;
    return AYN_D.replace(/-?\d*\.?\d+/g,(function(){var n=0;return function(m){
      var v=parseFloat(m); var out=(n%2===0)?(ox+v*s):(oy+v*s); n++; return Math.round(out*10)/10;
    };})());
  }
  /* رأس الصفحة فقط يُحرَّك (عنوان + لوحة بحث)؛ قائمة القصائد الطويلة
     لا تُحرَّك ولا تُبهَت أثناء المورف — تلاشي/إزاحة عنصر بارتفاع
     آلاف البكسلات كان أكبر سبب لانخفاض الفريمات على الهاتف. */
  var HEAD='#content h1,#content .sub,#tools';
  var REST='#content .item,#content footer';
  function finish(){
    finished=true;
    var wasSplash=document.documentElement.classList.contains('splash');
    document.documentElement.classList.remove('splash');
    /* فك القفل والتمرير صفر بنفس الإطار قبل أي رسم: لا قفزة */
    if(wasSplash)toTop();
    unlockScroll();
    q.classList.remove('border-in');
    if(typeof gsap!=='undefined'){
      gsap.set('#ayn',{opacity:0});
      gsap.set('#content,'+HEAD+','+REST,{clearProps:'opacity,visibility,transform'});
    }
  }
  function build(){
    finished=false;
    lockScroll();
    toTop();
    q.classList.remove('border-in');
    /* قياس مربع البحث بموضعه النهائي قبل إزاحة الظهور */
    gsap.set('#content,'+HEAD+','+REST,{clearProps:'opacity,visibility,transform'});
    var scaled=layout();
    var el=document.getElementById('ayn');
    gsap.set(el,{attr:{d:scaled},fillOpacity:0,stroke:'#F6EAD9',strokeWidth:2.5,opacity:1});
    var len=el.getTotalLength();
    gsap.set(el,{strokeDasharray:len,strokeDashoffset:len});
    /* المحتوى نفسه ثابت لا يُحرَّك؛ الرأس يظهر بحركة، والقائمة
       تظهر دفعة واحدة بعد وصول العين (انظر الخط الزمني). */
    gsap.set('#content',{opacity:1,visibility:'visible'});
    gsap.set(HEAD,{autoAlpha:0,y:14,force3D:true});
    gsap.set(REST,{autoAlpha:0});
    tl=gsap.timeline({defaults:{ease:'power3.out'},onComplete:finish});
    tl.to(el,{strokeDashoffset:0,duration:1.2,ease:'power2.inOut'})
      .to(el,{fillOpacity:1,duration:0.45,ease:'power2.out'},'-=0.45')
      .set(el,{strokeDasharray:'none',strokeDashoffset:0})
      .addLabel('morph')
      .to('#ayn',{morphSVG:{shape:SEARCH_D,shapeIndex:'auto'},duration:1.25,ease:'power3.inOut'},'morph')
      /* التعبئة تختفي أسرع: إعادة رسم تعبئة كبيرة كل فريم أثناء
         المورف مكلفة، وبعد 0.6 ثانية العين خطٌّ فقط. */
      .to('#ayn',{fillOpacity:0,duration:0.6,ease:'power2.inOut'},'morph')
      .to('#ayn',{strokeWidth:1.5,stroke:'#F07D1E',duration:1.05,ease:'power2.inOut'},'morph+=0.2')
      .to(HEAD,{autoAlpha:1,y:0,duration:0.75,force3D:true},'morph+=0.6')
      /* القائمة تظهر بعد انتهاء المورف لا أثناءه، بتلاشٍ قصير
         بلا إزاحة، فلا تنافس العين على الفريمات. */
      .to(REST,{autoAlpha:1,duration:0.45,ease:'power2.out'},'morph+=1.3')
      /* وصلت العين حدًّا لمربع البحث: لمعة برتقالية قصيرة، ثم
         تتلاشى وحدّ البحث الطبيعي يظهر تحتها بنفس اللحظة. */
      .addLabel('land','morph+=1.25')
      .call(function(){q.classList.add('border-in');},null,'land+=0.35')
      .to('#ayn',{opacity:0,duration:0.55,ease:'power2.out'},'land+=0.35');
    var t=new URLSearchParams(location.search).get('t');
    if(t!==null){tl.pause(parseFloat(t)||0);}
  }
  /* انتظار الخط (بسقف 600ms) حتى لا يتحرك موضع مربع البحث بعد
     قياسه؛ العين والمحتوى مخفيان أثناء الانتظار القصير. */
  function scheduleBuild(){
    if(starting)return;
    starting=true;
    lockScroll();
    var ready=(document.fonts&&document.fonts.ready)?document.fonts.ready:Promise.resolve();
    Promise.race([ready,new Promise(function(res){setTimeout(res,600);})])
      .then(function(){starting=false; if(!finished)build();});
  }
  if(typeof gsap==='undefined'||typeof MorphSVGPlugin==='undefined'){
    document.getElementById('ayn').style.opacity='0';
    document.documentElement.classList.remove('splash');
    unlockScroll(); return;
  }
  gsap.registerPlugin(MorphSVGPlugin);
  /* بلا تنعيم تأخير: عند سقوط فريم لا يتمدد زمن الحركة فيُحسّ
     ببطء؛ الحركة تلحق بالزمن الحقيقي دائمًا. */
  gsap.ticker.lagSmoothing(0);
  if(RM){ finish(); } else { scheduleBuild(); }
  document.addEventListener('click',function(e){
    if(e.target.id==='replay')return;
    if(tl&&tl.isActive()){ tl.progress(1); finish(); }
    else if(starting&&!finished){ finish(); }
  });
  document.getElementById('replay').addEventListener('click',function(){
    if(RM)return;
    toTop();
    finished=false;
    document.documentElement.classList.add('splash');
    lockScroll();
    if(tl)tl.kill();
    scheduleBuild();
  });
  var rz;
  window.addEventListener('resize',function(){
    /* بعد الافتتاحية لا إطار ولا عين ظاهرة: لا شيء يُعاد قياسه،
       والتمرير وشريط المتصفح لا يحرّكان شيئًا. أثناءها، تغيّر
       العرض وحده (تدوير/نافذة) يعيد الافتتاحية بقياس جديد حتى
       يبقى هدف المورف مطابقًا لمربع البحث. */
    if(finished||Math.abs(window.innerWidth-VW)<2)return;
    clearTimeout(rz);
    rz=setTimeout(function(){
      if(finished||Math.abs(window.innerWidth-VW)<2)return;
      if(tl)tl.kill();
      scheduleBuild();
    },150);
  });
})();

(function(){
  var items=[].slice.call(document.querySelectorAll('.item'));
  var q=document.getElementById('q'),count=document.getElementById('count'),empty=document.getElementById('empty');
  var sel={meter:'',theme:''};
  function norm(s){return (s||'')
    .replace(/[\u064B-\u0652\u0670\u0640]/g,'')
    .replace(/[إأآا]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
    .replace(/\s+/g,' ').trim();}
  items.forEach(function(it){
    var b=it.querySelector('b'),s=it.querySelector('span');
    it._hay=norm((b?b.textContent:'')+' '+(s?s.textContent:''));
    it._hay2=it._hay.replace(/ /g,'');
  });
  function apply(){
    var needle=norm(q.value),shown=0;
    items.forEach(function(it){
      var ok=true;
      if(needle&&it._hay.indexOf(needle)===-1&&it._hay2.indexOf(needle.replace(/ /g,''))===-1)ok=false;
      if(ok&&sel.meter){
        if(sel.meter==='__none__'){if(it.dataset.meter)ok=false;}
        else if(it.dataset.meter!==sel.meter)ok=false;
      }
      if(ok&&sel.theme){
        var th=it.dataset.themes?it.dataset.themes.split('|'):[];
        if(sel.theme==='__none__'){if(th.length)ok=false;}
        else if(th.indexOf(sel.theme)===-1)ok=false;
      }
      it.hidden=!ok; if(ok)shown++;
    });
    count.textContent=shown===32?'32 قصيدة':shown+' من 32 قصيدة';
    empty.hidden=shown!==0;
  }
  q.addEventListener('input',apply);
  [['meterRow','meter'],['themeRow','theme']].forEach(function(pair){
    var row=document.getElementById(pair[0]);
    row.addEventListener('click',function(e){
      var btn=e.target.closest('.chip'); if(!btn)return;
      row.querySelectorAll('.chip').forEach(function(c){c.classList.remove('on');});
      btn.classList.add('on');
      sel[pair[1]]=btn.dataset[pair[1]]||'';
      apply();
    });
  });
  apply();
})();
