"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GraduationCap, ChevronRight, Compass } from "lucide-react";
import { geoOrthographic, geoPath, geoCentroid, geoGraticule10 } from "d3-geo";
import { feature } from "topojson-client";
import type { FeatureCollection, Feature, Geometry } from "geojson";

export type Lang = "pl" | "en";
type L<T = string> = Record<Lang, T>;

type Uni = { name: string; city: L; info: L };
type Region = { code: string; label: L; blurb: L; unis: Uni[] };

const REGIONS: Region[] = [
  {
    code: "us",
    label: { pl: "USA", en: "USA" },
    blurb: {
      pl: "Najszersza oferta stypendiów na świecie. Wiele uczelni pokrywa niemal cały koszt studiów, jeśli wykażesz potrzebę finansową.",
      en: "The widest scholarship offer in the world. Many universities cover nearly the full cost if you demonstrate financial need.",
    },
    unis: [
      {
        name: "Harvard University",
        city: { pl: "Boston", en: "Boston" },
        info: {
          pl: "Przyjmuje niezależnie od zamożności i pokrywa 100% wykazanej potrzeby finansowej, także dla studentów z Polski.",
          en: "Need-blind admissions covering 100% of demonstrated need, including international students.",
        },
      },
      {
        name: "MIT",
        city: { pl: "Boston", en: "Boston" },
        info: {
          pl: "Najlepsza politechnika świata, hojna pomoc finansowa dla studentów międzynarodowych.",
          en: "The world's top tech school with generous aid for international students.",
        },
      },
      {
        name: "Stanford University",
        city: { pl: "Kalifornia", en: "California" },
        info: {
          pl: "Serce Doliny Krzemowej: najlepszy wybór, jeśli myślisz o technologiach i startupach.",
          en: "The heart of Silicon Valley: the place for tech and startups.",
        },
      },
      {
        name: "Columbia University",
        city: { pl: "Nowy Jork", en: "New York" },
        info: {
          pl: "Ivy League w sercu Manhattanu, z silną pomocą finansową.",
          en: "Ivy League in the middle of Manhattan with strong financial aid.",
        },
      },
      {
        name: "Minerva University",
        city: { pl: "San Francisco", en: "San Francisco" },
        info: {
          pl: "Studiujesz w 7 miastach świata, a czesne jest niższe niż na typowych uczelniach w USA.",
          en: "You study in 7 cities around the world, with tuition below a typical US university.",
        },
      },
    ],
  },
  {
    code: "ca",
    label: { pl: "Kanada", en: "Canada" },
    blurb: {
      pl: "Świetne uczelnie publiczne, prostsza rekrutacja niż w USA i przyjazna ścieżka do pozostania po studiach.",
      en: "Excellent public universities, simpler admissions than the US and a friendly path to staying after graduation.",
    },
    unis: [
      {
        name: "University of Toronto",
        city: { pl: "Toronto", en: "Toronto" },
        info: {
          pl: "Najwyżej notowana uczelnia Kanady. Założycielka Unikat dostała się tu z polskiego liceum.",
          en: "Canada's top-ranked university. Unikat's founder got in straight from a Polish high school.",
        },
      },
      {
        name: "University of British Columbia",
        city: { pl: "Vancouver", en: "Vancouver" },
        info: {
          pl: "Czołowa uczelnia badawcza i jeden z najpiękniejszych kampusów świata. Założycielka Unikat otrzymała stąd ofertę.",
          en: "A leading research university with one of the world's most beautiful campuses.",
        },
      },
      {
        name: "University of Waterloo",
        city: { pl: "Waterloo", en: "Waterloo" },
        info: {
          pl: "Słynie z informatyki i programu co-op: płatne staże wliczone w studia.",
          en: "Famous for computer science and co-op: paid internships built into the degree.",
        },
      },
      {
        name: "McGill University",
        city: { pl: "Montreal", en: "Montreal" },
        info: {
          pl: "Prestiż i niższe koszty życia niż w Toronto czy Vancouver.",
          en: "Prestige with lower living costs than Toronto or Vancouver.",
        },
      },
    ],
  },
  {
    code: "gb",
    label: { pl: "Wielka Brytania", en: "United Kingdom" },
    blurb: {
      pl: "Jedna aplikacja UCAS na 5 uczelni, studia licencjackie w 3 lata i programy nastawione na konkretny kierunek.",
      en: "One UCAS application for 5 universities, 3-year bachelor's degrees and highly focused programmes.",
    },
    unis: [
      {
        name: "University of Oxford",
        city: { pl: "Oxford", en: "Oxford" },
        info: {
          pl: "Rekrutacja wymaga testów przedmiotowych i rozmowy, więc przygotowania zaczynamy najwcześniej, jak się da.",
          en: "Admissions require subject tests and interviews, so we start preparing as early as possible.",
        },
      },
      {
        name: "University of Cambridge",
        city: { pl: "Cambridge", en: "Cambridge" },
        info: {
          pl: "System kolegiów, intensywne studia i rozmowy kwalifikacyjne, do których przygotowujemy indywidualnie.",
          en: "The college system, intense academics and interviews we prepare you for one-on-one.",
        },
      },
      {
        name: "Imperial College London",
        city: { pl: "Londyn", en: "London" },
        info: {
          pl: "Ścisła czołówka świata w inżynierii, informatyce i medycynie.",
          en: "World top tier in engineering, computing and medicine.",
        },
      },
      {
        name: "LSE",
        city: { pl: "Londyn", en: "London" },
        info: {
          pl: "Najlepszy adres dla ekonomii, finansów i nauk społecznych.",
          en: "The address for economics, finance and social sciences.",
        },
      },
    ],
  },
  {
    code: "nl",
    label: { pl: "Niderlandy", en: "Netherlands" },
    blurb: {
      pl: "Setki kierunków po angielsku i czesne dla obywateli UE od ok. 2,5 do 3 tys. € rocznie. To najprzystępniejsza opcja studiów za granicą.",
      en: "Hundreds of English-taught programmes with EU tuition of roughly €2.5-3k per year. The most affordable way to study abroad.",
    },
    unis: [
      {
        name: "University of Amsterdam",
        city: { pl: "Amsterdam", en: "Amsterdam" },
        info: {
          pl: "Szeroki wybór kierunków po angielsku w sercu Europy. Założycielka Unikat otrzymała stąd ofertę.",
          en: "A wide choice of English-taught programmes in the heart of Europe.",
        },
      },
      {
        name: "TU Delft",
        city: { pl: "Delft", en: "Delft" },
        info: {
          pl: "Czołowa politechnika Europy: architektura, inżynieria, aerospace.",
          en: "Europe's leading tech university: architecture, engineering, aerospace.",
        },
      },
      {
        name: "Erasmus University",
        city: { pl: "Rotterdam", en: "Rotterdam" },
        info: {
          pl: "Mocna ekonomia i biznes, bardzo międzynarodowe środowisko.",
          en: "Strong economics and business in a very international environment.",
        },
      },
    ],
  },
  {
    code: "fr",
    label: { pl: "Francja", en: "France" },
    blurb: {
      pl: "Prestiżowe grandes écoles i niskie czesne na uczelniach publicznych, w samym środku Europy.",
      en: "Prestigious grandes écoles and low public tuition in the middle of Europe.",
    },
    unis: [
      {
        name: "Sciences Po",
        city: { pl: "Paryż", en: "Paris" },
        info: {
          pl: "Kuźnia europejskich elit w naukach politycznych i stosunkach międzynarodowych.",
          en: "Where Europe's leaders study politics and international relations.",
        },
      },
      {
        name: "HEC Paris",
        city: { pl: "Paryż", en: "Paris" },
        info: {
          pl: "Regularnie na szczycie europejskich rankingów szkół biznesu.",
          en: "Regularly at the top of European business school rankings.",
        },
      },
    ],
  },
  {
    code: "ch",
    label: { pl: "Szwajcaria", en: "Switzerland" },
    blurb: {
      pl: "Światowa czołówka nauki przy zaskakująco niskim czesnym na uczelniach publicznych.",
      en: "World-class science with surprisingly low public tuition.",
    },
    unis: [
      {
        name: "ETH Zürich",
        city: { pl: "Zurych", en: "Zurich" },
        info: {
          pl: "Europejski odpowiednik MIT przy czesnym około 1,5 tys. CHF rocznie.",
          en: "Europe's MIT with tuition around CHF 1.5k per year.",
        },
      },
      {
        name: "EPFL",
        city: { pl: "Lozanna", en: "Lausanne" },
        info: {
          pl: "Druga politechnika federalna: inżynieria, informatyka i life sciences nad Jeziorem Genewskim.",
          en: "The second federal tech school: engineering, CS and life sciences on Lake Geneva.",
        },
      },
    ],
  },
  {
    code: "de",
    label: { pl: "Niemcy", en: "Germany" },
    blurb: {
      pl: "Uczelnie publiczne praktycznie bez czesnego (płacisz tylko opłatę semestralną) i coraz więcej kierunków po angielsku.",
      en: "Public universities with virtually no tuition (just a semester fee) and more and more English-taught programmes.",
    },
    unis: [
      {
        name: "TU München",
        city: { pl: "Monachium", en: "Munich" },
        info: {
          pl: "Najwyżej notowana uczelnia Niemiec, silna w inżynierii i informatyce.",
          en: "Germany's top-ranked university, strong in engineering and CS.",
        },
      },
      {
        name: "LMU München",
        city: { pl: "Monachium", en: "Munich" },
        info: {
          pl: "Szeroki uniwersytet badawczy w czołówce Europy.",
          en: "A broad research university at the top of Europe.",
        },
      },
      {
        name: "RWTH Aachen",
        city: { pl: "Akwizgran", en: "Aachen" },
        info: {
          pl: "Legendarna politechnika, blisko granicy z Niderlandami i Belgią.",
          en: "A legendary tech university near the Dutch and Belgian borders.",
        },
      },
    ],
  },
  {
    code: "ie",
    label: { pl: "Irlandia", en: "Ireland" },
    blurb: {
      pl: "Studia po angielsku w UE i europejska siedziba amerykańskich gigantów technologicznych za rogiem.",
      en: "English-taught degrees inside the EU, with the European HQs of US tech giants around the corner.",
    },
    unis: [
      {
        name: "Trinity College Dublin",
        city: { pl: "Dublin", en: "Dublin" },
        info: {
          pl: "Najbardziej prestiżowa uczelnia Irlandii, piękny historyczny kampus w centrum miasta.",
          en: "Ireland's most prestigious university with a beautiful historic campus downtown.",
        },
      },
      {
        name: "University College Dublin",
        city: { pl: "Dublin", en: "Dublin" },
        info: {
          pl: "Największy uniwersytet kraju, mocny w biznesie i inżynierii.",
          en: "The country's largest university, strong in business and engineering.",
        },
      },
    ],
  },
  {
    code: "es",
    label: { pl: "Hiszpania", en: "Spain" },
    blurb: {
      pl: "Słońce, przystępne koszty życia i rosnąca liczba programów po angielsku, zwłaszcza w biznesie.",
      en: "Sunshine, affordable living and a growing number of English-taught programmes, especially in business.",
    },
    unis: [
      {
        name: "IE University",
        city: { pl: "Madryt", en: "Madrid" },
        info: {
          pl: "Międzynarodowa uczelnia z czołową szkołą biznesu Europy.",
          en: "An international university with one of Europe's top business schools.",
        },
      },
      {
        name: "ESADE",
        city: { pl: "Barcelona", en: "Barcelona" },
        info: {
          pl: "Renomowana szkoła biznesu i prawa.",
          en: "A renowned business and law school.",
        },
      },
    ],
  },
  {
    code: "dk",
    label: { pl: "Dania", en: "Denmark" },
    blurb: {
      pl: "Skandynawska jakość życia i uczelnie w światowej czołówce, z wieloma kierunkami po angielsku.",
      en: "Scandinavian quality of life and world-class universities with many English-taught programmes.",
    },
    unis: [
      {
        name: "University of Copenhagen",
        city: { pl: "Kopenhaga", en: "Copenhagen" },
        info: {
          pl: "Najwyżej notowany uniwersytet Skandynawii.",
          en: "Scandinavia's top-ranked university.",
        },
      },
      {
        name: "DTU",
        city: { pl: "Kopenhaga", en: "Copenhagen" },
        info: {
          pl: "Duńska politechnika z czołówki rankingów inżynierskich.",
          en: "Denmark's tech university, a fixture of engineering rankings.",
        },
      },
    ],
  },
  {
    code: "be",
    label: { pl: "Belgia", en: "Belgium" },
    blurb: {
      pl: "Serce Europy: Bruksela, instytucje UE i uczelnie z wielowiekową tradycją przy niskim czesnym.",
      en: "The heart of Europe: Brussels, EU institutions and centuries-old universities with low tuition.",
    },
    unis: [
      {
        name: "KU Leuven",
        city: { pl: "Leuven", en: "Leuven" },
        info: {
          pl: "Jeden z najstarszych i najwyżej notowanych uniwersytetów Europy.",
          en: "One of Europe's oldest and highest-ranked universities.",
        },
      },
    ],
  },
  {
    code: "it",
    label: { pl: "Włochy", en: "Italy" },
    blurb: {
      pl: "Coraz więcej kierunków po angielsku, stypendia za wyniki i niskie koszty życia jak na Europę Zachodnią.",
      en: "More and more English-taught programmes, merit scholarships and low living costs for Western Europe.",
    },
    unis: [
      {
        name: "Università Bocconi",
        city: { pl: "Mediolan", en: "Milan" },
        info: {
          pl: "Najlepsza szkoła biznesu w Europie kontynentalnej, stypendia za wyniki.",
          en: "Continental Europe's top business school with merit scholarships.",
        },
      },
      {
        name: "Politecnico di Milano",
        city: { pl: "Mediolan", en: "Milan" },
        info: {
          pl: "Czołowa politechnika Włoch: architektura, design i inżynieria.",
          en: "Italy's leading tech university: architecture, design, engineering.",
        },
      },
    ],
  },
];

// ISO 3166-1 numeric ids (world-atlas) -> our region codes
const ID2CODE: Record<string, string> = {
  "840": "us",
  "124": "ca",
  "826": "gb",
  "528": "nl",
  "250": "fr",
  "756": "ch",
  "276": "de",
  "372": "ie",
  "724": "es",
  "208": "dk",
  "056": "be",
  "56": "be",
  "380": "it",
};
const CODE2ID: Record<string, string> = {
  us: "840",
  ca: "124",
  gb: "826",
  nl: "528",
  fr: "250",
  ch: "756",
  de: "276",
  ie: "372",
  es: "724",
  dk: "208",
  be: "056",
  it: "380",
};

// countries where we also help, beyond the 12 featured (Europe + North America)
const ALSO_HELP_IDS = new Set([
  // North America
  "484", "304",
  // Europe
  "008", "040", "112", "070", "100", "191", "203", "233", "246", "300",
  "348", "352", "428", "440", "442", "498", "499", "578", "616", "620",
  "642", "688", "703", "705", "752", "804", "807",
]);

const GROUPS: {
  id: string;
  label: L;
  blurb: L;
  countries: string[];
  center: [number, number]; // lon, lat
}[] = [
  {
    id: "na",
    label: { pl: "Ameryka Północna", en: "North America" },
    blurb: {
      pl: "USA i Kanada to najbardziej prestiżowe kierunki świata: największe stypendia, kampusy jak małe miasta i dyplomy rozpoznawane wszędzie. Rekrutacja rusza najwcześniej, nawet 18 miesięcy przed studiami, więc tu liczy się dobry plan.",
      en: "The US and Canada are the world's most prestigious destinations: the biggest scholarships, campuses like small towns and degrees recognised everywhere. Admissions start earliest, up to 18 months ahead, so a good plan matters most here.",
    },
    countries: ["us", "ca"],
    center: [-95, 45],
  },
  {
    id: "eu",
    label: { pl: "Europa", en: "Europe" },
    blurb: {
      pl: "Europa to światowy poziom bliżej domu: studia po angielsku, niższe czesne (w Niemczech prawie zerowe), prostsza rekrutacja i podróże po całym kontynencie między zajęciami. Idealna, jeśli chcesz topowego dyplomu bez przeprowadzki za ocean.",
      en: "Europe is world-class closer to home: English-taught degrees, lower tuition (nearly zero in Germany), simpler admissions and the whole continent to travel between classes. Ideal if you want a top degree without crossing the ocean.",
    },
    countries: ["gb", "ie", "nl", "be", "fr", "de", "ch", "it", "es", "dk"],
    center: [8, 50],
  },
];

const UI = {
  kicker: { pl: "Zaplanuj swoją podróż", en: "Plan your journey" },
  heading: { pl: "Gdzie chcesz studiować?", en: "Where do you want to study?" },
  sub: {
    pl: "Obróć glob i klikaj: kontynent albo konkretny kraj. Wybrany region podświetla się i pokazuje przykładowe uczelnie. Pomagamy aplikować na dowolną uczelnię, nie tylko na te z listy.",
    en: "Spin the globe and click a continent or a specific country. Your selection lights up and shows example universities. We help you apply to any university, not just the ones listed.",
  },
  more: {
    pl: "…i wiele innych. To tylko przykłady z tego kraju.",
    en: "…and many more. These are just examples from this country.",
  },
  alsoHelpTitle: { pl: "Inny kraj", en: "Another country" },
  alsoHelp: {
    pl: "Tu też pomagamy. Znamy systemy rekrutacji w całej Europie i Ameryce Północnej: terminy, wymagania i realne koszty. Napisz, a pokażemy Ci drogę na studia w tym kraju.",
    en: "We help here too. We know admissions across Europe and North America: deadlines, requirements and real costs. Write to us and we'll show you the path.",
  },
  outside: {
    pl: "Specjalizujemy się w studiach w Ameryce Północnej i Europie, bo tam mamy doświadczenie, wyniki i sieć kontaktów. Jeśli marzy Ci się ten kierunek, napisz: powiemy szczerze, czy umiemy pomóc.",
    en: "We specialise in North America and Europe, where we have experience, results and a network. If this destination is your dream, write to us and we'll tell you honestly whether we can help.",
  },
  groupHint: {
    pl: "Kliknij kraj na liście albo na globie, aby zobaczyć przykładowe uczelnie.",
    en: "Click a country on the list or on the globe to see example universities.",
  },
  cta: { pl: "Porozmawiajmy o tym kierunku", en: "Let's talk about this destination" },
};

const S = 640; // svg viewBox size
const INITIAL_ROT: [number, number] = [50, -40]; // North Atlantic view

type Sel =
  | { kind: "country"; id: string; name: string }
  | { kind: "group"; gid: string };

function Globe({
  selectedIds,
  focus,
  onPick,
}: {
  selectedIds: string[];
  focus: [number, number] | null;
  onPick: (id: string, name: string) => void;
}) {
  const [world, setWorld] = useState<FeatureCollection<
    Geometry,
    { name?: string }
  > | null>(null);
  const [rot, setRot] = useState<[number, number]>(INITIAL_ROT);
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(
    null,
  );
  const drag = useRef<{
    x: number;
    y: number;
    rot: [number, number];
    moved: boolean;
    target: Element | null;
  } | null>(null);
  const anim = useRef<number>(0);
  const interacted = useRef<number>(0);
  const selSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  useEffect(() => {
    let alive = true;
    fetch("/countries-110m.json")
      .then((r) => r.json())
      .then((topo) => {
        if (!alive) return;
        const fc = feature(
          topo,
          topo.objects.countries,
        ) as unknown as FeatureCollection<Geometry, { name?: string }>;
        setWorld(fc);
      });
    return () => {
      alive = false;
    };
  }, []);

  const projection = useMemo(
    () =>
      geoOrthographic()
        .scale(S / 2 - 6)
        .translate([S / 2, S / 2])
        .clipAngle(90)
        .rotate([rot[0], rot[1]]),
    [rot],
  );
  const path = useMemo(() => geoPath(projection), [projection]);
  const graticule = useMemo(() => geoGraticule10(), []);

  // gentle idle auto-rotation; pauses after any interaction
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (
        !drag.current &&
        !anim.current &&
        Date.now() - interacted.current > 6000
      ) {
        setRot(([l, p]) => [l + 0.015, p]);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // glide the globe to the focus point (group center or selected country centroid)
  const focusKey = focus
    ? `f:${focus[0]},${focus[1]}`
    : `c:${selectedIds.join(",")}`;
  useEffect(() => {
    if (!world) return;
    let target: [number, number] | null = null;
    if (focus) {
      target = [-focus[0], Math.max(-65, Math.min(20, -focus[1]))];
    } else if (selectedIds.length === 1) {
      const f = world.features.find((ft) => String(ft.id) === selectedIds[0]);
      if (f) {
        const [lon, lat] = geoCentroid(f as Feature);
        target = [-lon, Math.max(-65, Math.min(20, -lat))];
      }
    }
    if (!target) return;
    const from: [number, number] = [rot[0], rot[1]];
    let dl = target[0] - from[0];
    dl = ((dl + 540) % 360) - 180;
    const dp = target[1] - from[1];
    const t0 = performance.now();
    const DUR = 700;
    cancelAnimationFrame(anim.current);
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / DUR);
      const e = 1 - Math.pow(1 - k, 3);
      setRot([from[0] + dl * e, from[1] + dp * e]);
      if (k < 1) {
        anim.current = requestAnimationFrame(step);
      } else {
        anim.current = 0;
      }
    };
    anim.current = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(anim.current);
      anim.current = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusKey, world]);

  function svgPoint(e: React.PointerEvent) {
    const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top, rect };
  }

  return (
    <div className="relative mx-auto w-full max-w-[560px]">
      <style>{`
        .globe-c { fill: #223a63; cursor: pointer; transition: fill .15s ease; }
        .globe-c:hover { fill: #35578f; }
        .globe-sel, .globe-sel:hover {
          fill: #aee1ff;
          filter: drop-shadow(0 0 10px rgba(174,225,255,.75));
        }
      `}</style>
      <svg
        viewBox={`0 0 ${S} ${S}`}
        className="h-auto w-full cursor-grab touch-none select-none active:cursor-grabbing"
        onPointerDown={(e) => {
          (e.currentTarget as SVGSVGElement).setPointerCapture(e.pointerId);
          const { x, y } = svgPoint(e);
          drag.current = {
            x,
            y,
            rot: [rot[0], rot[1]],
            moved: false,
            target: e.target as Element,
          };
          interacted.current = Date.now();
          cancelAnimationFrame(anim.current);
          anim.current = 0;
        }}
        onPointerMove={(e) => {
          const { x, y, rect } = svgPoint(e);
          if (drag.current) {
            const k = 180 / rect.width;
            const dl = (x - drag.current.x) * k;
            const dp = (y - drag.current.y) * k;
            if (Math.abs(dl) + Math.abs(dp) > 1.5) drag.current.moved = true;
            setRot([
              drag.current.rot[0] + dl,
              Math.max(-80, Math.min(30, drag.current.rot[1] - dp)),
            ]);
            interacted.current = Date.now();
          } else {
            const el = (e.target as Element).closest("[data-name]");
            const name = el?.getAttribute("data-name");
            setTip(
              name
                ? {
                    x: (x / rect.width) * 100,
                    y: (y / rect.height) * 100,
                    text: name,
                  }
                : null,
            );
          }
        }}
        onPointerUp={() => {
          const d = drag.current;
          drag.current = null;
          interacted.current = Date.now();
          if (d && !d.moved && d.target) {
            const el = d.target.closest("[data-id]");
            if (el) {
              onPick(
                el.getAttribute("data-id")!,
                el.getAttribute("data-name") ?? "",
              );
            }
          }
        }}
        onPointerLeave={() => {
          drag.current = null;
          setTip(null);
        }}
      >
        {/* ocean disc */}
        <path
          d={path({ type: "Sphere" }) ?? undefined}
          fill="rgba(174,225,255,0.05)"
          stroke="rgba(174,225,255,0.25)"
          strokeWidth={1.2}
        />
        {/* graticule */}
        <path
          d={path(graticule) ?? undefined}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={0.6}
        />
        {world?.features.map((f, i) => {
          const id = f.id == null ? `x${i}` : String(f.id);
          const d = path(f as Feature);
          if (!d) return null;
          const isSel = selSet.has(id);
          return (
            <path
              key={id}
              d={d}
              data-id={id}
              data-name={f.properties?.name ?? ""}
              className={isSel ? "globe-c globe-sel" : "globe-c"}
              stroke={isSel ? "#d9f1ff" : "#0a1830"}
              strokeWidth={isSel ? 1 : 0.5}
            />
          );
        })}
      </svg>
      {tip && (
        <span
          className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-navy-deep/95 px-2.5 py-1 text-xs font-semibold text-accent shadow-lg"
          style={{ left: `${tip.x}%`, top: `${tip.y}%`, transform: "translate(12px, -24px)" }}
        >
          {tip.text}
        </span>
      )}
    </div>
  );
}

export default function JourneyMap({ lang = "pl" }: { lang?: Lang }) {
  const [sel, setSel] = useState<Sel>({
    kind: "country",
    id: "840",
    name: "United States",
  });
  const [openUni, setOpenUni] = useState<string | null>(null);
  const t = (x: L) => x[lang];

  const code = sel.kind === "country" ? (ID2CODE[sel.id] ?? null) : null;
  const region = code ? REGIONS.find((r) => r.code === code) : undefined;
  const group = sel.kind === "group" ? GROUPS.find((g) => g.id === sel.gid) : undefined;

  const selectedIds =
    sel.kind === "country"
      ? [sel.id]
      : (group?.countries.map((c) => CODE2ID[c]) ?? []);
  const focus: [number, number] | null = group ? group.center : null;

  function pickCountry(id: string, name: string) {
    setSel({ kind: "country", id, name });
    setOpenUni(null);
  }
  function pickGroup(gid: string) {
    setSel({ kind: "group", gid });
    setOpenUni(null);
  }

  return (
    <section id="mapa" className="scroll-mt-24 bg-navy py-16 text-white sm:py-20">
      <div className="mx-auto max-w-6xl px-5">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-accent">
          <Compass className="h-4 w-4" /> {t(UI.kicker)}
        </p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          {t(UI.heading)}
        </h2>
        <p className="mt-3 max-w-2xl text-white/70">{t(UI.sub)}</p>

        {/* grouped continent + country chips */}
        <div className="mt-6 space-y-3">
          {GROUPS.map((g) => (
            <div key={g.id} className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => pickGroup(g.id)}
                className={`rounded-xl border px-4 py-2 text-sm font-extrabold uppercase tracking-wide transition ${
                  sel.kind === "group" && sel.gid === g.id
                    ? "border-accent bg-accent text-navy-deep"
                    : "border-accent/50 bg-transparent text-accent hover:bg-accent/10"
                }`}
              >
                {t(g.label)}
              </button>
              {g.countries.map((c) => {
                const r = REGIONS.find((x) => x.code === c)!;
                return (
                  <button
                    key={c}
                    onClick={() => pickCountry(CODE2ID[c], t(r.label))}
                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                      c === code
                        ? "bg-accent text-navy-deep"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    {t(r.label)}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-[3fr_2fr]">
          <Globe
            selectedIds={selectedIds}
            focus={focus}
            onPick={pickCountry}
          />

          {/* region panel */}
          <div className="rounded-xl bg-white/5 p-6">
            {region ? (
              <>
                <h3 className="text-xl font-bold text-accent">
                  {t(region.label)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">
                  {t(region.blurb)}
                </p>
                <ul className="mt-5 space-y-2">
                  {region.unis.map((u) => {
                    const open = openUni === u.name;
                    return (
                      <li key={u.name}>
                        <button
                          onClick={() => setOpenUni(open ? null : u.name)}
                          className={`flex w-full items-center justify-between gap-3 rounded-lg px-4 py-3 text-left transition ${
                            open
                              ? "bg-accent text-navy-deep"
                              : "bg-white/10 hover:bg-white/20"
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <GraduationCap className="h-5 w-5 shrink-0" />
                            <span>
                              <span className="block font-semibold leading-tight">
                                {u.name}
                              </span>
                              <span
                                className={`text-xs ${open ? "text-navy-deep/70" : "text-white/60"}`}
                              >
                                {t(u.city)}
                              </span>
                            </span>
                          </span>
                          <ChevronRight
                            className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-90" : ""}`}
                          />
                        </button>
                        {open && (
                          <p className="px-4 pb-1 pt-3 text-sm leading-relaxed text-white/80">
                            {t(u.info)}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 text-xs text-white/50">{t(UI.more)}</p>
              </>
            ) : group ? (
              <>
                <h3 className="text-xl font-bold text-accent">
                  {t(group.label)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">
                  {t(group.blurb)}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {group.countries.map((c) => {
                    const r = REGIONS.find((x) => x.code === c)!;
                    return (
                      <button
                        key={c}
                        onClick={() => pickCountry(CODE2ID[c], t(r.label))}
                        className="rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold transition hover:bg-white/20"
                      >
                        {t(r.label)}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-white/50">{t(UI.groupHint)}</p>
              </>
            ) : (
              <>
                <h3 className="text-xl font-bold text-accent">
                  {(sel.kind === "country" && sel.name) || t(UI.alsoHelpTitle)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">
                  {sel.kind === "country" && ALSO_HELP_IDS.has(sel.id)
                    ? t(UI.alsoHelp)
                    : t(UI.outside)}
                </p>
              </>
            )}
            <a
              href="#kontakt"
              className="mt-6 inline-block rounded-xl bg-accent px-5 py-3 text-sm font-bold text-navy-deep transition hover:bg-accent-dark"
            >
              {t(UI.cta)}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
