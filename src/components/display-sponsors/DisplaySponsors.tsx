import React from "react";
import { PartnerTiers } from "../../common/data/sponsorsList";
import styles from "./display-sponsors.module.scss";

export const DisplaySponsors = () => {
  return (
    <div className={styles.container}>
      {PartnerTiers.map((tier) => (
        <section className={styles.tier} key={tier.name}>
          <h2 className={styles.tierTitle}>
            {__("partnerTiers." + tier.name)}
          </h2>
          <div className={`${styles.logos} ${styles[tier.name]}`}>
            {tier.partners.map((partner) => (
              <img
                src={String(partner.src)}
                alt={partner.alt}
                className={styles.logo}
                style={
                  {
                    aspectRatio: partner.aspectRatio,
                    "--logo-width": Math.sqrt(partner.aspectRatio),
                  } as React.CSSProperties
                }
                key={partner.alt}
                onClick={() => window.open(partner.webpage, "_blank")}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
