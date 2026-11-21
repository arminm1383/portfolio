import { useState } from 'react'
import { createPortal } from 'react-dom'
import './SiteFooter.css'

import { EMAIL, LINKEDIN_URL, RESUME_EMBED_URL, RESUME_PDF, X_URL } from '../lib/contact'

// Portalled to <body>: opened from the sidebar, whose backdrop-filter would otherwise trap the fixed overlay in its box
export function ResumeModal({ onClose }: { onClose: () => void }) {
  return createPortal(
    <div className="resume-modal-overlay" onClick={onClose}>
      <div className="resume-modal" onClick={e => e.stopPropagation()}>
        <a className="resume-modal-download" href={RESUME_PDF} download="Armin Mohammadi - Resume.pdf">Download PDF</a>
        <button className="resume-modal-close" onClick={onClose} aria-label="Close resume">✕</button>
        <iframe className="resume-modal-frame" src={RESUME_EMBED_URL} allowFullScreen title="Resume" />
      </div>
    </div>,
    document.body,
  )
}

export default function SiteFooter() {
  const [resumeOpen, setResumeOpen] = useState(false)

  return (
    <>
      <footer className="site-footer">
        <nav className="site-footer-links">
          <a href={LINKEDIN_URL} target="_blank" rel="noreferrer" className="site-footer-link">LinkedIn</a>
          <a href={`mailto:${EMAIL}`} className="site-footer-link">Email</a>
          {X_URL ? (
            <a href={X_URL} target="_blank" rel="noreferrer" className="site-footer-link">X</a>
          ) : (
            <span className="site-footer-link">X</span>
          )}
          <button type="button" className="site-footer-link" onClick={() => setResumeOpen(true)}>Resume</button>
        </nav>
      </footer>

      {resumeOpen && <ResumeModal onClose={() => setResumeOpen(false)} />}
    </>
  )
}
