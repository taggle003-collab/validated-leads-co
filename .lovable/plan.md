## Rebrand the app to UserOath

Replace the "Validated" name and Lovable's default favicon/OG image with the uploaded UserOath logo across the entire app.

### 1. Logo & favicon assets
- Copy `user-uploads://useroath_logo_png.png` to:
  - `public/favicon.png` — used by browsers and search engines
  - `public/og-image.png` — used for social sharing previews
  - `src/assets/useroath-logo.png` — imported by React components (navbar, footer, sidebar, waitlist page)
- Delete `public/favicon.ico` so browsers stop serving the old Lovable icon by default.

### 2. `index.html` updates
- Replace `<link rel="icon">` to point at `/favicon.png` (PNG type), removing any reference to `favicon.ico`.
- Change `<title>` to `UserOath – Waitlists for Real Demand`.
- Update `meta name="description"`, `meta name="author"`, `og:title`, `og:description`, and `canonical` to UserOath / `https://useroath.com/`.
- Replace `og:image` and `twitter:image` (currently `https://lovable.dev/opengraph-image-p98pqg.png`) with `https://useroath.com/og-image.png`.

### 3. Component text + logo
Replace the "Validated" wordmark with the UserOath logo (small image) followed by the text "UserOath" in:
- `src/components/Navbar.tsx`
- `src/components/ui/hero-section-1.tsx` (header)
- `src/components/landing/Footer.tsx` (logo + copyright line)
- `src/components/dashboard/DashboardSidebar.tsx`
- `src/pages/WaitlistSignup.tsx`
- `src/components/ui/stagger-testimonials.tsx` (only if it contains brand text — will replace if so)

### 4. Verification
- Confirm no remaining "Validated" or "lovable.dev" references in `src/` and `index.html` via ripgrep.
- Visually check the preview header, footer, dashboard sidebar, and waitlist page show the new logo.

### Notes
- The OG image at `https://useroath.com/og-image.png` will only be live once the project is published to that custom domain (which is already configured per project URLs). Until then, social scrapers fall back to the same image served from the preview URL.
- Favicon caches aggressively — Google/search engines may take days to refresh after re-indexing.
