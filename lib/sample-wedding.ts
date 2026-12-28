import type { Template, Wedding } from "@/lib/supabase";

/** Id used by demo / preview weddings. RSVP and message sections never write
 *  to the database for this id (see isPreviewWeddingId). */
export const PREVIEW_WEDDING_ID = "preview";

/** True when a wedding is only a demo / unsaved form preview, so guest
 *  actions (RSVP, wishes) must not be saved to Supabase. */
export function isPreviewWeddingId(id: string | null | undefined): boolean {
  return !id || id === PREVIEW_WEDDING_ID;
}

export type TemplateKind = "toi" | "uzatu";

export const TEMPLATE_LIST: {
  id: Template;
  kind: TemplateKind;
  number: number;
  name: string;
  desc: string;
  swatch: string;
}[] = [
  {
    id: "romantic",
    kind: "toi",
    number: 1,
    name: "Aurora",
    desc: "Шыны · Ақшыл-қызғылт · Арманшыл",
    swatch: "linear-gradient(135deg,#FFF6F3 0%,#F4C9D6 40%,#CBB8EE 75%,#3B2340 100%)",
  },
  {
    id: "luxury",
    kind: "toi",
    number: 2,
    name: "Noir",
    desc: "Қара · Шампань алтын · Салтанат",
    swatch: "linear-gradient(135deg,#0B0B0C 0%,#2A2620 50%,#D9C3A0 100%)",
  },
  {
    id: "bohemian",
    kind: "toi",
    number: 3,
    name: "Polaroid",
    desc: "Альбом · Қолжазба · Жылы",
    swatch: "linear-gradient(135deg,#F6EFE3 0%,#E9C46A 45%,#E39B7B 75%,#2B2622 100%)",
  },
  {
    id: "sage",
    kind: "toi",
    number: 4,
    name: "Rosa",
    desc: "Раушан · Қызғылт · Романтика",
    swatch: "linear-gradient(135deg,#FFF7F4 0%,#F7D4DA 35%,#D9577A 65%,#5E1530 100%)",
  },
  {
    id: "blush",
    kind: "toi",
    number: 5,
    name: "Riviera",
    desc: "Усан көк · Ақ · Таза",
    swatch: "linear-gradient(135deg,#FFFFFF 0%,#DCF0F6 40%,#A5D8E6 75%,#6FBCD1 100%)",
  },
  {
    id: "midnight",
    kind: "toi",
    number: 6,
    name: "Lettre",
    desc: "Хат · Балауыз мөр · Көк сия",
    swatch: "linear-gradient(135deg,#F7F4EE 0%,#E3E9F1 35%,#5E7699 65%,#1F2D4D 100%)",
  },
  {
    id: "terracotta",
    kind: "toi",
    number: 7,
    name: "Amour",
    desc: "Алтын сағат · Шабдалы · Махаббат",
    swatch: "linear-gradient(135deg,#FBF3EE 0%,#F4C7B0 35%,#B9788F 70%,#4A2B3A 100%)",
  },
  {
    id: "voyage",
    kind: "toi",
    number: 8,
    name: "Voyage",
    desc: "Ұшу билеті · Ақ · Алтын жылтыр",
    swatch: "linear-gradient(135deg,#FFFFFF 0%,#F4ECD6 35%,#D4BC79 66%,#8C6B23 100%)",
  },
  {
    id: "oyu",
    kind: "toi",
    number: 9,
    name: "Oyu",
    desc: "Ою-өрнек · Көк сия · Алтын",
    swatch: "linear-gradient(135deg,#FFFFFF 0%,#E6EAF2 35%,#C9A04A 62%,#1C2541 100%)",
  },
  {
    id: "azure",
    kind: "uzatu",
    number: 10,
    name: "Інжу",
    desc: "Ұзату · Інжу маржан · Раушан алтын",
    swatch: "linear-gradient(135deg,#FFFFFF 0%,#F3E3DE 38%,#C98B7B 72%,#6E3B47 100%)",
  },
  {
    id: "saukele",
    kind: "uzatu",
    number: 11,
    name: "Көбелек",
    desc: "Ұзату · Ақшыл лаванда · Нәзік сызық",
    swatch: "linear-gradient(135deg,#FBFAFC 0%,#F1EEF5 38%,#C6BAD4 68%,#33263F 100%)",
  },
  {
    id: "aqqu",
    kind: "uzatu",
    number: 12,
    name: "Қызғалдақ",
    desc: "Ұзату · Шабдалы · Дала қызғалдағы",
    swatch: "linear-gradient(135deg,#FFF4EE 0%,#FFD3C2 35%,#E85D75 68%,#7A1F3D 100%)",
  },
];

export const TOI_TEMPLATES = TEMPLATE_LIST.filter((t) => t.kind === "toi");
export const UZATU_TEMPLATES = TEMPLATE_LIST.filter((t) => t.kind === "uzatu");

export function isTemplateId(v: string): v is Template {
  return TEMPLATE_LIST.some((t) => t.id === v);
}

/** True for the қыз ұзату designs (Kazakh only, the bride is the hero). */
export function isUzatuTemplate(v: string | null | undefined): boolean {
  return TEMPLATE_LIST.some((t) => t.id === v && t.kind === "uzatu");
}

/** Typical evening programme, also offered as a one-tap starter in the form. */
export const SAMPLE_PROGRAM = [
  { time: "17:00", kk: "Қонақтарды қарсы алу", mn: "Зочдыг угтан авах" },
  { time: "18:00", kk: "Тойдың салтанатты ашылуы", mn: "Хуримын ёслолын нээлт" },
  { time: "19:00", kk: "Ақ дастархан", mn: "Баярын зоог" },
  { time: "21:00", kk: "Би кеші", mn: "Бүжгийн цэнгүүн" },
];

/** Kazakh-only starter programme for the қыз ұзату form. */
export const SAMPLE_PROGRAM_UZATU = [
  { time: "17:00", kk: "Қонақтарды қарсы алу", mn: "" },
  { time: "18:00", kk: "Ұзату кешінің ашылуы", mn: "" },
  { time: "19:00", kk: "Ақ дастархан", mn: "" },
  { time: "22:00", kk: "Қызды шығарып салу", mn: "" },
];

/** Realistic demo data — every field filled, bilingual where the form
 *  stores bilingual values, so each template can be checked end to end. */
export function sampleWedding(template: Template): Wedding {
  // ұзату designs: Kazakh only, the bride is the hero. Mirrors what the
  // /uzatu form saves (plain Kazakh text, no invitation text, poem or links).
  if (isUzatuTemplate(template)) {
    return {
      ...sampleWedding("romantic"),
      template,
      male_name: "",
      main_photo_url: "/images/duzka1.jpg",
      venue_name: "Sky Palace мейрамханасы",
      venue_address: "Баян-Өлгий, Өлгий қаласы, 5-баг",
      organizer: "Серікбол – Гүлназ",
      description1: null,
      description2: null,
      link1: null,
      link2: null,
      // Only the bride is shown: no couple photos in the ұзату designs.
      gallery_urls: [
        "/images/uzatu_1.jpg",
        "/images/uzatu_2.jpg",
        "/images/uzatu_3.jpg",
        "/images/uzatu_4.jpg",
      ],
      photo3_url: "/images/uzatu_bride.jpg",
      photo4_url: null,
      photo5_url: "/images/uzatu_venue.jpg",
      extra1: "Дресс-код: ұлттық нақыштағы киім құптарлық",
      extra2: "Тойға кешікпей келулеріңізді сұраймыз",
      extra3: "Көлік тұрағы мейрамхана алдында",
      program: SAMPLE_PROGRAM_UZATU,
    };
  }
  return {
    id: PREVIEW_WEDDING_ID,
    male_name: "Жасұлан",
    female_name: "Альбина",
    wedding_date: "2027-06-19T18:00",
    venue_name: "kk:Sky Palace мейрамханасы\nmn:Sky Palace ресторан",
    venue_address:
      "kk:Баян-Өлгий, Өлгий қаласы, 5-баг\nmn:Баян-Өлгий, Өлгий хот, 5-р баг",
    organizer: "kk:Серікбол – Гүлназ\nmn:Серикбол – Гулназ",
    phone: "+976 9911 2233",
    template,
    main_photo_url: "/images/toi_rings.jpg",
    gallery_urls: [
      "/images/wedding.png",
      "/images/my_life.png",
      "/images/my_life (2).png",
      "/images/my_life (3).png",
    ],
    photo3_url: "/images/man_link.png",
    photo4_url: "/images/women_link.jpg",
    photo5_url: "/images/uilenu_toi.jpg",
    description1:
      "kk:Құрметті ағайын-туыс, құда-жекжат, дос-жарандар!\nБалаларымыздың шаңырақ көтеру тойына арналған салтанатты кешіміздің қадірлі қонағы болуға шақырамыз.\nmn:Эрхэм хүндэт ах дүү, анд нөхөд оо!\nХүүхдүүдийнхээ шинэ гэр бүл болох баярт ёслолын хүндэт зочноор морилохыг урьж байна.",
    description2:
      "kk:Екі жүрек бір арнаға тоғысып,\nБақыт құсы қонды бүгін ордаға.\nmn:Хоёр зүрх нэг урсгалд нийлж,\nАз жаргалын шувуу өнөөдөр буув.",
    link1: "https://instagram.com/",
    link2: "https://instagram.com/",
    extra1:
      "kk:Дресс-код: классикалық стиль, ақ және пастель түстер\nmn:Хувцаслалт: сонгодог загвар, цагаан ба пастел өнгө",
    extra2:
      "kk:Тойға кешікпей келулеріңізді сұраймыз\nmn:Баярт цагтаа ирэхийг хүсье",
    extra3:
      "kk:Көлік тұрағы мейрамхана алдында\nmn:Машины зогсоол ресторан урд талд",
    extra4: null,
    extra5: null,
    created_at: "2027-01-01T00:00:00Z",
    latitude: null,
    longitude: null,
    payment: null,
    program: SAMPLE_PROGRAM,
  };
}
