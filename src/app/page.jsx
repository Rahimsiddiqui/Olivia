"use client";

import { useNotes } from "@/context/NotesContext";
import dynamic from "next/dynamic";

const Sidebar = dynamic(() => import("@/components/Sidebar"), {
  suspense: true,
});
const Editor = dynamic(() => import("@/components/Editor"), {
  suspense: true,
});

/**
 * LandingPage serves as the primary workspace view.
 * It coordinates the Sidebar and the Editor, adjusting the main layout based on Sidebar state.
 */
export default function LandingPage() {
  const { isCollapsed, loading } = useNotes();

  if (loading) {
    return (
      <div className="fixed inset-0 z-[99] flex items-center justify-center bg-black text-white text-4xl uppercase font-bold tracking-widest">
        loading...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar />

      {/* Main content area shifts horizontally when the sidebar collapses/expands on desktop */}
      <main
        className={`flex-1 transition-all duration-300 flex ${isCollapsed ? "lg:pl-20" : "lg:pl-72"}`}
      >
        <Editor />
      </main>
    </div>
  );
}
