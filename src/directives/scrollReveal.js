/**
 * Scroll Reveal Directive — v-scroll-reveal
 *
 * Animates elements when they enter the viewport.
 *
 * Usage:
 *   v-scroll-reveal                    → default fade-up
 *   v-scroll-reveal="'fade-left'"       → fade from left
 *   v-scroll-reveal="{ type: 'zoom', delay: 200, threshold: 0.15 }"
 *
 * Animation types: fade-up (default), fade-left, fade-right, zoom, flip
 * Stagger: add v-scroll-reveal-stagger on parent, child gets staggered delay
 */

const ANIMATIONS = {
  'fade-up': {
    initial: { opacity: 0, transform: 'translateY(30px)' },
    final: { opacity: 1, transform: 'translateY(0)' },
  },
  'fade-left': {
    initial: { opacity: 0, transform: 'translateX(-30px)' },
    final: { opacity: 1, transform: 'translateX(0)' },
  },
  'fade-right': {
    initial: { opacity: 0, transform: 'translateX(30px)' },
    final: { opacity: 1, transform: 'translateX(0)' },
  },
  zoom: {
    initial: { opacity: 0, transform: 'scale(0.85)' },
    final: { opacity: 1, transform: 'scale(1)' },
  },
  flip: {
    initial: { opacity: 0, transform: 'perspective(600px) rotateX(15deg) translateY(20px)' },
    final: { opacity: 1, transform: 'perspective(600px) rotateX(0) translateY(0)' },
  },
};

function getConfig(binding) {
  const config = {
    type: 'fade-up',
    duration: 600,
    delay: 0,
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px',
    easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  };

  if (typeof binding.value === 'string') {
    config.type = binding.value;
  } else if (typeof binding.value === 'object' && binding.value) {
    Object.assign(config, binding.value);
  }

  return config;
}

function applyStyles(el, styles) {
  for (const [key, val] of Object.entries(styles)) {
    el.style[key] = val;
  }
}

export default {
  mounted(el, binding) {
    const config = getConfig(binding);
    const anim = ANIMATIONS[config.type] || ANIMATIONS['fade-up'];

    // Set data attribute for CSS targeting (prefers-reduced-motion, etc.)
    el.setAttribute('data-scroll-reveal', '');

    // Check for stagger parent
    let staggerDelay = 0;
    const parent = el.parentElement;
    if (parent && parent.hasAttribute('data-scroll-reveal-stagger')) {
      const children = Array.from(parent.children).filter(
        (child) => child.hasAttribute('data-scroll-reveal')
      );
      const index = children.indexOf(el);
      staggerDelay = index * (config.staggerDelay || 80);
    }

    // Set initial state
    applyStyles(el, {
      opacity: '0',
      ...anim.initial,
      transition: `all ${config.duration}ms ${config.easing} ${config.delay + staggerDelay}ms`,
      willChange: 'transform, opacity',
    });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          applyStyles(el, {
            opacity: '1',
            ...anim.final,
          });
          observer.unobserve(el);
        }
      },
      { threshold: config.threshold, rootMargin: config.rootMargin }
    );

    observer.observe(el);
    el._scrollRevealObserver = observer;
  },

  unmounted(el) {
    if (el._scrollRevealObserver) {
      el._scrollRevealObserver.disconnect();
      delete el._scrollRevealObserver;
    }
  },
};
