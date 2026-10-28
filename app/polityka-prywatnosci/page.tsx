import Link from "next/link";

// TODO: have a legal advisor review before launching paid campaigns
export const metadata = { title: "Polityka prywatności | Unikat" };

const KONTAKT_EMAIL = "martamiaskowska15@gmail.com";

function H2({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-10 text-xl font-extrabold tracking-tight">{children}</h2>
  );
}

export default function PolitykaPrywatnosci() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-20">
      <h1 className="text-3xl font-extrabold tracking-tight">
        Polityka prywatności serwisu unikatedu.com
      </h1>
      <p className="mt-2 text-sm text-muted">
        Obowiązuje od: 11 października 2026 r.
      </p>

      <div className="space-y-4 leading-relaxed text-muted">
        <H2>1. Administrator danych</H2>
        <p>
          Administratorem danych osobowych jest Marta Miąskowska, prowadząca
          serwis Unikat (Gdynia, Polska). Kontakt we wszystkich sprawach
          dotyczących danych osobowych:{" "}
          <a href={`mailto:${KONTAKT_EMAIL}`} className="underline">
            {KONTAKT_EMAIL}
          </a>
          , tel. +48 530 388 970.
          {/* TODO: po rejestracji działalności uzupełnić pełną nazwę firmy, NIP i adres */}
        </p>

        <H2>2. Jakie dane zbieramy i po co</H2>
        <p>
          Przez formularz kontaktowy zbieramy: imię i nazwisko, adres e-mail,
          numer telefonu (opcjonalnie), informację, czy piszesz jako uczeń czy
          rodzic, oraz treść wiadomości. Przetwarzamy je w celu:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            odpowiedzi na Twoje zgłoszenie i umówienia bezpłatnej konsultacji
            (podstawa: zgoda, art. 6 ust. 1 lit. a RODO),
          </li>
          <li>
            przedstawienia oferty współpracy, o którą prosisz (podstawa:
            działania przed zawarciem umowy, art. 6 ust. 1 lit. b RODO),
          </li>
          <li>
            ewentualnego ustalenia lub obrony roszczeń (podstawa: prawnie
            uzasadniony interes administratora, art. 6 ust. 1 lit. f RODO).
          </li>
        </ul>
        <p>
          Podanie danych jest dobrowolne, ale bez adresu e-mail lub telefonu
          nie będziemy mogli się z Tobą skontaktować. Nie podejmujemy decyzji
          opartych wyłącznie na zautomatyzowanym przetwarzaniu ani nie
          profilujemy użytkowników.
        </p>

        <H2>3. Osoby niepełnoletnie</H2>
        <p>
          Nasze usługi są kierowane do uczniów, w tym osób w wieku od 15 do 19
          lat, oraz do ich rodziców i opiekunów. Jeżeli masz mniej niż 16 lat,
          poproś rodzica lub opiekuna prawnego, aby to on wysłał formularz lub
          wyraził zgodę na przetwarzanie Twoich danych (art. 8 RODO). Umowy o
          współpracę zawieramy zawsze z rodzicem lub opiekunem prawnym ucznia
          niepełnoletniego. Jeżeli dowiemy się, że dziecko poniżej 16 roku
          życia przekazało nam dane bez zgody opiekuna, usuniemy je.
        </p>

        <H2>4. Komu powierzamy dane</H2>
        <p>
          Danych nie sprzedajemy ani nie udostępniamy podmiotom trzecim w
          celach marketingowych. Korzystamy z zaufanych dostawców usług,
          którzy przetwarzają dane w naszym imieniu:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>Vercel Inc. (hosting strony internetowej),</li>
          <li>Google LLC (obsługa poczty e-mail).</li>
        </ul>
        <p>
          Dostawcy ci mogą przetwarzać dane na serwerach poza Europejskim
          Obszarem Gospodarczym (m.in. w USA). Przekazanie odbywa się na
          podstawie zatwierdzonych mechanizmów: standardowych klauzul
          umownych oraz programu EU-U.S. Data Privacy Framework.
        </p>

        <H2>5. Jak długo przechowujemy dane</H2>
        <p>
          Dane ze zgłoszeń przechowujemy przez czas potrzebny do obsługi
          Twojej sprawy, nie dłużej niż 12 miesięcy od ostatniego kontaktu,
          chyba że rozpoczniemy współpracę (wtedy dane przechowujemy przez
          czas trwania umowy i okres przedawnienia roszczeń) albo wcześniej
          cofniesz zgodę.
        </p>

        <H2>6. Twoje prawa</H2>
        <p>Masz prawo do:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>dostępu do swoich danych i otrzymania ich kopii,</li>
          <li>sprostowania danych,</li>
          <li>usunięcia danych,</li>
          <li>ograniczenia przetwarzania,</li>
          <li>przenoszenia danych,</li>
          <li>sprzeciwu wobec przetwarzania,</li>
          <li>
            cofnięcia zgody w dowolnym momencie (bez wpływu na zgodność z
            prawem przetwarzania sprzed cofnięcia).
          </li>
        </ul>
        <p>
          Aby skorzystać z tych praw, napisz na{" "}
          <a href={`mailto:${KONTAKT_EMAIL}`} className="underline">
            {KONTAKT_EMAIL}
          </a>
          . Masz też prawo wnieść skargę do Prezesa Urzędu Ochrony Danych
          Osobowych (ul. Stawki 2, 00-193 Warszawa, uodo.gov.pl).
        </p>

        <H2>7. Pliki cookies</H2>
        <p>
          Serwis nie używa plików cookies marketingowych ani analitycznych i
          nie śledzi użytkowników. Wykorzystywane mogą być wyłącznie
          niezbędne mechanizmy techniczne hostingu, konieczne do poprawnego
          wyświetlenia strony. Zdjęcia i zasoby serwowane są z naszej własnej
          domeny. Jeżeli w przyszłości dodamy narzędzia analityczne,
          zaktualizujemy tę politykę i poprosimy o wymagane zgody.
        </p>

        <H2>8. Zmiany polityki</H2>
        <p>
          O każdej zmianie tej polityki poinformujemy na tej stronie,
          wskazując nową datę obowiązywania.
        </p>
      </div>

      <Link
        href="/"
        className="mt-10 inline-block font-semibold text-navy underline"
      >
        ← Wróć na stronę główną
      </Link>
    </main>
  );
}
