// ============================================
// MAIN.JS — Interactions & UI
// ============================================

// ---- CUSTOM CURSOR ----
const cursor      = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursorTrail');

document.addEventListener('mousemove', e => {
  cursor.style.left      = e.clientX + 'px';
  cursor.style.top       = e.clientY + 'px';
  cursorTrail.style.left = e.clientX + 'px';
  cursorTrail.style.top  = e.clientY + 'px';
});

document.addEventListener('mousedown', () => {
  cursor.style.transform = 'translate(-50%,-50%) scale(1.6)';
});
document.addEventListener('mouseup', () => {
  cursor.style.transform = 'translate(-50%,-50%) scale(1)';
});

// hover effect on links & buttons
document.querySelectorAll('a, button, .chip, .project-card').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursorTrail.style.transform = 'translate(-50%,-50%) scale(1.8)';
    cursorTrail.style.borderColor = '#ffe600';
  });
  el.addEventListener('mouseleave', () => {
    cursorTrail.style.transform = 'translate(-50%,-50%) scale(1)';
    cursorTrail.style.borderColor = '#ff2d87';
  });
});

// ---- SCROLL REVEAL ----
const revealEls = document.querySelectorAll(
  '.project-card, .tl-card, .about-grid, .skills-wrap, .contact-wrap, .edu-box'
);

revealEls.forEach(el => el.classList.add('reveal'));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.15 });

revealEls.forEach(el => observer.observe(el));

// ---- NAV SCROLL STYLE ----
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 60) {
    nav.style.borderBottomColor = 'rgba(255,230,0,0.4)';
    nav.style.background = 'rgba(5,5,16,0.95)';
  } else {
    nav.style.borderBottomColor = 'rgba(255,230,0,0.2)';
    nav.style.background = 'rgba(5,5,16,0.85)';
  }
});

// ---- ACTIVE NAV LINKS ----
const sections   = document.querySelectorAll('section[id]');
const navLinks   = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 100) {
      current = sec.getAttribute('id');
    }
  });
  navLinks.forEach(link => {
    link.style.color = link.getAttribute('href') === '#' + current
      ? '#ffe600'
      : '';
  });
});

// ---- MOBILE MENU ----
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});

function closeMobile() {
  mobileMenu.classList.remove('open');
}

// ---- SMOOTH SCROLL for nav links ----
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ---- TYPING EFFECT on hero tag ----
const heroTag = document.querySelector('.hero-tag');
if (heroTag) {
  const text = heroTag.textContent;
  heroTag.textContent = '';
  let i = 0;
  const type = () => {
    if (i < text.length) {
      heroTag.textContent += text[i++];
      setTimeout(type, 40);
    }
  };
  setTimeout(type, 500);
}

// ---- PIXEL CLICK EFFECT ----
document.addEventListener('click', e => {
  const pixels = ['#ffe600', '#ff2d87', '#b388ff', '#00d4ff', '#39ff14'];
  for (let k = 0; k < 6; k++) {
    const dot = document.createElement('div');
    dot.style.cssText = `
      position: fixed;
      left: ${e.clientX}px;
      top:  ${e.clientY}px;
      width: 6px; height: 6px;
      background: ${pixels[Math.floor(Math.random() * pixels.length)]};
      pointer-events: none;
      z-index: 9999;
      transition: all 0.5s ease;
      image-rendering: pixelated;
    `;
    document.body.appendChild(dot);
    setTimeout(() => {
      const dx = (Math.random() - 0.5) * 80;
      const dy = (Math.random() - 0.5) * 80;
      dot.style.transform    = `translate(${dx}px, ${dy}px)`;
      dot.style.opacity      = '0';
    }, 10);
    setTimeout(() => dot.remove(), 520);
  }
});

console.log('%c🚀 PRAGYAN.EXE LOADED', 'font-family:monospace;color:#ffe600;font-size:16px;background:#050510;padding:8px 16px;');
console.log('%c// AI & ML Engineer · Astronomer · Builder', 'font-family:monospace;color:#00d4ff;font-size:12px;');
