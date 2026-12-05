import PolicyPage from "../components/PolicyPage";
import { business } from "../../lib/business.mjs";

export const metadata = {
  title: "Terms & Conditions",
  description: `Terms and conditions governing purchases, pricing, delivery charges, and website usage at ${business.name}.`,
};

export default function TermsPage() {
  return (
    <PolicyPage title="Terms & Conditions" eyebrow="Terms of Service" currentPath="/terms-and-conditions">
      <section>
        <h2>1. Acceptance of Terms</h2>
        <p>
          Welcome to <strong>{business.name}</strong> ({business.address}). By accessing our website or placing an order, you agree to be bound by these Terms &amp; Conditions along with our Shipping &amp; Delivery Policy, Cancellation &amp; Refund Policy, and Privacy Policy.
        </p>
      </section>

      <section>
        <h2>2. Product Information &amp; Live Plant Variations</h2>
        <p>
          We strive to display accurate photographs, growth sizes, and descriptions. Because plants are living botanical products, minor variations in height, branching, leaf count, and seasonal flowering stage are natural and expected. Customers may also view verified real nursery images via the <strong>Product Review</strong> button on product pages where available.
        </p>
      </section>

      <section>
        <h2>3. Pricing, GST &amp; Variable Delivery Charges</h2>
        <ul>
          <li>All product prices are listed in Indian Rupees (INR / ₹) and are validated on the server before payment.</li>
          <li>Prices may vary by delivery state where state-wise nursery rates apply, and applicable product GST percentages are calculated transparently per item at checkout.</li>
          <li><strong>Delivery Charges:</strong> Shipping fees are variable and depend on delivery location (state/pincode), parcel weight/size, distance from {business.locality}, and your selected courier (DTDC Standard or Blue Dart Express). The final payable total including GST and delivery is displayed prior to payment authorization.</li>
        </ul>
      </section>

      <section>
        <h2>4. Payments &amp; Order Confirmation</h2>
        <p>
          Orders are confirmed only after successful payment capture and signature verification via Razorpay. In the rare event an order cannot be fulfilled due to stock damage or unserviceable carrier restrictions, the full paid amount will be refunded promptly via the original payment method.
        </p>
      </section>

      <section>
        <h2>5. Intellectual Property &amp; Acceptable Use</h2>
        <p>
          All content on this website, including brand logos, product images, descriptions, and software workflows, belongs to {business.name}. You agree not to misuse the site, manipulate prices or checkout sessions, or reproduce store materials without written permission.
        </p>
      </section>

      <section>
        <h2>6. Governing Law &amp; Jurisdiction</h2>
        <p>
          These terms shall be governed by and construed in accordance with the laws of India, with jurisdiction under the competent courts in {business.region}, India. For queries, email <a href={`mailto:${business.email}`}>{business.email}</a> or call <a href={`tel:${business.phone}`}>{business.phoneDisplay}</a>.
        </p>
      </section>
    </PolicyPage>
  );
}
