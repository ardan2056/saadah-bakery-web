/**
 * Sa'adah Bakery & Cafe - Motion, GSAP ScrollTrigger & Lenis Smooth Scroll Engine
 * 1. Lenis: Smooth Scroll
 * 2. GSAP + ScrollTrigger: Title word-by-word reveal on scroll
 * 3. Motion: Card entrance stagger animation & hover physics
 */

(function () {
  'use strict';

  // 0. Inject Protective CSS Immediately
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    .word-wrap {
      display: inline-block !important;
      overflow: hidden !important;
      vertical-align: top !important;
      margin: 0 0.26em 0 0 !important;
      padding: 0 !important;
      line-height: inherit !important;
      text-transform: none !important;
      letter-spacing: normal !important;
      font-size: inherit !important;
      font-weight: inherit !important;
      white-space: normal !important;
    }
    .word-wrap:last-child {
      margin-right: 0 !important;
    }
    .word-wrap .word-inner {
      display: inline-block !important;
      will-change: transform, opacity !important;
      line-height: inherit !important;
      text-transform: inherit !important;
      letter-spacing: inherit !important;
      font-size: inherit !important;
      font-weight: inherit !important;
      color: inherit !important;
      margin: 0 !important;
      padding: 0 !important;
    }
  `;
  document.head.appendChild(styleEl);

  // 1. Inisialisasi Lenis Smooth Scroll
  let lenis = null;
  if (typeof Lenis !== 'undefined') {
    try {
      lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        touchMultiplier: 1.5,
        infinite: false
      });

      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      } else {
        function raf(time) {
          lenis.raf(time);
          requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
      }
    } catch (e) {
      console.warn('Lenis init warning:', e);
    }
  }

  // 2. Pembagi Kata Presisi (Preserving Line Breaks & Spasi)
  function splitIntoWords(element) {
    if (element.getAttribute('data-split-done') === 'true') return [];
    element.setAttribute('data-split-done', 'true');

    const nodes = Array.from(element.childNodes);
    element.innerHTML = '';
    const inners = [];

    nodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent;
        // Split by whitespace
        const words = text.split(/\s+/).filter(Boolean);
        words.forEach((word) => {
          const wrap = document.createElement('span');
          wrap.className = 'word-wrap';
          wrap.style.cssText = 'display:inline-block !important;overflow:hidden !important;vertical-align:top !important;margin:0 0.26em 0 0 !important;padding:0 !important;line-height:inherit !important;text-transform:none !important;';

          const inner = document.createElement('span');
          inner.className = 'word-inner';
          inner.style.cssText = 'display:inline-block !important;transform:translateY(115%);opacity:0;will-change:transform,opacity;line-height:inherit !important;font-size:inherit !important;color:inherit !important;text-transform:inherit !important;letter-spacing:inherit !important;';
          inner.textContent = word;

          wrap.appendChild(inner);
          element.appendChild(wrap);
          inners.push(inner);
        });
      } else if (node.nodeName === 'BR') {
        element.appendChild(document.createElement('br'));
      } else {
        // Preserved HTML sub-elements
        const wrap = document.createElement('span');
        wrap.className = 'word-wrap';
        wrap.style.cssText = 'display:inline-block !important;overflow:hidden !important;vertical-align:top !important;margin:0 0.26em 0 0 !important;padding:0 !important;line-height:inherit !important;text-transform:none !important;';

        const inner = document.createElement('span');
        inner.className = 'word-inner';
        inner.style.cssText = 'display:inline-block !important;transform:translateY(115%);opacity:0;will-change:transform,opacity;line-height:inherit !important;font-size:inherit !important;color:inherit !important;text-transform:inherit !important;letter-spacing:inherit !important;';
        inner.appendChild(node.cloneNode(true));

        wrap.appendChild(inner);
        element.appendChild(wrap);
        inners.push(inner);
      }
    });

    return inners;
  }

  // 3. GSAP + ScrollTrigger: Judul Muncul Per Kata Saat Discroll
  function initWordReveal() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const headingSelectors = [
      // Index & Global
      '.hero h1',
      '.why-header h2',
      '.fav-title-wrap h2',
      '.fresh-dapur-title',
      '.ig-section-title',
      '.gerai-section-title',
      '.section-header h2',
      '.outlet-info h2',
      // Tentang Kami
      '.page-header h1',
      '.story-content h2',
      '.pilar-header h2',
      '.gallery-section h2',
      '.cta-banner h2',
      // Outlet & Produk
      '.outlet-left h2',
      '.outlet-reviews-header h2',
      '[data-split-words]'
    ];

    const headings = document.querySelectorAll(headingSelectors.join(', '));
    headings.forEach((heading) => {
      const inners = splitIntoWords(heading);
      if (inners.length > 0) {
        const isTop = heading.closest('.hero') || heading.closest('.page-header');
        const startTrigger = isTop ? 'top 95%' : 'top 88%';

        gsap.fromTo(
          inners,
          {
            y: '115%',
            opacity: 0,
            rotateZ: 1.5
          },
          {
            y: '0%',
            opacity: 1,
            rotateZ: 0,
            duration: 0.7,
            stagger: 0.038,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: heading,
              start: startTrigger,
              once: true
            }
          }
        );
      }
    });
  }

  // 4. Motion: Animasi Masuk Card dan Hover Micro-interactions
  function initMotionCards() {
    const cardSelectors = [
      // Index & General (Kartu interaktif saja, BUKAN static stat-box)
      '.why-card',
      '.fav-card',
      '.ig-card',
      '.gerai-card',
      '.service-card',
      '.cat-card',
      '.outlet-card',
      '.outlet-banner',
      // Tentang Kami
      '.pilar-card',
      '.gallery-item',
      '.story-main-img',
      '.story-badge-float',
      '.halal-box',
      '.cta-banner'
    ];

    document.querySelectorAll(cardSelectors.join(', ')).forEach((card) => {
      card.classList.add('motion-card');
    });

    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    const gridContainers = [
      // Index (Container kartu)
      '.why-cards',
      '.fav-grid',
      '.ig-cards-grid',
      '.gerai-grid',
      '.service-cards',
      '.cat-grid',
      '.outlet-grid',
      // Tentang Kami
      '.pilar-cards',
      '.gallery-grid',
      '.story-grid',
      '.halal-box',
      '.cta-banner'
    ];

    gridContainers.forEach((gridSelector) => {
      const container = document.querySelector(gridSelector);
      if (!container) return;

      const items = container.querySelectorAll(
        '.motion-card, .why-card, .fav-card, .ig-card, .gerai-card, .service-card, .cat-card, .outlet-card, .pilar-card, .gallery-item, .story-main-img'
      );

      if (items.length > 0) {
        gsap.from(items, {
          opacity: 0,
          y: 35,
          scale: 0.97,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: container,
            start: 'top 90%',
            once: true
          }
        });
      }
    });
  }

  // Inisialisasi saat DOM siap
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initWordReveal();
      initMotionCards();
    });
  } else {
    initWordReveal();
    initMotionCards();
  }
})();
