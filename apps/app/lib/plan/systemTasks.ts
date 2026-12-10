// Steps every application system needs on top of a university's own
// requirements. Generic process only, no dates or numbers: those come from
// the requirements database. `scope: "user"` steps are done once per student
// (one Common App account for all US applications).

export type ApplicationSystem = "common_app" | "coalition" | "ucas" | "studielink" | "uni_assist" | "optagelse" | "cao" | "direct";

export type SystemStep = {
  id: string;
  scope: "user" | "application";
  daysBefore: number;
  title: { pl: string; en: string };
  link: string;
};

export const SYSTEM_STEPS: Record<ApplicationSystem, SystemStep[]> = {
  common_app: [
    { id: "account", scope: "user", daysBefore: 60, link: "https://www.commonapp.org/",
      title: { pl: "Załóż konto Common App", en: "Create your Common App account" } },
    { id: "recommenders", scope: "user", daysBefore: 45, link: "https://www.commonapp.org/",
      title: { pl: "Poproś nauczycieli i szkołę o rekomendacje (sprawdź, ile chce każda uczelnia)", en: "Ask teachers and your school for recommendations (check how many each university wants)" } },
    { id: "activities", scope: "user", daysBefore: 30, link: "https://www.commonapp.org/",
      title: { pl: "Uzupełnij listę aktywności w Common App", en: "Fill in the Common App activities list" } },
    { id: "submit", scope: "application", daysBefore: 2, link: "https://www.commonapp.org/",
      title: { pl: "Wyślij aplikację w Common App", en: "Submit the application in Common App" } },
  ],
  coalition: [
    { id: "account", scope: "user", daysBefore: 60, link: "https://www.coalitionforcollegeaccess.org/",
      title: { pl: "Załóż konto Coalition", en: "Create your Coalition account" } },
    { id: "submit", scope: "application", daysBefore: 2, link: "https://www.coalitionforcollegeaccess.org/",
      title: { pl: "Wyślij aplikację w Coalition", en: "Submit the application in Coalition" } },
  ],
  ucas: [
    { id: "account", scope: "user", daysBefore: 60, link: "https://www.ucas.com/",
      title: { pl: "Załóż konto UCAS", en: "Register on UCAS" } },
    { id: "reference", scope: "user", daysBefore: 30, link: "https://www.ucas.com/",
      title: { pl: "Poproś nauczyciela lub koordynatora IB o referencję UCAS", en: "Ask a teacher or your IB coordinator for the UCAS reference" } },
    { id: "statement", scope: "user", daysBefore: 21, link: "https://www.ucas.com/",
      title: { pl: "Skończ personal statement", en: "Finish your personal statement" } },
    { id: "submit", scope: "user", daysBefore: 7, link: "https://www.ucas.com/",
      title: { pl: "Wyślij aplikację UCAS (referencja musi być już dodana)", en: "Send your UCAS application (the reference must already be added)" } },
  ],
  studielink: [
    { id: "account", scope: "user", daysBefore: 45, link: "https://www.studielink.nl/",
      title: { pl: "Załóż konto w Studielink", en: "Create your Studielink account" } },
    { id: "enrol", scope: "application", daysBefore: 14, link: "https://www.studielink.nl/",
      title: { pl: "Zgłoś się na kierunek w Studielink", en: "Apply for the programme in Studielink" } },
    { id: "portal", scope: "application", daysBefore: 7, link: "https://www.studielink.nl/",
      title: { pl: "Wgraj dokumenty w portalu uczelni (link przyjdzie mailem po Studielink)", en: "Upload documents in the university portal (link arrives by email after Studielink)" } },
  ],
  uni_assist: [
    { id: "account", scope: "user", daysBefore: 60, link: "https://www.uni-assist.de/en/",
      title: { pl: "Załóż konto w uni-assist", en: "Create your uni-assist account" } },
    { id: "certified", scope: "user", daysBefore: 45, link: "https://www.uni-assist.de/en/",
      title: { pl: "Przygotuj uwierzytelnione kopie i tłumaczenia dokumentów", en: "Get certified copies and translations of your documents" } },
    { id: "submit", scope: "application", daysBefore: 14, link: "https://www.uni-assist.de/en/",
      title: { pl: "Wyślij aplikację przez uni-assist (sprawdzenie może trwać kilka tygodni)", en: "Submit through uni-assist (checking can take several weeks)" } },
  ],
  optagelse: [
    { id: "account", scope: "user", daysBefore: 45, link: "https://optagelse.dk/",
      title: { pl: "Załóż konto na optagelse.dk", en: "Create your optagelse.dk account" } },
    { id: "submit", scope: "application", daysBefore: 7, link: "https://optagelse.dk/",
      title: { pl: "Wyślij aplikację na optagelse.dk", en: "Submit on optagelse.dk" } },
  ],
  cao: [
    { id: "account", scope: "user", daysBefore: 45, link: "https://www.cao.ie/",
      title: { pl: "Załóż konto w CAO", en: "Create your CAO account" } },
    { id: "submit", scope: "user", daysBefore: 7, link: "https://www.cao.ie/",
      title: { pl: "Wyślij aplikację przez CAO (wszystkie kierunki w jednym formularzu)", en: "Submit your CAO application (all courses in one form)" } },
  ],
  direct: [
    { id: "submit", scope: "application", daysBefore: 7, link: "",
      title: { pl: "Wyślij aplikację na stronie uczelni", en: "Submit on the university website" } },
  ],
};

export const MENTOR_CHECK_DAYS = 7;

/** Universities that meet full need for internationals usually want a CSS Profile. */
export const CSS_PROFILE_POLICIES = new Set(["need_blind_full_need", "need_aware_full_need"]);
