import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/site";
import { LegalPage } from "@/components/portal/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The terms that apply to using ${BRAND}, its comparisons and its affiliate links.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="6 December 2026">
      <p>
        These terms apply to anyone who uses {BRAND} (the &ldquo;site&rdquo;). Using the site means accepting them. If they are not
        acceptable, the site should not be used.
      </p>

      <h2>1. What the site does</h2>
      <p>
        {BRAND} publishes side-by-side comparisons of business software and of wellness, skincare and household products, built from
        information that the makers of those products publish. The site does not sell anything itself and does not process payments.
      </p>

      <h2>2. Information only, not professional advice</h2>
      <p>
        Comparisons are general information. They are not financial, legal, tax, technical or medical advice, and they do not take
        anyone&rsquo;s personal circumstances into account. Wellness and skincare content does not diagnose, treat or prevent any
        condition; anyone with a health concern, a known allergy, or who is pregnant or breastfeeding should check with a qualified
        professional before using a product.
      </p>

      <h2>3. Affiliate links</h2>
      <p>
        Some links on the site are affiliate links. When a purchase is made after following one, {BRAND} may earn a commission from
        the seller or an affiliate network, at no extra cost to the buyer. Commissions never decide which products are listed or how
        they are compared, and placement on the site is not sold. Affiliate links are marked with a disclosure before any offer.
      </p>

      <h2>4. Accuracy and changes</h2>
      <p>
        Prices, plans, ingredients and features change often and can differ by country. The site aims to be accurate and up to date,
        but it cannot guarantee that every detail is complete or current at the moment it is read. The seller&rsquo;s own website is the
        reference for the final price and terms before any purchase.
      </p>

      <h2>5. Third-party websites and purchases</h2>
      <p>
        Offer links lead to websites run by other companies. Any purchase, subscription, refund or support request is between the
        buyer and that company, under its own terms and privacy policy. {BRAND} has no control over those websites and is not
        responsible for their content, products or services.
      </p>

      <h2>6. Acceptable use</h2>
      <ul>
        <li>No use of the site for anything unlawful, fraudulent or harmful.</li>
        <li>No attempts to break, overload or gain unauthorised access to the site or its systems.</li>
        <li>No automated copying of the site&rsquo;s content at a scale that affects its operation, and no republishing of it as a whole.</li>
        <li>No generating fake clicks on affiliate links.</li>
      </ul>

      <h2>7. Intellectual property</h2>
      <p>
        The site&rsquo;s text, comparison tables and design belong to {BRAND}. Short quotations with a link back to the source page are
        welcome. Product names, logos and images belong to their respective owners and are used only to identify the products compared.
      </p>

      <h2>8. Liability</h2>
      <p>
        The site is provided &ldquo;as is&rdquo;. To the extent the law allows, {BRAND} is not liable for any loss arising from reliance on
        its content, from purchases made on third-party websites, or from the site being unavailable. Nothing in these terms limits any
        right that cannot be limited under the consumer protection law of the user&rsquo;s country of residence.
      </p>

      <h2>9. Privacy and cookies</h2>
      <p>
        How cookies are used, and how to accept or decline them, is explained in the <Link href="/cookie-policy">Cookie Policy</Link>.
      </p>

      <h2>10. Changes to these terms</h2>
      <p>
        These terms may be updated from time to time. The date at the top of this page shows the latest version, which applies from
        the moment it is published.
      </p>
    </LegalPage>
  );
}
