// Shared behavior for subpages: background paths, scroll reveals, CTA particles.
// index.html keeps its own inline copy (single-file spec) plus the loader/hero logic.

// ── Scroll-triggered reveals ──────────────────────────────────────────
(function() {
  if (!window.IntersectionObserver) return;
  var highlightObs = new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting) {
        setTimeout(function() { e.target.classList.add('swept'); }, 250);
        highlightObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.scroll-highlight').forEach(function(el) { highlightObs.observe(el); });

  var fadeObs = new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        fadeObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.fade-up').forEach(function(el) { fadeObs.observe(el); });
})();

// ── Background flowing paths + CTA particle burst ─────────────────────
(function() {
  var ns = 'http://www.w3.org/2000/svg';
  var svg = document.getElementById('bg-svg');
  if (svg) {
    [1, -1].forEach(function(position) {
      for (var i = 0; i < 36; i++) {
        var p  = i * 5 * position;
        var d  = 'M-'+(380-p)+' -'+(189+i*6)+
                 'C-'+(380-p)+' -'+(189+i*6)+' -'+(312-p)+' '+(216-i*6)+' '+(152-p)+' '+(343-i*6)+
                 'C'+(616-p)+' '+(470-i*6)+' '+(684-p)+' '+(875-i*6)+' '+(684-p)+' '+(875-i*6);
        var path = document.createElementNS(ns, 'path');
        path.setAttribute('d', d);
        path.setAttribute('stroke', 'white');
        path.setAttribute('stroke-width', String(0.5 + i * 0.043));
        path.setAttribute('fill', 'none');
        path.style.cssText =
          'stroke-dasharray:500 2000;opacity:'+(0.04+i*0.007)+';' +
          'animation:bgPathFlow '+(20+Math.random()*10).toFixed(1)+'s linear '+
          (-Math.random()*30).toFixed(1)+'s infinite';
        svg.appendChild(path);
      }
    });
  }

  function spawnParticles(anchor) {
    anchor.addEventListener('click', function() {
      var rect = anchor.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      for (var i = 0; i < 8; i++) {
        (function(i) {
          var p = document.createElement('div');
          var angle = (i / 8) * Math.PI * 2;
          var dist = 40 + Math.random() * 25;
          var tx = Math.cos(angle) * dist;
          var ty = Math.sin(angle) * dist;
          p.style.cssText = 'position:fixed;left:'+cx+'px;top:'+cy+'px;width:5px;height:5px;border-radius:50%;background:'+(i%2?'#418EC7':'#1457C2')+';pointer-events:none;z-index:100;transform:translate(-50%,-50%);transition:transform 0.55s ease-out,opacity 0.55s ease-out;';
          document.body.appendChild(p);
          requestAnimationFrame(function() { requestAnimationFrame(function() {
            p.style.transform = 'translate(calc(-50% + '+tx+'px),calc(-50% + '+ty+'px)) scale(0)';
            p.style.opacity = '0';
            setTimeout(function() { p.remove(); }, 600);
          }); });
        })(i);
      }
    });
  }
  document.querySelectorAll('.btn-dark').forEach(function(btn) { spawnParticles(btn); });
})();
