/* افتتاحية العين + بحث وتصنيف الديوان.
   مصدر هذا الملف: ~/workspace/tools/diwan.js — الباني ينسخه إلى
   diwan/js/diwan.js، فعدّله هناك لا في الناتج.
   الإطار (إصلاح عمر 17 كانون الأول 2026): كان مستطيلًا مستدير الحواف
   عائمًا لا يغطي شيئًا ويقفز حجمه مع ظهور/اختفاء شريط المتصفح العلوي.
   الآن: (1) أبعاد ثابتة مقفلة عند التحميل، ولا يُعاد القياس إلا إذا
   تغيّر العرض (تدوير/نافذة)، فتغيّر الارتفاع وحده من شريط المتصفح لا
   يحرّك الإطار ولا العين. ارتفاع الإطار بـ100lvh (الشريط مخفي) لا
   100svh: بـsvh كان الإطار يقصر عن الشاشة عند اختفاء الشريط فتظهر
   فجوة أسفله (تصحيح عمر)؛ بـlvh يصل لآخر الشاشة دائمًا، وعند ظهور
   الشريط يكون حدّه السفلي تحت المنطقة الظاهرة فينكشف تدريجيًا مع
   اختفاء الشريط — بلا قفز لأن الأبعاد لا تتغير أصلًا. تمركز العين
   وحده على 100svh حتى تبقى بمنتصف الشاشة الظاهرة أثناء الافتتاحية.
   (2) الإطار يطابق حافة عمود
   المحتوى نفسه (نفس max-width وحشوة #content) فيصير حدّ لوحة الأدوات
   وقائمة القصائد لا مستطيلًا عائمًا حول فراغ.
   القصّ (طلب عمر: «اريد خارجه ما يظهر شي بس داخله»): الإطار نافذة —
   قناع ثابت (#mask داخل #geo) يغطي كل ما خارج الإطار بلون الخلفية
   الصافي، فلا يظهر خارجه محتوى ولا توهّج، والمحتوى يمرّ تحته عند
   التمرير فيُقصّ نظيفًا عند حدّ الإطار. يظهر القناع مع نهاية المورف،
   فالعين أثناء الافتتاحية ظاهرة كاملة ثم يبدأ القصّ. */
(function(){
  var FRAME_D='', AYN_D=document.getElementById('ayn').getAttribute('d');
  var RM=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY='diwan-ayn-splash';
  var tl=null, finished=false;
  var VW=0, VH=0, VS=0; /* أبعاد مقفلة: لا تتغير مع شريط المتصفح.
     VH ارتفاع الإطار بـ100lvh، VS ارتفاع التمركز بـ100svh */
  function probeH(unit){
    var probe=document.createElement('div');
    probe.style.cssText='position:fixed;top:0;left:0;width:0;height:100'+unit+';visibility:hidden;pointer-events:none';
    document.body.appendChild(probe);
    var h=probe.offsetHeight;
    probe.remove();
    return h;
  }
  function measure(){
    VW=window.innerWidth;
    VH=probeH('lvh')||window.innerHeight;
    VS=probeH('svh')||VH;
  }
  function layout(){
    if(!VW)measure();
    var W=VW, H=VH;
    var svg=document.getElementById('geo');
    svg.setAttribute('viewBox','0 0 '+W+' '+H);
    svg.setAttribute('preserveAspectRatio','none');
    /* حافة عمود المحتوى: #content ‏max-width:680 وحشوة
       clamp(30px,11vw,64px) — الإطار على نفس الحافة بالضبط،
       وحوافه 26px كحواف لوحة الأدوات، فيقرأ حدًّا للعمود. */
    var colW=Math.min(W,680);
    var pad=Math.min(64,Math.max(30,W*0.11));
    var x=Math.round(((W-colW)/2+pad)*10)/10, x2=W-x;
    var y=14, y2=H-y, r=26;
    FRAME_D='M'+(x+r)+','+y+' H'+(x2-r)+' A'+r+','+r+' 0 0 1 '+x2+','+(y+r)+
            ' V'+(y2-r)+' A'+r+','+r+' 0 0 1 '+(x2-r)+','+y2+
            ' H'+(x+r)+' A'+r+','+r+' 0 0 1 '+x+','+(y2-r)+
            ' V'+(y+r)+' A'+r+','+r+' 0 0 1 '+(x+r)+','+y+' Z';
    /* قناع القصّ: مستطيل الشاشة كله بثقب على شكل الإطار نفسه
       (evenodd) — خارجه خلفية صافية، وداخله المحتوى والتوهّج.
       يُنشأ مرة ويُحدَّث مع كل layout (تغيّر عرض فقط). */
    var mask=document.getElementById('mask');
    if(!mask){
      mask=document.createElementNS('http://www.w3.org/2000/svg','path');
      mask.setAttribute('id','mask');
      mask.setAttribute('fill-rule','evenodd');
      svg.insertBefore(mask,document.getElementById('ayn'));
    }
    mask.setAttribute('d','M0,0 H'+W+' V'+H+' H0 Z '+FRAME_D);
    // scale the 400x700 mockup canvas to fit, centred on the small
    // viewport (VS) so the ع sits mid visible screen during splash
    var s=Math.min(W/400,VS/700), ox=(W-400*s)/2, oy=(VS-700*s)/2;
    var scaled=AYN_D.replace(/-?\d*\.?\d+/g,(function(){var n=0;return function(m){
      var v=parseFloat(m); var out=(n%2===0)?(ox+v*s):(oy+v*s); n++; return Math.round(out*10)/10;
    };})());
    return scaled;
  }
  function finish(){
    finished=true;
    try{sessionStorage.setItem(KEY,'1');}catch(e){}
    document.documentElement.classList.remove('splash');
    gsap.set('#ayn',{attr:{d:FRAME_D},fillOpacity:0,stroke:'rgba(240,125,30,.55)',strokeWidth:1.5,
      strokeDasharray:'none',strokeDashoffset:0,opacity:1});
    gsap.set('#content',{clearProps:'opacity,visibility,transform'});
    gsap.set('#mask',{opacity:1});
  }
  function build(){
    finished=false;
    if(Math.abs(window.innerWidth-VW)>1)measure();
    var scaled=layout();
    var el=document.getElementById('ayn');
    gsap.set(el,{attr:{d:scaled},fillOpacity:0,stroke:'#F6EAD9',strokeWidth:2.5,opacity:1});
    var len=el.getTotalLength();
    gsap.set(el,{strokeDasharray:len,strokeDashoffset:len});
    gsap.set('#content',{autoAlpha:0,y:14});
    gsap.set('#mask',{opacity:0});
    tl=gsap.timeline({defaults:{ease:'power3.out'},onComplete:finish});
    tl.to(el,{strokeDashoffset:0,duration:1.2,ease:'power2.inOut'})
      .to(el,{fillOpacity:1,duration:0.45,ease:'power2.out'},'-=0.45')
      .set(el,{strokeDasharray:'none',strokeDashoffset:0})
      .addLabel('morph')
      .to('#ayn',{morphSVG:{shape:FRAME_D,shapeIndex:'auto'},duration:1.5,ease:'power3.inOut'},'morph')
      .to('#ayn',{fillOpacity:0,duration:1.1,ease:'power2.inOut'},'morph')
      .to('#ayn',{strokeWidth:1.5,stroke:'rgba(240,125,30,.55)',duration:1.2,ease:'power2.inOut'},'morph+=0.2')
      .to('#content',{autoAlpha:1,y:0,duration:0.8},'morph+=1.15')
      .to('#mask',{opacity:1,duration:0.8},'morph+=1.15');
    var t=new URLSearchParams(location.search).get('t');
    if(t!==null){tl.pause(parseFloat(t)||0);}
  }
  if(typeof gsap==='undefined'||typeof MorphSVGPlugin==='undefined'){
    document.documentElement.classList.remove('splash'); return;
  }
  gsap.registerPlugin(MorphSVGPlugin);
  var played=false;
  try{played=sessionStorage.getItem(KEY)==='1';}catch(e){}
  layout();
  if(RM||played){ finish(); } else { build(); }
  document.addEventListener('click',function(e){
    if(tl&&tl.isActive()&&e.target.id!=='replay'){ tl.progress(1); finish(); }
  });
  document.getElementById('replay').addEventListener('click',function(){
    if(RM)return;
    window.scrollTo(0,0);
    document.documentElement.classList.add('splash');
    if(tl)tl.kill();
    build();
  });
  var rz;
  window.addEventListener('resize',function(){
    /* تغيّر الارتفاع وحده = شريط المتصفح يظهر/يختفي: تجاهل تام،
       الإطار والعين لا يقفزان. إعادة القياس عند تغيّر العرض فقط. */
    if(Math.abs(window.innerWidth-VW)<2)return;
    clearTimeout(rz);
    rz=setTimeout(function(){
      if(Math.abs(window.innerWidth-VW)<2)return;
      if(tl&&tl.isActive()){tl.progress(1);}
      measure();
      layout();
      if(finished)finish();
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
