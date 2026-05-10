"use client";

import {
  useState,
  useEffect,
  createContext,
  useContext,
  useCallback,
} from "react";

const NotesContext = createContext();

// Default note provided on first launch to guide the user
const INITIAL_NOTE = {
  id: "intro-1",
  title: "Introductory",
  content:
    "Welcome to Olivia. This is your first note stored locally in your browser. Feel free to edit or delete it!",
  updatedAt: new Date().toISOString(),
};

/**
 * NotesProvider manages the application state for notes, including persistence to localStorage.
 */
export const NotesProvider = ({ children }) => {
  const [notes, setNotes] = useState([]);
  const [activeNoteId, setActiveNoteId] = useState(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("all-notes");
  const [loading, setLoading] = useState(true);

  // Hydrate state from localStorage on initial component mount
  useEffect(() => {
    const saved = localStorage.getItem("olivia-notes");
    if (saved) {
      const parsed = JSON.parse(saved);
      setNotes(parsed);
      // Select the first note that is not in the trash
      const active = parsed.find((n) => !n.inTrash);
      if (active) setActiveNoteId(active.id);
    } else {
      const initial = [INITIAL_NOTE];
      localStorage.setItem("olivia-notes", JSON.stringify(initial));
      setNotes(initial);
      setActiveNoteId(initial[0].id);
    }
    setLoading(false);
  }, []);

  // Save to localStorage
  const saveNotes = useCallback((newNotes) => {
    setNotes(newNotes);
    localStorage.setItem("olivia-notes", JSON.stringify(newNotes));
  }, []);

  /**
   * updateNote modifies an existing note and ensures the change is persisted immediately.
   * @param {string} id - UUID of the note to update.
   * @param {object} updates - Partial note object containing changed fields.
   */
  const updateNote = useCallback((id, updates) => {
    setNotes((prevNotes) => {
      const newNotes = prevNotes.map((note) =>
        note.id === id
          ? { ...note, ...updates, updatedAt: new Date().toISOString() }
          : note,
      );
      localStorage.setItem("olivia-notes", JSON.stringify(newNotes));
      return newNotes;
    });
  }, []);

  /**
   * addNote creates a new note and sets it as the active selection.
   * @param {string} title - The title of the new note.
   */
  const addNote = useCallback((title = "New Note") => {
    const newNote = {
      id: crypto.randomUUID(),
      title: title || "New Note",
      content: "",
      updatedAt: new Date().toISOString(),
    };
    setNotes((prevNotes) => {
      const newNotes = [newNote, ...prevNotes];
      localStorage.setItem("olivia-notes", JSON.stringify(newNotes));
      return newNotes;
    });
    setActiveNoteId(newNote.id);
  }, []);

  /**
   * deleteNote moves a note to the trash instead of immediate removal.
   * @param {string} id - UUID of the note to trash.
   */
  const deleteNote = useCallback(
    (id) => {
      setNotes((prevNotes) => {
        const newNotes = prevNotes.map((note) =>
          note.id === id
            ? { ...note, inTrash: true, trashedAt: new Date().toISOString() }
            : note,
        );
        localStorage.setItem("olivia-notes", JSON.stringify(newNotes));
        // If the trashed note was active, select the next available non-trashed note or null
        if (activeNoteId === id) {
          const nextNote = newNotes.find((n) => !n.inTrash);
          setActiveNoteId(nextNote ? nextNote.id : null);
        }
        return newNotes;
      });
    },
    [activeNoteId],
  );

  /**
   * restoreNote brings a note back from the trash.
   * @param {string} id - UUID of the note to restore.
   */
  const restoreNote = useCallback((id) => {
    setNotes((prevNotes) => {
      const newNotes = prevNotes.map((note) =>
        note.id === id ? { ...note, inTrash: false, trashedAt: null } : note,
      );
      localStorage.setItem("olivia-notes", JSON.stringify(newNotes));
      return newNotes;
    });
  }, []);

  /**
   * deleteNotePermanently removes a note from the system entirely.
   * @param {string} id - UUID of the note to destroy.
   */
  const deleteNotePermanently = useCallback(
    (id) => {
      setNotes((prevNotes) => {
        const newNotes = prevNotes.filter((note) => note.id !== id);
        localStorage.setItem("olivia-notes", JSON.stringify(newNotes));
        if (activeNoteId === id) {
          setActiveNoteId(newNotes.length > 0 ? newNotes[0].id : null);
        }
        return newNotes;
      });
    },
    [activeNoteId],
  );

  /**
   * toggleFavorite flips the favorite status of a note.
   * @param {string} id - UUID of the note to toggle.
   */
  const toggleFavorite = useCallback((id) => {
    setNotes((prevNotes) => {
      const newNotes = prevNotes.map((note) =>
        note.id === id ? { ...note, favorite: !note.favorite } : note,
      );
      localStorage.setItem("olivia-notes", JSON.stringify(newNotes));
      return newNotes;
    });
  }, []);

  // Automatic cleanup of trashed notes older than 24 hours
  useEffect(() => {
    const cleanup = () => {
      setNotes((prevNotes) => {
        const now = new Date().getTime();
        const oneDay = 24 * 60 * 60 * 1000;
        const filtered = prevNotes.filter((note) => {
          if (!note.inTrash || !note.trashedAt) return true;
          const trashedTime = new Date(note.trashedAt).getTime();
          return now - trashedTime < oneDay;
        });

        if (filtered.length !== prevNotes.length) {
          localStorage.setItem("olivia-notes", JSON.stringify(filtered));
        }
        return filtered;
      });
    };

    const interval = setInterval(cleanup, 60 * 60 * 1000); // Check every hour
    cleanup(); // Run once on mount
    return () => clearInterval(interval);
  }, []);

  return (
    <NotesContext.Provider
      value={{
        notes,
        activeNoteId,
        setActiveNoteId,
        updateNote,
        addNote,
        deleteNote,
        restoreNote,
        deleteNotePermanently,
        toggleFavorite,
        isCollapsed,
        setIsCollapsed,
        activeTab,
        setActiveTab,
        loading,
        activeNote: notes.find((n) => n.id === activeNoteId) || null,
      }}
    >
      {children}
    </NotesContext.Provider>
  );
};

export const useNotes = () => useContext(NotesContext);
