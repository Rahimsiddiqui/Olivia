"use client";

import React, { useEffect, useState, useRef, useMemo } from "react";
import { useNotes } from "@/context/NotesContext";
import {
  Trash2,
  Clock,
  CheckCircle2,
  Moon,
  Sun,
  Search,
  Share2,
  Check,
  RotateCcw,
  Star,
} from "lucide-react";
import DeleteModal from "./DeleteModal";

/**
 * Editor component handles note content modification and persistence.
 * Includes features like auto-save, dynamic height adjustment, and theme toggling.
 */
const Editor = () => {
  const {
    notes,
    activeNote,
    activeNoteId,
    updateNote,
    deleteNote,
    restoreNote,
    deleteNotePermanently,
    toggleFavorite,
    activeTab,
    setActiveNoteId,
  } = useNotes();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [theme, setTheme] = useState("light");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const textareaRef = useRef(null);

  // Filter notes based on current tab
  const displayNotes = useMemo(() => {
    if (activeTab === "trash") return notes.filter((n) => n.inTrash);
    if (activeTab === "all-notes") return notes.filter((n) => !n.inTrash);
    if (activeTab === "favorites")
      return notes.filter((n) => n.favorite && !n.inTrash);
    return [];
  }, [notes, activeTab]);

  // Dynamically adjusts textarea height based on content to prevent internal scrolling
  const adjustHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  // Synchronize local state with active note from context
  useEffect(() => {
    if (activeNote) {
      setTitle(activeNote.title);
      setContent(activeNote.content);
    }
  }, [activeNote?.id, activeNote]);

  useEffect(() => {
    adjustHeight();
  }, [content, activeNote?.id]);

  // Auto-save logic with a 500ms debounce to minimize context updates
  useEffect(() => {
    if (!activeNote || (activeTab !== "all-notes" && !activeNoteId)) return;

    const timeout = setTimeout(() => {
      if (title !== activeNote.title || content !== activeNote.content) {
        setIsSaving(true);
        updateNote(activeNote.id, { title, content });
        setTimeout(() => setIsSaving(false), 500);
      }
    }, 500);

    return () => clearTimeout(timeout);
  }, [title, content, activeNote, updateNote, activeTab, activeNoteId]);

  // Persist and apply theme preference
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const newTheme = prev === "dark" ? "light" : "dark";
      localStorage.setItem("theme", newTheme);
      document.documentElement.classList.toggle("dark", newTheme === "dark");
      return newTheme;
    });
  };

  const handleShare = () => {
    if (!activeNote) return;
    const shareUrl = `${window.location.origin}/note/${activeNote.id}`;
    navigator.clipboard.writeText(shareUrl);
    setIsSharing(true);
    setTimeout(() => setIsSharing(false), 2000);
  };

  // Render List View (All Notes / Trash / Favorites)
  if (
    !activeNoteId &&
    (activeTab === "all-notes" ||
      activeTab === "trash" ||
      activeTab === "favorites")
  ) {
    const isTrash = activeTab === "trash";

    if (displayNotes.length === 0) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center bg-surface-highlight/10 p-8">
          <div className="pt-11 pb-13 text-center">
            <div className="p-5 max-w-fit mx-auto rounded-full bg-surface-highlight transition-[background-color] duration-300">
              <Search className="text-text-secondary" size={50} />
            </div>
            <p className="text-text text-lg font-medium mt-4 mb-2">
              {isTrash
                ? "Trash is empty"
                : activeTab === "favorites"
                  ? "No favorites here"
                  : "No notes found"}
            </p>
            <p className="text-sm text-text-secondary">
              {isTrash
                ? "Items in trash are automatically deleted after 1 day."
                : activeTab === "favorites"
                  ? "Try favoriting a note!"
                  : "Try searching for something else."}
            </p>
          </div>
        </div>
      );
    }

    return (
      <div className="flex-1 h-screen overflow-y-auto bg-surface p-8 lg:p-12">
        <h1 className="text-3xl font-bold text-text mb-2 capitalize">
          {activeTab.replace("-", " ")}
        </h1>
        {isTrash && (
          <p className="text-xs text-text-secondary mb-8 font-medium italic opacity-70">
            Notes in trash will be permanently deleted after 24 hours.
          </p>
        )}
        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 ${!isTrash ? "mt-8" : ""}`}
        >
          {displayNotes.map((note) => (
            <div
              key={note.id}
              onClick={() => !isTrash && setActiveNoteId(note.id)}
              className={`p-6 bg-surface-highlight/30 rounded-2xl border border-border transition-all group relative
                ${isTrash ? "cursor-default" : "hover:border-primary/40 hover:shadow-md cursor-pointer"}
              `}
            >
              <h3
                className={`text-lg font-bold text-text mb-2 line-clamp-1 transition-colors ${!isTrash && "group-hover:text-primary"}`}
              >
                {note.title || "Untitled Note"}
              </h3>
              <p className="text-sm text-text-secondary line-clamp-3 leading-relaxed">
                {note.content || "No content..."}
              </p>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[11px] text-text-secondary/60 font-medium">
                  <Clock size={12} />
                  <span>
                    {new Date(
                      isTrash ? note.trashedAt : note.updatedAt,
                    ).toLocaleDateString()}
                  </span>
                </div>

                {isTrash && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => restoreNote(note.id)}
                      className="p-1.5 hover:bg-green-500/10 text-green-600 rounded-lg transition-colors cursor-pointer"
                      title="Restore note"
                    >
                      <RotateCcw size={16} />
                    </button>
                    <button
                      onClick={() => deleteNotePermanently(note.id)}
                      className="p-1.5 hover:bg-red-500/10 text-red-500 rounded-lg transition-colors cursor-pointer"
                      title="Delete permanently"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!activeNote) {
    return (
      <div className="flex-1 flex items-center justify-center bg-surface-highlight/10">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-surface-highlight rounded-full flex items-center justify-center mx-auto">
            <Clock className="text-text-secondary" size={32} />
          </div>
          <p className="text-text-secondary font-medium">
            Select a note to start editing
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden bg-surface transition-[background-color] duration-300">
      <header className="px-8 py-4 border-b border-border flex items-center justify-between bg-surface-highlight/20 transition-all duration-300">
        <div className="flex items-center gap-3 sm:gap-12 text-text-secondary text-xs font-medium">
          <div className="flex gap-2">
            <Clock size={14} />
            <span>
              Last updated:{" "}
              {new Date(activeNote.updatedAt).toLocaleTimeString()}
            </span>
          </div>
          {isSaving ? (
            <span className="text-primary animate-pulse">Saving...</span>
          ) : (
            <span className="text-green-500 flex items-center gap-1">
              <CheckCircle2 size={14} /> Saved
            </span>
          )}
        </div>
        <div className="flex gap-5">
          <button
            onClick={() => toggleFavorite(activeNote.id)}
            className={`p-2 rounded-lg transition-all cursor-pointer
              ${activeNote.favorite ? "text-yellow-500 hover:bg-yellow-500/10" : "text-text-secondary hover:bg-surface-highlight hover:text-text"}
            `}
            title={
              activeNote.favorite ? "Remove from favorites" : "Add to favorites"
            }
          >
            <Star
              size={18}
              fill={activeNote.favorite ? "currentColor" : "none"}
            />
          </button>
          <button
            onClick={handleShare}
            className={`p-2 rounded-lg transition-all cursor-pointer flex items-center gap-2 group/share
              ${isSharing ? "bg-green-500/10 text-green-500" : "hover:bg-surface-highlight text-text-secondary hover:text-text"}
            `}
            title="Share note"
          >
            {isSharing ? <Check size={18} /> : <Share2 size={18} />}
            {isSharing && (
              <span className="text-[10px] font-bold uppercase tracking-wider">
                Copied
              </span>
            )}
          </button>
          <button
            onClick={() => setIsDeleteModalOpen(true)}
            className="p-2 hover:bg-red-500/10 text-text-secondary hover:text-red-500 rounded-lg transition-[background-color] cursor-pointer"
            title="Delete note"
          >
            <Trash2 size={18} />
          </button>
          <button
            onClick={toggleTheme}
            className="p-2 hover:bg-surface-highlight text-text-secondary hover:text-text rounded-lg transition-[background-color] duration-300 cursor-pointer"
            title={`Change theme to ${theme === "dark" ? "light" : "dark"}`}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>

      <div className="flex-1 h-full overflow-y-auto px-8 lg:px-12 py-10 space-y-6">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note Title"
          className="w-full text-4xl font-bold bg-transparent border-none outline-none text-text placeholder:text-text-secondary/30"
        />
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Start writing..."
          className="w-full bg-transparent border-none outline-none text-text/80 text-lg leading-relaxed resize-none overflow-hidden placeholder:text-text-secondary/30"
        />
      </div>

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => deleteNote(activeNote.id)}
        noteTitle={activeNote.title}
      />
    </div>
  );
};

export default Editor;
