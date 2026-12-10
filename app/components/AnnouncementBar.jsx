"use client";

import { useStoreSettings } from "../context/StoreSettingsContext";
import { LeafIcon, TruckBadgeIcon } from "./AyurvedicIcons";

export default function AnnouncementBar() {
  const { offersSettings } = useStoreSettings();

  if (offersSettings?.announcementVisible === false) {
    return null;
  }

  const customText = offersSettings?.announcementText?.trim();

  return (
    <div className="announcement-bar" role="region" aria-label="Store highlights">
      {customText ? (
        <span>{customText}</span>
      ) : (
        <div className="announcement-badges">
          <span className="announcement-item">
            <LeafIcon size={15} className="announcement-icon" />
            <span>AYUSH CERTIFIED</span>
          </span>
          <span className="announcement-divider" aria-hidden="true" />
          <span className="announcement-item">
            <TruckBadgeIcon size={16} className="announcement-icon" />
            <span>Free Delivery &amp; COD</span>
          </span>
        </div>
      )}
    </div>
  );
}
