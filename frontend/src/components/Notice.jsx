// ==============================================================
// Community Library web app - starter
// CSE 230 Lesson 8 - handed out in Class 2
//
// src/components/Notice.jsx - a message bar that never breaks the page.
// Handed out: you do not type it.
// ==============================================================

export default function Notice({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="notice" role="alert">
      <span>{message}</span>
      <button type="button" onClick={onClose} aria-label="Close message">×</button>
    </div>
  );
}
