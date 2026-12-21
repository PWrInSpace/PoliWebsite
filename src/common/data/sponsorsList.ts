import pwr from "../../assets/images/sponsors/pwr.png";
import w10 from "../../assets/images/sponsors/w10.png";
import ministerstwoNauki from "../../assets/images/sponsors/ministerstwo-nauki.png";
import manus from "../../assets/images/sponsors/manus.png";
import endressHauser from "../../assets/images/sponsors/endress-hauser.svg";
import symkom from "../../assets/images/sponsors/symkom.png";
import ansys from "../../assets/images/sponsors/ansys.svg";
import eurocircuits from "../../assets/images/sponsors/eurocircuits.svg";
import visiativ from "../../assets/images/sponsors/visiativ.png";
import mitutoyo from "../../assets/images/sponsors/mitutoyo.svg";
import wilhelm from "../../assets/images/sponsors/wilhelm.png";
import airproducts from "../../assets/images/sponsors/airproducts.png";
import aluxprofile from "../../assets/images/sponsors/alux-profile.png";
import astriva from "../../assets/images/sponsors/astriva.png";
import circuitNinja from "../../assets/images/sponsors/circuit-ninja.png";
import dewesoft from "../../assets/images/sponsors/dewesoft.png";
import pmi from "../../assets/images/sponsors/pmi-outsourcing.png";
import ppk from "../../assets/images/sponsors/ppk-eng.png";
import scanway from "../../assets/images/sponsors/scanway.svg";
import tkmprojekt from "../../assets/images/sponsors/TKM-projekt.png";
import wurthelektronik from "../../assets/images/sponsors/wurthelektronik.png";
import fiberlogy from "../../assets/images/sponsors/fiberlogy.png";
import wenaproject from "../../assets/images/sponsors/wena-project.png";

export type PartnerTierName =
  | "main"
  | "diamond"
  | "platinum"
  | "gold"
  | "silver";

interface Partner {
  src: File;
  alt: string;
  webpage: string;
  aspectRatio: number;
}

interface PartnerTier {
  name: PartnerTierName;
  partners: Partner[];
}

export const PartnerTiers: PartnerTier[] = [
  {
    name: "main",
    partners: [
      {
        src: pwr,
        alt: "Politechnika Wrocławska",
        webpage: "https://pwr.edu.pl/",
        aspectRatio: 1045 / 223,
      },
      {
        src: w10,
        alt: "Wydział Mechaniczny Politechniki Wrocławskiej",
        webpage: "https://wm.pwr.edu.pl/",
        aspectRatio: 1,
      },
      {
        src: ministerstwoNauki,
        alt: "Ministerstwo Nauki i Szkolnictwa Wyższego",
        webpage: "https://www.gov.pl/web/nauka",
        aspectRatio: 1250 / 293,
      },
      {
        src: manus,
        alt: "Fundacja Manus przy Politechnice Wrocławskiej",
        webpage: "https://manus.pl/",
        aspectRatio: 710 / 240,
      },
    ],
  },
  {
    name: "diamond",
    partners: [
      {
        src: endressHauser,
        alt: "Endress+Hauser logo",
        webpage: "https://www.pl.endress.com/pl",
        aspectRatio: 692 / 84,
      },
      {
        src: symkom,
        alt: "Symkom logo",
        webpage: "https://symkom.pl",
        aspectRatio: 430 / 93,
      },
      {
        src: ansys,
        alt: "Ansys part of Synopsys - Select Channel Partner logo",
        webpage: "https://www.ansys.com",
        aspectRatio: 290.5 / 88,
      },
      {
        src: eurocircuits,
        alt: "Eurocircuits logo",
        webpage: "https://www.eurocircuits.com/",
        aspectRatio: 953 / 813,
      },
      {
        src: visiativ,
        alt: "Visiativ united with SolidExpert logo",
        webpage: "https://www.visiativ.pl/",
        aspectRatio: 1332 / 322,
      },
    ],
  },
  {
    name: "platinum",
    partners: [
      {
        src: mitutoyo,
        alt: "Mitutoyo logo",
        webpage: "https://mitutoyo.pl/pl_pl",
        aspectRatio: 542 / 136,
      },
      {
        src: wilhelm,
        alt: "Wilhelm R&D logo",
        webpage: "https://wilhelm-rd.eu/",
        aspectRatio: 1103 / 755,
      },
    ],
  },
  {
    name: "gold",
    partners: [
      {
        src: airproducts,
        alt: "Air Products logo",
        webpage: "https://www.airproducts.com.pl/",
        aspectRatio: 941 / 200,
      },
      {
        src: aluxprofile,
        alt: "Alux Profile logo",
        webpage: "https://www.aluxprofile.com/",
        aspectRatio: 1072 / 444,
      },
      {
        src: astriva,
        alt: "Astriva logo",
        webpage: "https://www.astriva.pl/",
        aspectRatio: 516 / 68,
      },
      {
        src: circuitNinja,
        alt: "CircuitNinja logo",
        webpage: "https://circuitninja.com/",
        aspectRatio: 3031 / 674,
      },
      {
        src: dewesoft,
        alt: "Dewesoft logo",
        webpage: "https://dewesoft.com/",
        aspectRatio: 5430 / 710,
      },
      {
        src: pmi,
        alt: "PMI Outsourcing logo",
        webpage: "https://pmi-outsourcing.pl/",
        aspectRatio: 1520 / 1080,
      },
      {
        src: ppk,
        alt: "PPK Precision Engineering logo",
        webpage: "https://precision-engineering.pl/",
        aspectRatio: 1746 / 310,
      },
      {
        src: scanway,
        alt: "Scanway Space logo",
        webpage: "https://scanway.space",
        aspectRatio: 1655 / 182,
      },
      {
        src: tkmprojekt,
        alt: "TKM Projekt logo",
        webpage: "https://tkm-projekt.com/",
        aspectRatio: 1154 / 109,
      },
      {
        src: wurthelektronik,
        alt: "Würth Elektronik logo",
        webpage: "https://www.we-online.com/",
        aspectRatio: 415 / 169,
      },
    ],
  },
  {
    name: "silver",
    partners: [
      {
        src: fiberlogy,
        alt: "Fiberlogy logo",
        webpage: "https://fiberlogy.com/",
        aspectRatio: 1002 / 262,
      },
      {
        src: wenaproject,
        alt: "Wena Project logo",
        webpage:
          "https://www.facebook.com/people/Wena-Project/100060722259559/",
        aspectRatio: 930 / 699,
      },
    ],
  },
];
