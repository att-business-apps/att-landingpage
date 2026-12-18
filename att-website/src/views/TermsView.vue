<script setup>
import LegalLayout from "@/components/LegalLayout.vue";

const toc = [
  { id: "about", label: "About us" },
  { id: "acceptance", label: "Acceptance of terms" },
  { id: "eligibility", label: "Eligibility" },
  { id: "privacy", label: "Privacy & data protection" },
  { id: "fees", label: "Fees" },
  { id: "limited-rights", label: "Limited rights of use" },
  { id: "conduct", label: "Your conduct" },
  { id: "disclaimer", label: "Disclaimer of warranties" },
  { id: "liability", label: "Limitation of liability" },
  { id: "indemnity", label: "Indemnity" },
  { id: "communications", label: "Communications" },
  { id: "force-majeure", label: "Force majeure" },
  { id: "changes", label: "Changes to terms" },
  { id: "governing-law", label: "Governing law" },
  { id: "severability", label: "Severability & waiver" },
  { id: "contact-terms", label: "Contact us" },
];

const highlights = [
  { title: "Browsing is free", text: "Viewing the website costs nothing. Where fees apply to services, they are quoted in Indian Rupees." },
  { title: "Personal, non-commercial use", text: "Content may not be copied, scraped or resold without written permission." },
  { title: "Indian law applies", text: "Any dispute falls under the courts of Bangalore, Karnataka." },
];
</script>

<template>
  <LegalLayout
    eyebrow="Legal"
    title="Terms"
    accent="of Use"
    lede="The rules for using amortree.com, written in plain language. Please read them before you use the website."
    effective="May 2, 2024"
    updated="July 20, 2026"
    :toc="toc"
    :highlights="highlights"
    :related="{ to: '/privacy', label: 'Privacy Policy', text: 'How we collect, use and protect your information.' }"
    cta-title="Have a question about these terms?"
  >

  <div class="att-legal-intro">
    <p>These Terms of Use ("Terms") are published in compliance with Rule 3(1) of the Information Technology (Intermediaries Guidelines) Rules, 2011 and govern access to and use of <strong>amortree.com</strong> (the "Website"). By accessing or using the Website you agree to these Terms - please read them carefully.</p>
    <p>If you do not agree, please do not use the Website.</p>
  </div>

  <section class="att-legal-section" id="about">
    <h2 class="att-legal-section-title">About Us</h2>
    <p>The Website <strong>amortree.com</strong> is the freelance business website of Dinesh, who provides UI/UX, web and app design, branding, and related digital services under the business name <strong>amortree</strong>.</p>
  </section>

  <section class="att-legal-section" id="acceptance">
    <h2 class="att-legal-section-title">Acceptance of Terms</h2>
    <p>By using the Website you enter into a binding agreement with amortree and agree to comply with these Terms and any policies referenced herein. These Terms apply to all visitors, users and others who access the Website. We may update these Terms from time to time by posting the revised version on the Website; it is your responsibility to review them periodically.</p>
  </section>

  <section class="att-legal-section" id="eligibility">
    <h2 class="att-legal-section-title">Eligibility</h2>
    <p>To use this Website you must have the capacity to enter into binding contracts under the Indian Contract Act, 1872. Persons who are legally incapable of contracting - such as minors or undischarged insolvents - are not permitted to use the Website. Minors (under 18) may use the Website only with the involvement of a parent or legal guardian. We reserve the right to refuse access if we reasonably believe you do not meet these requirements.</p>
  </section>

  <section class="att-legal-section" id="privacy">
    <h2 class="att-legal-section-title">Privacy &amp; Data Protection</h2>
    <p>Our <a href="/privacy" class="att-legal-inline-link">Privacy Policy</a> governs how we collect and use personal information. By using the Website you consent to our collection and processing of your information as described in that Policy. If you do not agree, please do not use the Website.</p>
  </section>

  <section class="att-legal-section" id="fees">
    <h2 class="att-legal-section-title">Fees</h2>
    <p>Browsing the Website is free. We may introduce or change fees for certain services at our discretion; any fee changes will be posted on the Website and will become effective as stated. All fees, where applicable, are quoted in Indian Rupees.</p>
  </section>

  <section class="att-legal-section" id="limited-rights">
    <h2 class="att-legal-section-title">Limited Rights of Use</h2>
    <p>We grant a limited, non-exclusive, non-transferable right to access and use the Website for personal, non-commercial purposes only. You may not download, copy, reproduce, modify, sell, or distribute content from the Website without prior written permission. Use of automated tools (such as bots or scrapers), data mining, or other extraction methods is prohibited unless expressly permitted.</p>
  </section>

  <section class="att-legal-section" id="conduct">
    <h2 class="att-legal-section-title">Your Conduct</h2>
    <p>You agree not to use the Website in a manner that harms, disrupts, or interferes with the Website or other users. Prohibited conduct includes, but is not limited to:</p>
    <ul class="att-legal-list">
      <li>Engaging in illegal, fraudulent, or harmful activities</li>
      <li>Uploading, transmitting, or sharing content that is offensive, defamatory, obscene, infringing, abusive, or illegal</li>
      <li>Impersonating others or misrepresenting your affiliation</li>
      <li>Introducing malware, spam, or other harmful code</li>
      <li>Attempting to reverse-engineer or circumvent security measures</li>
    </ul>
  </section>

  <section class="att-legal-section" id="disclaimer">
    <h2 class="att-legal-section-title">Disclaimer of Warranties</h2>
    <p>The Website and its content are provided "as is" and "as available" without warranties of any kind. We do not warrant the accuracy, completeness, reliability, or fitness for any particular purpose. To the fullest extent permitted by law, amortree disclaims all warranties, whether express or implied.</p>
  </section>

  <section class="att-legal-section" id="liability">
    <h2 class="att-legal-section-title">Limitation of Liability</h2>
    <p>To the maximum extent permitted by law, Dinesh will not be liable for any indirect, incidental, consequential, special, or punitive damages arising out of or in connection with your use of the Website, even if we have been advised of the possibility of such damages. This includes business losses, lost profits, data loss, and other similar losses.</p>
  </section>

  <section class="att-legal-section" id="indemnity">
    <h2 class="att-legal-section-title">Indemnity</h2>
    <p>You agree to indemnify and hold harmless Dinesh and his agents from any claims, liabilities, damages, losses, or expenses (including reasonable legal fees) arising from your breach of these Terms or your violation of any law or the rights of a third party.</p>
  </section>

  <section class="att-legal-section" id="communications">
    <h2 class="att-legal-section-title">Communications</h2>
    <p>By using the Website or contacting us electronically, you consent to receive communications from us by email, SMS, phone, or notices posted on the Website for contractual and administrative purposes.</p>
  </section>

  <section class="att-legal-section" id="force-majeure">
    <h2 class="att-legal-section-title">Force Majeure</h2>
    <p>We are not liable for delays or failures caused by events beyond our reasonable control, including natural disasters, strikes, outages, governmental actions, or other force majeure events.</p>
  </section>

  <section class="att-legal-section" id="changes">
    <h2 class="att-legal-section-title">Changes to the Website or Terms</h2>
    <p>We may modify or discontinue any part of the Website or these Terms at any time. Changes take effect when posted. Continued use after changes are posted constitutes acceptance of the updated Terms.</p>
  </section>

  <section class="att-legal-section" id="governing-law">
    <h2 class="att-legal-section-title">Governing Law &amp; Jurisdiction</h2>
    <p>These Terms are governed by the laws of India. Any disputes will be subject to the exclusive jurisdiction of the courts in Bangalore, Karnataka.</p>
  </section>

  <section class="att-legal-section" id="severability">
    <h2 class="att-legal-section-title">Severability &amp; Waiver</h2>
    <p>If any provision of these Terms is held to be invalid or unenforceable, the remaining provisions will remain in full force. Failure to enforce any right or provision does not constitute a waiver of such right or provision.</p>
  </section>

  <section class="att-legal-section" id="contact-terms">
    <h2 class="att-legal-section-title">Contact Us</h2>
    <p>If you have any questions, concerns, or complaints about these Terms:</p>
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
