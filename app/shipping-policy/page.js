import PolicyPage from "../components/PolicyPage";
import { business } from "../../lib/business.mjs";
import styles from "../components/PolicyPage.module.css";

export const metadata = {
  title: "Shipping & Delivery Policy",
  description: `Shipping coverage, variable delivery charges based on location, weight and distance, dispatch timelines, and courier partners at ${business.name}.`,
};

export default function ShippingPolicyPage() {
  return (
    <PolicyPage title="Shipping & Delivery Policy" eyebrow="Delivery Policy" currentPath="/shipping-policy">
      <div className={styles.highlightBox}>
        <strong>Important Notice on Delivery Charges:</strong> Delivery charges are <strong>variable</strong> and are calculated dynamically based on your <strong>delivery location (state/pincode), parcel weight and size, shipping distance</strong> from our nursery in {business.locality}, {business.region}, and your selected courier partner. The exact shipping fee is clearly calculated and displayed at checkout before you pay.
      </div>

      <section>
        <h2>1. Variable Delivery Fee Calculation</h2>
        <p>
          Because live nursery plants, soil mixes, terracotta/ceramic pots, and gardening supplies vary significantly in weight, packaging volume, and transit requirements, {business.name} does not apply a single rigid shipping charge for every destination or item.
        </p>
        <ul>
          <li><strong>Location &amp; Distance:</strong> Charges vary depending on your delivery state, pincode zone, and distance from our dispatch hub in {business.address}.</li>
          <li><strong>Weight &amp; Packaging Volume:</strong> Heavier or larger plants requiring specialized multi-layer ventilated botanical boxes or cushioned cartons carry an appropriate courier tier.</li>
          <li><strong>Selected Courier Option:</strong> Customers can choose between <strong>DTDC Standard Delivery</strong> (economical shipping) and <strong>Blue Dart Express</strong> (priority air/surface shipping) during checkout.</li>
          <li><strong>Free Standard Delivery Threshold:</strong> Qualifying orders above the store-configured minimum subtotal threshold may receive free standard (DTDC) shipping or discounted express upgrades, as shown live on the checkout page.</li>
        </ul>
      </section>

      <section>
        <h2>2. Order Preparation &amp; Dispatch Time</h2>
        <p>
          Live plants are delicate biological goods. Before packing, each plant is inspected, hydrated or roots-stabilized, and conditioned to safely withstand transit. Please allow <strong>4 to 5 business days</strong> for order selection, preparation, and dispatch.
        </p>
      </section>

      <section>
        <h2>3. Estimated Transit Timelines</h2>
        <ul>
          <li><strong>DTDC Standard Delivery:</strong> Approximately <strong>5–8 business days</strong> after dispatch, depending on distance and local courier connectivity.</li>
          <li><strong>Blue Dart Express:</strong> Approximately <strong>2–4 business days</strong> after dispatch for faster transit and enhanced live-plant condition.</li>
        </ul>
        <p>
          Note: Transit times are estimates and may vary due to weather conditions, regional holidays, remote pincodes, or unforeseen carrier delays.
        </p>
      </section>

      <section>
        <h2>4. Serviceable Locations &amp; Pincode Verification</h2>
        <p>
          Certain fragile or region-restricted plants ship only to selected Indian states or pincodes. You can verify delivery availability directly on each product page using your 6-digit pincode before adding items to your cart.
        </p>
      </section>

      <section>
        <h2>5. Order Tracking &amp; Delivery Support</h2>
        <p>
          Once dispatched, you can track your order progress through the <strong>Track Order</strong> page or your customer account. For any delivery questions, please reach out to us at <a href={`mailto:${business.email}`}>{business.email}</a> or call/WhatsApp <a href={`tel:${business.phone}`}>{business.phoneDisplay}</a>.
        </p>
      </section>
    </PolicyPage>
  );
}
