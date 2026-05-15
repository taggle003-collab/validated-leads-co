I’ll fix the login persistence so users stay signed in after refreshes/reopening the site, unless they explicitly log out.

Plan:
1. Update Firebase auth initialization to apply persistence before the app starts listening for auth state, avoiding first-load race conditions that can make the app think the user is logged out.
2. Use the most reliable browser persistence fallback order for saved sessions: IndexedDB first, then localStorage.
3. Adjust the auth context to wait for persistence readiness before running `onAuthStateChanged`, so protected routes do not redirect users to `/login` too early.
4. Keep explicit logout behavior unchanged: users are only signed out when they click logout or after the existing long inactivity timeout.
5. Verify the relevant auth files after changes and confirm the protected route flow no longer forces a fresh login on normal reloads.