import Navbar from "@/components/Navbar";

const Terms = () => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <main className="container mx-auto px-4 pt-32 pb-20 max-w-3xl prose prose-invert">
      <h1 className="text-3xl font-bold mb-2">Terms & Conditions</h1>
      <p className="text-sm text-muted-foreground mb-8">Last updated: {new Date().toLocaleDateString()}</p>

      <section className="space-y-6 text-sm text-muted-foreground leading-relaxed">
        <p>Welcome to UserOath ("we", "us", "our"). By creating an account or using our website and services
          (the "Service"), you agree to be bound by these Terms & Conditions. If you do not agree, do not use the Service.</p>

        <h2 className="text-xl font-semibold text-foreground">1. Eligibility</h2>
        <p>You must be at least 13 years old to use the Service. By using the Service, you represent that the information you provide is accurate.</p>

        <h2 className="text-xl font-semibold text-foreground">2. Accounts</h2>
        <p>You are responsible for maintaining the confidentiality of your login credentials and for all activity under your account.</p>

        <h2 className="text-xl font-semibold text-foreground">3. Payments</h2>
        <p>UserOath enables creators to collect a small refundable validation fee from waitlist users. We retain a 10% platform fee
          on each successful $1 paid waitlist signup. Payments are processed via Dodo Payments and are subject to their terms.</p>

        <h2 className="text-xl font-semibold text-foreground">4. Acceptable Use</h2>
        <p>You agree not to misuse the Service, send spam, attempt unauthorized access, or upload illegal, infringing, or harmful content.</p>

        <h2 className="text-xl font-semibold text-foreground">5. Content Ownership</h2>
        <p>You retain ownership of content you upload (project descriptions, blog posts, etc.). You grant us a non-exclusive
          license to host, display, and distribute that content as necessary to operate the Service.</p>

        <h2 className="text-xl font-semibold text-foreground">6. Termination</h2>
        <p>We may suspend or terminate your account at any time if you violate these Terms or applicable law.</p>

        <h2 className="text-xl font-semibold text-foreground">7. Disclaimer & Liability</h2>
        <p>The Service is provided "as is" without warranties of any kind. To the maximum extent permitted by law, UserOath
          shall not be liable for any indirect, incidental, or consequential damages.</p>

        <h2 className="text-xl font-semibold text-foreground">8. Changes</h2>
        <p>We may update these Terms from time to time. Continued use of the Service after updates constitutes acceptance.</p>

        <h2 className="text-xl font-semibold text-foreground">9. Contact</h2>
        <p>Questions? Email <a href="mailto:abhay@useroath.com" className="text-primary hover:underline">abhay@useroath.com</a>.</p>
      </section>
    </main>
  </div>
);

export default Terms;