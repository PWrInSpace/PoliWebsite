import React from "react";
import styles from "./landing-section.module.scss";
import { ArrowIcon } from "../../../assets/icons/ArrowIcon";
import { Link } from "react-router-dom";
import { NumberContainerComponent } from "../../../components/number-container-component/NumberContainerComponent";
import background from "../../../assets/images/backgrounds/background.mp4";
import backgroundPlaceholder from "../../../assets/images/backgrounds/background-placeholder.jpg";
import { Countdown } from "../../../components/timer/Countdown";

export const RecrutationData = {
  isRecrutationSeasson: false,
  recrutationStart: new Date(Date.UTC(2026, 9, 1, 0, 0, 0)),
  recrutationEnd: new Date(Date.UTC(2026, 10, 8, 22, 59, 0)),
  formLink: "https://forms.gle/buQbMmCXqQzTiVTu7",
  isBeforeRecrutationActive: () =>  (+RecrutationData.recrutationStart - +new Date()) > 0,
  isRecrutationActive: () =>(+RecrutationData.recrutationEnd - +new Date()) > 0
};

export const LandingSection = () => {
  const [videoLoaded, setVideoLoaded] = React.useState<boolean>(false);

  const scroll = () => {
    const section = document.querySelector("#about-us");
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const recrutationText = RecrutationData.isBeforeRecrutationActive() ? __("mainPage.landingSection.beforeRecrutation")
    : (RecrutationData.isRecrutationActive() ? __("mainPage.landingSection.activeRecrutation") : __("mainPage.landingSection.afterRecrutation"));

  const recrutationDate = RecrutationData.isBeforeRecrutationActive() ? RecrutationData.recrutationStart : RecrutationData.recrutationEnd;

  return (
    <div className={styles.sectionContainer}>
      {!videoLoaded ? (
        <img
          src={backgroundPlaceholder}
          className={classes(styles.sectionVideo, styles.videoPlaceholder)}
          alt={"Placeholder image for a video"}
        />
      ) : null}
      <video
        src={background}
        className={styles.sectionVideo}
        autoPlay
        muted
        loop
        onLoad={() => setVideoLoaded(!videoLoaded)}
      />
      <div className={styles.sectionWrapper}>
        <div className={styles.sectionTitle}>
          {__("mainPage.landingSection.title")}
        </div>
        <div className={styles.sectionDescription}>
          {__("mainPage.landingSection.description")}
        </div>
        {RecrutationData.isRecrutationSeasson && <Countdown 
          date={recrutationDate} 
          title={recrutationText}
          link={!RecrutationData.isBeforeRecrutationActive() && RecrutationData.isRecrutationActive() ? RecrutationData.formLink : undefined}
        />}
        <div className={styles.sectionButtons}>
          <Link
            to={"/contact"}
            className={classes(
              styles.sectionButton,
              styles.sectionProjectButton,
            )}
          >
            {__("mainPage.landingSection.buttons.projects")}
          </Link>
          <Link
            to={"/sponsors"}
            className={classes(
              styles.sectionButton,
              styles.sectionSponsorButton,
            )}
          >
            {__("mainPage.landingSection.buttons.sponsors")}
          </Link>
        </div>
        <div className={styles.sectionNumberContainer}>
          <NumberContainerComponent
            number={115}
            title={__("mainPage.landingSection.numbers.members")}
          />
          <NumberContainerComponent
            number={2017}
            title={__("mainPage.landingSection.numbers.year")}
          />
          <NumberContainerComponent
            number={18}
            title={__("mainPage.landingSection.numbers.starts")}
          />
        </div>
        <div className={styles.sectionArrow} onClick={scroll}>
          <ArrowIcon size={"100%"} />
        </div>
      </div>
    </div>
  );
};
