"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Clock, Search } from "lucide-react";
import Link from "next/link";

/**
 * SharedNoteViewer provides a read-only view of a note.
 * It is accessible via /note/[id] and contains no sidebar or editing logic.
 */
export default function SharedNoteViewer() {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Attempt to find the note in localStorage
    const saved = localStorage.getItem("olivia-notes");
    if (saved) {
      const notes = JSON.parse(saved);
      const foundNote = notes.find((n) => n.id === id);
      setNote(foundNote);
    }
    setLoading(false);

    // Apply theme from localStorage
    const savedTheme = localStorage.getItem("theme") || "light";
    document.documentElement.classList.toggle("dark", savedTheme === "dark");
  }, [id]);

  if (loading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-black text-white text-4xl uppercase font-bold tracking-tighter">
        loading...
      </div>
    );
  }

  if (!note) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-surface p-8">
        <div className="text-center space-y-6">
          <div className="p-5 max-w-fit mx-auto rounded-full bg-surface-highlight transition-[background-color] duration-300">
            <Search className="text-text-secondary" size={50} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-text mb-2">
              Note not found
            </h1>
            <p className="text-text-secondary">
              The link you followed might be broken or the note has been
              deleted.
            </p>
          </div>
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-primary text-white! rounded-xl font-semibold hover:opacity-90 transition-opacity"
          >
            Go to My Notes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface transition-[background-color] duration-300">
      {/* Viewer Header */}
      <header className="px-8 py-4 border-b border-border flex items-center justify-between bg-surface-highlight sticky top-0 z-10">
        <div className="flex items-center gap-3 text-text-secondary text-xs font-medium">
          <Clock size={14} />
          <span>
            Shared view • Last updated:{" "}
            {new Date(note.updatedAt).toLocaleTimeString()}
          </span>
        </div>
        <Link
          href="/"
          className="text-sm font-bold text-primary hover:underline"
        >
          Olivia
        </Link>
      </header>

      {/* Viewer Content */}
      <div className="max-w-4xl mx-auto px-8 lg:px-12 py-16 space-y-8">
        <h1 className="text-4xl lg:text-5xl font-bold text-text leading-tight">
          {note.title || "Untitled Note"}
        </h1>
        <div className="prose prose-lg dark:prose-invert max-w-none">
          <p className="text-text/80 text-lg lg:text-xl leading-relaxed whitespace-pre-wrap">
            {note.content || "No content available."}
          </p>
        </div>
      </div>

      {/* Subtle branding footer */}
      <footer className="mt-20 py-12 text-center border-t border-border/50">
        <p className="text-xs text-text-secondary/40 font-medium tracking-widest uppercase">
          Viewed on Olivia Notes
        </p>
      </footer>
    </div>
  );
}
