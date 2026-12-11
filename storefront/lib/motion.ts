export const MOTION_DURATION = 0.24;
export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const SHEET_SPRING = {
  type: "spring",
  damping: 32,
  stiffness: 360,
} as const;

export const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: MOTION_DURATION, ease: MOTION_EASE },
} as const;

export const STAGGER_CONTAINER = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
    },
  },
} as const;

export const STAGGER_ITEM = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_DURATION, ease: MOTION_EASE },
  },
} as const;
