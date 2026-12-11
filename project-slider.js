{
  const track = document.querySelector('#work .build-index');
  const cards = [...track.children];
  const mobile = matchMedia('(max-width: 650px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const controls = document.createElement('div');
  controls.className = 'project-controls';
  controls.innerHTML = '<button type="button" aria-label="Previous project">← Back</button><span role="status" aria-live="polite"></span><button type="button" aria-label="Next project">Next →</button>';
  track.after(controls);
  const [back, next] = controls.querySelectorAll('button');
  const status = controls.querySelector('[role="status"]');
  let index = 0;
  let busy = false;
  let generation = 0;
  function render() {
    cards.forEach((card, i) => {
      const depth = (i - index + cards.length) % cards.length;
      card.style.setProperty('--depth', depth);
      card.classList.toggle('front-card', i === index);
      card.inert = mobile.matches && i !== index;
      if (mobile.matches && i !== index) card.setAttribute('aria-hidden', 'true');
      else card.removeAttribute('aria-hidden');
    });
    back.disabled = busy || index === 0;
    next.disabled = busy || index === cards.length - 1;
    status.textContent = (index + 1) + ' / ' + cards.length;
  }
  async function move(direction) {
    if (busy || !mobile.matches) return;
    const target = Math.max(0, Math.min(cards.length - 1, index + direction));
    if (target === index) return;
    busy = true;
    render();
    const version = ++generation;
    const outgoing = cards[index];
    const incoming = cards[target];
    outgoing.style.zIndex = '8';
    incoming.style.zIndex = '7'; incoming.classList.add('entering-card');
    const departure = 'translateX(-82px) translateY(-24px) rotate(-9deg) scale(.94)';
    const deckBottom = 'translateY(30px) scale(.94)';
    const outgoingFrames = reducedMotion.matches
      ? [{opacity:1}, {opacity:0}]
      : [
          {transform:'translateY(0) scale(1)', zIndex:10},
          {transform:departure, zIndex:10, offset:.44},
          {transform:departure, zIndex:1, offset:.54},
          {transform:deckBottom, zIndex:1}
        ];
    const incomingFrames = reducedMotion.matches
      ? [{opacity:0}, {opacity:1}]
      : [
          {transform:'translateY(10px) scale(.98)'},
          {transform:'translateY(10px) scale(.98)', offset:.42},
          {transform:'translateY(0) scale(1)', offset:.8},
          {transform:'translateY(0) scale(1)'}
        ];
    incoming.style.zIndex = '9';
    const options = {
      duration: reducedMotion.matches ? 700 : 2000,
      easing:'cubic-bezier(.4,0,.2,1)',
      fill:'forwards'
    };
    const animations = [
      outgoing.animate(outgoingFrames, options),
      incoming.animate(incomingFrames, options)
    ];
    cards.forEach((card, i) => {
      if (card === outgoing || card === incoming || reducedMotion.matches) return;
      const oldDepth = (i - index + cards.length) % cards.length;
      const newDepth = (i - target + cards.length) % cards.length;
      animations.push(card.animate([
        {transform:'translateY(' + oldDepth * 10 + 'px) scale(' + (1 - oldDepth * .02) + ')'},
        {transform:'translateY(' + newDepth * 10 + 'px) scale(' + (1 - newDepth * .02) + ')'}
      ], options));
    });
    await Promise.allSettled(animations.map(animation => animation.finished));
    if (version !== generation) return;
    index = target;
    busy = false;
    animations.forEach(animation => animation.cancel());
    outgoing.style.zIndex = '';
    incoming.style.zIndex = ''; incoming.classList.remove('entering-card');
    render();
  }
  back.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  let touchStart;
  track.addEventListener('touchstart', event => {
    const point = event.touches[0];
    touchStart = {x: point.clientX, y: point.clientY};
  }, {passive:true});
  track.addEventListener('touchend', event => {
    if (!touchStart) return;
    const point = event.changedTouches[0];
    const dx = point.clientX - touchStart.x;
    const dy = point.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
  }, {passive:true});
  function reset() {
    generation++;
    busy = false;
    cards.forEach(card => {
      card.getAnimations().forEach(animation => animation.cancel());
      card.style.zIndex = ''; card.classList.remove('entering-card');
    });
    render();
  }
  mobile.addEventListener('change', reset);
  reducedMotion.addEventListener('change', reset);
  render();
}


