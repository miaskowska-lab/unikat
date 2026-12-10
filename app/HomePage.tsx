import {
  CheckCircle2,
  Map,
  Quote,
  Star,
  Clock,
  Users,
  Sparkles,
  Phone,
  Mail,
} from "lucide-react";
import ContactForm from "./ContactForm";
import JourneyMap, { type Lang } from "./JourneyMap";

const KONTAKT_EMAIL = "martamiaskowska15@gmail.com";
const TELEFON = "+48 530 388 970";

type L = Record<Lang, string>;
const pick = (lang: Lang) => (x: L) => x[lang];

const NAV = {
  kierunki: { pl: "Kierunki", en: "Destinations" },
  oferta: { pl: "Oferta", en: "What we do" },
  jak: { pl: "Jak pracujemy", en: "How we work" },
  faq: { pl: "FAQ", en: "FAQ" },
  cta: { pl: "Darmowa konsultacja", en: "Free consultation" },
};

const HERO = {
  badge: {
    pl: "Od szkolnej ławki na światowe kampusy",
    en: "From the classroom to world-class campuses",
  },
  h1: {
    pl: "Dostań się na wymarzone studia za granicą.",
    en: "Get into your dream university abroad.",
  },
  sub: {
    pl: "Kompleksowo prowadzimy Cię przez rekrutację do USA, Kanady i Europy: od wyboru uczelni, przez SAT i testy językowe, po stypendia.",
    en: "We guide you through admissions to the US, Canada and Europe: from choosing universities, through SAT and language test prep, to scholarships.",
  },
  cta1: { pl: "Umów darmową konsultację", en: "Book a free consultation" },
  cta2: { pl: "Zaplanuj swoją podróż", en: "Plan your journey" },
};

const TRUST = [
  {
    icon: CheckCircle2,
    text: { pl: "Konsultacja 100% darmowa", en: "100% free consultation" },
  },
  {
    icon: Clock,
    text: { pl: "Odpowiedź w ciągu 24 godzin", en: "Reply within 24 hours" },
  },
  {
    icon: Users,
    text: { pl: "Indywidualna opieka 1:1", en: "Personal 1:1 guidance" },
  },
];

const MARTA = {
  kicker: { pl: "Poznaj founderkę Unikat", en: "Meet Unikat's founder" },
  h2a: { pl: "160 000 USD stypendiów.", en: "$160,000 in scholarships." },
  h2b: {
    pl: "Z liceum w Gdyni do Apple w Kalifornii.",
    en: "From a Gdynia high school to Apple in California.",
  },
  bio: {
    pl: "Marta Miąskowska przeszła tę drogę sama: z polskiego liceum dostała się na wymarzone uczelnie za granicą i zdobyła stypendia warte ok. 580 000 zł. Po studiach zaczyna pracę jako inżynierka w Apple, a razem z siecią polskich studentów z całego świata prowadzi przez rekrutację kolejne roczniki.",
    en: "Marta Miąskowska walked this path herself: straight from a Polish high school she got into her dream universities abroad with scholarships worth about $160,000. After graduating she starts as an engineer at Apple and, together with a network of Polish students around the world, guides the next generations through admissions.",
  },
  caption: {
    pl: "To uczelnie, na które sama się dostała.",
    en: "These are the universities she got into herself.",
  },
  alt: {
    pl: "Marta Miąskowska, założycielka Unikat",
    en: "Marta Miąskowska, founder of Unikat",
  },
};

const MARTA_UNIS: [string, L][] = [
  ["Minerva University", { pl: "USA", en: "USA" }],
  ["University of Amsterdam", { pl: "Niderlandy", en: "Netherlands" }],
  ["University of Toronto", { pl: "Kanada", en: "Canada" }],
  ["University of British Columbia", { pl: "Kanada", en: "Canada" }],
];

const GALLERY = [
  {
    src: "/img/dyplomy.jpg",
    alt: {
      pl: "Absolwenci w togach podrzucający birety",
      en: "Graduates in gowns throwing caps",
    },
  },
  {
    src: "/img/kampus.jpg",
    alt: {
      pl: "Uśmiechnięci studenci na kampusie",
      en: "Smiling students on campus",
    },
  },
  {
    src: "/img/razem.jpg",
    alt: { pl: "Studenci uczący się razem", en: "Students studying together" },
  },
];

// TODO: replace with Michał's real, authorised quote before launch
const OPINIA = {
  quote: {
    pl: "„Na początku byłem pewien, że z moją średnią nie mam czego szukać za granicą. Marta ułożyła mi cały plan: pomogła wybrać uczelnie, na które realnie miałem szanse, policzyła, ile każda będzie naprawdę kosztować, i pilnowała terminów, o których nawet nie wiedziałem, że istnieją. Przygotowała mnie do testów i rozmów kwalifikacyjnych, a przy esejach zadawała pytania, po których w końcu wiedziałem, co chcę o sobie powiedzieć. Dostałem się na każdą uczelnię, na którą aplikowałem.”",
    en: "“At first I was sure that with my GPA I had nothing to look for abroad. Marta built the whole plan for me: she helped me pick universities where I actually stood a chance, worked out what each would really cost, and tracked deadlines I didn't even know existed. She prepped me for the tests and interviews, and with the essays she asked the questions that finally made me understand what I wanted to say about myself. I got into every university I applied to.”",
  },
  who: { pl: "podopieczny Unikat", en: "Unikat student" },
  badge: {
    pl: "Przyjęty na każdą uczelnię, na którą aplikował",
    en: "Admitted to every university he applied to",
  },
};

const USLUGI_HEAD = {
  h2: { pl: "W czym pomagamy", en: "What we help with" },
  sub: {
    pl: "Prowadzimy przez całą rekrutację, od pierwszej rozmowy do dnia, w którym przyjmujesz ofertę.",
    en: "We guide you through the whole process, from the first call to the day you accept an offer.",
  },
};

const USLUGI = [
  {
    title: { pl: "Wybór uczelni i kierunku", en: "Choosing universities and majors" },
    text: {
      pl: "Lista uczelni dopasowana do ocen, planów i budżetu: ambitne, dopasowane i bezpieczne opcje, każda z uzasadnieniem.",
      en: "A university list matched to your grades, plans and budget: reach, match and safety options, each with a reason.",
    },
    img: "/img/uczelnia.jpg",
    alt: { pl: "Budynek uniwersytecki", en: "University building" },
  },
  {
    title: { pl: "Stypendia i realne koszty", en: "Scholarships and real costs" },
    text: {
      pl: "Pokazujemy, ile naprawdę kosztują studia po stypendiach i pomocy finansowej, i jak o nie skutecznie zawalczyć.",
      en: "We show what studying really costs after scholarships and aid, and how to win that support.",
    },
    img: "/img/notatki.jpg",
    alt: { pl: "Notatki i planowanie", en: "Notes and planning" },
  },
  {
    title: { pl: "Eseje i dokumenty aplikacyjne", en: "Essays and application documents" },
    text: {
      pl: "Personal statement, eseje dodatkowe, rekomendacje nauczycieli: od pierwszego szkicu po wersję, którą wysyłasz.",
      en: "Personal statement, supplemental essays, teacher recommendations: from first draft to the version you submit.",
    },
    img: "/img/eseje.jpg",
    alt: { pl: "Uczniowie pracujący razem", en: "Students working together" },
  },
  {
    title: { pl: "Przygotowanie do testów", en: "Test preparation" },
    text: {
      pl: "Przygotowujemy do SAT, IELTS i Duolingo English Test: plan nauki, materiały i egzaminy próbne, aż wynik stanie się Twoim atutem.",
      en: "We prepare you for the SAT, IELTS and Duolingo English Test: a study plan, materials and mock exams until your score becomes an asset.",
    },
    img: "/img/dyplomy.jpg",
    alt: { pl: "Rozdanie dyplomów", en: "Graduation ceremony" },
  },
];

const KROKI_HEAD = { pl: "Jak pracujemy, krok po kroku", en: "How we work, step by step" };

const KROKI = [
  {
    title: { pl: "Darmowa rozmowa wstępna", en: "Free intro call" },
    text: {
      pl: "Poznajemy Twoje oceny, plany i możliwości finansowe rodziny. Po rozmowie wiesz, czy studia za granicą są w Twoim zasięgu.",
      en: "We learn your grades, plans and family budget. After the call you know whether studying abroad is within reach.",
    },
  },
  {
    title: { pl: "Lista uczelni i plan działania", en: "University list and action plan" },
    text: {
      pl: "Dostajesz dopasowaną listę uczelni z realnymi kosztami oraz indywidualny plan: każdy wymóg i każdy termin w jednym miejscu.",
      en: "You get a matched university list with real costs and a personal plan: every requirement and deadline in one place.",
    },
  },
  {
    title: { pl: "Praca nad aplikacjami", en: "Working on applications" },
    text: {
      pl: "Regularne spotkania 1:1: eseje, rekomendacje, przygotowanie do SAT, IELTS i Duolingo oraz formularze. Plan pilnuje terminów, my pilnujemy jakości.",
      en: "Regular 1:1 sessions: essays, recommendations, SAT, IELTS and Duolingo prep, application forms. The plan guards deadlines, we guard quality.",
    },
  },
  {
    title: { pl: "Wyniki i wybór uczelni", en: "Results and the final choice" },
    text: {
      pl: "Razem czytamy decyzje i oferty stypendialne. Wybierasz z pełną wiedzą o kosztach, nie w panice.",
      en: "We read decisions and aid offers together. You choose with full knowledge of the costs, not in panic.",
    },
  },
];

const FAQ_HEAD = { pl: "Częste pytania", en: "Frequently asked questions" };

const FAQ = [
  {
    q: {
      pl: "Czy z polską maturą można dostać się na studia w USA i Europie?",
      en: "Can you get into US and European universities with a Polish matura?",
    },
    a: {
      pl: "Tak. Uczelnie w USA i Europie przyjmują polską maturę, maturę IB i inne świadectwa, a to, czy chodzisz do liceum, technikum, czy szkoły za granicą, nie ma znaczenia. Liczy się całość profilu: oceny, testy (np. SAT, IELTS albo Duolingo English Test), eseje i aktywności pozalekcyjne. Założycielka Unikat aplikowała z polskiego liceum i dostała oferty z uczelni w USA, Kanadzie i Europie.",
      en: "Yes. Universities in the US and Europe accept the Polish matura, the IB and other diplomas, and it doesn't matter whether you attend a liceum, a technical school or a school abroad. What counts is the whole profile: grades, tests (like the SAT, IELTS or Duolingo English Test), essays and extracurriculars. Unikat's founder applied from a Polish high school and received offers in the US, Canada and Europe.",
    },
  },
  {
    q: { pl: "Czy stać mnie na takie studia?", en: "Can I afford it?" },
    a: {
      pl: "Często tak, choć nie wszędzie. Wiele uczelni oferuje stypendia i pomoc finansową, które potrafią obniżyć koszt studiów poniżej kosztów studiowania w Polsce z utrzymaniem. Dlatego pierwszym krokiem jest u nas zawsze realny koszt netto, zanim w ogóle wybierzemy uczelnie.",
      en: "Often yes, though not everywhere. Many universities offer scholarships and aid that can bring the cost below studying away from home in Poland. That's why our first step is always the real net cost, before we even pick universities.",
    },
  },
  {
    q: {
      pl: "Czy studia za granicą są tylko dla najlepszych uczniów?",
      en: "Is studying abroad only for straight-A students?",
    },
    a: {
      pl: "Nie. Dostają się nie tylko laureaci olimpiad, ale bardzo często również przeciętni uczniowie, którzy dobrze wybiorą uczelnie i zaczną odpowiednio wcześnie. Nie ma też znaczenia typ szkoły: pracujemy z uczniami liceów, techników i szkół za granicą. Liczy się cały profil i strategia: dobrze dobrana lista uczelni, przemyślane eseje i pilnowanie terminów robią większą różnicę niż sama średnia ocen.",
      en: "No. It's not just olympiad winners: very often it's average students who choose their universities well and start early enough. School type doesn't matter either: we work with students from all kinds of schools. Strategy counts more than GPA alone: a well-chosen list, thoughtful essays and deadlines under control make the bigger difference.",
    },
  },
  {
    q: { pl: "Kiedy trzeba zacząć przygotowania?", en: "When should I start?" },
    a: {
      pl: "Idealnie od 12 do 18 miesięcy przed terminem aplikacji, czyli najlepiej w drugiej klasie liceum. Najbliższe terminy w USA: Early Decision: 1 listopada 2026, Regular Decision: początek stycznia 2027. Da się zdążyć i później, napisz, ocenimy wspólnie.",
      en: "Ideally 12 to 18 months before the application deadline. The next US deadlines: Early Decision on 1 November 2026, Regular Decision in early January 2027. Later can still work: write to us and we'll assess it together.",
    },
  },
  {
    q: { pl: "Ile kosztuje współpraca z Unikat?", en: "How much does Unikat cost?" },
    a: {
      pl: "Pierwsza rozmowa jest darmowa i niezobowiązująca. Na niej poznasz zakres współpracy i cennik dopasowany do tego, czego naprawdę potrzebujesz. Liczba miejsc w naborze jest ograniczona, bo z każdym uczniem pracujemy indywidualnie.",
      en: "The first call is free and no-strings. There you'll learn the scope and pricing matched to what you actually need. Spots are limited because we work with every student individually.",
    },
  },
  {
    q: {
      pl: "Czym Unikat różni się od dużych agencji?",
      en: "How is Unikat different from big agencies?",
    },
    a: {
      pl: "Pracujemy kameralnie i indywidualnie, nie przekazujemy Cię kolejnym konsultantom. Prowadzi Cię osoba, która sama przeszła tę rekrutację z polskiego liceum i zdobyła 160 000 USD stypendiów, a wokół niej sieć polskich studentów z uczelni w USA, Kanadzie i Europie.",
      en: "We stay small and personal: you're not passed between consultants. You're guided by someone who went through these admissions herself from a Polish high school, earning $160,000 in scholarships, backed by a network of Polish students across the US, Canada and Europe.",
    },
  },
];

const KONTAKT = {
  h2: {
    pl: "Odkryj swoje możliwości studiowania za granicą",
    en: "Discover your options for studying abroad",
  },
  bullets: [
    {
      pl: "Konsultacja 100% darmowa i bez zobowiązań",
      en: "A consultation that's 100% free, no strings attached",
    },
    { pl: "Odpowiedź w ciągu 24 godzin", en: "A reply within 24 hours" },
    {
      pl: "Indywidualne podejście do każdego kandydata",
      en: "An individual approach to every applicant",
    },
    {
      pl: "Konkretny plan działania już po pierwszej rozmowie",
      en: "A concrete action plan after the very first call",
    },
  ],
};

const FOOTER = {
  policy: { pl: "Polityka prywatności", en: "Privacy policy" },
};

function Wordmark({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={`text-2xl font-extrabold tracking-tight ${dark ? "text-white" : "text-foreground"}`}
    >
      <span className="text-accent">Uni</span>
      {dark ? "kat" : <span className="text-navy">kat</span>}
    </span>
  );
}

export default function HomePage({ lang }: { lang: Lang }) {
  const t = pick(lang);
  const otherHref = lang === "pl" ? "/en" : "/";
  const otherLabel = lang === "pl" ? "EN" : "PL";

  return (
    <>
      {/* Floating nav */}
      <header className="fixed inset-x-0 top-3 z-20 px-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-xl bg-navy-deep/90 px-5 py-3 text-white shadow-xl backdrop-blur">
          <Wordmark dark />
          <nav className="hidden items-center gap-6 text-sm font-medium text-white/80 md:flex">
            <a href="#mapa" className="hover:text-accent">
              {t(NAV.kierunki)}
            </a>
            <a href="#uslugi" className="hover:text-accent">
              {t(NAV.oferta)}
            </a>
            <a href="#wspolpraca" className="hover:text-accent">
              {t(NAV.jak)}
            </a>
            <a href="#faq" className="hover:text-accent">
              {t(NAV.faq)}
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <a
              href={otherHref}
              className="rounded-xl border border-white/30 px-3 py-2 text-sm font-bold text-white/90 transition hover:border-accent hover:text-accent"
              aria-label={lang === "pl" ? "Switch to English" : "Przełącz na polski"}
            >
              {otherLabel}
            </a>
            <a
              href="#kontakt"
              className="rounded-xl bg-accent px-4 py-2 text-sm font-bold text-navy-deep transition hover:bg-accent-dark"
            >
              {t(NAV.cta)}
            </a>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative flex min-h-[92vh] items-center overflow-hidden bg-navy-deep">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/img/hero.jpg"
            alt={t(GALLERY[0].alt)}
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-deep/70 via-navy-deep/40 to-navy-deep" />
          <div className="relative mx-auto w-full max-w-6xl px-5 pb-20 pt-32 text-center text-white">
            <span className="inline-block rounded-xl border border-accent/60 bg-navy-deep/60 px-4 py-1.5 text-sm font-medium text-accent">
              {t(HERO.badge)}
            </span>
            <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
              {t(HERO.h1)}
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-white/80">
              {t(HERO.sub)}
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <a
                href="#kontakt"
                className="rounded-xl bg-accent px-7 py-4 font-bold text-navy-deep transition hover:bg-accent-dark"
              >
                {t(HERO.cta1)}
              </a>
              <a
                href="#mapa"
                className="flex items-center gap-2 rounded-xl border border-white/50 px-7 py-4 font-semibold text-white transition hover:border-accent hover:text-accent"
              >
                <Map className="h-5 w-5" /> {t(HERO.cta2)}
              </a>
            </div>
          </div>
        </section>

        {/* Trust strip */}
        <section className="border-b border-line bg-background">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 py-6 text-sm font-semibold uppercase tracking-wide">
            {TRUST.map(({ icon: Icon, text }) => (
              <span key={text.pl} className="flex items-center gap-2 text-muted">
                <Icon className="h-5 w-5 text-navy" /> {t(text)}
              </span>
            ))}
          </div>
        </section>

        {/* Marta: catchy intro */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-[1fr_auto]">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-navy">
                <Sparkles className="h-4 w-4" /> {t(MARTA.kicker)}
              </p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                <span className="text-navy">{t(MARTA.h2a)}</span>
                <br />
                {t(MARTA.h2b)}
              </h2>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
                {t(MARTA.bio)}
              </p>
              <ul className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {MARTA_UNIS.map(([uni, kraj]) => (
                  <li key={uni} className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-navy" />
                    <span>
                      <strong className="font-semibold">{uni}</strong>{" "}
                      <span className="text-muted">· {t(kraj)}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-muted">{t(MARTA.caption)}</p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/marta.jpg"
              alt={t(MARTA.alt)}
              className="mx-auto h-72 w-72 rounded-xl bg-white object-cover object-top shadow-2xl md:h-80 md:w-80"
            />
          </div>
        </section>

        {/* Journey globe */}
        <JourneyMap lang={lang} />

        {/* Gallery */}
        <section className="mx-auto max-w-6xl px-5 pt-16">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {GALLERY.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p.src}
                src={p.src}
                alt={t(p.alt)}
                loading="lazy"
                className="h-60 w-full rounded-xl object-cover shadow-md"
              />
            ))}
          </div>
        </section>

        {/* Testimonial */}
        <section className="mx-auto max-w-4xl px-5 py-16">
          <div className="relative rounded-xl bg-navy p-8 text-white shadow-xl sm:p-10">
            <Quote className="absolute right-8 top-8 h-10 w-10 text-accent/40" />
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-accent text-accent" />
              ))}
            </div>
            <p className="mt-5 max-w-3xl text-lg leading-relaxed text-white/90">
              {t(OPINIA.quote)}
            </p>
            <p className="mt-6 font-bold">
              Michał{" "}
              <span className="font-normal text-white/60">· {t(OPINIA.who)}</span>
            </p>
            <p className="mt-1 inline-block rounded-xl bg-accent px-3 py-1 text-xs font-bold text-navy-deep">
              {t(OPINIA.badge)}
            </p>
          </div>
        </section>

        {/* Usługi */}
        <section id="uslugi" className="scroll-mt-24 bg-white py-16">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
              {t(USLUGI_HEAD.h2)}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-center text-muted">
              {t(USLUGI_HEAD.sub)}
            </p>
            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {USLUGI.map((u) => (
                <div
                  key={u.img}
                  className="overflow-hidden rounded-xl border border-line bg-background shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={u.img}
                    alt={t(u.alt)}
                    className="h-40 w-full object-cover"
                    loading="lazy"
                  />
                  <div className="p-5">
                    <h3 className="font-bold">{t(u.title)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {t(u.text)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Jak pracujemy */}
        <section
          id="wspolpraca"
          className="scroll-mt-24 mx-auto max-w-6xl px-5 py-16"
        >
          <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t(KROKI_HEAD)}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {KROKI.map((k, i) => (
              <div
                key={k.title.pl}
                className="rounded-xl border border-line bg-white p-6 shadow-sm"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-lg font-extrabold text-navy-deep">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-bold">{t(k.title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t(k.text)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 mx-auto max-w-3xl px-5 py-16">
          <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t(FAQ_HEAD)}
          </h2>
          <div className="mt-8 space-y-3">
            {FAQ.map((f) => (
              <details
                key={f.q.pl}
                className="group rounded-lg border border-line bg-white px-5 open:shadow-md"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {t(f.q)}
                  <span className="text-xl font-bold text-navy transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="pb-5 leading-relaxed text-muted">{t(f.a)}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Kontakt */}
        <section
          id="kontakt"
          className="scroll-mt-24 bg-navy-deep py-16 text-white sm:py-20"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-5 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                {t(KONTAKT.h2)}
              </h2>
              <ul className="mt-8 space-y-4 text-sm font-semibold uppercase tracking-wide text-white/85">
                {KONTAKT.bullets.map((b) => (
                  <li key={b.pl} className="flex items-center gap-3">
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-accent" />{" "}
                    {t(b)}
                  </li>
                ))}
              </ul>
              <div className="mt-8 space-y-2 text-white/80">
                <a
                  href={`tel:${TELEFON.replace(/ /g, "")}`}
                  className="flex items-center gap-2 hover:text-accent"
                >
                  <Phone className="h-4 w-4 text-accent" /> {TELEFON}
                </a>
                <a
                  href={`mailto:${KONTAKT_EMAIL}`}
                  className="flex items-center gap-2 hover:text-accent"
                >
                  <Mail className="h-4 w-4 text-accent" /> {KONTAKT_EMAIL}
                </a>
              </div>
            </div>
            <ContactForm lang={lang} />
          </div>
        </section>
      </main>

      <footer className="bg-navy-deep text-white/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-8 text-sm">
          <Wordmark dark />
          <div className="flex items-center gap-5">
            <a href="/polityka-prywatnosci" className="hover:text-accent">
              {t(FOOTER.policy)}
            </a>
            <p>© 2026 Unikat · Gdynia, {lang === "pl" ? "Polska" : "Poland"}</p>
          </div>
        </div>
      </footer>
    </>
  );
}
