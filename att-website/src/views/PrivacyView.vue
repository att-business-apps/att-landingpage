<script setup>
import LegalLayout from "@/components/LegalLayout.vue";

const toc = [
  { id: "scope", label: "Who this applies to" },
  { id: "data-collected", label: "What we collect" },
  { id: "how-used", label: "How we use it" },
  { id: "sharing", label: "Who we share it with" },
  { id: "cookies", label: "Cookies" },
  { id: "retention", label: "How long we keep it" },
  { id: "rights", label: "Your rights" },
  { id: "security", label: "Security" },
  { id: "children", label: "Children" },
  { id: "changes", label: "Policy changes" },
  { id: "contact-privacy", label: "Contact us" },
];

const highlights = [
  { title: "We never sell your data", text: "We do not sell, rent or trade personal data." },
  { title: "Only what we need", text: "Contact details, project information and basic analytics." },
  { title: "You stay in control", text: "Ask to access, correct or delete your data. We reply within 30 days." },
];
</script>

<template>
  <LegalLayout
    eyebrow="Legal"
    title="Privacy"
    accent="Policy"
    lede="What we collect when you visit amortree.com or work with us, why we collect it, and the choices you have."
    effective="May 2, 2024"
    updated="July 20, 2026"
    :toc="toc"
    :highlights="highlights"
    :related="{ to: '/terms', label: 'Terms of Use', text: 'The rules that apply when you use the website.' }"
    cta-title="Have a question about your data?"
  >

  <div class="att-legal-intro">
    <p>amortree is the freelance business name used by Dinesh, an independent digital service provider based in Bengaluru, Karnataka, India. In this policy, "we," "us," and "our" refer to Dinesh. This Privacy Policy explains what personal data we collect when you visit <strong>amortree.com</strong> or engage with our services, why we collect it, and the choices you have about it.</p>
    <p>By using our website or services, you agree to the practices described here. If you do not agree, please discontinue use of our site.</p>
  </div>

  <section class="att-legal-section" id="scope">
    <h2 class="att-legal-section-title">Who This Applies To</h2>
    <p>This policy applies to all visitors to our website, prospective clients who submit enquiry forms, current and past clients who share information with us in the course of an engagement, and any individual who contacts us by email, WhatsApp, or any other channel.</p>
  </section>

  <section class="att-legal-section" id="data-collected">
    <h2 class="att-legal-section-title">What We Collect</h2>
    <p>We collect only what we actually need to serve you well.</p>
    <div class="att-legal-table-wrap">
      <table class="att-legal-table">
        <thead>
          <tr><th>Category</th><th>Examples</th><th>How collected</th></tr>
        </thead>
        <tbody>
          <tr><td>Identity &amp; contact</td><td>Name, email address, phone number</td><td>Contact forms, email, WhatsApp</td></tr>
          <tr><td>Business information</td><td>Company name, website URL, industry, project brief</td><td>Strategy call, email, forms</td></tr>
          <tr><td>Usage data</td><td>Pages visited, time on site, browser type, referring URL</td><td>Google Analytics, cookies</td></tr>
          <tr><td>Technical data</td><td>IP address, device type, operating system</td><td>Server logs, analytics</td></tr>
          <tr><td>Communications</td><td>Emails, messages, call notes</td><td>Direct communication</td></tr>
        </tbody>
      </table>
    </div>
    <p>We do not collect sensitive personal data (health information, financial account details, government IDs) unless you voluntarily share it and it is strictly necessary for a project.</p>
  </section>

  <section class="att-legal-section" id="how-used">
    <h2 class="att-legal-section-title">How We Use It</h2>
    <ul class="att-legal-list">
      <li>To respond to enquiries and book strategy calls</li>
      <li>To scope, plan, and deliver the services you have engaged us for</li>
      <li>To send project updates, invoices, and delivery materials</li>
      <li>To improve our website, service quality, and client communication</li>
      <li>To fulfil legal and contractual obligations</li>
      <li>To send occasional updates about our work - only where you have given consent, and you can unsubscribe at any time</li>
    </ul>
    <p>We do not use your data for automated decision-making or profiling that produces legal or similarly significant effects.</p>
  </section>

  <section class="att-legal-section" id="sharing">
    <h2 class="att-legal-section-title">Who We Share It With</h2>
    <p>We do not sell, rent, or trade your personal data. We share information only where necessary:</p>
    <ul class="att-legal-list">
      <li><strong>Service providers</strong> - tools we use to run the business (Google Workspace, EmailJS, project management tools). Each provider is bound by its own privacy policy and our data processing agreements.</li>
      <li><strong>Analytics providers</strong> - Google Analytics, used in anonymised form to understand site performance.</li>
      <li><strong>Legal or regulatory authorities</strong> - only where required by applicable law.</li>
    </ul>
    <p>All third-party tools we use are listed below in the Cookies section.</p>
  </section>

  <section class="att-legal-section" id="cookies">
    <h2 class="att-legal-section-title">Cookies</h2>
    <p>We use a small number of cookies to keep our site functional and understand how visitors use it.</p>
    <div class="att-legal-table-wrap">
      <table class="att-legal-table">
        <thead>
          <tr><th>Cookie</th><th>Purpose</th><th>Duration</th></tr>
        </thead>
        <tbody>
          <tr><td>_ga, _gid</td><td>Google Analytics - page views and session tracking</td><td>Up to 2 years</td></tr>
          <tr><td>_gcl_au</td><td>Google Ads conversion tracking</td><td>90 days</td></tr>
          <tr><td>GTM-*</td><td>Google Tag Manager - loads other tags</td><td>Session</td></tr>
        </tbody>
      </table>
    </div>
    <p>You can disable cookies in your browser settings at any time. Note that some site features may not work correctly without them.</p>
  </section>

  <section class="att-legal-section" id="retention">
    <h2 class="att-legal-section-title">How Long We Keep It</h2>
    <ul class="att-legal-list">
      <li><strong>Enquiry and pre-sales data</strong> - retained for 12 months after last contact, then deleted.</li>
      <li><strong>Client project data</strong> - retained for 3 years after project completion for contractual and warranty purposes, then deleted or anonymised.</li>
      <li><strong>Financial records</strong> - retained for 7 years as required by Indian tax law (GST Act).</li>
      <li><strong>Analytics data</strong> - aggregated and anonymised; no identifiable retention limit.</li>
    </ul>
  </section>

  <section class="att-legal-section" id="rights">
    <h2 class="att-legal-section-title">Your Rights</h2>
    <p>Depending on your location, you may have the right to:</p>
    <ul class="att-legal-list">
      <li><strong>Access</strong> a copy of the personal data we hold about you</li>
      <li><strong>Correct</strong> any inaccurate or incomplete data</li>
      <li><strong>Delete</strong> your data (subject to our legal retention obligations)</li>
      <li><strong>Object</strong> to how we process your data for marketing purposes</li>
      <li><strong>Withdraw consent</strong> where processing is based on consent</li>
      <li><strong>Port</strong> your data to another service in a machine-readable format</li>
    </ul>
    <p>To exercise any of these rights, email us at <a href="mailto:hi@amortree.com" class="att-legal-inline-link">hi@amortree.com</a>. We will respond within 30 days.</p>
  </section>

  <section class="att-legal-section" id="security">
    <h2 class="att-legal-section-title">Security</h2>
    <p>We take reasonable technical and organisational measures to protect your data - including HTTPS encryption, access controls, and secure cloud storage. No method of transmission over the internet is completely secure, but we continuously review our practices.</p>
    <p>If you believe a security incident has occurred, email <a href="mailto:hi@amortree.com" class="att-legal-inline-link">hi@amortree.com</a> immediately.</p>
  </section>

  <section class="att-legal-section" id="children">
    <h2 class="att-legal-section-title">Children</h2>
    <p>Our website and services are not directed at individuals under the age of 18. We do not knowingly collect data from children. If you believe a child has submitted data to us, please contact us and we will delete it promptly.</p>
  </section>

  <section class="att-legal-section" id="changes">
    <h2 class="att-legal-section-title">Policy Changes</h2>
    <p>We may update this policy from time to time. When we do, we update the "Last updated" date at the top and post the revised version here. Significant changes will be communicated directly to active clients. Continued use of our site after any change constitutes your acceptance of the updated policy.</p>
  </section>

  <section class="att-legal-section" id="contact-privacy">
    <h2 class="att-legal-section-title">Contact Us</h2>
    <p>For any questions, requests, or concerns about this policy or how we handle your data:</p>
    <div class="att-legal-contact-card">
      <div class="att-legal-contact-logo">
        <img src="../assets/img/att-icon-light.svg" alt="amortree" />
      </div>
      <div class="att-legal-contact-details">
        <strong>amortree</strong>
        <span>Bengaluru, Karnataka, India</span>
        <a href="mailto:hi@amortree.com">hi@amortree.com</a>
        <a href="https://wa.me/917975859061">+91 79758 59061</a>
      </div>
    </div>
  </section>

  </LegalLayout>
</template>
