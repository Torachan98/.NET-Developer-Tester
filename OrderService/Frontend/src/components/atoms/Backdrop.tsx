import { motion } from 'framer-motion';

type Props = {
  onClick: () => void;
};

export function Backdrop({ onClick }: Props) {
  return (
    <motion.div
      className="fixed inset-0 z-40 bg-black/40"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClick}
    />
  );
}
