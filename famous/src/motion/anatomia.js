import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scramble } from './scramble.js';

gsap.registerPlugin(ScrollTrigger);

// Assembled offsets (yPercent of each slice) so cap & collar sit on the neck
const ASSEMBLED = {
  part1: 86,
  part2: 78,
  part3: 0,
  part4: -45,
};

export function initAnatomia() {
  const section = document.getElementById('anatomia');
  if (!section) return;

  const p1 = section.querySelector('.part--1');
  const p2 = section.querySelector('.part--2');
  const p3 = section.querySelector('.part--3');
  const p4 = section.querySelector('.part--4');
  const callouts = Array.from(section.querySelectorAll('.callout'));

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    callouts.forEach((c) => {
      gsap.set(c, { opacity: 1 });
      gsap.set(c.querySelector('.callout__dot'), { scale: 1 });
      gsap.set(c.querySelector('.callout__wire'), { scaleX: 1 });
    });
    return;
  }

  // Initial assembled state
  gsap.set(p1, { yPercent: ASSEMBLED.part1 });
  gsap.set(p2, { yPercent: ASSEMBLED.part2 });
  gsap.set(p3, { yPercent: ASSEMBLED.part3 });
  gsap.set(p4, { yPercent: ASSEMBLED.part4, opacity: 0, scale: 0.65 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: section,
      start: 'top top',
      end: '+=320%',
      pin: true,
      scrub: 0.5,
    },
  });

  // 1. Slow disassembly (0 -> 0.55)
  tl.to(p1, { yPercent: 0, duration: 0.55, ease: 'power2.inOut' }, 0)
    .to(p2, { yPercent: 0, duration: 0.55, ease: 'power2.inOut' }, 0)
    .to(p4, { yPercent: 0, opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' }, 0.14);

  // 2. Callouts draw one by one (0.50 -> 0.92)
  const scrambled = new Set();
  callouts.forEach((c, idx) => {
    const start = 0.5 + idx * 0.1;
    const dot = c.querySelector('.callout__dot');
    const wire = c.querySelector('.callout__wire');
    const key = c.querySelector('.callout__k');

    tl.to(c, { opacity: 1, duration: 0.04 }, start)
      .to(dot, { scale: 1, duration: 0.05, ease: 'back.out(2)' }, start)
      .to(wire, { scaleX: 1, duration: 0.08, ease: 'power2.out' }, start + 0.02)
      .add(() => {
        if (!scrambled.has(idx)) {
          scrambled.add(idx);
          scramble(key, { duration: 480 });
        }
      }, start + 0.04);
  });
}
