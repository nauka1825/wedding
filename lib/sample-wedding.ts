import type { Template, Wedding } from "@/lib/supabase";

/** Id used by demo / preview weddings. RSVP and message sections never write
 *  to the database for this id (see isPreviewWeddingId). */
export const PREVIEW_WEDDING_ID = "preview";

/** True when a wedding is only a demo / unsaved form preview, so guest
 *  actions (RSVP, wishes) must not be saved to Supabase. */
export function isPreviewWeddingId(id: string | null | undefined): boolean {
  return !id || id === PREVIEW_WEDDING_ID;
}

export const TEMPLATE_LIST: {
  id: Template;
  number: number;
  name: string;
  desc: string;
  swatch: string;
}[] = [
  {
    id: "romantic",
    number: 1,
    name: "Romantic",
    desc: "Заманауи · Қызғылт · Нәзік",
    swatch: "linear-gradient(135deg,#FBF6F4 0%,#E9C6CB 45%,#5E2A3E 100%)",
  },
  {
    id: "luxury",
    number: 2,
    name: "Luxury",
    desc: "Жасыл · Алтын · Салтанатты",
    swatch: "linear-gradient(135deg,#0b2b22 0%,#c9a15a 55%,#0b2b22 100%)",
  },
  {
    id: "bohemian",
    number: 3,
    name: "Bohemian",
    desc: "Тас · Жасыл · Табиғи",
    swatch: "linear-gradient(135deg,#f3f0e6 0%,#4A7C59 55%,#2D5A3D 100%)",
  },
  {
    id: "azure",
    number: 4,
    name: "Azure",
    desc: "Ақ · Бордо · Ұзату тойы",
    swatch: "linear-gradient(135deg,#fff5f7 0%,#c44f6f 55%,#55192b 100%)",
  },
  {
    id: "sage",
    number: 5,
    name: "Sage",
    desc: "Заманауи · Минимал · Шалфей",
    swatch: "linear-gradient(135deg,#F4F2EC 0%,#A3B18A 55%,#2E3A29 100%)",
  },
  {
    id: "blush",
    number: 6,
    name: "Blush",
    desc: "Ақ · Көк · Нәзік",
    swatch: "linear-gradient(135deg,#ffffff 0%,#dfe7ee 50%,#00416A 100%)",
  },
  {
    id: "midnight",
    number: 7,
    name: "Midnight",
    desc: "Түнгі · Көк · Жұлдызды",
    swatch: "linear-gradient(135deg,#0A0E1A 0%,#1A2E50 55%,#9DB8DA 100%)",
  },
  {
    id: "terracotta",
    number: 8,
    name: "Terracotta",
    desc: "Терракота · Құм · Жылы",
    swatch: "linear-gradient(135deg,#FBF1E9 0%,#E8926A 55%,#C4622D 100%)",
  },
];

export function isTemplateId(v: string): v is Template {
  return TEMPLATE_LIST.some((t) => t.id === v);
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
  // Azure is the ұзату тойы design: Kazakh-only, the bride is the hero.
  if (template === "azure") {
    return {
      ...sampleWedding("romantic"),
      template,
      male_name: "",
      photo3_url: "/images/women_link.jpg",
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
    main_photo_url: "/images/duzka1.jpg",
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
    latitude: "48.9683, 89.9622",
    longitude: null,
    payment: null,
    program: SAMPLE_PROGRAM,
  };
}
