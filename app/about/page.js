import PolicyPage from "../components/PolicyPage";
import { business } from "../../lib/business.mjs";

export const metadata = {
  title: "About Us",
  description: `Learn about ${business.name} — classical Ayurvedic Dant Manjan and natural oral care crafted with stone-ground botanicals.`,
};

export default function AboutPage() {
  return (
    <PolicyPage title={`About ${business.name}`} eyebrow="Power of Ayurveda" currentPath="/about">
      <section>
        <h2>Classical Ayurvedic Oral Care</h2>
        <p>
          <strong>{business.name}</strong> ({business.legalEntity}) formulates targeted Ayurvedic Dant Manjan and natural oral care products rooted in traditional Indian herbal knowledge — crafted without synthetic foaming SLS, fluoride, or artificial sweeteners.
        </p>
      </section>

      <section>
        <h2>Why Dry Herbal Powder Works</h2>
        <p>
          Instead of diluting medicinal herbs inside chemical pastes, our stone-ground formulations deliver concentrated herbal botanicals straight to the gums and enamel with gentle mechanical cleansing, helping balance oral hygiene, support gum strength, and keep breath fresh.
        </p>
      </section>

      <section>
        <h2>Quality, Sourcing &amp; Manufacturing</h2>
        <ul>
          <li><strong>AYUSH Compliant Formulation:</strong> Prepared using classical Ayurvedic botanicals and pure mineral salts.</li>
          <li><strong>Manufacturing Works:</strong> {business.manufacturer}.</li>
          <li><strong>Registered Office:</strong> {business.registeredOffice}.</li>
          <li><strong>Customer Helpline:</strong> {business.phoneDisplay} · {business.email}.</li>
        </ul>
      </section>
    </PolicyPage>
  );
}
