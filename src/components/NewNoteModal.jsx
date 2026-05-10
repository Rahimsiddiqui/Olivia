"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check } from "lucide-react";

/**
 * NewNoteModal allows users to name a new note before creation.
 * Focuses and selects the default text automatically for quick editing.
 */
const NewNoteModal = ({ isOpen, onClose, onConfirm }) => {
  const [title, setTitle] = useState("New Note");
  const inputRef = useRef(null);

  // Automatically focus and select the default title text when the modal opens
  useEffect(() => {
    if (isOpen) {
      setTitle("New Note");
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
          inputRef.current.select();
        }
      }, 50);
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (title.trim()) {
      onConfirm(title.trim());
      onClose();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center px-4">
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
            className="relative w-full max-w-md bg-surface border border-border shadow-2xl rounded-2xl py-10 px-10 sm:px-12 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-14">
              <h2 className="text-2xl sm:text-3xl font-bold text-text">
                Name your note
              </h2>
              <button
                onClick={onClose}
                className="p-1 hover:bg-surface-highlight rounded-lg text-text-secondary transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <input
                  ref={inputRef}
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter note name..."
                  className="w-full bg-surface-highlight border border-border rounded-xl px-4 py-3 text-text outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-lg font-medium"
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-6 mt-12">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-3 rounded-xl border border-border text-text hover:bg-surface-highlight transition-colors font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 rounded-xl bg-blue-700/90 text-white hover:bg-blue-700 transition-colors font-semibold shadow-lg shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check size={18} />
                  Create Note
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default NewNoteModal;
