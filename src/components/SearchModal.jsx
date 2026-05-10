"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Search, X, FileText, ArrowRight, Command } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNotes } from "@/context/NotesContext";
import DeleteModal from "./DeleteModal";

/**
 * SearchModal provides a command-palette style search interface.
 * Supports keyboard navigation, debounced filtering, and inline deletion.
 */
const SearchModal = ({ isOpen, onClose }) => {
  const { notes, setActiveNoteId, deleteNote } = useNotes();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const inputRef = useRef(null);
  const itemRefs = useRef([]);

  // Ensures the selected item is always visible within the scrollable container
  useEffect(() => {
    if (itemRefs.current[selectedIndex]) {
      itemRefs.current[selectedIndex].scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [selectedIndex]);

  // Debounce search query to improve performance with large note sets
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
      setSelectedIndex(0);
    }, 150);
    return () => clearTimeout(handler);
  }, [query]);

  const filteredResults = debouncedQuery
    ? notes.filter(
        (note) =>
          note.title.toLowerCase().includes(debouncedQuery.toLowerCase()) ||
          note.content.toLowerCase().includes(debouncedQuery.toLowerCase()),
      )
    : notes;

  const handleSelect = useCallback(
    (noteId) => {
      setActiveNoteId(noteId);
      onClose();
    },
    [setActiveNoteId, onClose],
  );

  // Unified keyboard event handler for navigation and actions
  const handleKeyDown = useCallback(
    (e) => {
      e.preventDefault();

      // Handle confirmation state for inline deletion
      if (noteToDelete) {
        if (e.key === "Escape") setNoteToDelete(null);
        if (e.key === "Enter") {
          deleteNote(noteToDelete.id);
          setNoteToDelete(null);
          setSelectedIndex(0);
        }
        return;
      }

      if (e.key === "Escape") onClose();
      if (e.key === "ArrowDown") {
        setSelectedIndex((prev) =>
          prev < filteredResults.length - 1 ? prev + 1 : prev,
        );
      }
      if (e.key === "ArrowUp") {
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
      }
      if (e.key === "Enter" || e.key === "ArrowRight") {
        if (filteredResults[selectedIndex]) {
          handleSelect(filteredResults[selectedIndex].id);
        }
      }
      if (e.key === "Delete") {
        if (filteredResults[selectedIndex]) {
          setNoteToDelete(filteredResults[selectedIndex]);
        }
      }
    },
    [
      filteredResults,
      selectedIndex,
      onClose,
      handleSelect,
      noteToDelete,
      deleteNote,
    ],
  );

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      document.body.style.overflow = "unset";
      setQuery("");
      setDebouncedQuery("");
      setSelectedIndex(0);
      setNoteToDelete(null);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleKeyDown]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="relative w-full max-w-2xl bg-surface border border-border shadow-2xl rounded-2xl overflow-hidden pb-3 sm:pb-0"
          >
            <div className="flex items-center px-5 py-4 border-b border-border gap-4 bg-surface-highlight/30">
              <Search className="text-text-secondary shrink-0" size={22} />
              <input
                ref={inputRef}
                type="text"
                placeholder="Search notes..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent border-none outline-none text-text text-base placeholder:text-text-secondary relative"
              />
              <div className="flex absolute right-4 items-center gap-4">
                <kbd className="hidden sm:flex h-6 items-center gap-1 rounded border border-border bg-surface px-1.5 font-mono text-[10px] font-medium text-text-secondary">
                  ESC
                </kbd>
                <button
                  onClick={onClose}
                  className="p-1 hover:bg-surface-highlight rounded-lg text-text-secondary transition-colors cursor-pointer shrink-0"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-2 pt-4 sm:pt-2">
              {filteredResults.length > 0 ? (
                <div className="space-y-1">
                  {filteredResults.map((note, index) => {
                    const isSelected = index === selectedIndex;
                    return (
                      <div
                        key={note.id}
                        ref={(el) => (itemRefs.current[index] = el)}
                        onMouseEnter={() => setSelectedIndex(index)}
                        onClick={() => handleSelect(note.id)}
                        className={`group flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer transition-all
                          ${isSelected ? "bg-primary dark:bg-primary/60 text-white" : "hover:bg-surface-highlight"}
                        `}
                      >
                        <div
                          className={`p-2 rounded-lg transition-colors
                          ${isSelected ? "bg-white/20 text-white" : "bg-primary/10 text-primary"}
                        `}
                        >
                          <FileText size={18} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm font-semibold truncate ${isSelected ? "text-white" : "text-text"}`}
                          >
                            {note.title || "Untitled Note"}
                          </p>
                          <p
                            className={`text-xs truncate ${isSelected ? "text-white/70" : "text-text-secondary"}`}
                          >
                            {note.content.substring(0, 80) || "No content..."}
                          </p>
                        </div>
                        <ArrowRight
                          size={16}
                          className={`transition-transform duration-300 ${isSelected ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`}
                        />
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="pt-11 pb-13 text-center">
                  <div className="p-5 max-w-fit mx-auto rounded-full bg-surface-highlight transition-[background-color] duration-300">
                    <Search className="text-text-secondary" size={50} />
                  </div>
                  <p className="text-text text-lg font-medium mt-4 mb-2">
                    No notes found
                  </p>
                  <p className="text-sm text-text-secondary">
                    Try creating a note.
                  </p>
                </div>
              )}
            </div>

            {/* Navigation and keyboard shortcut hints */}
            <div className="px-6 py-3 border-t border-border bg-surface-highlight/30 hidden sm:flex items-center justify-between text-[11px] text-text-secondary font-medium">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded border border-border bg-surface text-[9px]">
                  ENTER / →
                </kbd>{" "}
                to open
              </span>

              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded border border-border bg-surface text-[9px]">
                  DEL
                </kbd>{" "}
                to delete
              </span>

              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded border border-border bg-surface text-[9px]">
                  ↑↓
                </kbd>{" "}
                to navigate
              </span>
            </div>
          </motion.div>
        </div>
      )}

      <DeleteModal
        key="delete-modal"
        isOpen={!!noteToDelete}
        onClose={() => setNoteToDelete(null)}
        onConfirm={() => {
          deleteNote(noteToDelete.id);
          setNoteToDelete(null);
          setSelectedIndex(0);
        }}
        noteTitle={noteToDelete?.title}
      />
    </AnimatePresence>
  );
};

export default SearchModal;
