// Contact details: the sidebar's "nodes" list (components/SidebarNav.tsx) and the footer (components/SiteFooter.tsx)
export const RESUME_URL = 'https://www.figma.com/design/leZEBxJorC3mH2RtuKTTQN/Resume?node-id=601-2&t=vdyJ9xRD5AjN6ltP-1'
export const RESUME_EMBED_URL = `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(RESUME_URL)}`
export const LINKEDIN_URL = 'https://www.linkedin.com/in/arminmoh'
export const EMAIL = 'arminmohammadi1342@gmail.com'
export const X_URL = 'https://x.com/arminmo_'
export const RESUME_PDF = '/armin-mohammadi-resume.pdf' // public/armin-mohammadi-resume.pdf

// The contact links, shared by the footer and the sidebar's "nodes" list (components/SidebarNav.tsx).
// `resume` has no href: it opens the resume modal.
export const CONTACT_LINKS: { label: string; href?: string; external?: boolean; resume?: boolean }[] = [
  { label: 'email', href: `mailto:${EMAIL}` },
  { label: 'linkedin', href: LINKEDIN_URL, external: true },
  { label: 'resume', resume: true },
  { label: 'X', href: X_URL, external: true },
]

