/**
 * The portal's one easing curve, for framer-motion. In CSS it is var(--ease), in Tailwind it is the default.
 * @type {[number, number, number, number]}
 */
export const EASE = [0.22, 1, 0.36, 1];

/** A marker that slides to the chosen tab or option. */
export const GLIDE = { duration: 0.28, ease: EASE };

/** Something that comes in. */
export const ENTER = { duration: 0.45, ease: EASE };
