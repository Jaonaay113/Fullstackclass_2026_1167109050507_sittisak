const glow=document.querySelector('.cursor-glow');
    window.addEventListener('pointermove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px'});
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.12});
    document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
    document.querySelectorAll('.project').forEach(card=>card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();card.style.backgroundImage='radial-gradient(circle at '+(e.clientX-r.left)+'px '+(e.clientY-r.top)+'px, rgba(180,157,246,.18), transparent 180px)'}));
    document.querySelectorAll('.project').forEach(card=>card.addEventListener('pointerleave',()=>card.style.backgroundImage=''));
