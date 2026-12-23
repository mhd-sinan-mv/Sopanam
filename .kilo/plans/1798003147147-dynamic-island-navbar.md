# Dynamic Island Navbar Scroll Transition

## Context
Navbar is `header.site-header#header` containing `.nav-wrap`. #home is the hero section. Need IntersectionObserver on #home toggling compact class. Fallback compact if #home missing. Add scroll-margin-top to section IDs.

## Changes

### index.html
- Add `class="is-compact"`? No. Just ensure sections have IDs (already). No HTML changes needed except maybe nothing. Keep edits scoped.

### styles.css
Replace `.site-header` sticky styling with floating pill:
- position fixed, top centered, transform translateX(-50%), z-index.
- Default (home visible): max-width wider (e.g. 1120px), border-radius 999px, padding, backdrop blur, bg rgba white .9, box-shadow.
- `.site-header.compact`: border-radius 18px, max-width narrower (e.g. 960px), padding reduced, white-space nowrap on `.nav-links a`.
- Transition: width/max-width, border-radius, padding, background, box-shadow 480ms cubic-bezier(0.22,1,0.36,1).
- Respect prefers-reduced-motion (already global reduces transitions).
- Add `scroll-margin-top` to section IDs: `#home, #fleet, #packages, #why-us, #gallery, #contact { scroll-margin-top: 100px; }`.

### script.js
- Replace window scroll shadow toggle with IntersectionObserver on #home:
```
const home = document.getElementById('home');
const header = document.getElementById('header');
if (home) {
  const io = new IntersectionObserver(([e]) => {
    header.classList.toggle('compact', !e.isIntersecting);
  }, { threshold: 0 });
  io.observe(home);
} else {
  header.classList.add('compact');
}
```
- Keep header shadow maybe via compact.
- Remove old scroll listener or keep passive scrolled class? The task says keep edits scoped. Could keep scrolled class but not needed. We'll replace.

## Validation
- Open index.html, scroll past home -> compact. Scroll back -> full. Test anchor links don't sit under bar. Reduced motion respected.
