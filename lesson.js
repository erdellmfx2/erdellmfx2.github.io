(() => {
  'use strict';
  const lesson = document.querySelector('#lesson.emlesson');
  if (!lesson || lesson.classList.contains('is-live')) return;
  const pin = lesson.querySelector('.emlesson-pin');
  const sheet = lesson.querySelector('.emlesson-sheet');
  const steps = [...lesson.querySelectorAll('.emlesson-steps li')];
  const equations = [...lesson.querySelectorAll('[data-eq]')];
  const nav = lesson.querySelector('.emlesson-nav');
  const buttons = [...nav.querySelectorAll('[data-step]')];
  const live = lesson.querySelector('.emlesson-live');
  const part = Object.fromEntries([...lesson.querySelectorAll('[data-part]')].map(e => [e.dataset.part,e]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const limit = x => Math.min(1,Math.max(0,x));
  const smooth = x => (x = limit(x), x*x*(3-2*x));
  const move = (name,x,y,a=0,s=1) => part[name].setAttribute('transform','translate('+x+' '+y+') rotate('+a+') scale('+s+')');
  const opacity = (name,v) => part[name].setAttribute('opacity',v);
  let top=0, travel=0, stage=-1, last=-1, ticking=false;
  const spoken = ['x squared plus six x.','x squared plus three x plus three x.','x squared plus six x plus nine equals x plus three, squared.','x squared plus six x equals the square of x plus three, minus nine.'];
  function draw(t) {
    if(Math.abs(last-t)<0.00001) return;
    last=t;
    const a=smooth((t-.12)/.74), b=smooth((t-1.2)/.66), c=smooth((t-2.2)/.64);
    // The moving strip pivots on a broad arc below the stationary one.
    const bend=Math.sin(Math.PI*a);
    move('paper',0,10-7*t);
    move('pieces',-30+37*a-63*c,36-30*a);
    move('moving',430-198*a+72*bend,156+126*a+102*bend,-90+90*a);
    part['moving-label'].setAttribute('transform','rotate('+(90-90*a)+')');
    part.edge.setAttribute('transform','translate('+(-5*(1-a))+' '+(5*a)+')');
    opacity('start',1-smooth(a*5)); opacity('side',1-smooth(b*2));
    opacity('end',smooth((b-.55)/.45));
    opacity('hole',smooth((a-.62)/.38)*(1-smooth(b*1.7)));
    opacity('corner',smooth(b*3)); move('corner',358+112*(1-b),282-80*(1-b),-14*(1-b),.84+.16*b);
    opacity('fill',smooth((b-.7)/.3)*(1-smooth(c*3)));
    opacity('undo',smooth((c-.12)/.88)); move('undo',481+14*(1-c),192-26*(1-c),0,.84+.16*c);
    const next=Math.round(t);
    if(next===stage) return;
    stage=next;
    steps.forEach((e,i)=>e.classList.toggle('is-current',i===stage));
    equations.forEach((e,i)=>e.classList.toggle('is-current',i===stage));
    buttons.forEach((e,i)=>e.setAttribute('aria-pressed',String(i===stage)));
    live.textContent=spoken[stage]+' '+steps[stage].textContent;
  }
  function update() {
    ticking=false;
    if (!travel) return;
    draw(3*limit((top-lesson.getBoundingClientRect().top)/travel));
  }
  function onScroll(){ if(travel && !ticking){ticking=true; requestAnimationFrame(update);} }
  function layout() {
    top=window.innerWidth>830?82:72;
    const avail=window.innerHeight-top;
    const fits=sheet.offsetHeight+35<=avail;
    travel=!reduce.matches && fits ? Math.min(1420,Math.round(avail*1.46)) : 0;
    lesson.style.setProperty('--lesson-top',top+'px');
    lesson.style.setProperty('--lesson-pin',avail+'px');
    lesson.style.setProperty('--lesson-travel',travel+'px');
    lesson.classList.toggle('is-scrub',!!travel);
    if(travel) update(); else draw(Math.max(0,stage));
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{
    if(travel){
      const y=window.scrollY+lesson.getBoundingClientRect().top-top+travel*i/3;
      window.scrollTo({top:y,behavior:'instant'});
    }
    draw(i);
  }));
  nav.hidden=false;
  lesson.classList.add('is-live');
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',layout,{passive:true});
  if (reduce.addEventListener) reduce.addEventListener('change',layout);
  if (window.ResizeObserver) new ResizeObserver(layout).observe(sheet);
  if (document.fonts) document.fonts.ready.then(layout);
  layout();
})();
