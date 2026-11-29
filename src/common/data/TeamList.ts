export interface TeamMember {
  image: string;
  name: string;
  role: string;
}

export interface Department {
  name: string;
  members: TeamMember[];
}

export interface Project {
  name: string;
  members: TeamMember[];
}

// Example: import member1 from "../../assets/images/Team/Board/member1.jpg";
import member1 from "../../assets/images/Team/Mgmt/OliwiaOpon.jpg"
import member1v2 from "../../assets/images/Team/Mgmt/OliwiaOponv2.jpg"
import member2 from "../../assets/images/Team/Mgmt/EwaKasprzak.jpg"
import member2v2 from "../../assets/images/Team/Mgmt/EwaKasprzakv2.jpg"
import member3 from "../../assets/images/Team/Mgmt/BiankaNapiorkowska.jpg"
import member3v2 from "../../assets/images/Team/Mgmt/BiankaNapiorkowskav2.jpg"
import member4 from "../../assets/images/Team/Mgmt/StanislawPosacki.jpg"
import member4v2 from "../../assets/images/Team/Mgmt/StanislawPosackiv2.jpg"
import member5 from "../../assets/images/Team/Mgmt/AlexSzyszka.jpg"
import member5v2 from "../../assets/images/Team/Mgmt/AlexSzyszkav2.jpg"
import member6 from "../../assets/images/Team/Liders/JoannaKrol.jpg"
import member6v2 from "../../assets/images/Team/Liders/JoannaKrolv2.jpg"
import member7 from "../../assets/images/Team/Liders/IgorSzuniewicz.jpg"
import member7v2 from "../../assets/images/Team/Liders/IgorSzuniewiczv2.jpg"
import member8 from "../../assets/images/Team/Liders/BartekKamieniarz.jpg"
import member9 from "../../assets/images/Team/Liders/JedrzejSzczepankiewicz.jpg"
import member10 from "../../assets/images/Team/Liders/MikolajKubik.jpg"
import member10v2 from "../../assets/images/Team/Liders/MikolajKubikv2.jpg"
import member11 from "../../assets/images/Team/Liders/MajaGrygierczyk.jpg"
import member12 from "../../assets/images/Team/Liders/AleksandraOlszewska.jpg"
import member12v2 from "../../assets/images/Team/Liders/AleksandraOlszewskav2.jpg"
import member13 from "../../assets/images/Team/Liders/TadeuszZieba.jpg"
import member13v2 from "../../assets/images/Team/Liders/TadeuszZiebav2.jpg"
import member14 from "../../assets/images/Team/Liders/TymekPytko.jpg"
import member15 from "../../assets/images/Team/Liders/ArkadiuszWilczynski.jpg"
import member15v2 from "../../assets/images/Team/Liders/ArkadiuszWilczynskiv2.jpg"
import member16 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member17 from "../../assets/images/Team/Recovery/NataszaKuras.jpg"
import member18 from "../../assets/images/Team/Marketing/JuliaLuczak.jpg"
import member19 from "../../assets/images/Team/Liders/SzymonRzewulski.jpg"
import member19v2 from "../../assets/images/Team/Liders/SzymonRzewulskiv2.jpg"
import member20 from "../../assets/images/Team/Marketing/ZuzannaIgnaszak.jpg"
import member21 from "../../assets/images/Team/Marketing/PiotrMielczarek.jpg"
import member22 from "../../assets/images/Team/PlaceholderWoman.jpeg"
import member23 from "../../assets/images/Team/Marketing/MikolajSkiba.jpg"
import member25 from "../../assets/images/Team/Marketing/GabrielaGolbiak.jpg"
import member26 from "../../assets/images/Team/PlaceholderWoman.jpeg"
import member27 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member28 from "../../assets/images/Team/EleSoft/PatrykMelwinski.jpg"
import member29 from "../../assets/images/Team/EleSoft/JedrzejMaliga.jpg"
import member30 from "../../assets/images/Team/EleSoft/KajetanKwiecien.jpg"
import member31 from "../../assets/images/Team/EleSoft/DominikBorowski.jpg"
import member32 from "../../assets/images/Team/EleSoft/KarolBogacz.jpg"
import member33 from "../../assets/images/Team/EleSoft/MaciejBinczarowski.jpg"
import member34 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member36 from "../../assets/images/Team/EleSoft/MateuszKluczka.jpg"
import member37 from "../../assets/images/Team/EleSoft/AleksandraGrzela.jpg"
import member38 from "../../assets/images/Team/EleSoft/PawelMorawski.jpg"
import member39 from "../../assets/images/Team/EleSoft/MichalGrzebielec.jpg"
import member40 from "../../assets/images/Team/EleSoft/MateuszKlosinski.jpg"
import member41 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member42 from "../../assets/images/Team/Aero/ManfredGawlas.jpg"
import member43 from "../../assets/images/Team/Aero/MateuszWdowiak.jpg"
import member44 from "../../assets/images/Team/Aero/ZofiaPeter.jpg"
import member45 from "../../assets/images/Team/Recovery/WojciechJasiak.jpg"
import member46 from "../../assets/images/Team/Aero/KsaweryTyszkiewicz.jpg"
import member47 from "../../assets/images/Team/PlaceholderWoman.jpeg"
import member48 from "../../assets/images/Team/Aero/JakubPawlucki.jpg"
import member49 from "../../assets/images/Team/Aero/ZofiaBiernacka.jpg"
import member50 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member51 from "../../assets/images/Team/Aero/JerzyKosterka.jpg"
import member52 from "../../assets/images/Team/PlaceholderWoman.jpeg"
import member53 from "../../assets/images/Team/Aero/MartaPerner.jpg"
import member54 from "../../assets/images/Team/Aero/MikolajFesto.jpg"
import member55 from "../../assets/images/Team/Aero/KacperKrysinski.jpg"
import member56 from "../../assets/images/Team/GS/LukaszCiorga.jpg"
import member58 from "../../assets/images/Team/GS/JuliaSzafron.jpg"
import member59 from "../../assets/images/Team/GS/PiotrPrabucki.jpg"
import member60 from "../../assets/images/Team/GS/FranciszekBereza.jpg"
import member61 from "../../assets/images/Team/GS/RadoslawPogodzinski.jpg"
import member62 from "../../assets/images/Team/GS/AdamSzymanski.jpg"
import member63 from "../../assets/images/Team/GS/ArturOkuliczKozaryn.jpg"
import member64 from "../../assets/images/Team/GS/AnnaSokolowska.jpg"
import member65 from "../../assets/images/Team/GS/MichalDybka.jpg"
import member68 from "../../assets/images/Team/Structure/DarekKocur.jpg"
import member69 from "../../assets/images/Team/Structure/MichalZywarski.jpg"
import member70 from "../../assets/images/Team/Structure/MaciejLiwoch.jpg"
import member72 from "../../assets/images/Team/Structure/AlexZorenko.jpg"
import member73 from "../../assets/images/Team/Structure/AleksandraZielezny.jpg"
import member74 from "../../assets/images/Team/Structure/DominikKorzeniowski.jpg"
import member75 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member77 from "../../assets/images/Team/Structure/NataliaJachwan.jpg"
import member79 from "../../assets/images/Team/Recovery/Jakub Gienieczko.jpg"
import member81 from "../../assets/images/Team/Recovery/MarcinSron.jpg"
import member82 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member83 from "../../assets/images/Team/Payload/WiktoriaKazmierczak.jpg"
import member84 from "../../assets/images/Team/Engines/JuliaPeczkowska.jpg"
import member85 from "../../assets/images/Team/Engines/DawidWarelis.jpg"
import member86 from "../../assets/images/Team/Engines/SzymonJelonkiewicz.jpg"
import member87 from "../../assets/images/Team/Recovery/MalgorzataLukasik.jpg"
import member88 from "../../assets/images/Team/Hybrid/SzymonPliszka.jpg"
import member89 from "../../assets/images/Team/Engines/PiotrekPolawski.jpg"
import member90 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member91 from "../../assets/images/Team/Hybrid/AdrianWilczek.jpg"
import member92 from "../../assets/images/Team/Engines/JakubLuc.jpg"
import member93 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member94 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member95 from "../../assets/images/Team/Engines/FranciszekTarasek.jpg"
import member96 from "../../assets/images/Team/Engines/MaciejSolecki.jpg"
import member97 from "../../assets/images/Team/Engines/ZuzannaGanczar.jpg"
import member98 from "../../assets/images/Team/Engines/WeronikaGolanska.jpg"
import member99 from "../../assets/images/Team/Engines/CezarySurmiak.jpg"
import member100 from "../../assets/images/Team/Engines/MarcinKanarszczuk.jpg"
import member101 from "../../assets/images/Team/Engines/GabrielaKumorowska.jpg"
import member102 from "../../assets/images/Team/ACS/JakubSeemann.jpg"
import member103 from "../../assets/images/Team/Liders/MateuszPilecki.jpg"
import member104 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member105 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member106 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member107 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member108 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member109 from "../../assets/images/Team/PlaceholderWoman.jpeg"
import member110 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member111 from "../../assets/images/Team/Recovery/JakubSzostek.jpg"
import member112 from "../../assets/images/Team/Recovery/JakubJedrzkiewicz.jpg"
import member115 from "../../assets/images/Team/Liders/DominikJaszczyk.jpg"
import member116 from "../../assets/images/Team/PlaceholderWoman.jpeg"
import member117 from "../../assets/images/Team/Hybrid/KarolSpychalski.jpg"
import member118 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member120 from "../../assets/images/Team/Business/MateuszJonasz.jpg"
import member121 from "../../assets/images/Team/Engines/MarcelMuszynski.jpg"
import member122 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member123 from "../../assets/images/Team/ASTRA/KonradFura.jpg"
import member124 from "../../assets/images/Team/ASTRA/FilipGawlik.jpg"
import member125 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member128 from "../../assets/images/Team/PlaceholderMan.jpeg"
import member130 from "../../assets/images/Team/GS/MateuszKozyra.jpg"
import member131 from "../../assets/images/Team/PlaceholderMan.jpeg"

// { image: member1, name: "Imię Nazwisko", role: "..." }
export const TeamData: Department[] = [
  {
    name: "teamDep.Zarzad",
    members: [
      { image: member103, name: "Mateusz Pilecki", role: "teamRoles.ZarzadLead" },
      { image: member12, name: "Aleksandra Olszewska", role: "teamRoles.ZarzadOrg" },
      { image: member69, name: "Michał Żywarski", role: "teamRoles.ZarzadTech" },
      { image: member59, name: "Piotr Prabucki", role: "teamRoles.ZarzadLogist" },
      { image: member39, name: "Michał Grzebielec", role: "teamRoles.ZarzadKasa" },
    ],
  },
  {
    name: "teamDep.PM",
    members: [
      { image: member1, name: "Oliwia Opoń", role: "teamRoles.PMR8" },
      { image: member4, name: "Stanisław Posacki", role: "teamRoles.PMR8" },
      { image: member69, name: "Michał Żywarski", role: "teamRoles.PMR9" },
      { image: member81, name: "Marcin Śron", role: "teamRoles.PMGniazdo" },
      { image: member9, name: "Jędrzej Szczepankiewicz", role: "teamRoles.PMRnD" },
    ],
  },
  {
    name: "teamDep.Liderzy",
    members: [
      { image: member36, name: "Mateusz Kluczka", role: "teamRoles.LeadEle" },
      { image: member28, name: "Patryk Melwiński", role: "teamRoles.LeadEle" },
      { image: member16, name: "Alan Zapała", role: "teamRoles.LeadGS" },
      { image: member96, name: "Maciej Solecki", role: "teamRoles.LeadLiquid" },
      { image: member98, name: "Weronika Golańska", role: "teamRoles.LeadLiquid" },
      { image: member47, name: "Gosia Michalik", role: "teamRoles.LeadStruct" },
      { image: member22, name: "Julia Jasińska", role: "teamRoles.LeadRecovery" },
      { image: member32, name: "Karol Bogacz", role: "teamRoles.LeadPayload" },
      { image: member29, name: "Jędrzej Maliga", role: "teamRoles.LeadControl" },
      { image: member123, name: "Konrad Fura", role: "teamRoles.LeadASTRA" },
      { image: member64, name: "Anna Sokołowska", role: "teamRoles.LeadHybrid" },
      { image: member22, name: "Beata Kuczak", role: "teamRoles.LeadHybrid" },
      { image: member49, name: "Zofia Biernacka", role: "teamRoles.LeadAero" },
      { image: member21, name: "Piotr Mielczarek", role: "teamRoles.LeadMarketing" },
      { image: member61, name: "Radosław Pogodziński", role: "teamRoles.LeadBiz" },
      { image: member21, name: "Piotr Mielczarek", role: "teamRoles.LeadPoliEnt" },
    ],
  },
  {
    name: "teamDep.Marketing",
    members: [
      { image: member21, name: "Piotr Mielczarek", role: "teamRoles.LeadMarketing" },
      { image: member18, name: "Julia Łuczak", role: "teamRoles.marketingLead" },
      { image: member6, name: "Joanna Król", role: "teamRoles.marketingLead" },
      { image: member25, name: "Gabriela Golbiak", role: "teamRoles.marketingLead" },
      { image: member26, name: "Kinga Jańczak", role: "teamRoles.marketingLead" },
      { image: member16, name: "Md Ali Ashraf Yad", role: "teamRoles.marketingLead" },
      { image: member23, name: "Mikołaj Skiba", role: "teamRoles.marketingLead" },
      { image: member19v2, name: "Szymon Rzewuski", role: "teamRoles.marketingLead" },
      { image: member22, name: "Zofia Zaworska", role: "teamRoles.marketingLead" },
      { image: member20, name: "Zuzanna Ignaszak", role: "teamRoles.marketingLead" },
    ],
  },
  {
    name: "teamDep.EleSoft",
    members: [
      { image: member36, name: "Mateusz Kluczka", role: "teamRoles.LeadEle" },
      { image: member28, name: "Patryk Melwiński", role: "teamRoles.LeadEle" },
      { image: member8, name: "Bartosz Kamieniarz", role: "teamRoles.EleLead" },
      { image: member7, name: "Igor Szuniewicz", role: "teamRoles.EleLead" },
      { image: member37, name: "Aleksandra Grzela", role: "teamRoles.EleLead" },
      { image: member31, name: "Dominik Borowski", role: "teamRoles.EleLead" },
      { image: member41, name: "Dominik Burgfeld", role: "teamRoles.EleLead" },
      { image: member2v2, name: "Ewa Kasprzak", role: "teamRoles.EleLead" },
      { image: member16, name: "Jakub Kasprzyk", role: "teamRoles.EleLead" },
      { image: member29, name: "Jędrzej Maliga", role: "teamRoles.EleLead" },
      { image: member30, name: "Kajetan Kwiecień", role: "teamRoles.EleLead" },
      { image: member32, name: "Karol Bogacz", role: "teamRoles.EleLead" },
      { image: member33, name: "Maciej Binczarowski", role: "teamRoles.EleLead" },
      { image: member40, name: "Mateusz Kłosiński", role: "teamRoles.EleLead" },
      { image: member39, name: "Michał Grzebielec", role: "teamRoles.EleLead" },
      { image: member16, name: "Mikołaj Domaradzki", role: "teamRoles.EleLead" },
      { image: member38, name: "Paweł Morawski", role: "teamRoles.EleLead" },
      { image: member16, name: "Paweł Topolski", role: "teamRoles.EleLead" },
      { image: member4v2, name: "Stanisław Posacki", role: "teamRoles.EleLead" },
      { image: member19v2, name: "Szymon Rzewuski", role: "teamRoles.EleLead" },
      { image: member16, name: "Yahor Haurylenka", role: "teamRoles.EleLead" },
    ],
  },
  {
    name: "teamDep.GS",
    members: [
      { image: member16, name: "Alan Zapała", role: "teamRoles.LeadGS" },
      { image: member13, name: "Tadeusz Zięba", role: "teamRoles.GSLead" },
      { image: member14, name: "Tymoteusz Pytko", role: "teamRoles.GSLead" },
      { image: member62, name: "Adam Szymański", role: "teamRoles.GSLead" },
      { image: member64, name: "Anna Sokołowska", role: "teamRoles.GSLead" },
      { image: member63, name: "Artur Okulicz-Kozaryn", role: "teamRoles.GSLead" },
      { image: member3v2, name: "Bianka Napiórkowska", role: "teamRoles.GSLead" },
      { image: member60, name: "Franciszek Bereza", role: "teamRoles.GSLead" },
      { image: member7v2, name: "Igor Szuniewicz", role: "teamRoles.GSLead" },
      { image: member16, name: "Jakub Roesler", role: "teamRoles.GSLead" },
      { image: member6v2, name: "Joanna Król", role: "teamRoles.GSLead" },
      { image: member58, name: "Julia Szafron", role: "teamRoles.GSLead" },
      { image: member130, name: "Mateusz Kozyra", role: "teamRoles.GSLead" },
      { image: member65, name: "Michał Dybka", role: "teamRoles.GSLead" },
      { image: member10v2, name: "Mikołaj Kubik", role: "teamRoles.GSLead" },
      { image: member1v2, name: "Oliwia Opoń", role: "teamRoles.GSLead" },
      { image: member59, name: "Piotr Prabucki", role: "teamRoles.GSLead" },
      { image: member61, name: "Radosław Pogodziński", role: "teamRoles.GSLead" },
      { image: member4v2, name: "Stanisław Posacki", role: "teamRoles.GSLead" },
      { image: member16, name: "Stanisław Tuchołka", role: "teamRoles.GSLead" },
      { image: member19v2, name: "Szymon Rzewuski", role: "teamRoles.GSLead" },
      { image: member56, name: "Łukasz Ciorga", role: "teamRoles.GSLead" },
    ],
  },
  {
    name: "teamDep.Struktura",
    members: [
      { image: member47, name: "Gosia Michalik", role: "teamRoles.LeadStruct" },
      { image: member11, name: "Maja Grygierczyk", role: "teamRoles.StrukturaLead" },
      { image: member73, name: "Aleksandra Zieleźny", role: "teamRoles.StrukturaLead" },
      { image: member72, name: "Alex Zorenko", role: "teamRoles.StrukturaLead" },
      { image: member22, name: "Beata Kuczak", role: "teamRoles.StrukturaLead" },
      { image: member68, name: "Dariusz Kocur", role: "teamRoles.StrukturaLead" },
      { image: member74, name: "Dominik Korzeniowski", role: "teamRoles.StrukturaLead" },
      { image: member75, name: "Jakub Markowski", role: "teamRoles.StrukturaLead" },
      { image: member46, name: "Ksawery Tyszkiewicz", role: "teamRoles.AreoLead" },
      { image: member70, name: "Maciej Liwoch", role: "teamRoles.StrukturaLead" },
      { image: member53, name: "Marta Perner", role: "teamRoles.StrukturaLead" },
      { image: member69, name: "Michał Żywarski", role: "teamRoles.StrukturaLead" },
      { image: member77, name: "Natalia Jachwan", role: "teamRoles.StrukturaLead" },
    ],
  },
  {
    name: "teamDep.Odzysk",
    members: [
      { image: member22, name: "Julia Jasińska", role: "teamRoles.LeadRecovery" },
      { image: member12, name: "Aleksandra Olszewska", role: "teamRoles.OdzyskLead" },
      { image: member22, name: "Aleksandra Snopek", role: "teamRoles.OdzyskLead" },
      { image: member79, name: "Jakub Gienieczko", role: "teamRoles.OdzyskLead" },
      { image: member81, name: "Marcin Śron", role: "teamRoles.OdzyskLead" },
      { image: member87, name: "Małgorzata Łukasik", role: "teamRoles.OdzyskLead" },
      { image: member17, name: "Natasza Kuras", role: "teamRoles.OdzyskLead" },
      { image: member110, name: "Kacper Marciniak", role: "teamRoles.OdzyskLead" },
      { image: member111, name: "Jakub Szostek", role: "teamRoles.OdzyskLead" },
      { image: member112, name: "Jakub Jędrzkiewicz", role: "teamRoles.OdzyskLead" },
      { image: member27, name: "Adam Domachowski", role: "teamRoles.OdzyskLead" },
    ],  // git
  },
  {
    name: "teamDep.Payload",
    members: [
      { image: member32, name: "Karol Bogacz", role: "teamRoles.LeadPayload" },
      { image: member15, name: "Arkadiusz Wilczyński", role: "teamRoles.PayloadLead" },
      { image: member5v2, name: "Aleksander Szyszka", role: "teamRoles.PayloadLead" },
      { image: member16, name: "Daniel Tsiunchyk", role: "teamRoles.PayloadLead" },
      { image: member82, name: "Jakub Mnich", role: "teamRoles.PayloadLead" },
      { image: member83, name: "Wiktoria Kaźmierczak", role: "teamRoles.PayloadLead" },
    ],
  },
  {
    name: "teamDep.Silniki",
    members: [
      { image: member96, name: "Maciej Solecki", role: "teamRoles.LeadLiquid" },
      { image: member98, name: "Weronika Golańska", role: "teamRoles.LeadLiquid" },
      { image: member9, name: "Jędrzej Szczepankiewicz", role: "teamRoles.SilnikiLead" },
      { image: member10, name: "Mikołaj Kubik", role: "teamRoles.SilnikiLead" },
      { image: member99, name: "Cezary Surmiak", role: "teamRoles.SilnikiLead" },
      { image: member85, name: "Dawid Wareliś", role: "teamRoles.SilnikiLead" },
      { image: member16, name: "Dawid Wólkiewicz", role: "teamRoles.SilnikiLead" },
      { image: member93, name: "Filip Wabiszewski", role: "teamRoles.SilnikiLead" },
      { image: member95, name: "Franciszek Tarasek", role: "teamRoles.SilnikiLead" },
      { image: member101, name: "Gabriela Kumorowska", role: "teamRoles.SilnikiLead" },
      { image: member16, name: "Jakub Czerniec", role: "teamRoles.SilnikiLead" },
      { image: member84, name: "Julia Pęczkowska", role: "teamRoles.SilnikiLead" },
      { image: member46, name: "Ksawery Tyszkiewicz", role: "teamRoles.SilnikiLead" },
      { image: member121, name: "Marcel Muszyński", role: "teamRoles.SilnikiLead" },
      { image: member100, name: "Marcin Kanarszczuk", role: "teamRoles.SilnikiLead" },
      { image: member122, name: "Mateusz Grodziński", role: "teamRoles.SilnikiLead" },
      { image: member43, name: "Mateusz Wdowiak", role: "teamRoles.SilnikiLead" },
      { image: member90, name: "Paweł Nowicki", role: "teamRoles.SilnikiLead" },
      { image: member89, name: "Piotr Poławski", role: "teamRoles.SilnikiLead" },
      { image: member86, name: "Szymon Jelonkiewicz", role: "teamRoles.SilnikiLead" },
      { image: member94, name: "Tymoteusz Mączyński", role: "teamRoles.SilnikiLead" },
      { image: member97, name: "Zuzanna Ganczar", role: "teamRoles.SilnikiLead" },
      { image: member56, name: "Łukasz Ciorga", role: "teamRoles.SilnikiLead" },
    ],
  },
  {
    name: "teamDep.ACS",
    members: [
      { image: member29, name: "Jędrzej Maliga", role: "teamRoles.LeadControl" },
      { image: member103, name: "Mateusz Pilecki", role: "teamRoles.ACS" },
      { image: member16, name: "Bolesław Matusik", role: "teamRoles.ACS" },
      { image: member102, name: "Jakub Seemann", role: "teamRoles.ACS" },
      { image: member42, name: "Manfred Gawlas", role: "teamRoles.ACS" },
      { image: member40, name: "Mateusz Kłosiński", role: "teamRoles.ACS" },
      { image: member69, name: "Michał Żywarski", role: "teamRoles.ACS" },
      { image: member16, name: "Patryk Niczke", role: "teamRoles.ACS" },
      { image: member16, name: "Szymon Cieplik", role: "teamRoles.ACS" },
    ],
  },
  {
    name: "teamDep.Buisness",
    members: [
      { image: member61, name: "Radosław Pogodziński", role: "teamRoles.LeadBiz" },
      { image: member19, name: "Szymon Rzewuski", role: "teamRoles.BuisnessLead" },
      { image: member2v2, name: "Ewa Kasprzak", role: "teamRoles.BuisnessLead" },
      { image: member22, name: "Marta Puzoń", role: "teamRoles.BuisnessLead" },
      { image: member120, name: "Mateusz Jonasz", role: "teamRoles.BuisnessLead" },
    ],
  },
  {
    name: "teamDep.Aero",
    members: [
      { image: member49, name: "Zofia Biernacka", role: "teamRoles.LeadAero" },
      { image: member44, name: "Zofia Peter", role: "teamRoles.AreoLead" },
      { image: member16, name: "Jakub Jankiewicz", role: "teamRoles.AreoLead" },
      { image: member50, name: "Jakub Markowski", role: "teamRoles.AreoLead" },
      { image: member48, name: "Jakub Pawłucki", role: "teamRoles.AreoLead" },
      { image: member51, name: "Jerzy Kosterka", role: "teamRoles.AreoLead" },
      { image: member43, name: "Mateusz Wdowiak", role: "teamRoles.AreoLead" },
      { image: member54, name: "Mikołaj Festo", role: "teamRoles.AreoLead" },
    ],
  },
];
export const TeamDataProjects: Project[] = [
  {
    name: "teamProject.MACKI",
    members: [
      { image: member34, name: "Michał Kos", role: "teamProjectRoles.MACKI" },
      { image: member104, name: "Jacek Grzegorzewski", role: "teamProjectRoles.MACKI" },
      { image: member105, name: "Jakub Siuda", role: "teamProjectRoles.MACKI" },
      { image: member106, name: "Kuba Szwagierczak", role: "teamProjectRoles.MACKI" },
      { image: member107, name: "Patryk Śliwa", role: "teamProjectRoles.MACKI" },
      { image: member108, name: "Konrad Zaprucki", role: "teamProjectRoles.MACKI" },
      { image: member109, name: "Wiktoria Mrowiec", role: "teamProjectRoles.MACKI" },
      { image: member118, name: "Krzysztof Gliwiński", role: "teamProjectRoles.MACKI" },
    ],
  }, //git
  {
    name: "teamProject.Hybrid",
    members: [
      { image: member64, name: "Anna Sokołowska", role: "teamRoles.LeadHybrid" },
      { image: member22, name: "Beata Kuczak", role: "teamRoles.LeadHybrid" },
      { image: member115, name: "Dominik Jaszczyk", role: "teamProjectRoles.Hybrid" },
      { image: member88, name: "Szymon Pilszka", role: "teamProjectRoles.Hybrid" },
      { image: member91, name: "Adrian Wilczek", role: "teamProjectRoles.Hybrid" },
      { image: member50, name: "Jakub Markowski", role: "teamProjectRoles.Hybrid" },
      { image: member116, name: "Julia Mesjasz", role: "teamProjectRoles.Hybrid" },
      { image: member55, name: "Kacper Krysiński", role: "teamProjectRoles.Hybrid" },
      { image: member117, name: "Karol Spychalski", role: "teamProjectRoles.Hybrid" },
      { image: member42, name: "Manfred Gawlas", role: "teamProjectRoles.Hybrid" },
      { image: member43, name: "Mateusz Wdowiak", role: "teamProjectRoles.Hybrid" },
      { image: member73, name: "Aleksandra Zieleźny", role: "teamProjectRoles.Hybrid" },
      { image: member94, name: "Tymoteusz Mączyński", role: "teamProjectRoles.Hybrid" },
      { image: member44, name: "Zofia Peter", role: "teamProjectRoles.Hybrid" },
    ],
  }, // git
  {
    name: "teamProject.Astrum",
    members: [
      { image: member5v2, name: "Aleksander Szyszka", role: "teamProjectRoles.Astrum" },
      { image: member103, name: "Mateusz Pilecki", role: "teamProjectRoles.Astrum" },
      { image: member116, name: "Julia Mesjasz", role: "teamProjectRoles.Astrum" },
      { image: member55, name: "Kacper Krysiński", role: "teamProjectRoles.Astrum" },
      { image: member44, name: "Zofia Peter", role: "teamProjectRoles.Astrum" },
      { image: member12v2, name: "Aleksandra Olszewska", role: "teamProjectRoles.Astrum" },
      { image: member15v2, name: "Arkadiusz Wilczyński", role: "teamProjectRoles.Astrum" },
    ],
  },
  {
    name: "teamProject.ASTRA",
    members: [
      { image: member123, name: "Konrad Fura", role: "teamRoles.LeadASTRA" },
      { image: member19v2, name: "Szymon Rzewuslki", role: "teamProjectRoles.ASTRA" },
      { image: member69, name: "Michał Żywarski", role: "teamProjectRoles.ASTRA" },
      { image: member45, name: "Wojciech Jasiak", role: "teamProjectRoles.ASTRA" },
      { image: member2v2, name: "Ewa Kasprzak", role: "teamProjectRoles.ASTRA" },
      { image: member20, name: "Zuzanna Ignaszak", role: "teamProjectRoles.ASTRA" },
      { image: member124, name: "Filip Gawlik", role: "teamProjectRoles.ASTRA" },
    ],
  },
  {
    name: "teamProject.RamJet",
    members: [
      { image: member65, name: "Michał Dybka", role: "teamProjectRoles.RamJet" },
      { image: member73, name: "Aleksandra Zieleźny", role: "teamProjectRoles.RamJet" },
      { image: member56, name: "Łukasz Ciorga", role: "teamProjectRoles.RamJet" },
      { image: member115, name: "Dominik Jaszczyk", role: "teamProjectRoles.RamJet" },
      { image: member100, name: "Marcin Kanarszczuk", role: "teamProjectRoles.RamJet" },
      { image: member101, name: "Gabriela Kumorowska", role: "teamProjectRoles.RamJet" },
      { image: member43, name: "Mateusz Wdowiak", role: "teamProjectRoles.RamJet" },
      { image: member42, name: "Manfred Gawlas", role: "teamProjectRoles.RamJet" },
      { image: member69, name: "Michał Żywarski", role: "teamProjectRoles.RamJet" },
      { image: member130, name: "Mateusz Kozyra", role: "teamProjectRoles.RamJet" },
      { image: member68, name: "Dariusz Kocur", role: "teamProjectRoles.RamJet" },
      { image: member92, name: "Jakub Łuc", role: "teamProjectRoles.RamJet"},
      { image: member19v2, name: "Szymon Rzewuslki", role: "teamProjectRoles.RamJet" },
      { image: member128, name: "Franciszek Tomczak", role: "teamProjectRoles.RamJet" },
    ],
  },
  {
    name: "teamDep.Aero",
    members: [
      { image: member49, name: "Zofia Biernacka", role: "teamRoles.LeadAero" },
      { image: member44, name: "Zofia Peter", role: "teamRoles.AreoLead" },
      { image: member16, name: "Jakub Jankiewicz", role: "teamRoles.AreoLead" },
      { image: member42, name: "Manfred Gawlas", role: "teamRoles.AreoLead" },
      { image: member43, name: "Mateusz Wdowiak", role: "teamRoles.AreoLead" },
      { image: member48, name: "Jakub Pawłucki", role: "teamRoles.AreoLead" },
      { image: member50, name: "Jakub Markowski", role: "teamRoles.AreoLead" },
      { image: member51, name: "Jerzy Kosterka", role: "teamRoles.AreoLead" },
      { image: member52, name: "Urszula Wasilewska", role: "teamRoles.AreoLead" },
      { image: member54, name: "Mikołaj Festo", role: "teamRoles.AreoLead" },
      { image: member55, name: "Kacper Krysiński", role: "teamRoles.AreoLead" },
      { image: member128, name: "Franciszek Tomczak", role: "teamRoles.AreoLead" },
      { image: member125, name: "Piotr Paczkowski", role: "teamRoles.AreoLead" },
      { image: member131, name: "Michał Surlej", role: "teamRoles.AreoLead" },
    ],
  },
]