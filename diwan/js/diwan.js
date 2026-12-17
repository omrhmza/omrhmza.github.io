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
  var aynEl=document.getElementById('ayn');
  if(!aynEl)return; /* صفحة قصيدة: لا افتتاحية هنا */
  var AYN_D=aynEl.getAttribute('d');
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
    /* صفوف القائمة تطلع متتابعة بعد وصول العين، لا أثناء مورفها:
       الظاهر على الشاشة وحده يُتتابع (transform/opacity لصفوف
       صغيرة)، وما تحت الطية يظهر دفعة واحدة فلا طبقات زائدة. */
    var itemEls=[].slice.call(document.querySelectorAll('#content .item'));
    gsap.set(itemEls,{y:16});
    var visItems=itemEls.filter(function(it){
      return !it.hidden&&it.getBoundingClientRect().top<VH+40;
    });
    var restEls=itemEls.filter(function(it){return visItems.indexOf(it)===-1;})
      .concat([].slice.call(document.querySelectorAll('#content footer')));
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
      .to(visItems,{autoAlpha:1,y:0,duration:0.5,ease:'power2.out',
        stagger:{amount:0.45,ease:'power1.out'}},'morph+=1.2')
      .to(restEls,{autoAlpha:1,y:0,duration:0.4,ease:'power2.out'},'morph+=1.2')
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

/* بحث وتصنيف الفهرس + أنميشنه بـGSAP: الفلترة والبحث يحرّكان
   الصفوف بـFlip (الداخل يظهر منزلقًا والخارج يتلاشى والباقي ينزلق
   لمكانه)، العدّاد يعدّ رقميًا، تركيز البحث يكبّره قليلًا بتوهّج
   برتقالي، واختيار الشريحة نبضة صغيرة. تقليل الحركة أو غياب
   GSAP/Flip أو أثناء الافتتاحية: تطبيق فوري بلا حركة. */
(function(){
  var q=document.getElementById('q');
  if(!q)return; /* صفحة قصيدة */
  var items=[].slice.call(document.querySelectorAll('.item'));
  var count=document.getElementById('count'),empty=document.getElementById('empty');
  var sel={meter:'',theme:''};
  var RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canFlip=!RM&&typeof gsap!=='undefined'&&typeof Flip!=='undefined';
  if(canFlip)gsap.registerPlugin(Flip);
  function norm(s){return (s||'')
    .replace(/[\u064B-\u0652\u0670\u0640]/g,'')
    .replace(/[إأآا]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي')
    .replace(/\s+/g,' ').trim();}
  items.forEach(function(it){
    var b=it.querySelector('b'),s=it.querySelector('span');
    it._hay=norm((b?b.textContent:'')+' '+(s?s.textContent:''));
    it._hay2=it._hay.replace(/ /g,'');
  });
  var shownNow=items.length,countObj={v:items.length},countTween=null;
  function countText(n){return n===items.length?items.length+' قصيدة':n+' من '+items.length+' قصيدة';}
  function setCount(n,animate){
    if(countTween){countTween.kill();countTween=null;}
    if(!animate||RM||typeof gsap==='undefined'){
      countObj.v=n;count.textContent=countText(n);return;
    }
    countTween=gsap.to(countObj,{v:n,duration:0.45,ease:'power2.out',
      onUpdate:function(){count.textContent=countText(Math.round(countObj.v));},
      onComplete:function(){countObj.v=n;count.textContent=countText(n);countTween=null;}});
  }
  function apply(animate){
    var needle=norm(q.value),shown=0,okList=[];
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
      okList.push(ok); if(ok)shown++;
    });
    var splash=document.documentElement.classList.contains('splash');
    if(!animate||!canFlip||splash){
      items.forEach(function(it,i){it.hidden=!okList[i];});
      empty.hidden=shown!==0;
      shownNow=shown;setCount(shown,false);
      return;
    }
    /* كتابة سريعة بالبحث: اقتل أي Flip جارٍ وابدأ من الحالة
       البصرية الحالية حتى لا تتراكم الحركات أو تقفز الصفوف. */
    Flip.killFlipsOf(items);
    var contentEl=document.getElementById('content');
    var h0=contentEl?contentEl.offsetHeight:0;
    var state=Flip.getState(items);
    items.forEach(function(it,i){it.hidden=!okList[i];});
    /* الصفوف تصير مطلقة الموضع أثناء Flip فينهار ارتفاع الحاوية
       ويقفز الفوتر؛ نثبّت الارتفاع القديم ونحرّكه للجديد بنفس
       مدة الحركة فيتحرك الفوتر بسلاسة مع الصفوف. */
    if(contentEl){
      var h1=contentEl.offsetHeight;
      contentEl.style.minHeight=h0+'px';
      gsap.to(contentEl,{minHeight:h1,duration:0.45,ease:'power2.inOut',
        overwrite:'auto',
        onComplete:function(){contentEl.style.minHeight='';}});
    }
    empty.hidden=shown!==0;
    if(shown===0){
      gsap.fromTo(empty,{autoAlpha:0,y:8},{autoAlpha:1,y:0,duration:0.35,
        ease:'power2.out',overwrite:'auto',
        onComplete:function(){gsap.set(empty,{clearProps:'opacity,visibility,transform'});}});
    }
    Flip.from(state,{duration:0.45,ease:'power2.inOut',absolute:true,scale:false,
      onEnter:function(els){
        return gsap.fromTo(els,{opacity:0,y:16},
          {opacity:1,y:0,duration:0.4,ease:'power2.out',stagger:0.03,overwrite:'auto'});
      },
      onLeave:function(els){
        return gsap.to(els,{opacity:0,y:-12,duration:0.3,ease:'power2.in',overwrite:'auto'});
      },
      onComplete:function(){gsap.set(items,{clearProps:'opacity,transform'});}
    });
    shownNow=shown;setCount(shown,true);
  }
  q.addEventListener('input',function(){apply(true);});
  [['meterRow','meter'],['themeRow','theme']].forEach(function(pair){
    var row=document.getElementById(pair[0]);
    row.addEventListener('click',function(e){
      var btn=e.target.closest('.chip'); if(!btn)return;
      row.querySelectorAll('.chip').forEach(function(c){c.classList.remove('on');});
      btn.classList.add('on');
      sel[pair[1]]=btn.dataset[pair[1]]||'';
      if(!RM&&typeof gsap!=='undefined'){
        gsap.fromTo(btn,{scale:1},{scale:1.07,duration:0.14,yoyo:true,repeat:1,
          ease:'power2.out',overwrite:'auto',
          onComplete:function(){gsap.set(btn,{clearProps:'transform'});}});
      }
      apply(true);
    });
  });
  /* تركيز البحث: تكبير خفيف وتوهّج برتقالي بـGSAP (الحدّ نفسه
     من CSS :focus)؛ عند الخروج يرجع وينظّف الستايل المضمّن. */
  if(!RM&&typeof gsap!=='undefined'){
    q.addEventListener('focus',function(){
      gsap.to(q,{scale:1.012,duration:0.35,ease:'power2.out',overwrite:'auto',
        boxShadow:'0 0 0 3px rgba(240,125,30,.45), 0 10px 30px rgba(240,125,30,.12)'});
    });
    q.addEventListener('blur',function(){
      gsap.to(q,{scale:1,duration:0.35,ease:'power2.out',overwrite:'auto',
        boxShadow:'0 0 0 0 rgba(240,125,30,0), 0 0 0 rgba(240,125,30,0)',
        onComplete:function(){gsap.set(q,{clearProps:'transform,boxShadow'});}});
    });
  }
  apply(false);
})();

/* صفحات القصائد: الأبيات تنكشف شطرًا شطرًا بإيقاع البيت (الشطران
   متقاربان وبين بيت وبيت فاصل أطول)، العنوان والميتا أولًا
   والسابق/التالي أخيرًا. القصائد الطويلة ينضغط تتابعها بسقف
   زمني فلا تطول الحركة، والتمرير غير مقفول هنا. السابق/التالي
   ينزلق كتقليب صفحة ثم ينتقل، مع مهلة احتياطية للانتقال حتى
   لا يتعطل التنقل أبدًا. تقليل الحركة أو غياب GSAP: ظهور فوري.
   سكربت ما قبل الرسم بالصفحة يضيف html.poem-anim فيخفي النص
   قبل أول رسم (لا وميض)، وله مهلة احتياطية تزيله إن فشل التحميل. */
(function(){
  var main=document.querySelector('body.page-poem main');
  if(!main)return; /* فهرس الديوان */
  var RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(window.__poemFallback){clearTimeout(window.__poemFallback);window.__poemFallback=null;}
  var root=document.documentElement;
  if(RM||typeof gsap==='undefined'){root.classList.remove('poem-anim');return;}
  gsap.ticker.lagSmoothing(0);
  var head=[main.querySelector(':scope > a'),main.querySelector('h1'),
            main.querySelector('.sub'),main.querySelector('.meta')]
           .filter(function(el){return !!el;});
  var flow=[].slice.call(main.querySelectorAll('.line,h2,.note'));
  var tail=[main.querySelector('.nav'),main.querySelector('footer')]
           .filter(function(el){return !!el;});
  /* إيقاع البيت: كل شطرين بيت؛ العناوين الفرعية والملاحظات تأخذ
     موضعها من عدد الأبيات قبلها فلا تكسر الإيقاع. */
  var lineNo=0,slots=flow.map(function(el){
    if(el.classList.contains('line')){
      var s={el:el,pair:Math.floor(lineNo/2),within:lineNo%2};lineNo++;return s;
    }
    return {el:el,pair:Math.ceil(lineNo/2),within:0};
  });
  var pairs=Math.max(1,Math.ceil(lineNo/2));
  var pairGap=Math.min(0.3,1.9/pairs);
  var withinGap=Math.min(0.1,pairGap*0.45);
  var flowStart=0.35;
  gsap.set(head,{autoAlpha:0,y:14});
  gsap.set(flow,{autoAlpha:0,y:12});
  gsap.set(tail,{autoAlpha:0,y:10});
  root.classList.remove('poem-anim'); /* الإخفاء صار بيد GSAP الآن */
  var all=head.concat(flow,tail);
  var tl=gsap.timeline({defaults:{ease:'power2.out'},
    onComplete:function(){gsap.set(all,{clearProps:'opacity,visibility,transform'});}});
  tl.to(head,{autoAlpha:1,y:0,duration:0.55,stagger:0.09},0);
  slots.forEach(function(s){
    tl.to(s.el,{autoAlpha:1,y:0,duration:0.55},
          flowStart+s.pair*pairGap+s.within*withinGap);
  });
  tl.to(tail,{autoAlpha:1,y:0,duration:0.5,stagger:0.08},
        flowStart+pairs*pairGap+0.15);
  /* السابق/التالي: انزلاق كتقليب صفحة (التالي يمينًا في RTL
     والسابق يسارًا) ثم انتقال؛ النقر المعدَّل يبقى طبيعيًا. */
  main.querySelectorAll('.nav a').forEach(function(a){
    a.addEventListener('click',function(e){
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
      e.preventDefault();
      var next=a.textContent.indexOf('التالي')>-1;
      var href=a.href,done=false;
      function go(){if(!done){done=true;window.location.href=href;}}
      setTimeout(go,450);
      gsap.to(main,{x:next?46:-46,autoAlpha:0,duration:0.32,
        ease:'power2.in',overwrite:'auto',onComplete:go});
    });
  });
})();
