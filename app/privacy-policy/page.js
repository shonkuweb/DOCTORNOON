import PolicyPage from "../components/PolicyPage";
import { business } from "../../lib/business.mjs";

export const metadata = {
  title: "Privacy Policy",
  description: `How ${business.name} collects, uses, stores, and protects customer information and online payments.`,
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage title="Privacy Policy" eyebrow="Privacy & Security" currentPath="/privacy-policy">
      <section>
        <h2>1. Information We Collect</h2>
        <p>
          When you browse {business.name}, create an account, or place an order, we collect only the information needed to fulfil your order and provide customer support:
        </p>
        <ul>
          <li>Personal and contact details: your full name, phone number, email address (optional or for account login), delivery address, state, and 6-digit pincode.</li>
          <li>Order and transaction references: purchased items, quantities, GST/tax breakdown, shipping courier preference, invoice numbers, and payment confirmation IDs.</li>
          <li>Technical and session data: essential cookies and browser storage used for cart persistence, authenticated sessions, and preventing duplicate checkout attempts.</li>
        </ul>
      </section>

      <section>
        <h2>2. How We Use Your Information</h2>
        <ul>
          <li>To calculate accurate location-specific pricing, GST, and variable shipping fees based on location, weight, distance, and courier selection.</li>
          <li>To prepare, pack, dispatch, and track your orders through courier partners (DTDC / Blue Dart).</li>
          <li>To generate order confirmation pages and downloadable PDF tax/order invoices.</li>
          <li>To communicate order updates, delivery clarifications, or support responses via phone, WhatsApp, or email.</li>
        </ul>
      </section>

      <section>
        <h2>3. Payment Security (Razorpay)</h2>
        <p>
          All online payments on {business.name} are processed securely through <strong>Razorpay</strong>. We do <strong>not</strong> collect, process, or store your credit/debit card numbers, CVV, net banking credentials, or UPI PINs on our servers. Razorpay handles card and payment data in accordance with PCI-DSS security standards.
        </p>
      </section>

      <section>
        <h2>4. Sharing &amp; Data Protection</h2>
        <p>
          We do not sell, rent, or trade your personal information to third-party marketers. Your name, address, and phone number are shared strictly with shipping/logistics partners and payment processors solely as required to complete your delivery and payment verification.
        </p>
      </section>

      <section>
        <h2>5. Data Retention &amp; Contact</h2>
        <p>
          Order records are retained for accounting, invoice verification, and statutory compliance. If you wish to update or delete your customer account details or have any privacy-related concerns, contact us at <a href={`mailto:${business.email}`}>{business.email}</a> or write to {business.name}, {business.address}.
        </p>
      </section>
    </PolicyPage>
  );
}
