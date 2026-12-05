import PolicyPage from "../components/PolicyPage";
import { business } from "../../lib/business.mjs";
import styles from "../components/PolicyPage.module.css";

export const metadata = {
  title: "Cancellation & Refund Policy",
  description: `Order cancellation, damaged-in-transit replacement, and refund policy for ${business.name}.`,
};

export default function RefundPolicyPage() {
  return (
    <PolicyPage title="Cancellation & Refund Policy" eyebrow="Returns & Refunds" currentPath="/refund-policy">
      <div className={styles.highlightBox}>
        Because we ship live, perishable botanical plants and nursery goods, all cancellation and replacement requests must follow the verification guidelines below so we can assist you quickly and fairly.
      </div>

      <section>
        <h2>1. Order Cancellation Policy</h2>
        <ul>
          <li><strong>Before Dispatch:</strong> You may request an order cancellation within <strong>12 hours</strong> of placing the order or before the order moves to the Packaging / Dispatched stage, whichever is earlier, by contacting us on WhatsApp ({business.phoneDisplay}) or email ({business.email}) with your order reference (e.g., <code>SK-1001</code>).</li>
          <li><strong>After Dispatch:</strong> Once live plants have been packed and handed over to DTDC or Blue Dart, orders cannot be cancelled or recalled mid-transit.</li>
        </ul>
      </section>

      <section>
        <h2>2. Damaged, Wrong, or Missing Items (Replacement / Refund)</h2>
        <p>
          If a plant arrives severely damaged, dried beyond recovery, or if you receive an incorrect item or missing item:
        </p>
        <ul>
          <li>Report the issue within <strong>24 hours of delivery</strong> by emailing <a href={`mailto:${business.email}`}>{business.email}</a> or messaging WhatsApp <a href={`tel:${business.phone}`}>{business.phoneDisplay}</a>.</li>
          <li>Please attach clear <strong>unboxing video</strong> and <strong>photos</strong> clearly showing the shipping label and the condition of the plant(s) immediately upon opening the parcel.</li>
          <li>Note: Mild leaf yellowing, minor soil displacement, or temporary wilting after dark box transit is normal for live plants and usually recovers within 3–5 days of watering and bright indirect light.</li>
        </ul>
      </section>

      <section>
        <h2>3. Refund &amp; Replacement Resolution</h2>
        <ul>
          <li>Once our nursery team verifies the claim, we will offer either a <strong>free replacement</strong> (subject to stock availability) or a <strong>full/partial refund</strong> to your original payment method.</li>
          <li>Approved refunds are initiated within <strong>2–3 business days</strong> and credited back to the original payment method (UPI, card, wallet, or bank account via Razorpay) within <strong>5–7 business days</strong>, depending on your bank&apos;s processing cycle.</li>
          <li>Failed deliveries due to incorrect address, unreachable phone number, or refusal to accept a live-plant shipment are not eligible for full refunds.</li>
        </ul>
      </section>

      <section>
        <h2>4. Support Contact</h2>
        <p>
          For any cancellation, replacement, or refund inquiries, please contact <strong>{business.name}</strong> at <a href={`mailto:${business.email}`}>{business.email}</a> or <a href={`tel:${business.phone}`}>{business.phoneDisplay}</a> ({business.address}).
        </p>
      </section>
    </PolicyPage>
  );
}
