// main frontend JS: handles background animation and can house helpers
(function(){
  // Canvas particles for subtle realistic animation with mouse parallax
  const canvas = document.getElementById('bg-canvas');
  const pointer = { x: window.innerWidth/2, y: window.innerHeight/2 };
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let w, h, particles;
    function resize(){ w = canvas.width = innerWidth; h = canvas.height = innerHeight; }
    window.addEventListener('resize', resize);
    resize();

    window.addEventListener('mousemove', (e)=>{ pointer.x = e.clientX; pointer.y = e.clientY; });

    function rand(min,max){ return Math.random()*(max-min)+min }
    function createParticles(){
      particles = [];
      for (let i=0;i<90;i++) particles.push({
        x:rand(0,w), y:rand(0,h), r:rand(0.6,3.6),
        vx:rand(-0.25,0.25), vy:rand(-0.05,0.4), hue:rand(150,210), depth: rand(0.2,1)
      });
    }
    createParticles();

    // animation loop uses pooled updates and stabilizes velocities
    function draw(){
      ctx.clearRect(0,0,w,h);
      for (let p of particles){
        // subtle attraction/repel to pointer for realism
        const dx = (pointer.x - p.x);
        const dy = (pointer.y - p.y);
        const dist = Math.max(20, Math.sqrt(dx*dx+dy*dy));
        const influence = Math.max(0, 1 - dist / (420 * p.depth));
        // gentle acceleration toward pointer
        p.vx += (dx / (22000)) * influence * (p.depth);
        p.vy += (dy / (22000)) * influence * (p.depth) - 0.0012 * p.depth;

        // dampening for smooth motion
        p.vx *= 0.995;
        p.vy *= 0.995;

        p.x += p.vx; p.y += p.vy;
        // wrap
        if (p.x < -100) p.x = w + 100; if (p.x > w + 100) p.x = -100;
        if (p.y > h + 100) p.y = -100; if (p.y < -100) p.y = h + 100;

        const size = p.r * (2 + p.depth*3);
        const g = ctx.createRadialGradient(p.x, p.y, size*0.1, p.x, p.y, size*2.8);
        g.addColorStop(0, `hsla(${p.hue},90%,60%,${0.14 * p.depth})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, size*2.8, 0, Math.PI*2); ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    draw();
  }

  // Parallax orbs (simple movement based on mouse)
  function updateOrbs(){
    const orbs = document.querySelectorAll('.orb');
    const cx = window.innerWidth/2, cy = window.innerHeight/2;
    orbs.forEach(o=>{
      const speed = parseFloat(o.dataset.speed || '0.2');
      const offsetX = (pointer.x - cx) * speed * 0.02;
      const offsetY = (pointer.y - cy) * speed * 0.02;
      // use translate3d for GPU acceleration
      o.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
    });
    requestAnimationFrame(updateOrbs);
  }
  updateOrbs();

  // Tilt effect for product cards
  function initTilt(){
    const cards = document.querySelectorAll('[data-tilt]');
    const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    cards.forEach(card => {
      let lastX = 0, lastY = 0;
      const rect = ()=>card.getBoundingClientRect();

      function onPointerMove(x,y){
        const r = rect();
        const px = (x - r.left) / r.width;
        const py = (y - r.top) / r.height;
        const rx = (py - 0.5) * (isTouch ? 6 : 10);
        const ry = (px - 0.5) * (isTouch ? -8 : -12);
        const tz = isTouch ? 6 : 12;
        // smooth transition using small interpolation
        lastX += (ry - lastX) * 0.18;
        lastY += (rx - lastY) * 0.18;
        card.style.transform = `perspective(900px) translateZ(${tz}px) rotateX(${lastY.toFixed(2)}deg) rotateY(${lastX.toFixed(2)}deg)`;
        card.style.boxShadow = `${-lastX*1.8}px ${lastY*1.2 + 10}px 40px rgba(2,6,23,0.6)`;
      }

      // pointer events cover mouse and touch where supported
      card.addEventListener('pointermove', (ev)=>{ onPointerMove(ev.clientX, ev.clientY); });
      card.addEventListener('pointerleave', ()=>{ card.style.transform=''; card.style.boxShadow=''; });
      // improve touch responsiveness: small tilt on touchstart
      card.addEventListener('pointerdown', (ev)=>{ onPointerMove(ev.clientX, ev.clientY); });
    });
  }
  setTimeout(initTilt, 220);

  // Title shimmer slow parallax
  (function(){
    const title = document.querySelector('.title-shimmer');
    if (!title) return;
    function move(){
      const cx = window.innerWidth/2;
      const dx = (pointer.x - cx) / cx;
      title.style.transform = `translateX(${dx*6}px) translateZ(0)`;
      requestAnimationFrame(move);
    }
    move();
  })();

  // Entrance: add launched class to cards for staggered reveal
  document.addEventListener('DOMContentLoaded', ()=>{
    const cardsWrap = document.querySelector('.cards');
    if (!cardsWrap) return;
    // help user see quick animation even on slow devices
    setTimeout(()=>{ cardsWrap.classList.add('launched'); }, 120);
  });

  // ripple effect on buttons (works for touch & mouse)
  document.addEventListener('pointerdown', (ev)=>{
    const btn = ev.target.closest('.btn');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const r = document.createElement('span');
    r.className = 'ripple';
    const size = Math.max(rect.width, rect.height) * 0.9;
    r.style.width = r.style.height = size + 'px';
    r.style.left = (ev.clientX - rect.left - size/2) + 'px';
    r.style.top = (ev.clientY - rect.top - size/2) + 'px';
    btn.appendChild(r);
    r.addEventListener('animationend', ()=> r.remove());
  }, {passive:true});

  // Expose small helper (could be expanded later)
  window.Decoders = window.Decoders || {};
})();

/* Custom cursor and trailing particles */
(function(){
  if (typeof document === 'undefined') return;
  const isCoarse = window.matchMedia && window.matchMedia('(pointer:coarse)').matches;
  if (isCoarse) return; // skip on touch devices

  const cursor = document.createElement('div');
  cursor.id = 'dec-cursor';
  cursor.innerHTML = '<div class="ring"></div><div class="dot"></div>';
  document.body.appendChild(cursor);

  let cx = window.innerWidth/2, cy = window.innerHeight/2;
  let tx = cx, ty = cy; // target
  let vx = 0, vy = 0;

  const ease = 0.18; // smoothing
  const cursorScaleHover = 1.18;

  const spawnTrail = (x,y)=>{
    const t = document.createElement('div');
    t.className = 'cursor-trail';
    const size = (Math.random() * 8) + 4;
    t.style.width = t.style.height = size + 'px';
    t.style.left = (x - size/2) + 'px';
    t.style.top = (y - size/2) + 'px';
    t.style.background = 'rgba(123,97,255,0.14)';
    t.style.transform = 'translateZ(0) scale(1)';
    t.style.opacity = '1';
    t.style.transition = 'transform 700ms cubic-bezier(.2,.9,.25,1), opacity 700ms linear';
    document.body.appendChild(t);
    requestAnimationFrame(()=>{ t.style.transform = 'translateZ(0) scale(3)'; t.style.opacity = '0'; });
    setTimeout(()=> t.remove(), 760);
  };

  let lastSpawn = 0;
  document.addEventListener('pointermove', (ev)=>{
    tx = ev.clientX; ty = ev.clientY;
    const now = Date.now();
    if (now - lastSpawn > 22){ // spawn trail ~45fps max
      spawnTrail(tx, ty);
      lastSpawn = now;
    }
  }, {passive:true});

  document.addEventListener('pointerdown', ()=>{ cursor.classList.add('active'); setTimeout(()=>cursor.classList.remove('active'), 220); });

  // hover reactions on interactive elements
  const hoverTargets = ['.btn', '[data-tilt]', 'a'];
  function handleEnter(){ cursor.classList.add('active'); cursor.style.transform = `scale(${cursorScaleHover})`; }
  function handleLeave(){ cursor.classList.remove('active'); cursor.style.transform = ''; }
  hoverTargets.forEach(sel=>{
    document.querySelectorAll(sel).forEach(el=>{
      el.addEventListener('pointerenter', handleEnter);
      el.addEventListener('pointerleave', handleLeave);
    });
  });

  function loop(){
    // lerp position
    cx += (tx - cx) * ease;
    cy += (ty - cy) * ease;
    // slight velocity damping for micro inertia
    vx += (tx - cx) * 0.02; vy += (ty - cy) * 0.02;
    vx *= 0.92; vy *= 0.92;
    const translate = `translate3d(${cx}px, ${cy}px, 0)`;
    cursor.style.transform = translate;
    requestAnimationFrame(loop);
  }
  loop();

  // hide default cursor to show custom (only when JavaScript active)
  document.documentElement.style.cursor = 'none';
  // respect reduced-motion: if user prefers reduced motion, minimize trail
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    document.removeEventListener('pointermove', spawnTrail);
  }
})();
