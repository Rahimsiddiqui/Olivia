"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * DeleteModal provides a confirmation dialog before destructive actions.
 * @param {boolean} isOpen - Controls visibility of the modal.
 * @param {function} onClose - Function to call when dismissing the modal.
 * @param {function} onConfirm - Function to call when confirming deletion.
 * @param {string} noteTitle - The title of the note being targeted for deletion.
 */
const DeleteModal = ({ isOpen, onClose, onConfirm, noteTitle }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center px-4">
          {/* Backdrop with blur effect */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
          />
          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-sm bg-surface border border-border shadow-2xl rounded-2xl py-10 px-12 text-center overflow-hidden"
          >
            <h3 className="text-2xl sm:text-3xl font-bold text-text">
              Delete Note?
            </h3>
            <p className="text-sm text-text-secondary mt-8 mb-9.5">
              Are you sure you want to delete &quot;
              {noteTitle || "Untitled Note"}&quot;? This Note will be moved to
              Trash and deleted automaitcally in 1 day
            </p>
            <div className="flex flex-col sm:flex-row gap-6 sm:gap-4">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-3 rounded-xl border border-border text-text hover:bg-surface-highlight transition-colors font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onConfirm();
                  onClose();
                }}
                className="flex-1 px-4 py-3 rounded-xl bg-red-500 dark:bg-red-600/90 text-white hover:bg-red-600 dark:hover:bg-red-600 transition-colors font-semibold shadow-lg shadow-red-500/20 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DeleteModal;
