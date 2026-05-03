import Navbar from "@/components/Navbar";

const Privacy = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <main className="container mx-auto px-4 pt-32 pb-20 max-w-3xl">
      <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
      <p className="text-sm text-muted-foreground mb-8">Last updated: {new Date().toLocaleDateString()}</p>

      <section className="space-y-6 text-sm text-muted-foreground leading-relaxed">
        <p>This Privacy Policy explains how UserOath collects, uses, and protects your information.</p>

        <h2 className="text-xl font-semibold text-foreground">1. Information We Collect</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li><strong>Account info:</strong> name, email, password (hashed), profile details.</li>
          <li><strong>Project content:</strong> waitlist projects, descriptions, custom domains.</li>
          <li><strong>Payment data:</strong> processed by Dodo Payments. We store amounts and transaction IDs only.</li>
          <li><strong>Usage data:</strong> basic analytics like page views and clicks.</li>
        </ul>

        <h2 className="text-xl font-semibold text-foreground">2. How We Use It</h2>
        <ul className="list-disc pl-6 space-y-2">
          <li>Operate, maintain, and improve the Service.</li>
          <li>Send transactional emails (password resets, payment receipts).</li>
          <li>If you opt in, send our newsletter — which contains our blog posts. You can unsubscribe at any time.</li>
          <li>Comply with legal obligations.</li>
        </ul>

        <h2 className="text-xl font-semibold text-foreground">3. Sharing</h2>
        <p>We do not sell your personal information. We share data only with service providers (Firebase, Supabase,
          Dodo Payments, Resend) strictly to operate the Service.</p>

        <h2 className="text-xl font-semibold text-foreground">4. Newsletter & Unsubscribe</h2>
        <p>If you opt in during signup, you'll receive our blog content by email. Every email includes a one-click
          unsubscribe link. You can also unsubscribe anytime at <a className="text-primary hover:underline" href="/unsubscribe">/unsubscribe</a>.</p>

        <h2 className="text-xl font-semibold text-foreground">5. Data Security</h2>
        <p>We use industry-standard encryption in transit and at rest, plus strict access controls.</p>

        <h2 className="text-xl font-semibold text-foreground">6. Your Rights</h2>
        <p>You may request access, correction, or deletion of your data by emailing
          <a href="mailto:abhay@useroath.com" className="text-primary hover:underline"> abhay@useroath.com</a>.</p>

        <h2 className="text-xl font-semibold text-foreground">7. Cookies</h2>
        <p>We use cookies/local storage for authentication and basic preferences. No third-party advertising cookies.</p>

        <h2 className="text-xl font-semibold text-foreground">8. Changes</h2>
        <p>We may update this policy. Material changes will be announced via email or in-app notice.</p>
      </section>
    </main>
  </div>
);

export default Privacy;