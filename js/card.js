gsap.registerPlugin(CustomEase, DrawSVGPlugin, Flip, MorphSVGPlugin);
CustomEase.create('idk', 'M0,0 C0.25,0.6 0.35,1 1,1');
CustomEase.create('lux', 'M0,0 C0.16,1 0.3,1 1,1');
CustomEase.create('fade', 'M0,0 C0.45,0 0.55,1 1,1');

var I18N = {
  en: { name:'Omar Hamza', roles:'Translator · SYRIA · 19+', loc:'SYRIA · 19+',
        exp1:'English–Arabic translation', exp2:'Front-end web development', exp3:"Ren'Py", exp4:'Retro ROM editing', exp5:'Arabic Poet',
        portfolio:'Portfolio', soon:'coming soon', games:'itch.io', instagram:'Instagram', email:'Email me', btn:'عربي' },
  ar: { name:'عمر حمزة', roles:'مترجم · سوريا · 19+', loc:'سوريا · 19+',
        exp1:'ترجمة إنجليزي–عربي', exp2:'تطوير واجهات الويب', exp3:"Ren'Py", exp4:'تحرير رومات الريترو', exp5:'شاعر عربي',
        portfolio:'بورتفوليو', soon:'قريبًا', games:'itch.io', instagram:'انستقرام', email:'راسلني', btn:'EN' }
};
var lang = localStorage.getItem('omrhmza-lang') || 'en';
var RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var shapes = document.querySelectorAll('.ic svg [pathLength]');
var dots = document.querySelectorAll('.ic svg .dot');
var swapEls = document.querySelectorAll('.swap');

function applyTexts(l){
  var d = I18N[l];
  document.querySelectorAll('[data-i18n]').forEach(function(el){ el.textContent = d[el.getAttribute('data-i18n')]; });
  document.getElementById('langBtn').textContent = d.btn;
  document.documentElement.lang = l;
  document.documentElement.dir = (l === 'ar') ? 'rtl' : 'ltr';
}
if (lang === 'ar') applyTexts('ar');
function undrawIcons(){
  gsap.set('.ic', {autoAlpha:0});
}
function drawIcons(at, dur, stag){
  var tl = gsap.timeline();
  tl.to('.ic', {autoAlpha:1, duration:dur || 0.55, ease:'idk', stagger:stag || 0.09, overwrite:'auto'}, at);
  return tl;
}

if (RM) {
  gsap.set('#intro', {display:'none'});
} else {
  var started = false;
  var start = function(){ if (started) return; started = true; initAnims(); };
  if (document.fonts && document.fonts.load) {
    var fontsNeeded = Promise.all([
      document.fonts.load('700 40px Thmanyah'),
      document.fonts.load('400 16px Thmanyah'),
      document.fonts.ready
    ]);
    Promise.race([fontsNeeded, new Promise(function(r){ setTimeout(r, 2500); })]).then(start);
    setTimeout(start, 3200);
  } else { start(); }
}
function initAnims(){
  var cardEl0 = document.getElementById('card');
  var geoEl = document.getElementById('geo');
  var gw = geoEl.clientWidth || Math.min(window.innerWidth * 0.92, 400);
  var gh = gw * 620 / 400;
  var sx = 400 / gw, sy = 620 / gh;
  function n(v){ return Math.round(v * 10) / 10; }
  function currentRectTarget(){
    var tw = cardEl0.offsetWidth * sx, th = cardEl0.offsetHeight * sy;
    var tx = (400 - tw) / 2, ty = (620 - th) / 2, tr = Math.max(6, 20 * sx);
    var ix = 9 * sx, iy = 9 * sy;
    tx += ix; ty += iy; tw -= 2 * ix; th -= 2 * iy;
    return 'M' + n(tx + tr) + ',' + n(ty) + ' H' + n(tx + tw - tr) + ' A' + n(tr) + ',' + n(tr) + ' 0 0 1 ' + n(tx + tw) + ',' + n(ty + tr) + ' V' + n(ty + th - tr) + ' A' + n(tr) + ',' + n(tr) + ' 0 0 1 ' + n(tx + tw - tr) + ',' + n(ty + th) + ' H' + n(tx + tr) + ' A' + n(tr) + ',' + n(tr) + ' 0 0 1 ' + n(tx) + ',' + n(ty + th - tr) + ' V' + n(ty + tr) + ' A' + n(tr) + ',' + n(tr) + ' 0 0 1 ' + n(tx + tr) + ',' + n(ty) + ' Z';
  }
  var geoTl = gsap.timeline({defaults:{ease:'idk'}});
  geoTl.fromTo('#morphPath', {drawSVG:'0%'}, {drawSVG:'100%', duration:0.7}, 0)
       .fromTo('.ohP', {drawSVG:'0%'}, {drawSVG:'100%', duration:0.65, stagger:0.15}, 0.25)
       .to('.ohP', {autoAlpha:0, duration:0.3}, 0.9)
       .to('#morphPath', {morphSVG:function(){ return currentRectTarget(); }, duration:0.7, ease:'lux'}, 0.9)
       .to('#intro', {backgroundColor:'rgba(23,11,2,0)', duration:0.4}, 1.2)
       .to('#intro', {autoAlpha:0, duration:0.3}, 1.5)
       .set('#intro', {display:'none'});
  var cardTl = gsap.timeline({defaults:{ease:'idk'}});
  cardTl.set('.ic', {autoAlpha:0}, 0)
       .fromTo('#card', {autoAlpha:0, y:16}, {autoAlpha:1, y:0, duration:0.9, ease:'lux'})
       .fromTo(swapEls, {autoAlpha:0, y:12}, {autoAlpha:1, y:0, duration:0.55, stagger:0.07}, 0.2)
       .fromTo('.divider .line', {scaleX:0}, {scaleX:1, duration:0.7}, 0.55)
       .fromTo('#langBtn', {autoAlpha:0}, {autoAlpha:1, duration:0.45}, 0.45)
       .add(drawIcons(0.55));
  var master = gsap.timeline();
  master.add(geoTl, 0).add(cardTl, 1.15);
  document.getElementById('intro').addEventListener('click', function(){ master.progress(1); });
}

document.addEventListener('click', function(e){
  var h = e.target.closest('.half');
  document.querySelectorAll('.half.on').forEach(function(x){ if (x !== h) x.classList.remove('on'); });
  if (h) h.classList.add('on');
});

document.getElementById('langBtn').addEventListener('click', function(){
  var next = (lang === 'en') ? 'ar' : 'en';
  lang = next;
  localStorage.setItem('omrhmza-lang', next);
  if (RM) { applyTexts(next); return; }
  document.body.classList.add('nolive');
  gsap.delayedCall(0.8, function(){ document.body.classList.remove('nolive'); });
  var movers = document.querySelectorAll('.row, .row .ic, .row .lbl, .row .tail, #langBtn, .exp .xp');
  var before = [];
  movers.forEach(function(el){ var r = el.getBoundingClientRect(); before.push([el, r.left, r.top]); });
  gsap.to('#shell', {keyframes:[
    {autoAlpha:0, duration:0.08, ease:'fade'},
    {autoAlpha:1, duration:0.37, ease:'fade'}
  ]});
  gsap.to('header.swap', {autoAlpha:0, y:-5, duration:0.15, ease:'fade'});
  gsap.delayedCall(0.15, function(){
    applyTexts(next);
    gsap.fromTo('header.swap', {autoAlpha:0, y:6}, {autoAlpha:1, y:0, duration:0.32, ease:'fade'});
    before.forEach(function(rec){
      var el = rec[0];
      var r = el.getBoundingClientRect();
      var dx = rec[1] - r.left, dy = rec[2] - r.top;
      if (dx || dy) gsap.fromTo(el, {x:dx, y:dy}, {x:0, y:0, duration:0.45, ease:'lux'});
    });
  });
});
