import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  index: number;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  duration?: number;
  staggerDelay?: number;
}

const makeVariants = (duration: number, staggerDelay: number) => ({
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * staggerDelay, duration, ease: [0.25, 0.1, 0.25, 1] as const },
  }),
});

export function StaggerItem({ children, index, className, style, disabled, duration = 0.45, staggerDelay = 0.1 }: Props) {
  const variants = makeVariants(duration, staggerDelay);
  if (disabled) {
    return <div className={className} style={style}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      style={style}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      custom={index}
      variants={variants}
    >
      {children}
    </motion.div>
  );
}
