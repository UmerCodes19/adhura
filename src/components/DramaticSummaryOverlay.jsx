// Add these to your WeeklySummary or TaskTray component file
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import './DramaticSummaryOverlay';
const DramaticSummaryOverlay = ({ show, onClose, children }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="dramatic-overlay"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="dramatic-summary-box"
          >
            {children}
            <button className="close-overlay" onClick={onClose}>✕</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DramaticSummaryOverlay;