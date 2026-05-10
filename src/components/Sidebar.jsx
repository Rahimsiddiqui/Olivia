"use client";

import { useState, useEffect } from "react";
import {
  Search,
  FileText,
  Plus,
  ChevronLeft,
  Menu,
  X,
  Trash,
  StarIcon,
  Notebook,
} from "lucide-react";
import Link from "next/link";
import SearchModal from "./SearchModal";
import NewNoteModal from "./NewNoteModal";
import { useNotes } from "@/context/NotesContext";

/**
 * Sidebar component provides primary navigation and quick access to notes.
 * Handles responsive states (collapsed desktop, drawer mobile) and keyboard shortcuts.
 */
const Sidebar = () => {
  const {
    notes,
    addNote,
    activeNoteId,
    setActiveNoteId,
    isCollapsed,
    setIsCollapsed,
    activeTab,
    setActiveTab,
  } = useNotes();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showText, setShowText] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [newNoteModalOpen, setNewNoteModalOpen] = useState(false);

  // Derived state: top 3 recently updated notes for quick access (excluding items in trash)
  const quickNotes = [...notes]
    .filter(n => !n.inTrash)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 3);

  const isMac =
    typeof window !== "undefined" && window.navigator.userAgentData?.platform
      ? window.navigator.userAgentData.platform.toLowerCase().includes("mac")
      : typeof navigator !== "undefined"
        ? navigator.platform.toLowerCase().includes("mac")
        : false;

  useEffect(() => {
    let timer;
    if (!isCollapsed || mobileOpen) {
      timer = setTimeout(() => {
        setShowText(true);
      }, 125);
    } else {
      setShowText(false);
    }
    return () => clearTimeout(timer);
  }, [isCollapsed, mobileOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const isCmd = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      if (isCmd && key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const navItems = [
    { id: "all-notes", label: "All Notes", icon: Notebook },
    { id: "favorites", label: "Favorites", icon: StarIcon },
    { id: "trash", label: "Trash", icon: Trash },
  ];

  return (
    <>
      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <NewNoteModal
        isOpen={newNoteModalOpen}
        onClose={() => setNewNoteModalOpen(false)}
        onConfirm={(title) => addNote(title)}
      />

      {/* Mobile Menu Button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-surface border border-border text-text shadow-sm active:scale-95 transition-transform cursor-pointer shrink-0"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? (
          <X size={20} className="shrink-0" />
        ) : (
          <Menu size={20} className="shrink-0" />
        )}
      </button>

      <aside
        className={`fixed left-0 top-0 h-screen bg-surface border-r border-border transition-all duration-300 overflow-y-auto overflow-x-hidden! ease-in-out z-40 flex flex-col
          ${isCollapsed ? "w-20" : "w-72"} 
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Header */}
        <div className="p-6 flex items-center justify-between shrink-0">
          {(!isCollapsed || mobileOpen) && (
            <Link
              href="/"
              className="text-2xl font-bold text-text tracking-tight font-geist-sans hover:opacity-95 transition-opacity shrink-0"
            >
              Olivia
            </Link>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg hover:bg-surface-highlight text-text-secondary hover:text-text hidden lg:block transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft
              size={20}
              className={`transition-transform duration-300 shrink-0 ${isCollapsed ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        {/* Search Trigger */}
        <div className="px-4 mb-8 shrink-0">
          <button
            onClick={() => setSearchOpen(true)}
            className={`w-full relative flex items-center group bg-surface-highlight border border-border rounded-xl py-2.5 transition-all duration-300 hover:border-primary/50 cursor-pointer shrink-0
              ${isCollapsed && !mobileOpen ? "px-0 justify-center" : "pl-11 pr-4"}
            `}
          >
            <Search
              size={18}
              className={`text-text-secondary transition-colors group-hover:text-primary ${isCollapsed && !mobileOpen ? "" : "absolute left-3"}`}
            />
            {(!isCollapsed || mobileOpen) && (
              <>
                <span
                  className={`text-sm text-text-secondary transition-opacity shrink-0 ${showText ? "opacity-100" : "opacity-0"}`}
                >
                  Search...
                </span>
                <span
                  className={`ml-auto text-[11px] font-bold text-text-secondary/50 font-mono border border-border px-1.5 pb-0.5 pt-0.75 rounded bg-surface transition-all duration-300 shrink-0 ${showText ? "opacity-100" : "opacity-0"}`}
                >
                  {isMac ? (
                    <span className="text-[9px] shrink-0">⌘</span>
                  ) : (
                    "Ctrl"
                  )}{" "}
                  + K
                </span>
              </>
            )}
          </button>
        </div>

        {/* Navigation Tabs */}
        <nav className="px-3 pb-15 space-y-1.5 shrink-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            // Tab is only 'active' if it matches and no specific note is being edited
            const isActive = activeTab === item.id && !activeNoteId;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setActiveNoteId(null); // Clear active note to show the list/grid view
                  if (mobileOpen) setMobileOpen(false);
                }}
                className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl transition-[background-color] duration-300 group relative cursor-pointer shrink-0
                  ${
                    isActive
                      ? "bg-surface-highlight text-primary border border-l-2 border-t-0 border-b-0 border-r-0 border-l-primary/60"
                      : "text-text-secondary hover:bg-surface-highlight-hover/50 hover:text-text"
                  }
                `}
              >
                <Icon
                  size={20}
                  className={`shrink-0 ${isActive ? "text-primary" : "transition-colors"} ${isCollapsed && !mobileOpen ? "mx-auto" : "mx-0"}`}
                />
                {(!isCollapsed || mobileOpen) && (
                  <span
                    className={`text-sm font-semibold tracking-wide transition-opacity duration-200 shrink-0 ${showText ? "opacity-100" : "opacity-0"}`}
                  >
                    {item.label}
                  </span>
                )}

                {isActive && (!isCollapsed || mobileOpen) && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                )}

                {isCollapsed && !mobileOpen && (
                  <div className="absolute left-full ml-4 px-2 py-1 bg-text text-surface text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shrink-0">
                    {item.label}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Notes Section */}
        <div className="p-4 pb-6 flex-1 border-t border-border transition-all duration-300 bg-surface-highlight/30">
          <div className="flex items-center justify-between mb-6 px-2 shrink-0">
            {(!isCollapsed || mobileOpen) && (
              <span
                className={`text-xs font-bold text-text-secondary uppercase tracking-widest transition-opacity duration-200 shrink-0 ${showText ? "opacity-100" : "opacity-0"}`}
              >
                Quick Notes
              </span>
            )}
            <button
              onClick={() => setNewNoteModalOpen(true)}
              className="p-1.5 rounded-lg hover:bg-surface-highlight cursor-pointer text-primary transition-colors active:scale-90 shrink-0"
            >
              <Plus size={18} className="shrink-0" />
            </button>
          </div>

          {(!isCollapsed || mobileOpen) && (
            <div
              className={`space-y-3 transition-opacity duration-200 ${showText ? "opacity-100" : "opacity-0"}`}
            >
              {quickNotes.map((note) => (
                <div
                  key={note.id}
                  onClick={() => {
                    setActiveNoteId(note.id);
                    if (mobileOpen) setMobileOpen(false);
                  }}
                  className={`p-3.5 bg-surface rounded-xl border shadow-sm group cursor-pointer hover:shadow-md transition-all duration-300 shrink-0
                    ${activeNoteId === note.id ? "border-primary/60 ring-1 ring-primary/20" : "border-border hover:border-primary/40"}
                  `}
                >
                  <div className="flex items-start gap-3 shrink-0">
                    <FileText
                      size={16}
                      className={`mt-0.5 shrink-0 ${activeNoteId === note.id ? "text-primary" : "text-text-secondary group-hover:text-primary"}`}
                    />
                    <p
                      className={`text-[13px] line-clamp-2 leading-relaxed font-medium shrink-0
                      ${activeNoteId === note.id ? "text-text" : "text-text-secondary group-hover:text-text"}
                    `}
                    >
                      {note.title || "Untitled Note"}
                    </p>
                  </div>
                </div>
              ))}
              {quickNotes.length === 0 && (
                <p className="text-xs text-text-secondary text-center py-4 shrink-0">
                  No notes yet.
                </p>
              )}
            </div>
          )}

          {isCollapsed && !mobileOpen && (
            <div className="flex flex-col items-center space-y-7 py-2 shrink-0">
              {quickNotes.map((note) => (
                <div key={note.id} className="shrink-0">
                  <FileText
                    size={20}
                    onClick={() => setActiveNoteId(note.id)}
                    className={`cursor-pointer transition-colors shrink-0 ${
                      activeNoteId === note.id
                        ? "text-primary"
                        : "text-text-secondary hover:text-primary"
                    }`}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Overlay for mobile when sidebar is open */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden transition-all duration-300"
          onClick={() => setMobileOpen(false)}
        />
      )}
    </>
  );
};

export default Sidebar;
