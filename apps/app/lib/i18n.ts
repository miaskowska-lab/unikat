import { cookies } from "next/headers";

export type Locale = "pl" | "en";

export async function getLocale(): Promise<Locale> {
  const c = (await cookies()).get("locale")?.value;
  return c === "en" ? "en" : "pl";
}

const pl = {
  nav: { plan: "Plan", universities: "Uczelnie", settings: "Ustawienia" },
  login: {
    title: "Zaloguj się",
    lead: "Wpisz e-mail. Wyślemy link do logowania, bez hasła.",
    email: "E-mail",
    send: "Wyślij link",
    sent: "Sprawdź skrzynkę. Link jest ważny przez godzinę.",
    error: "Nie udało się wysłać linku. Spróbuj za chwilę.",
    badLink: "Link wygasł albo był już użyty. Wyślij nowy.",
  },
  onboarding: {
    next: "Dalej",
    back: "Wstecz",
    finish: "Gotowe",
    role: "Kim jesteś?",
    student: "Uczniem",
    parent: "Rodzicem",
    year: "Która klasa?",
    yearHint: "Liceum albo IB, 1-4",
    curriculum: "Jaki program?",
    ib: "IB",
    matura: "Matura",
    other: "Inny",
    countries: "Gdzie chcesz studiować?",
    countriesHint: "Możesz wybrać kilka.",
    budget: "Ile rodzina może wydać rocznie?",
    budgetHint: "W euro, na czesne i życie. Możesz to zmienić później.",
    budgetUnknown: "Nie wiem jeszcze",
    minor: "Mam mniej niż 16 lat",
    parentEmail: "E-mail rodzica",
    consent: "Akceptuję politykę prywatności Unikat i zgadzam się na przechowywanie danych mojego planu.",
    privacy: "Polityka prywatności",
  },
  plan: {
    title: "Twój plan",
    empty: "Nie masz jeszcze uczelni w planie. Dodaj pierwszą, a zrobimy listę zadań z datami.",
    addUniversity: "Dodaj uczelnię",
    done: "Zrobione",
    undo: "Cofnij",
    late: "Pilne: idealny termin już minął",
    overdue: "Po terminie",
    finished: "Zrobione",
    calendar: "Dodaj plan do kalendarza w telefonie",
    calendarHint: "Skopiuj ten link i dodaj go w Google Calendar (Inne kalendarze, Z adresu URL) albo w kalendarzu Apple (Nowa subskrypcja). Plan będzie się aktualizował sam.",
    applications: "Twoje aplikacje",
    deadline: "Termin",
    remove: "Usuń z planu",
    mentor: "Umów rozmowę z Martą",
    source: "Źródło",
    copy: "Kopiuj link",
  },
  unis: {
    title: "Uczelnie",
    lead: "Tylko sprawdzone dane: przy każdym terminie jest źródło i data weryfikacji.",
    empty: "Dodajemy pierwsze uczelnie. Każda pojawi się tu dopiero ze źródłem i datą weryfikacji.",
    add: "Dodaj do planu",
    added: "W planie",
    decision: "Decyzja",
    requirements: "Wymagania",
    verified: "sprawdzone",
    english: "Angielski",
    curriculum: "IB / matura",
  },
  settings: {
    title: "Ustawienia",
    language: "Język",
    calendar: "Link do kalendarza",
    rotate: "Utwórz nowy link (stary przestanie działać)",
    signOut: "Wyloguj",
    profile: "Profil",
    editProfile: "Zmień odpowiedzi z początku",
  },
};

const en: typeof pl = {
  nav: { plan: "Plan", universities: "Universities", settings: "Settings" },
  login: {
    title: "Log in",
    lead: "Enter your email. We'll send a login link, no password.",
    email: "Email",
    send: "Send link",
    sent: "Check your inbox. The link works for an hour.",
    error: "Could not send the link. Try again in a moment.",
    badLink: "The link expired or was already used. Send a new one.",
  },
  onboarding: {
    next: "Next",
    back: "Back",
    finish: "Done",
    role: "Who are you?",
    student: "A student",
    parent: "A parent",
    year: "Which year of school?",
    yearHint: "Liceum or IB, 1-4",
    curriculum: "Which curriculum?",
    ib: "IB",
    matura: "Matura",
    other: "Other",
    countries: "Where do you want to study?",
    countriesHint: "Pick as many as you like.",
    budget: "How much can your family spend per year?",
    budgetHint: "In euro, tuition and living. You can change it later.",
    budgetUnknown: "I don't know yet",
    minor: "I am under 16",
    parentEmail: "Parent's email",
    consent: "I accept the Unikat privacy policy and agree that my plan data is stored.",
    privacy: "Privacy policy",
  },
  plan: {
    title: "Your plan",
    empty: "No universities in your plan yet. Add the first one and we'll make a dated task list.",
    addUniversity: "Add a university",
    done: "Done",
    undo: "Undo",
    late: "Urgent: the ideal date has passed",
    overdue: "Overdue",
    finished: "Finished",
    calendar: "Add your plan to your phone's calendar",
    calendarHint: "Copy this link and add it in Google Calendar (Other calendars, From URL) or Apple Calendar (New subscription). It updates by itself.",
    applications: "Your applications",
    deadline: "Deadline",
    remove: "Remove from plan",
    mentor: "Book a call with Marta",
    source: "Source",
    copy: "Copy link",
  },
  unis: {
    title: "Universities",
    lead: "Verified data only: every deadline shows its source and the date we checked it.",
    empty: "We're adding the first universities. Each one appears here only with a source and a verification date.",
    add: "Add to plan",
    added: "In your plan",
    decision: "Decision",
    requirements: "Requirements",
    verified: "verified",
    english: "English",
    curriculum: "IB / matura",
  },
  settings: {
    title: "Settings",
    language: "Language",
    calendar: "Calendar link",
    rotate: "Make a new link (the old one stops working)",
    signOut: "Log out",
    profile: "Profile",
    editProfile: "Change your starting answers",
  },
};

export const messages = { pl, en };
export type Messages = typeof pl;

export async function getMessages() {
  const locale = await getLocale();
  return { locale, t: messages[locale] };
}

export const COUNTRIES: Record<string, { pl: string; en: string }> = {
  US: { pl: "USA", en: "USA" },
  GB: { pl: "Wielka Brytania", en: "United Kingdom" },
  NL: { pl: "Holandia", en: "Netherlands" },
  DK: { pl: "Dania", en: "Denmark" },
  DE: { pl: "Niemcy", en: "Germany" },
  CA: { pl: "Kanada", en: "Canada" },
};
