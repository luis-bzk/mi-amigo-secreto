'use client';

import { useAnimate, useReducedMotion } from 'motion/react';
import { easings } from '@/lib/motion';
import { offsetsToCenter, riffleSide, tilt, type Rect } from '../geometry';

const toRect = (element: Element): Rect => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { left, top, width, height };
};

// Choreography of the shuffle (purely visual: the draw already happened on the server).
// 1) gather the cards in the center  2) flip them face down  3) riffle twice  4) settle.
// Only transform/opacity are animated. Reduced motion: a short fade straight to the pile.
export function useShuffleSequence() {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = useReducedMotion();

  const play = async () => {
    const container = scope.current;
    if (!container) return;
    const cards = [...container.querySelectorAll<HTMLElement>('[data-card]')];
    if (cards.length === 0) return;
    const offsets = offsetsToCenter(toRect(container), cards.map(toRect));
    const spread = cards[0].getBoundingClientRect().width * 0.55;
    const pile = (index: number) => ({ x: offsets[index].x, y: offsets[index].y - index * 1.2 });

    if (reduceMotion) {
      await Promise.all(
        cards.map((card, index) =>
          animate(card, { ...pile(index), rotateY: 180 }, { duration: 0 }),
        ),
      );
      await animate(container, { opacity: [0.3, 1] }, { duration: 0.3 });
      return;
    }

    // 1. Gather to the center, slightly tilted.
    await Promise.all(
      cards.map((card, index) =>
        animate(
          card,
          { x: offsets[index].x, y: offsets[index].y, rotate: tilt(index, 8) },
          { duration: 0.55, delay: index * 0.04, ease: easings.out },
        ),
      ),
    );

    // 2. Flip face down.
    await Promise.all(
      cards.map((card, index) =>
        animate(card, { rotateY: 180 }, { duration: 0.35, delay: index * 0.015 }),
      ),
    );

    // 3. Riffle twice: split into two halves, then interleave back.
    for (let pass = 0; pass < 2; pass += 1) {
      await Promise.all(
        cards.map((card, index) => {
          const side = riffleSide(index, cards.length, pass);
          return animate(
            card,
            { x: offsets[index].x + side * spread, rotate: side * 6 },
            { duration: 0.28, ease: easings.out },
          );
        }),
      );
      await Promise.all(
        cards.map((card, index) =>
          animate(
            card,
            { x: offsets[index].x, rotate: tilt(index + pass, 3) },
            { duration: 0.22, delay: index * 0.025, ease: easings.inOut },
          ),
        ),
      );
    }

    // 4. Settle into a pile (a little thickness upwards).
    await Promise.all(
      cards.map((card, index) =>
        animate(card, { ...pile(index), rotate: tilt(index, 2) }, { duration: 0.3 }),
      ),
    );
  };

  return { scope, play };
}
