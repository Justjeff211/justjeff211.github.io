'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const menu = one('#menu');
const links = one('#links');
function toggleMenu(open) {
  links.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.hidden = false;
menu.onclick = () => toggleMenu(!links.classList.contains('open'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (event.target !== menu) toggleMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.mast')) toggleMenu(false);
});
document.documentElement.classList.add('enhanced');
function progress() {
  one('progress').value = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
}
addEventListener('scroll', progress, {passive:true});
progress();

function headline(line) {
  const phrases = [
    'ENGINEERING SECURE SYSTEMS.',
    'ANALYSING ADVERSARIAL BEHAVIOUR.',
    'SECURING DIGITAL IDENTITIES.',
    'INVESTIGATING SECURITY EVENTS.',
    'ARCHITECTING CLOUD ENVIRONMENTS.',
    'DEVELOPING SECURE PIPELINES.'
  ];
  const control = one('#pause');
  let index = 0, paused = false, visible = true;
  line.setAttribute('aria-label', 'Technical interests: ' + phrases.join(' '));
  line.setAttribute('role', 'img');
  function change(animate) {
    const old = [...line.children].map(el => ({
      letter: el.textContent, x: el.getBoundingClientRect().left, el
    }));
    const phrase = phrases[index];
    const nodes = [...phrase].map((letter,i) => {
      const span = document.createElement('span');
      span.textContent = letter;
      if (i > phrase.lastIndexOf(' ')) span.className = 'accent';
      return span;
    });
    line.replaceChildren(...nodes);
    if (!animate) return;
    // Reuse the nearest occurrence of each shared glyph's previous position.
    const rect = line.getBoundingClientRect();
    const positions = nodes.map(el => el.getBoundingClientRect().left);
    nodes.forEach((el,i) => {
      const x = positions[i];
      const matches = old.filter(g => g.letter === el.textContent);
      const match = matches.sort((a,b) => Math.abs(x-a.x)-Math.abs(x-b.x))[0];
      if (match) old.splice(old.indexOf(match),1);
      el.animate([
        {transform:match ? 'translateX('+(match.x-x)+'px)' : 'translateY(60%) scaleY(.2)', filter:'blur(1px)', opacity:match ? .95 : 0, fontWeight:400},
        {textShadow:'0 0 12px #3d7bff',fontWeight:880,offset:.48},
        {transform:'none',filter:'none',opacity:1,fontWeight:650}
      ], {duration:560,delay:i*5,fill:'backwards',easing:'cubic-bezier(.2,.68,.2,1)'});
    });
    for (const g of old) {
      Object.assign(g.el.style,{position:'absolute',top:'0',left:g.x-rect.left+'px'});
      line.append(g.el);
      g.el.animate([{opacity:1},{opacity:0,transform:'translateY(-55%) scaleY(.1)',filter:'blur(3px)'}],210).onfinish=()=>g.el.remove();
    }
  }
  control.hidden = motion.matches;
  motion.onchange = () => control.hidden = motion.matches;
  control.onclick = () => {
    paused = !paused;
    control.textContent = paused ? '▶' : 'Ⅱ';
    control.setAttribute('aria-label', (paused ? 'Resume' : 'Pause')+' headline');
  };
  change(false);
  new IntersectionObserver(([entry]) => visible=entry.isIntersecting).observe(line);
  setInterval(() => {
    if (!paused && visible && !document.hidden && !motion.matches) {
      index = (index+1)%phrases.length;
      change(true);
    }
  },4100);
}
if (one('#morph')) document.fonts.ready.then(()=>headline(one('#morph')));

const viewer = one('dialog');
function show(media) {
  viewer.lastElementChild.replaceWith(media);
  viewer.showModal();
  viewer.scrollLeft = 0;
}
all('.zoom').forEach(link => link.onclick = e => {
  if (!viewer.showModal) return;
  e.preventDefault();
  const full = new Image();
  full.alt = link.firstElementChild.alt;
  full.src = link.href;
  show(full);
});
all('.diagram-art').forEach(el => {
  const svg = el.querySelector('svg');
  if (!svg) return;
  svg.setAttribute('preserveAspectRatio','xMidYMid meet');
  el.removeAttribute('aria-hidden');
  el.tabIndex = 0;
  el.setAttribute('role','button');
  el.setAttribute('aria-label','Enlarge diagram for '+el.closest('.tile').querySelector('h3').textContent);
  el.onclick = () => show(svg.cloneNode(true));
  el.onkeydown = e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      el.click();
    }
  };
});
all('.tile-toggle').forEach(btn=>{
  const detail=btn.nextElementSibling;
  detail.inert=true;
  btn.addEventListener('click',()=>detail.inert=btn.getAttribute('aria-expanded')!=='true');
});
if (one('#filter')) one('#filter').onchange = e => {
  const value = e.target.value;
  all('.rule').forEach(rule => rule.hidden = value!=='All' && !rule.dataset.category.includes(value));
};
all('.copy').forEach(btn => btn.onclick = async () => {
  const code=btn.previousElementSibling;
  try {
    await navigator.clipboard.writeText(code.textContent);
    btn.textContent='Copied';
  } catch {
    getSelection().selectAllChildren(code);
    btn.textContent='Selected · copy manually';
  }
  setTimeout(()=>btn.textContent='Copy query',2200);
});

if (new Date().getMonth()===11 && !motion.matches) document.body.classList.add('frost');
const up=document.createElement('a');
up.className='jump';
up.href='#top';
up.textContent='↑';
up.setAttribute('aria-label','Back to top');
up.hidden=true;
document.body.append(up);
addEventListener('scroll',()=>up.hidden=scrollY<innerHeight,{passive:true});
if ('IntersectionObserver' in window) {
  const offscreen=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries) {
      target.style.animationPlayState=isIntersecting?'running':'paused';
    }
  });
  all('.chip,.ticker-track,.pulse-ring,.scan-line,.flow-dash').forEach(el=>offscreen.observe(el));
}
