import crypto from "crypto";
import type { Express, Request, Response } from "express";

export const RUB_PER_EUR = 105;

export type ShowActivityId =
  | "star_concert"
  | "banners_tifo"
  | "lights_pyro"
  | "fanzone_legends"
  | "free_scarves";

export type FanOutreachId =
  | "social_appeal"
  | "bring_friend"
  | "open_training"
  | "fan_buses";

export interface ShowActivityCatalogItem {
  id: ShowActivityId;
  title: string;
  shortTitle: string;
  icon: string;
  description: string;
  baseCostRub: number;
  crowdMood: string;
}

export interface FanOutreachCatalogItem {
  id: FanOutreachId;
  title: string;
  shortTitle: string;
  icon: string;
  description: string;
  baseCostRub: number;
}

export const SHOW_ACTIVITY_CATALOG: ShowActivityCatalogItem[] = [
  {
    id: "star_concert",
    title: "Выступление звезды перед матчем",
    shortTitle: "Выступление звезды",
    icon: "🎤",
    description: "Концерт известного артиста или группы на арене перед стартовым свистком: сцена у поля, живой звук и разогрев трибун.",
    baseCostRub: 2_200_000,
    crowdMood: "праздничный предматчевый концерт хедлайнера",
  },
  {
    id: "banners_tifo",
    title: "Плакаты, баннеры и модульное тифо",
    shortTitle: "Плакаты и баннеры",
    icon: "🚩",
    description: "Оформление трибун растяжками, клубными плакатами и большим перформансом на выход команд.",
    baseCostRub: 220_000,
    crowdMood: "красочные плакаты и баннеры на фанатских секторах",
  },
  {
    id: "lights_pyro",
    title: "Световое шоу и огни на стадионе",
    shortTitle: "Свет и огни",
    icon: "🎆",
    description: "Гаснут прожекторы, горят огни и лазеры, огненные фонтаны у кромки поля перед выходом команд.",
    baseCostRub: 650_000,
    crowdMood: "яркие огни, лазеры и световое шоу перед стартовым свистком",
  },
  {
    id: "fanzone_legends",
    title: "Фан-зона и автографы легенд",
    shortTitle: "Фан-зона",
    icon: "⚽",
    description: "Большая площадь перед стадионом с конкурсами, фотозоной и встречей с ветеранами клуба.",
    baseCostRub: 280_000,
    crowdMood: "многолюдная фан-зона и праздничный гул ещё за час до игры",
  },
  {
    id: "free_scarves",
    title: "Раздача шарфов и флажков трибунам",
    shortTitle: "Шарфы и флажки",
    icon: "🧣",
    description: "Памятные шарфы и флажки в цветах клуба на сиденьях для создания сплошного визуального моря.",
    baseCostRub: 450_000,
    crowdMood: "сплошное море клубных шарфов и флажков на всех ярусах",
  },
];

export const FAN_OUTREACH_CATALOG: FanOutreachCatalogItem[] = [
  {
    id: "social_appeal",
    title: "Призыв капитана и тренера: «Все на трибуны!»",
    shortTitle: "Призыв к болельщикам",
    icon: "📣",
    description: "Публичное видеообращение игроков и штаба с приглашением поддержать команду живьём.",
    baseCostRub: 0,
  },
  {
    id: "bring_friend",
    title: "Акция «Приведи друга» и семейный сектор",
    shortTitle: "Приведи друга",
    icon: "👨‍👩‍👧",
    description: "Семейные и студенческие промо-приглашения для увеличения живой аудитории на трибунах.",
    baseCostRub: 60_000,
  },
  {
    id: "open_training",
    title: "Открытая тренировка и общение с людьми",
    shortTitle: "Открытая тренировка",
    icon: "🤝",
    description: "Прямой контакт футболистов с жителями города, селфи-зона и билеты прямо из рук игроков.",
    baseCostRub: 50_000,
  },
  {
    id: "fan_buses",
    title: "Бесплатные фан-автобусы / фан-экспресс",
    shortTitle: "Фан-автобусы",
    icon: "🚌",
    description: "Трансфер из районов города для домашних игр или организованные автобусы на гостевой выезд.",
    baseCostRub: 240_000,
  },
];

export const PRESET_ARTISTS: string[] = [
  "Симфонический рок-оркестр и хор",
  "Баста — разогрев перед матчем",
  "Звери — живой сет на бровке",
  "DJ-сет и барабанное шоу",
  "Группа «Кино» (трибьют) / классика стадиона",
  "Местная поп-рок группа",
];

export interface StadiumMatchPlanRecord {
  fixtureId: string;
  season: string;
  comp: string;
  homeTeamId: string;
  awayTeamId: string;
  // Home configuration
  homeTicketPriceRub: number;
  homeQuotaChoicePct: 7 | 10; // RPL can be reduced to 7 by home; FNL & Cup always 10
  showActivities: ShowActivityId[];
  starArtistName: string;
  bannerText: string;
  homeOutreach: FanOutreachId[];
  homeAppealText: string;
  homeUpdatedAt?: string | null;
  homeConfiguredByClub?: boolean;
  // Away configuration
  awayPaymentGuarantee: boolean; // In RPL unlocks full 10% even when home chose 7%
  awayBuyoutPct: number; // 0..100 (% of effective away quota bought out by away club)
  awayResalePriceRub: number; // Resale price to own away fans in RUB (0 .. homeTicketPriceRub)
  awayOutreach: FanOutreachId[];
  awayAppealText: string;
  awayUpdatedAt?: string | null;
  awayConfiguredByClub?: boolean;
  // League mandatory Match of the Tour enforcement flag
  autoActivatedMotShow?: boolean;
  rewardedKeys?: string[];
  aiEval?: StadiumAiEvalRecord | null;
  settled?: boolean;
  settledAt?: string | null;
  settlement?: SettledAttendanceSummary | null;
}

export interface StadiumAiEvalRecord {
  totalAttendance: number;
  awayFans: number;
  homeFans: number;
  atmosphereSummary: string;
  homeCrowdNote?: string;
  awayCrowdNote?: string;
  homeFanDelta?: number | null;
  awayFanDelta?: number | null;
  source: "ai" | "fallback";
  evaluatedAt: string;
}

export interface QuotaRuleResolution {
  ruleCode: "rpl_fixed_7" | "mandatory_10" | "neutral_50" | "standard_10";
  ruleLabel: string;
  ruleExplanation: string;
  compCategory: "rpl" | "fnl" | "cup" | "other";
  homeQuotaOptions: Array<7 | 10>;
  homeRequestedAwayQuotaPct: number;
  awayPaymentGuarantee: boolean;
  effectiveAwayQuotaPct: number;
  effectiveHomeQuotaPct: number;
  awayQuotaLockedReason: string | null;
}

export interface MatchdayAttendanceForecast {
  capacity: number;
  homeQuotaSeats: number;
  awayQuotaSeats: number;
  homeFans: number;
  awayFans: number;
  totalAttendance: number;
  fillPct: number;
  homeTicketPriceRub: number;
  awayResalePriceRub: number;
  awayBuyoutPct: number;
  awayBoughtSeats: number;
  awayBoughtSoldSeats: number;
  awayDirectSoldSeats: number;
  homeGateRevenueRub: number;
  homeShowCostRub: number;
  homeOutreachCostRub: number;
  homeNetRub: number;
  homeNetEur: number;
  awayBuyoutGrossRub: number;
  awayResaleRecoupRub: number;
  awayOutreachCostRub: number;
  awayNetRub: number;
  awayNetEur: number;
  showCount: number;
  outreachCountHome: number;
  outreachCountAway: number;
  isMatchOfTheTour: boolean;
  motCompliant: boolean;
  motMissingCount: number;
  homeSupportScore: number; // 0..100
  awaySupportScore: number; // 0..100
  atmosphereLabel: string;
  priceFairnessLabel: string;
  quotaRule: QuotaRuleResolution;
}

export interface SettledAttendanceSummary extends MatchdayAttendanceForecast {
  showHighlights: string;
  showItems: Array<{ id: ShowActivityId; title: string; icon: string }>;
  homeAppealText: string;
  awayAppealText: string;
  starArtistName: string;
  bannerText: string;
  settledAt: string;
  recordBroken: boolean;
}

export type CommunityCategoryId =
  | "orphanage_visit"
  | "hospital_visit"
  | "school_lesson"
  | "yard_clinic"
  | "inclusive_sport"
  | "charity_aid"
  | "city_ecology"
  | "blood_donor"
  | "custom_community";

export interface CommunityActivityCatalogItem {
  id: CommunityCategoryId;
  title: string;
  shortTitle: string;
  icon: string;
  description: string;
  defaultVenueHint: string;
  recommendedAidRub: number;
  baseWeight: number;
}

export const COMMUNITY_ACTIVITY_CATALOG: CommunityActivityCatalogItem[] = [
  {
    id: "orphanage_visit",
    title: "Визит в детский дом или школу-интернат",
    shortTitle: "Детский дом",
    icon: "🏠",
    description: "В обычный будний день игроки и тренеры приезжают к воспитанникам: мини-матч, живое общение, мячи и клубная форма в подарок.",
    defaultVenueHint: "Детский дом №2 / Школа-интернат",
    recommendedAidRub: 80_000,
    baseWeight: 5.2,
  },
  {
    id: "hospital_visit",
    title: "Посещение детской больницы или центра реабилитации",
    shortTitle: "Детская больница",
    icon: "🏥",
    description: "Поддержка юных пациентов в будний день: тёплые беседы, автографы и передача книг, настольных игр или инвентаря.",
    defaultVenueHint: "Городская детская больница",
    recommendedAidRub: 70_000,
    baseWeight: 5.0,
  },
  {
    id: "school_lesson",
    title: "Открытый урок футбола в обычной школе",
    shortTitle: "Урок в школе",
    icon: "🎒",
    description: "Футболисты приходят на школьный урок физкультуры в будни: разминка, эстафеты и разговор о спорте без камер и билетов.",
    defaultVenueHint: "Средняя школа №14",
    recommendedAidRub: 25_000,
    baseWeight: 4.5,
  },
  {
    id: "yard_clinic",
    title: "Тренировка на дворовой коробке с детьми района",
    shortTitle: "Дворовая коробка",
    icon: "⚽",
    description: "Вечерний выезд в жилой квартал: игра 5×5 с местными ребятами и советы от игроков основы.",
    defaultVenueHint: "Дворовая площадка района",
    recommendedAidRub: 0,
    baseWeight: 4.4,
  },
  {
    id: "inclusive_sport",
    title: "Занятие с адаптивной и инклюзивной командой",
    shortTitle: "Инклюзивный спорт",
    icon: "🤝",
    description: "Совместная тренировка и поддержка секции для детей с ОВЗ, команды незрячих или паралимпийского клуба города.",
    defaultVenueHint: "Центр адаптивного спорта",
    recommendedAidRub: 45_000,
    baseWeight: 5.1,
  },
  {
    id: "charity_aid",
    title: "Адресная помощь семьям, ветеранам или приюту",
    shortTitle: "Социальная помощь",
    icon: "🧺",
    description: "Покупка и личная доставка продуктов, тёплых вещей, помощи ветеранам труда или городскому приюту для животных.",
    defaultVenueHint: "Социальный центр / Приют города",
    recommendedAidRub: 90_000,
    baseWeight: 4.7,
  },
  {
    id: "city_ecology",
    title: "Городской субботник и высадка деревьев с жителями",
    shortTitle: "Субботник в городе",
    icon: "🌳",
    description: "Будничная уборка парка или высадка аллеи вместе с жителями микрорайона и волонтёрами.",
    defaultVenueHint: "Городской сквер / Парк",
    recommendedAidRub: 20_000,
    baseWeight: 4.2,
  },
  {
    id: "blood_donor",
    title: "Донорский день и социально-медицинская акция",
    shortTitle: "Донорская акция",
    icon: "❤️",
    description: "Игроки, тренеры и сотрудники клуба сдают кровь на городской станции переливания или поддерживают врачей.",
    defaultVenueHint: "Станция переливания крови",
    recommendedAidRub: 0,
    baseWeight: 4.6,
  },
  {
    id: "custom_community",
    title: "Своя инициатива для общества вне поля",
    shortTitle: "Своя инициатива",
    icon: "✍️",
    description: "Любая искренняя внеигровая работа клуба в городе или области: выезд в сельский спортзал, встреча с рабочими, помощь библиотеке.",
    defaultVenueHint: "Общественная площадка города",
    recommendedAidRub: 0,
    baseWeight: 4.3,
  },
];

export interface CommunityActivityParticipant {
  id: string;
  name: string;
  pos?: string;
}

export interface CommunityActivityRecord {
  id: string;
  teamId: string;
  season: string;
  categoryId: CommunityCategoryId;
  categoryTitle: string;
  icon: string;
  activityDate: string;
  weekdayIndex: number;
  weekdayLabel: string;
  weekdayShort: string;
  dayKind: "ordinary_weekday" | "weekend_off" | "matchday";
  dayKindLabel: string;
  dayMultiplier: number;
  venueName: string;
  description: string;
  participants: CommunityActivityParticipant[];
  includeCoach: boolean;
  coachName: string;
  aidRub: number;
  aidEur: number;
  deltaPoints: number;
  reactionText: string;
  evalSource: "ai" | "fallback";
  createdAt: string;
}

export interface ClubFanRatingRecord {
  teamId: string;
  fanPoints: number; // dynamic off-field Peoples Rating 10..100 (starts at 35)
  totalActions: number;
  weekdayActions: number;
  weekendOffActions: number;
  matchdayPrActions: number;
  orphanageAndHospitalActions: number;
  schoolAndYardActions: number;
  cityAndInclusiveActions: number;
  uniqueCategories: string[];
  playersParticipatedTotal: number;
  coachParticipatedCount: number;
  totalAidRub: number;
  recentLogs: Array<{
    at: string;
    activityDate?: string;
    weekdayLabel?: string;
    dayKind?: string;
    label: string;
    delta: number;
    categoryId?: string;
    venueName?: string;
    reactionText?: string;
    participantsCount?: number;
  }>;
  updatedAt: string;
}

export interface StadiumActivitiesServerContext {
  getDb: () => any;
  save: () => void;
  S: () => string;
  team: (id: string) => any;
  tn: (id: string) => string;
  teamLogo: (id: string) => string;
  fx: (id: string) => any;
  pubFx: (f: any, compact?: boolean) => any;
  isIntraSquad: (f: any) => boolean;
  isFinalMatch: (f: any) => boolean;
  realAt: (f: any) => Date;
  needClub: any;
  admin: any;
  fail: (res: Response, msg: string, status?: number) => void;
  uid: () => string;
  compName: (id: string) => string;
  isClubOwned: (id: string) => boolean;
  findStadiumForTeam: (t: any) => any;
  findStadiumById: (id: string) => any;
  resolveFixtureStadiumId: (f: any) => string | null;
  getMatchOfTheTourInfo: (f: any) => { isMatchOfTheTour: boolean; reason: string; manual: boolean | null };
  table: (comp: string, date?: string) => any[];
  getCurrentGameDate?: () => string;
  playersOfTeam?: (tid: string) => any[];
  hasLLM?: () => boolean;
  llmJSON?: (sys: string, user: string, opts?: any) => Promise<any>;
  aiCtxRun?: <T>(fn: () => Promise<T>) => Promise<T>;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function fmtNumRu(n: number): string {
  return Math.round(Number(n || 0)).toLocaleString("ru-RU");
}

export function fmtRub(n: number): string {
  const v = Math.round(Number(n || 0));
  return v < 0 ? `-${Math.abs(v).toLocaleString("ru-RU")} ₽` : `${v.toLocaleString("ru-RU")} ₽`;
}

export function rubToEur(rub: number): number {
  return Math.round(Number(rub || 0) / RUB_PER_EUR);
}

export function ensureStadiumActivitiesDb(db: any): void {
  if (!db) return;
  if (!db.stadiumMatchPlans || typeof db.stadiumMatchPlans !== "object" || Array.isArray(db.stadiumMatchPlans)) {
    db.stadiumMatchPlans = {};
  }
  if (!db.clubFanRatings || typeof db.clubFanRatings !== "object" || Array.isArray(db.clubFanRatings)) {
    db.clubFanRatings = {};
  }
  if (!Array.isArray(db.communityActivities)) {
    db.communityActivities = [];
  }
  if (!Array.isArray(db.budgetHistory)) db.budgetHistory = [];
  if (!Array.isArray(db.clubNotifications)) db.clubNotifications = [];
}

function seededRandFromStr(seed: string): number {
  const h = crypto.createHash("sha256").update(seed).digest();
  const num = h.readUInt32BE(0);
  return num / 4294967296;
}

export function getCompScaleFactor(comp?: string, homeComp?: string): number {
  const c = String(comp || homeComp || "rpl").toLowerCase();
  if (c === "rpl" || c === "supercup") return 1.0;
  if (c === "cup") return 0.72;
  if (c === "fnl") return 0.44;
  if (c === "2la_gold" || c === "2la_silver") return 0.25;
  return 0.16;
}

export function getDefaultTicketPriceRub(comp?: string, homeComp?: string): number {
  const c = String(comp || homeComp || "rpl").toLowerCase();
  if (c === "supercup") return 2000;
  if (c === "rpl") return 1400;
  if (c === "cup") return 800;
  if (c === "fnl") return 500;
  if (c === "2la_gold" || c === "2la_silver") return 300;
  if (c === "media" || c === "media_div2") return 500;
  return 250;
}

export function getActivityCostRub(item: ShowActivityCatalogItem | FanOutreachCatalogItem, comp?: string, homeComp?: string): number {
  if (!item.baseCostRub) return 0;
  const scale = getCompScaleFactor(comp, homeComp);
  return Math.round((item.baseCostRub * scale) / 1000) * 1000;
}

export function getFixtureEditLockInfo(ctx: StadiumActivitiesServerContext, f: any, nowMs = Date.now()) {
  if (!f || (f.status && f.status !== "scheduled")) {
    return { locked: true, reason: "Матч уже начался или завершён" };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(f.realDate || "").trim())) {
    return { locked: false, reason: "" };
  }
  const kickoffAt = ctx.realAt(f).getTime();
  const lockAt = kickoffAt - 10 * 60 * 1000;
  if (nowMs >= lockAt) {
    return { locked: true, reason: "До начала матча осталось менее 10 минут — правки билетов и шоу закрыты" };
  }
  return { locked: false, reason: "" };
}

export function resolveFixtureQuotaRule(
  ctx: StadiumActivitiesServerContext,
  f: any,
  _plan?: Partial<StadiumMatchPlanRecord> | null
): QuotaRuleResolution {
  const isNeutral = !!(f?.neutralField || ctx.isFinalMatch(f));
  const comp = String(f?.comp || "rpl").toLowerCase();

  if (isNeutral) {
    return {
      ruleCode: "neutral_50",
      ruleLabel: "Нейтральное поле / Финал: квота 50% на 50%",
      ruleExplanation: "На нейтральной арене сектора болельщиков делятся поровну между обеими командами.",
      compCategory: comp === "cup" ? "cup" : comp === "fnl" ? "fnl" : comp === "rpl" ? "rpl" : "other",
      homeQuotaOptions: [10],
      homeRequestedAwayQuotaPct: 50,
      awayPaymentGuarantee: false,
      effectiveAwayQuotaPct: 50,
      effectiveHomeQuotaPct: 50,
      awayQuotaLockedReason: "Финал / нейтральный стадион",
    };
  }

  if (comp === "rpl") {
    return {
      ruleCode: "rpl_fixed_7",
      ruleLabel: "РПЛ: фиксированная квота для гостей — 7%",
      ruleExplanation: "В Российской Премьер-Лиге квота гостевых болельщиков всегда составляет 7% от вместимости стадиона (93% — домашние трибуны).",
      compCategory: "rpl",
      homeQuotaOptions: [7],
      homeRequestedAwayQuotaPct: 7,
      awayPaymentGuarantee: false,
      effectiveAwayQuotaPct: 7,
      effectiveHomeQuotaPct: 93,
      awayQuotaLockedReason: "Регламент РПЛ (7%)",
    };
  }

  if (comp === "fnl" || comp === "cup") {
    const label =
      comp === "fnl"
        ? "ФНЛ: фиксированная квота для гостей — 10%"
        : "Кубок России: фиксированная квота для гостей — 10%";
    return {
      ruleCode: "mandatory_10",
      ruleLabel: label,
      ruleExplanation:
        "В первенстве ФНЛ и Кубке России гостевая квота всегда составляет 10% вместимости арены (90% — домашние трибуны).",
      compCategory: comp as "fnl" | "cup",
      homeQuotaOptions: [10],
      homeRequestedAwayQuotaPct: 10,
      awayPaymentGuarantee: false,
      effectiveAwayQuotaPct: 10,
      effectiveHomeQuotaPct: 90,
      awayQuotaLockedReason: comp === "fnl" ? "Регламент ФНЛ (10%)" : "Регламент Кубка России (10%)",
    };
  }

  return {
    ruleCode: "standard_10",
    ruleLabel: "Гостевая квота — 10%",
    ruleExplanation: "Стандартное распределение трибун: 10% мест выделяется гостевым болельщикам и 90% — домашним.",
    compCategory: "other",
    homeQuotaOptions: [10],
    homeRequestedAwayQuotaPct: 10,
    awayPaymentGuarantee: false,
    effectiveAwayQuotaPct: 10,
    effectiveHomeQuotaPct: 90,
    awayQuotaLockedReason: "Стандартная квота (10%)",
  };
}

export function resolveFixtureCapacity(ctx: StadiumActivitiesServerContext, f: any): number {
  const stId = ctx.resolveFixtureStadiumId(f);
  const stRec = stId ? ctx.findStadiumById(stId) : null;
  if (stRec?.capacity && Number(stRec.capacity) > 0) return Math.round(Number(stRec.capacity));
  const ht = f?.home ? ctx.team(f.home) : null;
  const hSt = ht ? ctx.findStadiumForTeam(ht) : null;
  if (hSt?.capacity && Number(hSt.capacity) > 0) return Math.round(Number(hSt.capacity));
  const c = String(f?.comp || ht?.comp || "rpl").toLowerCase();
  if (c === "rpl" || c === "supercup") return 22000;
  if (c === "fnl" || c === "cup") return 11000;
  return 4500;
}

const BASE_COMMUNITY_START = 35;

const WEEKDAY_NAMES_RU = ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"];
const WEEKDAY_SHORT_RU = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

function addDaysIso(iso: string, days: number): string {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days));
  return dt.toISOString().slice(0, 10);
}

export function classifyCommunityDate(ctx: StadiumActivitiesServerContext, teamId: string, rawDate: string) {
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(String(rawDate || "").trim())
    ? String(rawDate).trim()
    : (ctx.getCurrentGameDate ? ctx.getCurrentGameDate() : new Date().toISOString().slice(0, 10));
  const [yr, mo, dy] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(yr, mo - 1, dy));
  const weekdayIndex = dt.getUTCDay();
  const weekdayLabel = WEEKDAY_NAMES_RU[weekdayIndex] || "Будний день";
  const weekdayShort = WEEKDAY_SHORT_RU[weekdayIndex] || "—";
  const isWeekday = weekdayIndex >= 1 && weekdayIndex <= 5;

  const db = ctx.getDb();
  const matchOnDay = (db?.fixtures || []).find((f: any) => {
    if (!f || f.tech || ctx.isIntraSquad(f)) return false;
    if (f.home !== teamId && f.away !== teamId) return false;
    const gd = String(f.gameDate || f.date || "").slice(0, 10);
    const rd = String(f.realDate || "").slice(0, 10);
    return gd === iso || rd === iso;
  });

  const isClubMatchday = !!matchOnDay;
  let dayKind: "ordinary_weekday" | "weekend_off" | "matchday" = "ordinary_weekday";
  let dayKindLabel = "Обычный будний день вне поля";
  let dayMultiplier = 1.35;

  if (isClubMatchday) {
    dayKind = "matchday";
    dayKindLabel = "День матча клуба (околоматчевая активность)";
    dayMultiplier = 0.4;
  } else if (!isWeekday) {
    dayKind = "weekend_off";
    dayKindLabel = "Выходной день без матча";
    dayMultiplier = 0.95;
  }

  return {
    dateStr: iso,
    weekdayIndex,
    weekdayLabel,
    weekdayShort,
    isWeekday,
    isClubMatchday,
    matchLabel: matchOnDay ? `${ctx.tn(matchOnDay.home)} — ${ctx.tn(matchOnDay.away)}` : null,
    dayKind,
    dayKindLabel,
    dayMultiplier,
  };
}

export function ensureClubFanRating(ctx: StadiumActivitiesServerContext, teamId: string): ClubFanRatingRecord {
  const db = ctx.getDb();
  ensureStadiumActivitiesDb(db);
  const existing = db.clubFanRatings[teamId];
  const acts: CommunityActivityRecord[] = (db.communityActivities || [])
    .filter((a: any) => a && a.teamId === teamId)
    .sort((a: any, b: any) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));

  const rec: ClubFanRatingRecord = {
    teamId,
    fanPoints: BASE_COMMUNITY_START,
    totalActions: acts.length,
    weekdayActions: 0,
    weekendOffActions: 0,
    matchdayPrActions: 0,
    orphanageAndHospitalActions: 0,
    schoolAndYardActions: 0,
    cityAndInclusiveActions: 0,
    uniqueCategories: [],
    playersParticipatedTotal: 0,
    coachParticipatedCount: 0,
    totalAidRub: 0,
    recentLogs: [],
    updatedAt: existing?.updatedAt || new Date().toISOString(),
  };

  const catSet = new Set<string>();
  let earned = 0;
  for (const a of acts) {
    earned += Number(a.deltaPoints || 0);
    if (a.dayKind === "ordinary_weekday") rec.weekdayActions += 1;
    else if (a.dayKind === "weekend_off") rec.weekendOffActions += 1;
    else rec.matchdayPrActions += 1;

    if (a.categoryId === "orphanage_visit" || a.categoryId === "hospital_visit") {
      rec.orphanageAndHospitalActions += 1;
    } else if (a.categoryId === "school_lesson" || a.categoryId === "yard_clinic") {
      rec.schoolAndYardActions += 1;
    } else {
      rec.cityAndInclusiveActions += 1;
    }
    if (a.categoryId) catSet.add(a.categoryId);
    rec.playersParticipatedTotal += Array.isArray(a.participants) ? a.participants.length : 0;
    if (a.includeCoach) rec.coachParticipatedCount += 1;
    rec.totalAidRub += Math.max(0, Number(a.aidRub || 0));
  }

  rec.uniqueCategories = Array.from(catSet);
  rec.fanPoints = +clamp(BASE_COMMUNITY_START + earned, 10, 100).toFixed(1);
  rec.recentLogs = acts.slice(0, 20).map((a) => ({
    at: a.createdAt,
    activityDate: a.activityDate,
    weekdayLabel: a.weekdayLabel,
    dayKind: a.dayKind,
    label: `${a.icon} ${a.categoryTitle}${a.venueName ? ` — ${a.venueName}` : ""} (${a.weekdayShort}, ${a.activityDate})`,
    delta: +Number(a.deltaPoints || 0).toFixed(1),
    categoryId: a.categoryId,
    venueName: a.venueName,
    reactionText: a.reactionText,
    participantsCount: (a.participants?.length || 0) + (a.includeCoach ? 1 : 0),
  }));
  if (acts.length > 0 && acts[0]?.createdAt) {
    rec.updatedAt = acts[0].createdAt;
  }

  db.clubFanRatings[teamId] = rec;
  return rec;
}

export function getOrBuildDefaultPlan(
  ctx: StadiumActivitiesServerContext,
  f: any,
  opts?: { persist?: boolean; autoEnforceMot?: boolean }
): StadiumMatchPlanRecord {
  const db = ctx.getDb();
  ensureStadiumActivitiesDb(db);
  const existing: StadiumMatchPlanRecord | undefined = db.stadiumMatchPlans[f.id];
  const comp = String(f.comp || "rpl").toLowerCase();
  const hTeam = ctx.team(f.home);
  const aTeam = ctx.team(f.away);
  const hComp = String(hTeam?.comp || comp).toLowerCase();
  const defPrice = getDefaultTicketPriceRub(comp, hComp);

  let plan: StadiumMatchPlanRecord = existing
    ? {
        ...existing,
        showActivities: Array.isArray(existing.showActivities) ? existing.showActivities.slice() : [],
        homeOutreach: Array.isArray(existing.homeOutreach) ? existing.homeOutreach.slice() : [],
        awayOutreach: Array.isArray(existing.awayOutreach) ? existing.awayOutreach.slice() : [],
      }
    : {
        fixtureId: f.id,
        season: String(f.season || ctx.S()),
        comp,
        homeTeamId: f.home,
        awayTeamId: f.away,
        homeTicketPriceRub: defPrice,
        homeQuotaChoicePct: comp === "fnl" || comp === "cup" ? 10 : 7,
        showActivities: [],
        starArtistName: "",
        bannerText: "",
        homeOutreach: [],
        homeAppealText: "",
        homeConfiguredByClub: false,
        awayPaymentGuarantee: false,
        awayBuyoutPct: 0,
        awayResalePriceRub: defPrice,
        awayOutreach: [],
        awayAppealText: "",
        awayConfiguredByClub: false,
        autoActivatedMotShow: false,
        settled: false,
      };

  // For AI-managed (unowned) clubs, populate smart realistic pre-match stadium behavior before simulation/preview
  const hOwned = ctx.isClubOwned(f.home);
  const aOwned = ctx.isClubOwned(f.away);
  const motInfo = ctx.getMatchOfTheTourInfo(f);
  const dbRef = db;
  const isDerby = !!dbRef.derbies?.find(
    (d: any) => (d.a === f.home && d.b === f.away) || (d.a === f.away && d.b === f.home)
  );

  if (!plan.homeConfiguredByClub && !hOwned && !plan.settled) {
    const r = seededRandFromStr(`ai_home:${f.id}:${f.home}`);
    if (motInfo.isMatchOfTheTour || isDerby || ctx.isFinalMatch(f)) {
      if (!plan.showActivities.includes("banners_tifo")) plan.showActivities.push("banners_tifo");
      if (!plan.showActivities.includes("lights_pyro")) plan.showActivities.push("lights_pyro");
      if ((motInfo.isMatchOfTheTour || ctx.isFinalMatch(f)) && !plan.showActivities.includes("star_concert")) {
        plan.showActivities.push("star_concert");
        if (!plan.starArtistName) {
          plan.starArtistName = PRESET_ARTISTS[Math.floor(r * PRESET_ARTISTS.length)] || PRESET_ARTISTS[0];
        }
      }
      if (!plan.homeOutreach.includes("social_appeal")) plan.homeOutreach.push("social_appeal");
    } else if (r > 0.55) {
      if (!plan.showActivities.includes("banners_tifo")) plan.showActivities.push("banners_tifo");
      if (r > 0.78 && !plan.showActivities.includes("lights_pyro")) plan.showActivities.push("lights_pyro");
      if (!plan.homeOutreach.includes("social_appeal")) plan.homeOutreach.push("social_appeal");
    }
    if (!existing) {
      const priceFactor = r < 0.35 ? 0.9 : r > 0.75 ? 1.15 : 1.0;
      plan.homeTicketPriceRub = Math.max(150, Math.round((defPrice * priceFactor) / 50) * 50);
      plan.awayResalePriceRub = plan.homeTicketPriceRub;
    }
  }

  if (!plan.awayConfiguredByClub && !aOwned && !plan.settled && (isDerby || motInfo.isMatchOfTheTour || ctx.isFinalMatch(f))) {
    const rAway = seededRandFromStr(`ai_away:${f.id}:${f.away}`);
    if (rAway > 0.4 && plan.awayBuyoutPct === 0) {
      plan.awayBuyoutPct = 100;
      plan.awayPaymentGuarantee = false;
      plan.awayResalePriceRub = Math.round((plan.homeTicketPriceRub * 0.5) / 50) * 50;
      if (!plan.awayOutreach.includes("fan_buses")) plan.awayOutreach.push("fan_buses");
    }
  }

  // Enforce fixed league quotas
  plan.homeQuotaChoicePct = comp === "rpl" ? 7 : 10;
  plan.awayPaymentGuarantee = false;

  // Mandatory "Матч тура" activities rule!
  // If Match of the Tour is about to run/settle and home club has < 2 activities, auto-launch the league Match-of-the-Tour package
  if (opts?.autoEnforceMot && motInfo.isMatchOfTheTour) {
    const currentActCount = plan.showActivities.length + (plan.homeOutreach.length > 0 ? 1 : 0);
    if (plan.showActivities.length < 2 || currentActCount < 2) {
      if (!plan.showActivities.includes("banners_tifo")) plan.showActivities.push("banners_tifo");
      if (!plan.showActivities.includes("lights_pyro")) plan.showActivities.push("lights_pyro");
      if ((comp === "rpl" || comp === "cup" || comp === "supercup") && !plan.showActivities.includes("star_concert")) {
        plan.showActivities.push("star_concert");
        if (!plan.starArtistName) {
          const rMot = seededRandFromStr(`mot_artist:${f.id}`);
          plan.starArtistName = PRESET_ARTISTS[Math.floor(rMot * PRESET_ARTISTS.length)] || PRESET_ARTISTS[0];
        }
      }
      if (!plan.homeOutreach.includes("social_appeal")) {
        plan.homeOutreach.push("social_appeal");
      }
      plan.autoActivatedMotShow = true;
    }
  }

  // Clamp realistic average ticket price 100..5000 RUB and resale price <= homeTicketPriceRub
  plan.homeTicketPriceRub = clamp(Math.round(Number(plan.homeTicketPriceRub || defPrice)), 100, 5000);
  if (plan.awayBuyoutPct > 0) {
    plan.awayResalePriceRub = clamp(Math.round(Number(plan.awayResalePriceRub ?? plan.homeTicketPriceRub)), 0, plan.homeTicketPriceRub);
  } else {
    plan.awayResalePriceRub = plan.homeTicketPriceRub;
  }

  if (opts?.persist) {
    db.stadiumMatchPlans[f.id] = plan;
  }
  return plan;
}

export function computePreMatchPlanCosts(
  ctx: StadiumActivitiesServerContext,
  f: any,
  planInput?: StadiumMatchPlanRecord | null
) {
  const plan = planInput || getOrBuildDefaultPlan(ctx, f);
  const comp = String(f?.comp || "rpl").toLowerCase();
  const hTeam = ctx.team(f.home);
  const aTeam = ctx.team(f.away);
  const hComp = String(hTeam?.comp || comp).toLowerCase();
  const aComp = String(aTeam?.comp || comp).toLowerCase();
  const capacity = resolveFixtureCapacity(ctx, f);
  const quotaRule = resolveFixtureQuotaRule(ctx, f, plan);
  const motInfo = ctx.getMatchOfTheTourInfo(f);
  const isNeutral = !!(f?.neutralField || ctx.isFinalMatch(f));

  const awayQuotaSeats = isNeutral
    ? Math.floor(capacity * 0.5)
    : Math.max(40, Math.round(capacity * (quotaRule.effectiveAwayQuotaPct / 100)));
  const homeQuotaSeats = Math.max(100, capacity - awayQuotaSeats);

  const fairAnchor = getDefaultTicketPriceRub(comp, hComp);
  const price = Math.max(50, Math.round(Number(plan.homeTicketPriceRub || fairAnchor)));
  const priceRatio = price / Math.max(100, fairAnchor);

  let priceFairnessLabel = "Рыночная цена";
  if (priceRatio <= 0.65) priceFairnessLabel = "Очень доступная цена";
  else if (priceRatio <= 0.9) priceFairnessLabel = "Дружелюбная цена";
  else if (priceRatio <= 1.2) priceFairnessLabel = "Стандартная цена";
  else if (priceRatio <= 1.65) priceFairnessLabel = "Повышенная цена";
  else priceFairnessLabel = "Завышенная цена";

  let homeShowCostRub = 0;
  for (const actId of plan.showActivities || []) {
    const item = SHOW_ACTIVITY_CATALOG.find((x) => x.id === actId);
    if (item) homeShowCostRub += getActivityCostRub(item, comp, hComp);
  }
  let homeOutreachCostRub = 0;
  for (const oId of plan.homeOutreach || []) {
    const item = FAN_OUTREACH_CATALOG.find((x) => x.id === oId);
    if (item) homeOutreachCostRub += getActivityCostRub(item, comp, hComp);
  }
  let awayOutreachCostRub = 0;
  for (const oId of plan.awayOutreach || []) {
    const item = FAN_OUTREACH_CATALOG.find((x) => x.id === oId);
    if (item) awayOutreachCostRub += getActivityCostRub(item, comp, aComp);
  }

  const awayBuyoutPct = clamp(Math.round(Number(plan.awayBuyoutPct || 0)), 0, 100);
  const awayBoughtSeats = Math.round(awayQuotaSeats * (awayBuyoutPct / 100));
  const awayResale = awayBoughtSeats > 0 ? clamp(Math.round(Number(plan.awayResalePriceRub ?? price)), 0, price) : price;
  const awayBuyoutGrossRub = awayBoughtSeats * price;

  const activeShowCount = (plan.showActivities || []).length;
  const motCompliant = !motInfo.isMatchOfTheTour || (activeShowCount >= 2 || (activeShowCount >= 1 && (plan.homeOutreach?.length || 0) >= 1));
  const motMissingCount = motInfo.isMatchOfTheTour ? Math.max(0, 2 - activeShowCount) : 0;

  return {
    capacity,
    homeQuotaSeats,
    awayQuotaSeats,
    homeTicketPriceRub: price,
    fairAnchorRub: fairAnchor,
    awayResalePriceRub: awayResale,
    awayBuyoutPct,
    awayBoughtSeats,
    homeShowCostRub,
    homeOutreachCostRub,
    awayBuyoutGrossRub,
    awayOutreachCostRub,
    showCount: activeShowCount,
    outreachCountHome: (plan.homeOutreach || []).length,
    outreachCountAway: (plan.awayOutreach || []).length,
    isMatchOfTheTour: motInfo.isMatchOfTheTour,
    motCompliant,
    motMissingCount,
    priceFairnessLabel,
    quotaRule,
  };
}

export function previewMatchdayAttendance(
  ctx: StadiumActivitiesServerContext,
  f: any,
  planInput?: StadiumMatchPlanRecord | null
): MatchdayAttendanceForecast {
  const plan = planInput || getOrBuildDefaultPlan(ctx, f);
  const base = computePreMatchPlanCosts(ctx, f, plan);
  const evalRec = plan.aiEval || null;

  // Before simulation, return clean known parameters (no deterministic +% predictions).
  // Once AI evaluates the match (or during offline fallback settlement), exact turnout flows in.
  const homeFans = evalRec ? evalRec.homeFans : 0;
  const awayFans = evalRec ? evalRec.awayFans : 0;
  const totalAttendance = evalRec ? evalRec.totalAttendance : 0;
  const fillPct = base.capacity > 0 ? Math.min(100, Math.round((totalAttendance / base.capacity) * 100)) : 0;

  const awayBoughtSoldSeats = Math.min(awayFans, base.awayBoughtSeats);
  const awayDirectSoldSeats = Math.max(0, awayFans - base.awayBoughtSeats);
  const homeGateRevenueRub =
    homeFans * base.homeTicketPriceRub +
    base.awayBoughtSeats * base.homeTicketPriceRub +
    awayDirectSoldSeats * base.homeTicketPriceRub;

  const homeNetRub = homeGateRevenueRub - base.homeShowCostRub - base.homeOutreachCostRub;
  const awayResaleRecoupRub = awayBoughtSoldSeats * base.awayResalePriceRub;
  const awayNetRub = awayResaleRecoupRub - base.awayBuyoutGrossRub - base.awayOutreachCostRub;

  return {
    capacity: base.capacity,
    homeQuotaSeats: base.homeQuotaSeats,
    awayQuotaSeats: base.awayQuotaSeats,
    homeFans,
    awayFans,
    totalAttendance,
    fillPct,
    homeTicketPriceRub: base.homeTicketPriceRub,
    awayResalePriceRub: base.awayResalePriceRub,
    awayBuyoutPct: base.awayBuyoutPct,
    awayBoughtSeats: base.awayBoughtSeats,
    awayBoughtSoldSeats,
    awayDirectSoldSeats,
    homeGateRevenueRub,
    homeShowCostRub: base.homeShowCostRub,
    homeOutreachCostRub: base.homeOutreachCostRub,
    homeNetRub,
    homeNetEur: rubToEur(homeNetRub),
    awayBuyoutGrossRub: base.awayBuyoutGrossRub,
    awayResaleRecoupRub,
    awayOutreachCostRub: base.awayOutreachCostRub,
    awayNetRub,
    awayNetEur: rubToEur(awayNetRub),
    showCount: base.showCount,
    outreachCountHome: base.outreachCountHome,
    outreachCountAway: base.outreachCountAway,
    isMatchOfTheTour: base.isMatchOfTheTour,
    motCompliant: base.motCompliant,
    motMissingCount: base.motMissingCount,
    homeSupportScore: 0,
    awaySupportScore: 0,
    atmosphereLabel: evalRec?.atmosphereSummary || "Посещаемость и атмосферу определит симуляция матча",
    priceFairnessLabel: base.priceFairnessLabel,
    quotaRule: base.quotaRule,
  };
}

function buildOrganicOfflineAttendanceFallback(
  ctx: StadiumActivitiesServerContext,
  f: any,
  plan: StadiumMatchPlanRecord
): StadiumAiEvalRecord {
  const base = computePreMatchPlanCosts(ctx, f, plan);
  const db = ctx.getDb();
  const comp = String(f?.comp || "rpl").toLowerCase();
  const dv = db.derbies?.find(
    (d: any) => (d.a === f.home && d.b === f.away) || (d.a === f.away && d.b === f.home)
  );
  const isDerby = !!(dv && !dv.principled);
  const rH = seededRandFromStr(`fb_att_h:${f.id}:${Date.now()}`);
  const rA = seededRandFromStr(`fb_att_a:${f.id}:${Date.now()}`);
  const compBase = comp === "supercup" ? 0.8 : comp === "rpl" ? 0.56 : comp === "cup" ? 0.5 : comp === "fnl" ? 0.42 : 0.36;
  const occasion = (base.isMatchOfTheTour ? 0.14 : 0) + (isDerby ? 0.14 : 0) + (ctx.isFinalMatch(f) ? 0.2 : 0);
  const homeFans = clamp(Math.round(base.homeQuotaSeats * clamp(compBase + occasion + (rH - 0.5) * 0.22, 0.22, 0.96)), Math.min(80, base.homeQuotaSeats), base.homeQuotaSeats);
  const awayFans = clamp(Math.round(base.awayQuotaSeats * clamp(compBase * 0.8 + occasion + (rA - 0.5) * 0.26, 0.12, 0.98)), Math.min(15, base.awayQuotaSeats), base.awayQuotaSeats);
  const totalAttendance = homeFans + awayFans;
  const fillPct = base.capacity > 0 ? Math.round((totalAttendance / base.capacity) * 100) : 0;
  return {
    totalAttendance,
    awayFans,
    homeFans,
    atmosphereSummary: fillPct >= 80
      ? "Живой полный стадион и плотная шумовая поддержка обеих сторон"
      : fillPct >= 52
        ? "Хорошая рабочая футбольная атмосфера на трибунах"
        : "Спокойные трибуны, отчётливо слышны подсказки с бровки",
    source: "fallback",
    evaluatedAt: new Date().toISOString(),
  };
}

export function saveFixtureStadiumAiEvalFromMatch(
  ctx: StadiumActivitiesServerContext,
  f: any,
  rawEval: any
): StadiumAiEvalRecord | null {
  if (!f || ctx.isIntraSquad(f) || !rawEval || typeof rawEval !== "object") return null;
  const db = ctx.getDb();
  ensureStadiumActivitiesDb(db);
  const plan = getOrBuildDefaultPlan(ctx, f, { persist: true, autoEnforceMot: true });
  const base = computePreMatchPlanCosts(ctx, f, plan);

  const rawTotal = Number(rawEval.totalAttendance ?? rawEval.total_attendance ?? rawEval.attendance);
  const rawAway = Number(rawEval.awayFans ?? rawEval.away_fans ?? rawEval.awayAttendance);
  if (!Number.isFinite(rawTotal) || rawTotal <= 0) return null;

  const clampedTotal = clamp(Math.round(rawTotal), 0, base.capacity);
  const awayFans = Number.isFinite(rawAway) && rawAway >= 0
    ? clamp(Math.round(rawAway), 0, Math.min(base.awayQuotaSeats, clampedTotal))
    : clamp(Math.round(Math.min(base.awayQuotaSeats, clampedTotal * 0.06)), 0, Math.min(base.awayQuotaSeats, clampedTotal));
  const homeFans = clamp(clampedTotal - awayFans, 0, base.homeQuotaSeats);
  const totalAttendance = homeFans + awayFans;

  const cleanText = (v: any, maxLen = 240) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, maxLen);
  const rawHDelta = Number(rawEval.homeFanDelta ?? rawEval.home_fan_delta);
  const rawADelta = Number(rawEval.awayFanDelta ?? rawEval.away_fan_delta);

  const rec: StadiumAiEvalRecord = {
    totalAttendance,
    awayFans,
    homeFans,
    atmosphereSummary: cleanText(rawEval.atmosphereSummary ?? rawEval.atmosphere_summary ?? rawEval.atmosphere, 260) || "Живая атмосфера матча на трибунах",
    homeCrowdNote: cleanText(rawEval.homeCrowdNote ?? rawEval.home_crowd_note, 180) || undefined,
    awayCrowdNote: cleanText(rawEval.awayCrowdNote ?? rawEval.away_crowd_note, 180) || undefined,
    homeFanDelta: Number.isFinite(rawHDelta) ? +clamp(rawHDelta, -3.5, 4.5).toFixed(1) : null,
    awayFanDelta: Number.isFinite(rawADelta) ? +clamp(rawADelta, -2.5, 4.0).toFixed(1) : null,
    source: "ai",
    evaluatedAt: new Date().toISOString(),
  };

  plan.aiEval = rec;
  db.stadiumMatchPlans[f.id] = plan;
  return rec;
}

export function buildStadiumMatchImpact(ctx: StadiumActivitiesServerContext, f: any) {
  if (!f || ctx.isIntraSquad(f)) return null;
  const plan = getOrBuildDefaultPlan(ctx, f, { persist: true, autoEnforceMot: true });
  const base = computePreMatchPlanCosts(ctx, f, plan);
  const db = ctx.getDb();
  const showItems = (plan.showActivities || [])
    .map((id) => SHOW_ACTIVITY_CATALOG.find((x) => x.id === id))
    .filter(Boolean) as ShowActivityCatalogItem[];

  const showParts: string[] = [];
  for (const item of showItems) {
    if (item.id === "star_concert") {
      const art = (plan.starArtistName || "").trim() || "приглашённый хэдлайнер";
      showParts.push(`выступление звезды перед матчем (${art})`);
    } else if (item.id === "banners_tifo") {
      const bt = (plan.bannerText || "").trim();
      showParts.push(bt ? `баннеры и плакаты на трибунах («${bt}»)` : "большие баннеры, плакаты и перформанс на трибунах");
    } else if (item.id === "lights_pyro") {
      showParts.push("горят огни, лазерное и световое шоу перед стартовым свистком");
    } else {
      showParts.push(item.shortTitle.toLowerCase());
    }
  }

  const homeOutreachItems = (plan.homeOutreach || [])
    .map((id) => FAN_OUTREACH_CATALOG.find((x) => x.id === id))
    .filter(Boolean) as FanOutreachCatalogItem[];
  const awayOutreachItems = (plan.awayOutreach || [])
    .map((id) => FAN_OUTREACH_CATALOG.find((x) => x.id === id))
    .filter(Boolean) as FanOutreachCatalogItem[];

  const stId = ctx.resolveFixtureStadiumId(f);
  const stRec = stId ? ctx.findStadiumById(stId) : null;
  const arenaName = stRec?.name || f.stadium || ctx.team(f.home)?.stadium || "Стадион";
  const roofLabel = String(stRec?.roof || "").trim();
  const dv = db.derbies?.find(
    (d: any) => (d.a === f.home && d.b === f.away) || (d.a === f.away && d.b === f.home)
  );
  const aiEval = plan.aiEval || null;

  return {
    arenaName,
    roofLabel,
    capacity: base.capacity,
    homeQuotaSeats: base.homeQuotaSeats,
    awayQuotaSeats: base.awayQuotaSeats,
    effectiveHomeQuotaPct: base.quotaRule.effectiveHomeQuotaPct,
    effectiveAwayQuotaPct: base.quotaRule.effectiveAwayQuotaPct,
    quotaLabel: base.quotaRule.ruleLabel,
    homeTicketPriceRub: base.homeTicketPriceRub,
    fairAnchorRub: base.fairAnchorRub,
    priceFairnessLabel: base.priceFairnessLabel,
    awayBuyoutPct: base.awayBuyoutPct,
    awayBoughtSeats: base.awayBoughtSeats,
    awayResalePriceRub: base.awayResalePriceRub,
    showHighlights: showParts.join("; "),
    showItems: showItems.map((x) => ({ id: x.id, title: x.shortTitle, icon: x.icon })),
    starArtistName: (plan.starArtistName || "").trim(),
    bannerText: (plan.bannerText || "").trim(),
    homeOutreachLabels: homeOutreachItems.map((x) => x.shortTitle),
    awayOutreachLabels: awayOutreachItems.map((x) => x.shortTitle),
    homeAppealText: (plan.homeAppealText || "").trim(),
    awayAppealText: (plan.awayAppealText || "").trim(),
    isMatchOfTheTour: base.isMatchOfTheTour,
    motCompliant: base.motCompliant,
    isDerby: !!(dv && !dv.principled),
    isRivalry: !!(dv && dv.principled),
    autoActivatedMotShow: !!plan.autoActivatedMotShow,
    // Present only after Part 1 / match AI evaluation has run:
    aiEval,
    totalAttendance: aiEval?.totalAttendance ?? null,
    homeFans: aiEval?.homeFans ?? null,
    awayFans: aiEval?.awayFans ?? null,
    fillPct: aiEval && base.capacity > 0 ? Math.min(100, Math.round((aiEval.totalAttendance / base.capacity) * 100)) : null,
    atmosphereLabel: aiEval?.atmosphereSummary ?? null,
  };
}

export function settleMatchdayStadium(
  ctx: StadiumActivitiesServerContext,
  f: any,
  m?: any
): SettledAttendanceSummary | null {
  if (!f || ctx.isIntraSquad(f) || f.tech) return null;
  const db = ctx.getDb();
  ensureStadiumActivitiesDb(db);
  const existingPlan: StadiumMatchPlanRecord | undefined = db.stadiumMatchPlans[f.id];
  if (existingPlan?.settled && existingPlan.settlement) {
    if (!f.attendance) f.attendance = existingPlan.settlement;
    return existingPlan.settlement;
  }

  const plan = getOrBuildDefaultPlan(ctx, f, { persist: true, autoEnforceMot: true });
  const base = computePreMatchPlanCosts(ctx, f, plan);

  // Pull AI evaluation from match ctx or saved plan; fall back organically only when offline
  if (!plan.aiEval && m?.ctx?.stadiumAiEval) {
    saveFixtureStadiumAiEvalFromMatch(ctx, f, m.ctx.stadiumAiEval);
  }
  const evalRec: StadiumAiEvalRecord = plan.aiEval || buildOrganicOfflineAttendanceFallback(ctx, f, plan);
  plan.aiEval = evalRec;

  const homeFans = clamp(evalRec.homeFans, 0, base.homeQuotaSeats);
  const awayFans = clamp(evalRec.awayFans, 0, base.awayQuotaSeats);
  const totalAttendance = homeFans + awayFans;
  const fillPct = base.capacity > 0 ? Math.min(100, Math.round((totalAttendance / base.capacity) * 100)) : 0;

  const awayBoughtSoldSeats = Math.min(awayFans, base.awayBoughtSeats);
  const awayDirectSoldSeats = Math.max(0, awayFans - base.awayBoughtSeats);
  const homeGateRevenueRub =
    homeFans * base.homeTicketPriceRub +
    base.awayBoughtSeats * base.homeTicketPriceRub +
    awayDirectSoldSeats * base.homeTicketPriceRub;
  const homeNetRub = homeGateRevenueRub - base.homeShowCostRub - base.homeOutreachCostRub;
  const awayResaleRecoupRub = awayBoughtSoldSeats * base.awayResalePriceRub;
  const awayNetRub = awayResaleRecoupRub - base.awayBuyoutGrossRub - base.awayOutreachCostRub;

  const showItems = (plan.showActivities || [])
    .map((id) => SHOW_ACTIVITY_CATALOG.find((x) => x.id === id))
    .filter(Boolean) as ShowActivityCatalogItem[];

  const showParts: string[] = [];
  for (const item of showItems) {
    if (item.id === "star_concert") {
      showParts.push((plan.starArtistName || "").trim() ? `🎤 ${plan.starArtistName.trim()}` : "🎤 Выступление звезды");
    } else if (item.id === "lights_pyro") {
      showParts.push("🎆 Огни и световое шоу");
    } else if (item.id === "banners_tifo") {
      showParts.push((plan.bannerText || "").trim() ? `🚩 Плакаты «${plan.bannerText.trim()}»` : "🚩 Плакаты и баннеры");
    } else {
      showParts.push(`${item.icon} ${item.shortTitle}`);
    }
  }
  const showHighlights = showParts.join(" · ");

  // Update stadium attendance record if broken
  let recordBroken = false;
  const stId = ctx.resolveFixtureStadiumId(f);
  const stRec = stId ? ctx.findStadiumById(stId) : null;
  if (stRec && totalAttendance > Number(stRec.recordAttendance || 0)) {
    stRec.recordAttendance = totalAttendance;
    recordBroken = true;
  }

  const settledAt = new Date().toISOString();
  const settlement: SettledAttendanceSummary = {
    capacity: base.capacity,
    homeQuotaSeats: base.homeQuotaSeats,
    awayQuotaSeats: base.awayQuotaSeats,
    homeFans,
    awayFans,
    totalAttendance,
    fillPct,
    homeTicketPriceRub: base.homeTicketPriceRub,
    awayResalePriceRub: base.awayResalePriceRub,
    awayBuyoutPct: base.awayBuyoutPct,
    awayBoughtSeats: base.awayBoughtSeats,
    awayBoughtSoldSeats,
    awayDirectSoldSeats,
    homeGateRevenueRub,
    homeShowCostRub: base.homeShowCostRub,
    homeOutreachCostRub: base.homeOutreachCostRub,
    homeNetRub,
    homeNetEur: rubToEur(homeNetRub),
    awayBuyoutGrossRub: base.awayBuyoutGrossRub,
    awayResaleRecoupRub,
    awayOutreachCostRub: base.awayOutreachCostRub,
    awayNetRub,
    awayNetEur: rubToEur(awayNetRub),
    showCount: base.showCount,
    outreachCountHome: base.outreachCountHome,
    outreachCountAway: base.outreachCountAway,
    isMatchOfTheTour: base.isMatchOfTheTour,
    motCompliant: base.motCompliant,
    motMissingCount: base.motMissingCount,
    homeSupportScore: 0,
    awaySupportScore: 0,
    atmosphereLabel: evalRec.atmosphereSummary,
    priceFairnessLabel: base.priceFairnessLabel,
    quotaRule: base.quotaRule,
    showHighlights,
    showItems: showItems.map((x) => ({ id: x.id, title: x.shortTitle, icon: x.icon })),
    homeAppealText: (plan.homeAppealText || "").trim(),
    awayAppealText: (plan.awayAppealText || "").trim(),
    starArtistName: (plan.starArtistName || "").trim(),
    bannerText: (plan.bannerText || "").trim(),
    settledAt,
    recordBroken,
  };

  plan.settled = true;
  plan.settledAt = settledAt;
  plan.settlement = settlement;
  db.stadiumMatchPlans[f.id] = plan;

  f.attendance = {
    total: settlement.totalAttendance,
    capacity: settlement.capacity,
    pct: settlement.fillPct,
    homeFans: settlement.homeFans,
    awayFans: settlement.awayFans,
    ticketPriceRub: settlement.homeTicketPriceRub,
    awayResalePriceRub: settlement.awayResalePriceRub,
    awayQuotaPct: settlement.quotaRule.effectiveAwayQuotaPct,
    awayBuyoutPct: settlement.awayBuyoutPct,
    showHighlights: settlement.showHighlights,
    showItems: settlement.showItems,
    atmosphereLabel: settlement.atmosphereLabel,
    homeCrowdNote: evalRec.homeCrowdNote || "",
    awayCrowdNote: evalRec.awayCrowdNote || "",
    evalSource: evalRec.source,
    isMatchOfTheTour: settlement.isMatchOfTheTour,
    recordBroken,
  };
  if (m && typeof m === "object") {
    m.attendance = f.attendance;
  }

  // Settle club budgets (EUR conversion at 105 RUB = 1 EUR)
  const hTeam = ctx.team(f.home);
  const aTeam = ctx.team(f.away);
  const hName = ctx.tn(f.home);
  const aName = ctx.tn(f.away);

  if (hTeam) {
    const oldH = Math.round(Number(hTeam.budget || 0));
    const deltaH = settlement.homeNetEur;
    const newH = oldH + deltaH;
    hTeam.budget = newH;
    const matchDateStr = String(f.realDate || f.date || settledAt.slice(0, 10));
    db.budgetHistory.push({
      id: ctx.uid(),
      teamId: hTeam.id,
      type: "stadium_matchday",
      typeLabel: "Билеты и шоу на стадионе",
      amount: deltaH,
      oldBudget: oldH,
      newBudget: newH,
      description: `Матч ${hName} — ${aName}: ${fmtNumRu(settlement.totalAttendance)} зрит. (${settlement.fillPct}%), выручка ${fmtRub(settlement.homeGateRevenueRub)}${settlement.homeShowCostRub + settlement.homeOutreachCostRub > 0 ? `, шоу/акции −${fmtRub(settlement.homeShowCostRub + settlement.homeOutreachCostRub)}` : ""}`,
      date: matchDateStr,
      timestamp: settledAt,
      season: String(f.season || ctx.S()),
    });
  }

  if (aTeam && (settlement.awayBoughtSeats > 0 || settlement.awayOutreachCostRub > 0)) {
    const oldA = Math.round(Number(aTeam.budget || 0));
    const deltaA = settlement.awayNetEur;
    const newA = oldA + deltaA;
    aTeam.budget = newA;
    const matchDateStr = String(f.realDate || f.date || settledAt.slice(0, 10));
    db.budgetHistory.push({
      id: ctx.uid(),
      teamId: aTeam.id,
      type: "stadium_away_tickets",
      typeLabel: "Выкуп гостевых билетов",
      amount: deltaA,
      oldBudget: oldA,
      newBudget: newA,
      description: `Выезд ${hName} — ${aName}: гостевых бол. ${fmtNumRu(settlement.awayFans)}, выкуп ${fmtNumRu(settlement.awayBoughtSeats)} билетов (${fmtRub(settlement.awayBuyoutGrossRub)}), продажа фанатам по ${fmtRub(settlement.awayResalePriceRub)}`,
      date: matchDateStr,
      timestamp: settledAt,
      season: String(f.season || ctx.S()),
    });
  }

  // NOTE: "Народный рейтинг" is NOT affected by matchday spectator attendance, ticket prices, or stadium shows.
  // Matchday settlement only updates stadium attendance, club ticket revenue, and stadium records.
  return settlement;
}

export function getClubFanRatingSummary(ctx: StadiumActivitiesServerContext, teamId: string) {
  const board = getPeoplesRatingLeaderboard(ctx);
  const idx = board.findIndex((x: any) => x.teamId === teamId);
  const row = idx >= 0 ? board[idx] : null;
  const rec = ensureClubFanRating(ctx, teamId);
  return {
    rank: idx >= 0 ? idx + 1 : null,
    totalClubs: board.length,
    score: row?.score ?? Math.round(rec.fanPoints),
    pillars: row?.pillars || {
      weekdayWork: 0,
      socialCare: 0,
      playerPresence: 0,
      cityImpact: 0,
    },
    stats: row?.stats || {
      totalActions: rec.totalActions,
      weekdayActions: rec.weekdayActions,
      weekendOffActions: rec.weekendOffActions,
      matchdayPrActions: rec.matchdayPrActions,
      orphanageAndHospitalActions: rec.orphanageAndHospitalActions,
      schoolAndYardActions: rec.schoolAndYardActions,
      cityAndInclusiveActions: rec.cityAndInclusiveActions,
      uniqueCategoriesCount: rec.uniqueCategories.length,
      playersParticipatedTotal: rec.playersParticipatedTotal,
      coachParticipatedCount: rec.coachParticipatedCount,
      totalAidRub: rec.totalAidRub,
      lastActivity: null,
    },
    recentLogs: (rec.recentLogs || []).slice(0, 10),
  };
}

export function getPeoplesRatingLeaderboard(ctx: StadiumActivitiesServerContext) {
  const db = ctx.getDb();
  ensureStadiumActivitiesDb(db);
  const compMap = new Map<string, string>((db.comps || []).map((c: any) => [c.id, c.name]));

  const rows = (db.teams || [])
    .filter((t: any) => t && t.id && t.comp !== "national" && t.comp !== "national_u21" && t.comp !== "europe")
    .map((t: any) => {
      const rec = ensureClubFanRating(ctx, t.id);
      const acts: CommunityActivityRecord[] = (db.communityActivities || [])
        .filter((a: any) => a && a.teamId === t.id)
        .sort((a: any, b: any) => String(b.activityDate || "").localeCompare(String(a.activityDate || "")) || String(b.createdAt || "").localeCompare(String(a.createdAt || "")));

      // 4 pillars computed strictly from off-field community work (0..100 scale)
      const weekdayWork = Math.min(
        35,
        Math.round(rec.weekdayActions * 6.5 + rec.weekendOffActions * 3.5 + rec.matchdayPrActions * 1.0)
      );
      const socialCare = Math.min(
        30,
        Math.round(
          rec.uniqueCategories.length * 4.2 +
            rec.orphanageAndHospitalActions * 4.5 +
            (rec.schoolAndYardActions + rec.cityAndInclusiveActions) * 2.5
        )
      );
      const playerPresence = Math.min(
        20,
        Math.round(rec.playersParticipatedTotal * 1.4 + rec.coachParticipatedCount * 3.5)
      );
      const cityImpact = Math.min(
        15,
        Math.round(Math.min(10, rec.totalActions * 1.8) + Math.min(5, rec.totalAidRub / 80_000))
      );

      const pillarTotal = weekdayWork + socialCare + playerPresence + cityImpact;
      const combinedScore =
        rec.totalActions === 0
          ? BASE_COMMUNITY_START
          : clamp(Math.round(rec.fanPoints * 0.6 + (BASE_COMMUNITY_START + pillarTotal * 0.65) * 0.4), 10, 100);

      const st = ctx.findStadiumForTeam(t);
      const lastAct = acts[0] || null;

      return {
        teamId: t.id,
        teamName: t.name,
        city: t.city || st?.city || "",
        logo: ctx.teamLogo(t.id),
        comp: t.comp,
        compName: compMap.get(t.comp) || t.comp || "",
        stadiumName: st?.name || t.stadium || "",
        hasOwner: ctx.isClubOwned(t.id),
        score: combinedScore,
        fanPoints: +Number(rec.fanPoints || BASE_COMMUNITY_START).toFixed(1),
        pillars: {
          weekdayWork,
          socialCare,
          playerPresence,
          cityImpact,
        },
        stats: {
          totalActions: rec.totalActions,
          weekdayActions: rec.weekdayActions,
          weekendOffActions: rec.weekendOffActions,
          matchdayPrActions: rec.matchdayPrActions,
          orphanageAndHospitalActions: rec.orphanageAndHospitalActions,
          schoolAndYardActions: rec.schoolAndYardActions,
          cityAndInclusiveActions: rec.cityAndInclusiveActions,
          uniqueCategoriesCount: rec.uniqueCategories.length,
          playersParticipatedTotal: rec.playersParticipatedTotal,
          coachParticipatedCount: rec.coachParticipatedCount,
          totalAidRub: rec.totalAidRub,
          lastActivity: lastAct
            ? {
                id: lastAct.id,
                icon: lastAct.icon,
                categoryTitle: lastAct.categoryTitle,
                venueName: lastAct.venueName,
                activityDate: lastAct.activityDate,
                weekdayShort: lastAct.weekdayShort,
                weekdayLabel: lastAct.weekdayLabel,
                dayKind: lastAct.dayKind,
                dayKindLabel: lastAct.dayKindLabel,
                participantsCount: (lastAct.participants?.length || 0) + (lastAct.includeCoach ? 1 : 0),
                deltaPoints: lastAct.deltaPoints,
                reactionText: lastAct.reactionText,
              }
            : null,
        },
        recentLogs: (rec.recentLogs || []).slice(0, 6),
      };
    });

  rows.sort(
    (a: any, b: any) =>
      b.score - a.score ||
      b.stats.weekdayActions - a.stats.weekdayActions ||
      b.stats.totalActions - a.stats.totalActions ||
      b.fanPoints - a.fanPoints ||
      a.teamName.localeCompare(b.teamName, "ru")
  );
  return rows;
}

export function getClubMatchdayHub(ctx: StadiumActivitiesServerContext, teamId: string) {
  const db = ctx.getDb();
  ensureStadiumActivitiesDb(db);
  const curSeason = ctx.S();
  const teamObj = ctx.team(teamId);
  if (!teamObj) return null;

  const upcoming = (db.fixtures || [])
    .filter(
      (f: any) =>
        f &&
        f.status === "scheduled" &&
        !ctx.isIntraSquad(f) &&
        (f.home === teamId || f.away === teamId) &&
        (!f.season || f.season === curSeason)
    )
    .sort((a: any, b: any) => ctx.realAt(a).getTime() - ctx.realAt(b).getTime())
    .slice(0, 14)
    .map((f: any) => {
      const role: "home" | "away" = f.home === teamId ? "home" : "away";
      const plan = getOrBuildDefaultPlan(ctx, f, { persist: true });
      const forecast = previewMatchdayAttendance(ctx, f, plan);
      const lock = getFixtureEditLockInfo(ctx, f);
      const mot = ctx.getMatchOfTheTourInfo(f);
      const stId = ctx.resolveFixtureStadiumId(f);
      const stRec = stId ? ctx.findStadiumById(stId) : null;
      const oppId = role === "home" ? f.away : f.home;
      return {
        fixtureId: f.id,
        role,
        comp: f.comp,
        compName: ctx.compName(f.comp),
        label: f.label || `${f.round || ""}-й тур`,
        gameDate: f.gameDate || f.date,
        realDate: f.realDate || f.date,
        realTime: f.realTime || f.time || "",
        homeTeamId: f.home,
        awayTeamId: f.away,
        homeName: ctx.tn(f.home),
        awayName: ctx.tn(f.away),
        homeLogo: ctx.teamLogo(f.home),
        awayLogo: ctx.teamLogo(f.away),
        oppId,
        oppName: ctx.tn(oppId),
        oppLogo: ctx.teamLogo(oppId),
        stadiumName: stRec?.name || f.stadium || ctx.team(f.home)?.stadium || "Стадион",
        stadiumId: stId,
        isMatchOfTheTour: mot.isMatchOfTheTour,
        matchOfTheTourReason: mot.reason,
        locked: lock.locked,
        lockReason: lock.reason,
        plan,
        forecast,
      };
    });

  const recentSettled = (db.fixtures || [])
    .filter(
      (f: any) =>
        f &&
        f.status === "done" &&
        !ctx.isIntraSquad(f) &&
        (f.home === teamId || f.away === teamId) &&
        f.attendance
    )
    .sort((a: any, b: any) => ctx.realAt(b).getTime() - ctx.realAt(a).getTime())
    .slice(0, 8)
    .map((f: any) => ({
      fixtureId: f.id,
      compName: ctx.compName(f.comp),
      homeName: ctx.tn(f.home),
      awayName: ctx.tn(f.away),
      score: `${f.hg ?? 0}:${f.ag ?? 0}`,
      date: f.realDate || f.date,
      isHome: f.home === teamId,
      attendance: f.attendance,
    }));

  const motNeedActionCount = upcoming.filter(
    (x: any) => x.role === "home" && x.isMatchOfTheTour && !x.forecast.motCompliant && !x.locked
  ).length;

  const hScaleComp = String(teamObj.comp || "rpl").toLowerCase();
  const showCatalog = SHOW_ACTIVITY_CATALOG.map((it) => ({
    ...it,
    costRub: getActivityCostRub(it, hScaleComp, hScaleComp),
  }));
  const outreachCatalog = FAN_OUTREACH_CATALOG.map((it) => ({
    ...it,
    costRub: getActivityCostRub(it, hScaleComp, hScaleComp),
  }));

  return {
    teamId,
    teamName: teamObj.name,
    teamComp: teamObj.comp,
    budgetEur: Math.round(Number(teamObj.budget || 0)),
    rubPerEur: RUB_PER_EUR,
    fanRating: getClubFanRatingSummary(ctx, teamId),
    upcoming,
    recentSettled,
    motNeedActionCount,
    catalog: {
      shows: showCatalog,
      outreach: outreachCatalog,
      presetArtists: PRESET_ARTISTS,
      defaultTicketPriceRub: getDefaultTicketPriceRub(hScaleComp, hScaleComp),
    },
  };
}

export function getClubCommunityHub(ctx: StadiumActivitiesServerContext, teamId: string) {
  const db = ctx.getDb();
  ensureStadiumActivitiesDb(db);
  const teamObj = ctx.team(teamId);
  if (!teamObj) return null;

  const baseDate = ctx.getCurrentGameDate ? ctx.getCurrentGameDate() : new Date().toISOString().slice(0, 10);
  const clubActs: CommunityActivityRecord[] = (db.communityActivities || [])
    .filter((a: any) => a && a.teamId === teamId)
    .sort((a: any, b: any) => String(b.activityDate || "").localeCompare(String(a.activityDate || "")) || String(b.createdAt || "").localeCompare(String(a.createdAt || "")));

  const loggedDates = new Set(clubActs.map((a) => a.activityDate));
  const suggestedDates: any[] = [];
  for (let offset = -1; offset <= 13; offset++) {
    const dStr = addDaysIso(baseDate, offset);
    const info = classifyCommunityDate(ctx, teamId, dStr);
    suggestedDates.push({
      ...info,
      alreadyLogged: loggedDates.has(dStr),
    });
  }

  const rawPlayers = ctx.playersOfTeam
    ? ctx.playersOfTeam(teamId)
    : (db.players || []).filter((p: any) => p && p.teamId === teamId);
  const roster = rawPlayers
    .slice()
    .sort((a: any, b: any) => Number(b.rating || b.ovr || 0) - Number(a.rating || a.ovr || 0))
    .slice(0, 28)
    .map((p: any) => ({
      id: p.id,
      name: p.name,
      pos: p.pos || "",
      age: p.age || null,
    }));

  const scaleComp = String(teamObj.comp || "rpl").toLowerCase();
  const catalog = COMMUNITY_ACTIVITY_CATALOG.map((it) => ({
    ...it,
    recommendedAidRub: it.recommendedAidRub > 0
      ? Math.round((it.recommendedAidRub * getCompScaleFactor(scaleComp, scaleComp)) / 1000) * 1000
      : 0,
  }));

  return {
    teamId,
    teamName: teamObj.name,
    city: teamObj.city || "",
    teamComp: teamObj.comp,
    coachName: teamObj.coach?.name || "",
    budgetEur: Math.round(Number(teamObj.budget || 0)),
    rubPerEur: RUB_PER_EUR,
    currentGameDate: baseDate,
    fanRating: getClubFanRatingSummary(ctx, teamId),
    catalog,
    roster,
    suggestedDates,
    activities: clubActs.slice(0, 30),
  };
}

async function evaluateCommunityImpact(
  ctx: StadiumActivitiesServerContext,
  params: {
    teamObj: any;
    catItem: CommunityActivityCatalogItem;
    dateInfo: ReturnType<typeof classifyCommunityDate>;
    venueName: string;
    description: string;
    participants: CommunityActivityParticipant[];
    includeCoach: boolean;
    coachName: string;
    aidRub: number;
    recentSameWeekCount: number;
    isNewCause: boolean;
  }
): Promise<{ deltaPoints: number; reactionText: string; source: "ai" | "fallback" }> {
  const { teamObj, catItem, dateInfo, venueName, description, participants, includeCoach, coachName, aidRub, recentSameWeekCount, isNewCause } = params;
  const partCount = participants.length;
  const playerBonus = partCount === 0 ? 0.55 : clamp(0.95 + Math.min(4, partCount) * 0.12, 0.95, 1.45);
  const coachBonus = includeCoach ? 1.15 : 1.0;
  const diversityBonus = isNewCause ? 1.15 : 0.95;
  const spamDamp = recentSameWeekCount === 0 ? 1.0 : recentSameWeekCount === 1 ? 0.85 : recentSameWeekCount === 2 ? 0.65 : 0.4;
  const aidBonusPts = aidRub > 0 ? clamp(aidRub / 120_000, 0.2, 1.3) : 0;
  const descQuality = description.trim().length >= 35 ? 1.08 : 1.0;

  const basePts =
    catItem.baseWeight *
    dateInfo.dayMultiplier *
    playerBonus *
    coachBonus *
    diversityBonus *
    spamDamp *
    descQuality +
    aidBonusPts * dateInfo.dayMultiplier;

  let deltaPoints = +clamp(basePts, 0.9, 9.5).toFixed(1);

  const partNames = participants.map((p) => p.name).join(", ");
  const fallbackNames = partNames
    ? `${partNames}${includeCoach && coachName ? ` и главный тренер ${coachName}` : ""}`
    : includeCoach && coachName
      ? `главный тренер ${coachName} и представители клуба`
      : "представители клуба";

  const fallbackReactions: Record<CommunityCategoryId, string> = {
    orphanage_visit: `Воспитанники «${venueName}» провели ${dateInfo.weekdayLabel.toLowerCase()} вместе с игроками: ${fallbackNames} сыграли мини-матч во дворе и оставили ребятам подарки без камер и пафоса.`,
    hospital_visit: `В будний день ${fallbackNames} навестили детей в «${venueName}» — в палатах долго не утихали разговоры о футболе, а врачи отметили тёплую поддержку пациентов.`,
    school_lesson: `Обычный школьный урок в «${venueName}» превратился в праздник: ${fallbackNames} провели разминку, эстафеты и ответили на десятки детских вопросов.`,
    yard_clinic: `На районной коробке «${venueName}» в будний вечер собрались десятки ребят — ${fallbackNames} встали с ними в одну команду и провели честную тренировку.`,
    inclusive_sport: `Тёплая встреча в «${venueName}»: ${fallbackNames} провели совместное занятие с адаптивной командой, подарив участникам живые эмоции и уверенность.`,
    charity_aid: `Клуб «${teamObj.name}» без лишней огласки помог «${venueName}»: ${fallbackNames} лично привезли всё необходимое и пообщались с подопечными.`,
    city_ecology: `Горожане и ${fallbackNames} в ${dateInfo.weekdayLabel.toLowerCase()} вышли на общую уборку и озеленение «${venueName}» — жители района поблагодарили команду за дело.`,
    blood_donor: `${fallbackNames} приняли участие в донорской акции в «${venueName}» в обычный рабочий день, подав пример болельщикам и жителям города.`,
    custom_community: `Искренний будничный выезд «${teamObj.name}» в «${venueName}»: ${fallbackNames} уделили время жителям города и заслужили уважение за реальную работу вне поля.`,
  };

  let reactionText = fallbackReactions[catItem.id] || fallbackReactions.custom_community;
  let source: "ai" | "fallback" = "fallback";

  if (ctx.hasLLM?.() && ctx.llmJSON && ctx.aiCtxRun) {
    try {
      const sys =
        "Ты спортивный и городской хронист в России. Оцени искреннюю работу футбольного клуба с обществом вне поля (не по зрителям на матче, а по реальным делам в будние дни: детские дома, больницы, школы, двор, помощь жителям). Отвечай строго в JSON.";
      const user = JSON.stringify({
        club: teamObj.name,
        city: teamObj.city || "",
        cause: catItem.title,
        date: dateInfo.dateStr,
        weekday: dateInfo.weekdayLabel,
        dayType: dateInfo.dayKindLabel,
        venue: venueName,
        description,
        participants: participants.map((p) => p.name),
        includeCoach,
        aidRub,
        baselineDelta: deltaPoints,
        instruction:
          'Верни JSON {"deltaAdjust": число от -0.8 до +1.2, "reaction": "1–2 живых тёплых предложения на русском об отклике людей и детей на этот визит без упоминания рейтингов и процентов"}.',
      });
      const aiRes = await ctx.aiCtxRun(() => ctx.llmJSON!(sys, user, { task: "community_activity", temp: 0.7, max: 500 }));
      if (aiRes && typeof aiRes === "object") {
        const adj = Number(aiRes.deltaAdjust);
        if (Number.isFinite(adj)) {
          deltaPoints = +clamp(deltaPoints + clamp(adj, -0.8, 1.2), 0.9, 9.8).toFixed(1);
        }
        const txt = String(aiRes.reaction || "").replace(/\s+/g, " ").trim().slice(0, 280);
        if (txt.length >= 16) {
          reactionText = txt;
          source = "ai";
        }
      }
    } catch {
      // keep organic deterministic fallback
    }
  }

  return { deltaPoints, reactionText, source };
}

export function registerStadiumActivitiesRoutes(app: Express, ctx: StadiumActivitiesServerContext) {
  // Public People's Rating Leaderboard ("Народный рейтинг" — off-field community work!)
  app.get("/api/stadium/peoples-rating", (req: Request, res: Response) => {
    try {
      const comp = String(req.query.comp || "").trim().toLowerCase();
      let list = getPeoplesRatingLeaderboard(ctx);
      if (comp) {
        list = list.filter((x: any) => String(x.comp || "").toLowerCase() === comp);
      }
      res.json({
        leaderboard: list,
        rubPerEur: RUB_PER_EUR,
        updatedAt: new Date().toISOString(),
      });
    } catch (err: any) {
      return ctx.fail(res, err?.message || "Ошибка загрузки народного рейтинга", 500);
    }
  });

  // Club Off-Field Community Hub ("Работа с обществом вне поля")
  app.get("/api/club/community-hub", ctx.needClub, (req: any, res: Response) => {
    try {
      const hub = getClubCommunityHub(ctx, req.tid);
      if (!hub) return ctx.fail(res, "Клуб не найден", 404);
      res.json(hub);
    } catch (err: any) {
      return ctx.fail(res, err?.message || "Ошибка загрузки раздела работы с обществом", 500);
    }
  });

  // Log & evaluate a new off-field community activity (e.g. orphanage visit on an ordinary weekday)
  app.post("/api/club/community/activity", ctx.needClub, async (req: any, res: Response) => {
    try {
      const b = req.body || {};
      const db = ctx.getDb();
      ensureStadiumActivitiesDb(db);
      const tObj = ctx.team(req.tid);
      if (!tObj) return ctx.fail(res, "Клуб не найден", 404);

      const categoryId = String(b.categoryId || "orphanage_visit") as CommunityCategoryId;
      const catItem = COMMUNITY_ACTIVITY_CATALOG.find((x) => x.id === categoryId);
      if (!catItem) return ctx.fail(res, "Неизвестное направление общественной работы", 400);

      const rawDate = String(b.activityDate || "").trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
        return ctx.fail(res, "Укажите дату выезда в формате ГГГГ-ММ-ДД", 400);
      }
      const dateInfo = classifyCommunityDate(ctx, req.tid, rawDate);

      // Anti-spam: 1 community action per calendar date per club
      const sameDayExists = (db.communityActivities || []).some(
        (a: any) => a && a.teamId === req.tid && a.activityDate === dateInfo.dateStr
      );
      if (sameDayExists) {
        return ctx.fail(
          res,
          `На ${dateInfo.dateStr} (${dateInfo.weekdayLabel}) клуб уже провёл общественную акцию. Выберите другой будний день.`,
          400
        );
      }

      const venueName = String(b.venueName || "").replace(/\s+/g, " ").trim().slice(0, 120) || catItem.defaultVenueHint;
      const description = String(b.description || "").replace(/\s+/g, " ").trim().slice(0, 320);
      if (description.length < 10) {
        return ctx.fail(res, "Коротко опишите, что именно клуб сделал вне поля (минимум 10 символов)", 400);
      }

      const aidRub = clamp(Math.round(Number(b.aidRub || 0)), 0, 1_000_000);
      const aidEur = rubToEur(aidRub);
      const curBudget = Math.round(Number(tObj.budget || 0));
      if (aidEur > 0 && aidEur > Math.max(0, curBudget) + 25_000) {
        return ctx.fail(
          res,
          `Недостаточно бюджета клуба для материальной помощи (нужно ≈ €${fmtNumRu(aidEur)}, доступно €${fmtNumRu(curBudget)})`,
          400
        );
      }

      const rawPidList: string[] = Array.isArray(b.playerIds) ? b.playerIds.map(String) : [];
      const rosterAll = ctx.playersOfTeam
        ? ctx.playersOfTeam(req.tid)
        : (db.players || []).filter((p: any) => p && p.teamId === req.tid);
      const byId = new Map<string, any>(rosterAll.map((p: any) => [String(p.id), p]));
      const participants: CommunityActivityParticipant[] = [];
      for (const pid of [...new Set(rawPidList)].slice(0, 5)) {
        const p = byId.get(pid);
        if (p) participants.push({ id: String(p.id), name: String(p.name || "Игрок"), pos: p.pos || "" });
      }
      const includeCoach = !!b.includeCoach;
      const coachName = String(tObj.coach?.name || "").trim();

      const weekStart = addDaysIso(dateInfo.dateStr, -6);
      const weekEnd = addDaysIso(dateInfo.dateStr, 6);
      const existingClubActs: CommunityActivityRecord[] = (db.communityActivities || []).filter(
        (a: any) => a && a.teamId === req.tid
      );
      const recentSameWeekCount = existingClubActs.filter(
        (a) => a.activityDate >= weekStart && a.activityDate <= weekEnd
      ).length;
      const isNewCause = !existingClubActs.some((a) => a.categoryId === catItem.id);

      const evalRes = await evaluateCommunityImpact(ctx, {
        teamObj: tObj,
        catItem,
        dateInfo,
        venueName,
        description,
        participants,
        includeCoach,
        coachName,
        aidRub,
        recentSameWeekCount,
        isNewCause,
      });

      const createdAt = new Date().toISOString();
      const record: CommunityActivityRecord = {
        id: ctx.uid(),
        teamId: req.tid,
        season: String(ctx.S()),
        categoryId: catItem.id,
        categoryTitle: catItem.shortTitle,
        icon: catItem.icon,
        activityDate: dateInfo.dateStr,
        weekdayIndex: dateInfo.weekdayIndex,
        weekdayLabel: dateInfo.weekdayLabel,
        weekdayShort: dateInfo.weekdayShort,
        dayKind: dateInfo.dayKind,
        dayKindLabel: dateInfo.dayKindLabel,
        dayMultiplier: dateInfo.dayMultiplier,
        venueName,
        description,
        participants,
        includeCoach,
        coachName: includeCoach ? coachName : "",
        aidRub,
        aidEur,
        deltaPoints: evalRes.deltaPoints,
        reactionText: evalRes.reactionText,
        evalSource: evalRes.source,
        createdAt,
      };

      db.communityActivities.unshift(record);

      if (aidEur > 0) {
        const newBudget = curBudget - aidEur;
        tObj.budget = newBudget;
        db.budgetHistory.push({
          id: ctx.uid(),
          teamId: tObj.id,
          type: "community_activity",
          typeLabel: "Работа с обществом вне поля",
          amount: -aidEur,
          oldBudget: curBudget,
          newBudget,
          description: `${catItem.icon} ${catItem.shortTitle} («${venueName}», ${dateInfo.weekdayShort} ${dateInfo.dateStr}): подарки/помощь ${fmtRub(aidRub)}`,
          date: dateInfo.dateStr,
          timestamp: createdAt,
          season: String(ctx.S()),
        });
      }

      ensureClubFanRating(ctx, req.tid);
      ctx.save();

      res.json({
        ok: 1,
        activity: record,
        hub: getClubCommunityHub(ctx, req.tid),
      });
    } catch (err: any) {
      return ctx.fail(res, err?.message || "Ошибка проведения акции вне поля", 500);
    }
  });

  // Public Matchday Tickets/Show/Attendance snapshot for Match page
  app.get("/api/stadium/activities/fixture/:id", (req: Request, res: Response) => {
    try {
      const f = ctx.fx(String(req.params.id || ""));
      if (!f) return ctx.fail(res, "Матч не найден", 404);
      const impact = buildStadiumMatchImpact(ctx, f);
      res.json({
        fixtureId: f.id,
        status: f.status,
        attendance: f.attendance || null,
        preview: impact,
      });
    } catch (err: any) {
      return ctx.fail(res, err?.message || "Ошибка загрузки активности стадиона", 500);
    }
  });

  // Club Matchday Hub
  app.get("/api/club/matchday-hub", ctx.needClub, (req: any, res: Response) => {
    try {
      const hub = getClubMatchdayHub(ctx, req.tid);
      if (!hub) return ctx.fail(res, "Клуб не найден", 404);
      res.json(hub);
    } catch (err: any) {
      return ctx.fail(res, err?.message || "Ошибка загрузки стадионов и билетов", 500);
    }
  });

  // Home Club updates Ticket Price (RUB), Quota (7% vs 10% in RPL), Pre-Match Show & Fan Outreach
  app.post("/api/club/stadium/plan", ctx.needClub, (req: any, res: Response) => {
    try {
      const b = req.body || {};
      const f = ctx.fx(String(b.fixtureId || ""));
      if (!f) return ctx.fail(res, "Матч не найден", 404);
      if (ctx.isIntraSquad(f)) return ctx.fail(res, "Недоступно для внутрикомандного спарринга", 400);
      if (f.home !== req.tid) return ctx.fail(res, "Только клуб-хозяин может настраивать домашние билеты и шоу", 403);

      const lock = getFixtureEditLockInfo(ctx, f);
      if (lock.locked && req.me?.role !== "admin") {
        return ctx.fail(res, lock.reason, 400);
      }

      const db = ctx.getDb();
      ensureStadiumActivitiesDb(db);
      const plan = getOrBuildDefaultPlan(ctx, f, { persist: true });

      if (b.homeTicketPriceRub !== undefined) {
        const p = Math.round(Number(b.homeTicketPriceRub));
        if (!Number.isFinite(p) || p < 100 || p > 5000) {
          return ctx.fail(res, "Укажите среднюю цену билета от 100 ₽ до 5 000 ₽", 400);
        }
        plan.homeTicketPriceRub = p;
        // Clamp away resale price so it never exceeds host average price
        if (plan.awayResalePriceRub > p) plan.awayResalePriceRub = p;
      }

      const comp = String(f.comp || "rpl").toLowerCase();
      plan.homeQuotaChoicePct = comp === "rpl" ? 7 : 10;
      plan.awayPaymentGuarantee = false;

      if (Array.isArray(b.showActivities)) {
        const validSet = new Set<string>(SHOW_ACTIVITY_CATALOG.map((x) => x.id));
        plan.showActivities = [...new Set(b.showActivities.map(String).filter((x: string) => validSet.has(x)))] as ShowActivityId[];
      }
      if (b.starArtistName !== undefined) {
        plan.starArtistName = String(b.starArtistName || "").trim().slice(0, 90);
      }
      if (b.bannerText !== undefined) {
        plan.bannerText = String(b.bannerText || "").trim().slice(0, 110);
      }
      if (Array.isArray(b.homeOutreach)) {
        const validOut = new Set<string>(FAN_OUTREACH_CATALOG.map((x) => x.id));
        plan.homeOutreach = [...new Set(b.homeOutreach.map(String).filter((x: string) => validOut.has(x)))] as FanOutreachId[];
      }
      if (b.homeAppealText !== undefined) {
        plan.homeAppealText = String(b.homeAppealText || "").trim().slice(0, 160);
      }

      // Check budget can reasonably cover show costs
      const preview = previewMatchdayAttendance(ctx, f, plan);
      const tObj = ctx.team(req.tid);
      const showCostEur = rubToEur(preview.homeShowCostRub + preview.homeOutreachCostRub);
      const budgetEur = Math.round(Number(tObj?.budget || 0));
      if (showCostEur > Math.max(0, budgetEur) + 50_000) {
        return ctx.fail(
          res,
          `Недостаточно бюджета клуба для выбранного шоу (требуется ≈ €${fmtNumRu(showCostEur)}, доступно €${fmtNumRu(budgetEur)})`,
          400
        );
      }

      plan.homeConfiguredByClub = true;
      plan.homeUpdatedAt = new Date().toISOString();
      plan.autoActivatedMotShow = false;
      db.stadiumMatchPlans[f.id] = plan;

      ctx.save();
      res.json({
        ok: 1,
        plan,
        forecast: preview,
        hub: getClubMatchdayHub(ctx, req.tid),
      });
    } catch (err: any) {
      return ctx.fail(res, err?.message || "Ошибка сохранения плана матча", 500);
    }
  });

  // Away Club buys out away tickets from fixed 7%/10% quota, sets cheaper fan resale (RUB), rallies away fans
  app.post("/api/club/stadium/away-tickets", ctx.needClub, (req: any, res: Response) => {
    try {
      const b = req.body || {};
      const f = ctx.fx(String(b.fixtureId || ""));
      if (!f) return ctx.fail(res, "Матч не найден", 404);
      if (ctx.isIntraSquad(f)) return ctx.fail(res, "Недоступно для внутрикомандного спарринга", 400);
      if (f.away !== req.tid) return ctx.fail(res, "Выкупать гостевую квоту может только команда-гость", 403);

      const lock = getFixtureEditLockInfo(ctx, f);
      if (lock.locked && req.me?.role !== "admin") {
        return ctx.fail(res, lock.reason, 400);
      }

      const db = ctx.getDb();
      ensureStadiumActivitiesDb(db);
      const plan = getOrBuildDefaultPlan(ctx, f, { persist: true });

      const comp = String(f.comp || "rpl").toLowerCase();
      plan.awayPaymentGuarantee = false;
      plan.homeQuotaChoicePct = comp === "rpl" ? 7 : 10;
      if (b.awayBuyoutPct !== undefined) {
        plan.awayBuyoutPct = clamp(Math.round(Number(b.awayBuyoutPct || 0)), 0, 100);
      }
      if (b.awayResalePriceRub !== undefined) {
        const rp = Math.round(Number(b.awayResalePriceRub));
        if (!Number.isFinite(rp) || rp < 0 || rp > plan.homeTicketPriceRub) {
          return ctx.fail(
            res,
            `Цена перепродажи своим болельщикам должна быть от 0 ₽ до цены хозяев (${fmtRub(plan.homeTicketPriceRub)})`,
            400
          );
        }
        plan.awayResalePriceRub = rp;
      }
      if (Array.isArray(b.awayOutreach)) {
        const validOut = new Set<string>(FAN_OUTREACH_CATALOG.map((x) => x.id));
        plan.awayOutreach = [...new Set(b.awayOutreach.map(String).filter((x: string) => validOut.has(x)))] as FanOutreachId[];
      }
      if (b.awayAppealText !== undefined) {
        plan.awayAppealText = String(b.awayAppealText || "").trim().slice(0, 160);
      }

      const preview = previewMatchdayAttendance(ctx, f, plan);
      const aObj = ctx.team(req.tid);
      const maxOutlayEur = rubToEur(preview.awayBuyoutGrossRub + preview.awayOutreachCostRub);
      const budgetEur = Math.round(Number(aObj?.budget || 0));
      if (maxOutlayEur > Math.max(0, budgetEur) + 50_000) {
        return ctx.fail(
          res,
          `Недостаточно бюджета для выкупа гостевых билетов (требуется до €${fmtNumRu(maxOutlayEur)}, доступно €${fmtNumRu(budgetEur)})`,
          400
        );
      }

      plan.awayConfiguredByClub = true;
      plan.awayUpdatedAt = new Date().toISOString();
      db.stadiumMatchPlans[f.id] = plan;

      ctx.save();
      res.json({
        ok: 1,
        plan,
        forecast: preview,
        hub: getClubMatchdayHub(ctx, req.tid),
      });
    } catch (err: any) {
      return ctx.fail(res, err?.message || "Ошибка оформления гостевых билетов", 500);
    }
  });
}
