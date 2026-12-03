/* Стадионные активности (билеты, шоу, выезды) и Народный рейтинг (работа с обществом вне поля в будние дни) */

declare global {
  interface Window {
    __RPL_STADIUM_ACT__?: {
      renderClubStadiumTab: (
        container: HTMLElement,
        clubData: any,
        onRefresh: () => void,
        preselectFid?: string
      ) => Promise<void>;
      renderClubCommunityTab: (
        container: HTMLElement,
        clubData: any,
        onRefresh: () => void
      ) => Promise<void>;
      renderMatchdaySummaryStrip: (matchData: any) => string;
      renderPeoplesRatingPage: (container: HTMLElement) => Promise<void>;
      renderPeoplesRatingPanel: (container: HTMLElement) => Promise<void>;
      fetchTeamRatingBadge: (teamId: string) => Promise<any>;
    };
  }
}

function saEsc(s: any): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function saNum(n: any): string {
  return Math.round(Number(n || 0)).toLocaleString("ru-RU");
}

function saRub(n: any): string {
  const v = Math.round(Number(n || 0));
  return v < 0 ? `−${Math.abs(v).toLocaleString("ru-RU")} ₽` : `${v.toLocaleString("ru-RU")} ₽`;
}

function saEur(n: any): string {
  const v = Math.round(Number(n || 0));
  return v < 0 ? `−€${Math.abs(v).toLocaleString("ru-RU")}` : `€${v.toLocaleString("ru-RU")}`;
}

function getAppBridge(): any {
  return (window as any).__RPL_APP__ || {};
}

function ensureStadiumActStyles() {
  if (typeof document === "undefined") return;
  let st = document.getElementById("rpl_stad_act_styles") as HTMLStyleElement | null;
  if (!st) {
    st = document.createElement("style");
    st.id = "rpl_stad_act_styles";
    document.head.appendChild(st);
  }
  st.textContent = `
    .sa-wrap{display:flex;flex-direction:column;gap:14px}
    .sa-num{font-variant-numeric:tabular-nums}
    .sa-hero{
      background:linear-gradient(135deg,#0d2f21 0%,#14442f 65%,#195238 100%);
      color:#fff;border-radius:12px;padding:18px 20px;
      display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;
      border:1px solid rgba(255,255,255,0.08);
    }
    .sa-hero-kpis{display:flex;gap:10px;flex-wrap:wrap}
    .sa-kpi{
      background:rgba(255,255,255,0.09);border:1px solid rgba(255,255,255,0.14);
      border-radius:9px;padding:9px 13px;min-width:125px;
    }
    .sa-kpi-l{font-size:11px;color:#b8d4c3;letter-spacing:.3px}
    .sa-kpi-v{font-size:18px;font-weight:800;margin-top:2px;font-variant-numeric:tabular-nums}
    .sa-mot-alert{
      background:#fefce8;border:1px solid #f59e0b;
      border-radius:10px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;
    }
    .sa-fx-strip{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}
    .sa-fx-btn{
      text-align:left;padding:9px 12px;border-radius:9px;border:1px solid var(--line);
      background:#fff;cursor:pointer;min-width:215px;flex-shrink:0;transition:border-color .15s,background .15s;
    }
    .sa-fx-btn:hover{border-color:#195238;background:#f8fcf9}
    .sa-fx-btn.on{border-color:#0d2f21;background:#eef7f1;box-shadow:inset 0 0 0 1px #0d2f21}
    .sa-grid-2{display:grid;grid-template-columns:1.25fr 0.95fr;gap:14px;align-items:start}
    @media(max-width:860px){.sa-grid-2{grid-template-columns:1fr}}
    .sa-section{background:#fff;border:1px solid var(--line);border-radius:10px;padding:14px 16px}
    .sa-sec-hdr{font-size:14px;font-weight:800;color:var(--deep);margin:0 0 8px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
    .sa-rule-box{
      background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:9px 11px;font-size:12px;color:#334155;line-height:1.45;margin-top:8px
    }
    .sa-opt-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    @media(max-width:600px){.sa-opt-grid{grid-template-columns:1fr}}
    .sa-cat-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
    @media(max-width:900px){.sa-cat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:560px){.sa-cat-grid{grid-template-columns:1fr}}
    .sa-chk-card{
      display:flex;gap:9px;align-items:flex-start;padding:9px 10px;border:1px solid var(--line);
      border-radius:9px;background:#fcfefd;cursor:pointer;transition:border-color .12s,background .12s;text-align:left;
    }
    .sa-chk-card:hover{border-color:#86efac;background:#f8fcf9}
    .sa-chk-card.on{border-color:#15803d;background:#f0fdf4;box-shadow:inset 0 0 0 1px #15803d}
    .sa-chk-card input[type="checkbox"]{margin-top:3px;accent-color:#0d2f21}
    .sa-summary-box{
      background:#f8fbf9;border:1px solid #cce0d2;border-radius:10px;padding:14px 16px;position:sticky;top:14px;
    }
    .sa-stat-row{
      display:flex;justify-content:space-between;align-items:center;gap:8px;
      padding:6px 0;border-bottom:1px dashed #e2e8f0;font-size:13px;
    }
    .sa-stat-row:last-child{border-bottom:0}
    .sa-bar-track{height:7px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin-top:4px}
    .sa-bar-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,#16a34a,#0d2f21)}
    .sa-match-strip{
      background:#fff;border:1px solid var(--line);border-radius:10px;padding:11px 14px;margin:10px 0 14px;
      display:flex;flex-direction:column;gap:8px;
    }
    .sa-match-strip-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
    .sa-nr-pill-track{display:inline-flex;align-items:center;gap:6px;min-width:92px}
    .sa-preset-btn{
      border:1px solid var(--line);background:#f8fafc;color:var(--ink);border-radius:6px;
      padding:5px 10px;font-size:12px;font-weight:700;cursor:pointer;font-variant-numeric:tabular-nums;
      white-space:nowrap;flex-shrink:0;transition:border-color .12s,background .12s;
    }
    .sa-preset-btn:hover{border-color:#195238;background:#f0fdf4}
    .sa-preset-btn.on{background:var(--deep);border-color:var(--deep);color:#f0c419}
    .sa-preset-btn:disabled{opacity:.48;cursor:not-allowed}
    .sa-pillar-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
    @media(max-width:780px){.sa-pillar-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    .sa-pillar-box{background:#fff;border:1px solid var(--line);border-radius:10px;padding:11px 13px}
    .sa-roster-grid{display:flex;flex-wrap:wrap;gap:6px;max-height:190px;overflow-y:auto;padding:2px 0}
    .sa-player-btn{
      border:1px solid var(--line);background:#fff;color:var(--ink);border-radius:7px;
      padding:5px 10px;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;
      transition:border-color .12s,background .12s;
    }
    .sa-player-btn.on{background:#f0fdf4;border-color:#15803d;color:#14532d;font-weight:700}
    .sa-act-item{
      border:1px solid var(--line);border-radius:10px;padding:12px 14px;background:#fff;
      display:flex;flex-direction:column;gap:6px;
    }
    .sa-act-item.highlight{border-color:#16a34a;background:#f7fef9}
    .sa-pr-detail-row td{background:#f8fbf9;padding:12px 14px;border-bottom:1px solid var(--line)}
  `;
}

let SELECTED_CLUB_FID = "";
let PR_FILTER_COMP = "";
let PR_SEARCH_Q = "";
let PR_ONLY_ACTIVE = false;
let PR_EXPANDED_TID = "";

const COMM_DRAFT: {
  teamId: string;
  categoryId: string;
  activityDate: string;
  venueName: string;
  description: string;
  playerIds: string[];
  includeCoach: boolean;
  aidRub: number;
  lastCreatedId: string;
} = {
  teamId: "",
  categoryId: "orphanage_visit",
  activityDate: "",
  venueName: "",
  description: "",
  playerIds: [],
  includeCoach: true,
  aidRub: 0,
  lastCreatedId: "",
};

const ST_DRAFT: {
  teamId: string;
  priceRub: number;
  quotaPct: number;
  includeCup: boolean;
} = {
  teamId: "",
  priceRub: 0,
  quotaPct: 25,
  includeCup: false,
};

function getClientBaseOrgCostRub(comp: string, capacity: number): number {
  const cap = Math.max(500, Math.round(Number(capacity || 15000)));
  const c = String(comp || "rpl").toLowerCase();
  let fixed = 120_000;
  let perSeat = 112;
  if (c === "supercup") {
    fixed = 2_200_000;
    perSeat = 150;
  } else if (c === "rpl") {
    fixed = 1_800_000;
    perSeat = 145;
  } else if (c === "cup") {
    fixed = 900_000;
    perSeat = 125;
  } else if (c === "fnl") {
    fixed = 450_000;
    perSeat = 118;
  }
  return Math.round((fixed + cap * perSeat) / 1000) * 1000;
}

function computeClientKnownParams(hub: any, fxItem: any, draft: any) {
  const f = fxItem.forecast || {};
  const qr = f.quotaRule || {};
  const capacity = Number(f.capacity || 15000);
  const comp = String(fxItem.comp || "rpl").toLowerCase();
  const isNeutral = qr.ruleCode === "neutral_50";
  const price = Math.max(1, Math.min(100_000, Math.round(Number(draft.homeTicketPriceRub ?? f.homeTicketPriceRub ?? 1400))));
  const rubPerEur = Number(hub?.rubPerEur || 105);

  const effAwayPct = isNeutral ? 50 : comp === "rpl" ? 7 : 10;
  const awayQuotaSeats = isNeutral
    ? Math.floor(capacity * 0.5)
    : Math.max(40, Math.round(capacity * (effAwayPct / 100)));
  const homeQuotaSeats = Math.max(100, capacity - awayQuotaSeats);

  const homeBaseOrgCostRub = Number(f.homeBaseOrgCostRub || getClientBaseOrgCostRub(comp, capacity));
  const seasonPassHolders = Number(f.seasonPassHolders || 0);

  const shows = hub?.catalog?.shows || [];
  const outreach = hub?.catalog?.outreach || [];
  let showCostRub = 0;
  for (const id of draft.showActivities || []) {
    const it = shows.find((x: any) => x.id === id);
    if (it) showCostRub += Number(it.costRub || 0);
  }
  let homeOutCost = 0;
  for (const id of draft.homeOutreach || []) {
    const it = outreach.find((x: any) => x.id === id);
    if (it) homeOutCost += Number(it.costRub || 0);
  }
  let awayOutCost = 0;
  for (const id of draft.awayOutreach || []) {
    const it = outreach.find((x: any) => x.id === id);
    if (it) awayOutCost += Number(it.costRub || 0);
  }

  const defAnchor = Number(f.fairAnchorRub || hub?.catalog?.defaultTicketPriceRub || 1000);
  const ratio = price / Math.max(100, defAnchor);
  let priceLabel = "Рыночная цена";
  if (ratio <= 0.16) priceLabel = "Убыточный демпинг (ниже себестоимости)";
  else if (ratio <= 0.65) priceLabel = "Очень доступная цена";
  else if (ratio <= 0.9) priceLabel = "Дружелюбная цена";
  else if (ratio <= 1.2) priceLabel = "Стандартная цена";
  else if (ratio <= 1.75) priceLabel = "Повышенная цена";
  else if (ratio <= 3.5) priceLabel = "Завышенная цена";
  else if (ratio <= 8.0) priceLabel = "Очень высокая (низкий спрос)";
  else priceLabel = "Заградительная цена (придут единицы)";

  const effBuyoutPct = Math.max(0, Math.min(100, Number(draft.awayBuyoutPct || 0)));
  const awayBoughtSeats = Math.round(awayQuotaSeats * (effBuyoutPct / 100));
  const resalePrice = awayBoughtSeats > 0 ? Math.max(0, Math.min(price, Math.round(Number(draft.awayResalePriceRub ?? price)))) : price;
  const discountRub = awayBoughtSeats > 0 ? Math.max(0, price - resalePrice) : 0;

  const awayBuyoutGrossRub = awayBoughtSeats * price;
  const homeShowAndOutRub = showCostRub + homeOutCost;
  const homeOutlayRub = homeBaseOrgCostRub + homeShowAndOutRub;
  const awayMaxOutlayRub = awayBuyoutGrossRub + awayOutCost;

  const maxWalkUpPaidSeats = Math.max(0, capacity - seasonPassHolders);
  const maxPossibleGateAtSelloutRub = maxWalkUpPaidSeats * price;
  const isGuaranteedDumpingLoss = maxPossibleGateAtSelloutRub < homeOutlayRub;

  const actCount = (draft.showActivities || []).length;
  const motReady = !fxItem.isMatchOfTheTour || actCount >= 2 || (actCount >= 1 && (draft.homeOutreach || []).length >= 1);

  return {
    capacity,
    effAwayPct,
    awayQuotaSeats,
    homeQuotaSeats,
    price,
    defAnchor,
    ratio,
    priceLabel,
    rubPerEur,
    seasonPassHolders,
    homeBaseOrgCostRub,
    showCostRub,
    homeOutCost,
    homeShowAndOutRub,
    homeOutlayRub,
    homeOutlayEur: Math.round(homeOutlayRub / rubPerEur),
    maxPossibleGateAtSelloutRub,
    isGuaranteedDumpingLoss,
    effBuyoutPct,
    awayBoughtSeats,
    resalePrice,
    discountRub,
    awayBuyoutGrossRub,
    awayOutCost,
    awayMaxOutlayRub,
    awayMaxOutlayEur: Math.round(awayMaxOutlayRub / rubPerEur),
    actCount,
    motReady,
    motNeedActs: fxItem.isMatchOfTheTour ? Math.max(0, 2 - actCount) : 0,
  };
}

function formatDateRuShort(iso: string): string {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(iso || "");
  return `${m[3]}.${m[2]}.${m[1]}`;
}

function classifyClientDatePreview(dateStr: string, suggestedDates: any[]) {
  const found = (suggestedDates || []).find((d: any) => d.dateStr === dateStr);
  if (found) return found;
  const m = String(dateStr || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) {
    return {
      dateStr,
      weekdayLabel: "День",
      weekdayShort: "—",
      isWeekday: true,
      isClubMatchday: false,
      dayKind: "ordinary_weekday",
      dayKindLabel: "Обычный будний день вне поля",
      dayMultiplier: 1.35,
      alreadyLogged: false,
    };
  }
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  const wi = dt.getUTCDay();
  const names = ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"];
  const shorts = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
  const isWeekday = wi >= 1 && wi <= 5;
  return {
    dateStr,
    weekdayLabel: names[wi],
    weekdayShort: shorts[wi],
    isWeekday,
    isClubMatchday: false,
    dayKind: isWeekday ? "ordinary_weekday" : "weekend_off",
    dayKindLabel: isWeekday ? "Обычный будний день вне поля" : "Выходной день без матча",
    dayMultiplier: isWeekday ? 1.35 : 0.95,
    alreadyLogged: false,
  };
}

async function renderClubCommunityTab(
  container: HTMLElement,
  clubData: any,
  onRefresh: () => void
) {
  ensureStadiumActStyles();
  const { api, act, toast } = getAppBridge();
  const tid = clubData?.team?.id || clubData?.stadiumMatchday?.teamId;
  if (!tid) {
    container.innerHTML = `<div class="panel warn">Клуб не выбран</div>`;
    return;
  }

  container.innerHTML = `<div class="panel"><div class="empty">Загрузка раздела работы с обществом и Народного рейтинга…</div></div>`;
  let hub: any;
  try {
    hub = await api(`/club/community-hub?teamId=${encodeURIComponent(tid)}`);
  } catch (err: any) {
    container.innerHTML = `<div class="panel warn">Ошибка загрузки: ${saEsc(err?.message || err)}</div>`;
    return;
  }
  if (!container.isConnected) return;

  const catalog: any[] = hub.catalog || [];
  const roster: any[] = hub.roster || [];
  const suggestedDates: any[] = hub.suggestedDates || [];
  const activities: any[] = hub.activities || [];
  const rating = hub.fanRating || { rank: null, totalClubs: 0, score: 35, pillars: {}, stats: {} };
  const pillars = rating.pillars || {};
  const stats = rating.stats || {};

  if (COMM_DRAFT.teamId !== tid) {
    COMM_DRAFT.teamId = tid;
    COMM_DRAFT.categoryId = catalog[0]?.id || "orphanage_visit";
    const bestWeekday =
      suggestedDates.find((d) => d.dayKind === "ordinary_weekday" && !d.alreadyLogged) ||
      suggestedDates.find((d) => !d.alreadyLogged) ||
      suggestedDates[0];
    COMM_DRAFT.activityDate = bestWeekday?.dateStr || hub.currentGameDate || new Date().toISOString().slice(0, 10);
    COMM_DRAFT.venueName = catalog[0]?.defaultVenueHint || "";
    COMM_DRAFT.description = "";
    COMM_DRAFT.playerIds = roster.slice(0, 2).map((p) => p.id);
    COMM_DRAFT.includeCoach = !!hub.coachName;
    COMM_DRAFT.aidRub = 0;
  }

  const paintFormAndHistory = () => {
    const selectedCat = catalog.find((c) => c.id === COMM_DRAFT.categoryId) || catalog[0] || {};
    const dateStatus = classifyClientDatePreview(COMM_DRAFT.activityDate, suggestedDates);
    const aidEur = Math.round(Number(COMM_DRAFT.aidRub || 0) / Number(hub.rubPerEur || 105));
    const weekdayBtns = suggestedDates
      .filter((d) => d.dayKind === "ordinary_weekday" || d.isClubMatchday || d.dateStr === COMM_DRAFT.activityDate)
      .slice(0, 9);

    const statusTone =
      dateStatus.alreadyLogged
        ? { bg: "#fee2e2", border: "#fca5a5", color: "#991b1b", text: `На ${formatDateRuShort(dateStatus.dateStr)} (${dateStatus.weekdayLabel}) уже была проведена акция — выберите другой будний день.` }
        : dateStatus.dayKind === "ordinary_weekday"
          ? { bg: "#f0fdf4", border: "#86efac", color: "#14532d", text: `${dateStatus.weekdayLabel}, ${formatDateRuShort(dateStatus.dateStr)} — обычный будний день без матча клуба (полный коэффициент доверия ×1.35).` }
          : dateStatus.dayKind === "matchday"
            ? { bg: "#fefce8", border: "#fcd34d", color: "#92400e", text: `${dateStatus.weekdayLabel}, ${formatDateRuShort(dateStatus.dateStr)} — день матча (${dateStatus.matchLabel || "игра клуба"}). Акция в день игры оценивается слабо (×0.40) — перенесите на обычный будний день!` }
            : { bg: "#f8fafc", border: "#cbd5e1", color: "#334155", text: `${dateStatus.weekdayLabel}, ${formatDateRuShort(dateStatus.dateStr)} — выходной день без матча (×0.95). В обычный будний день (Пн–Пт) эффект выше.` };

    const quickExamples: Record<string, string> = {
      orphanage_visit: "Игроки приехали после дневной тренировки к воспитанникам детского дома: провели мини-турнир 4×4, пообщались за чаем и подарили форму и мячи.",
      hospital_visit: "Навестили ребят в детском отделении в будний день: поддержали пациентов, раздали автографы и передали настольные игры и книги.",
      school_lesson: "Провели открытый урок физкультуры для 5–7 классов обычной школы: показали разминку, устроили эстафеты и ответили на вопросы ребят.",
      yard_clinic: "Вечером в будни вышли на районную коробку: сыграли с местными подростками и разобрали технику паса и удара.",
      inclusive_sport: "Совместная тренировка с городской командой адаптивного футбола: отработали передачи, пробили серию пенальти и пообщались с тренерами секции.",
      charity_aid: "Закупили и лично отвезли тёплые вещи и продукты семьям и городскому приюту, помогли с разгрузкой и пообщались с жителями.",
      city_ecology: "Вместе с жителями района вышли на будничный субботник в городской парк: убрали листву и высадили молодые саженцы.",
      blood_donor: "Футболисты и сотрудники клуба с утра в будний день посетили станцию переливания крови и поддержали городской донорский проект.",
      custom_community: "Искренняя внеигровая встреча в будний день с жителями города и молодёжью без продажи билетов и предматчевого пиара.",
    };

    container.innerHTML = `
      <div class="sa-wrap">
        <div class="sa-hero">
          <div style="flex:1;min-width:260px">
            <div style="font-size:11px;letter-spacing:.4px;color:#f0c419;font-weight:700">Работа с обществом вне поля</div>
            <h2 style="margin:4px 0 6px;color:#fff;font-size:20px;text-wrap:balance">${saEsc(hub.teamName)} · Народный рейтинг клуба</h2>
            <div style="font-size:13px;color:#d6e8dc;line-height:1.5;max-width:720px">
              Народный рейтинг считается не по количеству зрителей на стадионе и не по шоу перед игрой, а по реальной работе с обществом в обычные будние дни: визитам в детские дома, больницы, школы, дворовые площадки и помощи жителям города.
            </div>
            <div style="margin-top:11px;display:flex;gap:8px;flex-wrap:wrap">
              <a href="#/peoples-rating" class="btn sm" style="background:#f0c419;color:#0d2f21;font-weight:800;text-decoration:none;white-space:nowrap">Открыть таблицу Народного рейтинга</a>
            </div>
          </div>
          <div class="sa-hero-kpis">
            <div class="sa-kpi">
              <div class="sa-kpi-l">Народный рейтинг</div>
              <div class="sa-kpi-v" style="color:#f0c419">${rating.score}/100</div>
              <div class="small" style="color:#b8d4c3">${rating.rank ? `${rating.rank}-е место из ${rating.totalClubs}` : "—"}</div>
            </div>
            <div class="sa-kpi">
              <div class="sa-kpi-l">Будних акций</div>
              <div class="sa-kpi-v">${stats.weekdayActions || 0}</div>
              <div class="small" style="color:#b8d4c3">Всего вне поля: ${stats.totalActions || 0}</div>
            </div>
            <div class="sa-kpi">
              <div class="sa-kpi-l">Состав в городе</div>
              <div class="sa-kpi-v">${stats.playersParticipatedTotal || 0}</div>
              <div class="small" style="color:#b8d4c3">Выездов с тренером: ${stats.coachParticipatedCount || 0}</div>
            </div>
          </div>
        </div>

        <div class="sa-pillar-grid">
          <div class="sa-pillar-box">
            <div class="row sp" style="font-size:12.5px"><b>Будничные выезды</b><b class="sa-num">${pillars.weekdayWork || 0}/35</b></div>
            <div class="sa-bar-track"><div class="sa-bar-fill" style="width:${Math.min(100, Math.round(((pillars.weekdayWork || 0) / 35) * 100))}%"></div></div>
            <div class="small muted" style="margin-top:5px">Работа в Пн–Пт вне дней матчей</div>
          </div>
          <div class="sa-pillar-box">
            <div class="row sp" style="font-size:12.5px"><b>Детдома и помощь</b><b class="sa-num">${pillars.socialCare || 0}/30</b></div>
            <div class="sa-bar-track"><div class="sa-bar-fill" style="width:${Math.min(100, Math.round(((pillars.socialCare || 0) / 30) * 100))}%"></div></div>
            <div class="small muted" style="margin-top:5px">Разнообразие тем и социальная глубина</div>
          </div>
          <div class="sa-pillar-box">
            <div class="row sp" style="font-size:12.5px"><b>Игроки и тренер</b><b class="sa-num">${pillars.playerPresence || 0}/20</b></div>
            <div class="sa-bar-track"><div class="sa-bar-fill" style="width:${Math.min(100, Math.round(((pillars.playerPresence || 0) / 20) * 100))}%"></div></div>
            <div class="small muted" style="margin-top:5px">Личное присутствие основы</div>
          </div>
          <div class="sa-pillar-box">
            <div class="row sp" style="font-size:12.5px"><b>Вклад в город</b><b class="sa-num">${pillars.cityImpact || 0}/15</b></div>
            <div class="sa-bar-track"><div class="sa-bar-fill" style="width:${Math.min(100, Math.round(((pillars.cityImpact || 0) / 15) * 100))}%"></div></div>
            <div class="small muted" style="margin-top:5px">Регулярность и адресная поддержка</div>
          </div>
        </div>

        <div class="sa-grid-2">
          <div style="display:flex;flex-direction:column;gap:12px">
            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>1. Выберите формат работы с обществом</span>
                <span class="small muted">Вне стадиона и трибун</span>
              </div>
              <div class="sa-cat-grid">
                ${catalog.map((it) => {
                  const on = it.id === COMM_DRAFT.categoryId;
                  return `
                    <button type="button" class="sa-chk-card ${on ? "on" : ""}" data-comm-cat="${saEsc(it.id)}">
                      <div style="font-size:18px;line-height:1.1">${it.icon}</div>
                      <div style="min-width:0;flex:1">
                        <div style="font-weight:700;font-size:12.5px;color:var(--deep)">${saEsc(it.shortTitle)}</div>
                        <div class="small muted" style="line-height:1.3;margin-top:2px">${saEsc(it.defaultVenueHint)}</div>
                      </div>
                    </button>
                  `;
                }).join("")}
              </div>
              <div class="sa-rule-box" style="margin-top:10px">
                <b>${selectedCat.icon || "🤝"} ${saEsc(selectedCat.title || "")}:</b> ${saEsc(selectedCat.description || "")}
              </div>
            </div>

            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>2. Выберите обычный будний день (без матча)</span>
                <span class="small muted sa-num">Игровая дата: ${formatDateRuShort(hub.currentGameDate)}</span>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
                ${weekdayBtns.map((d) => {
                  const isSel = d.dateStr === COMM_DRAFT.activityDate;
                  const mark = d.alreadyLogged ? " · занято" : d.isClubMatchday ? " · матч" : " · будни";
                  return `
                    <button type="button" class="sa-preset-btn ${isSel ? "on" : ""}" data-comm-date="${saEsc(d.dateStr)}" ${d.alreadyLogged ? "disabled" : ""}>
                      ${saEsc(d.weekdayShort)} ${formatDateRuShort(d.dateStr).slice(0, 5)}${mark}
                    </button>
                  `;
                }).join("")}
              </div>
              <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
                <div>
                  <label class="small muted" style="display:block;margin-bottom:3px">Или выберите точную дату:</label>
                  <input id="comm_date_inp" type="date" value="${saEsc(COMM_DRAFT.activityDate)}" class="sa-num">
                </div>
                <div style="flex:1;min-width:220px;padding:9px 11px;border-radius:8px;font-size:12.5px;background:${statusTone.bg};border:1px solid ${statusTone.border};color:${statusTone.color}">
                  ${saEsc(statusTone.text)}
                </div>
              </div>
            </div>

            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>3. Место, участники и суть инициативы</span>
                <span class="small muted sa-num">Игроков выбрано: ${COMM_DRAFT.playerIds.length}/5</span>
              </div>
              <div style="display:flex;flex-direction:column;gap:10px">
                <div>
                  <label class="small" style="font-weight:700;display:block;margin-bottom:4px">Куда едет команда (учреждение / адрес в городе):</label>
                  <input id="comm_venue" value="${saEsc(COMM_DRAFT.venueName)}" placeholder="${saEsc(selectedCat.defaultVenueHint || "Например: Детский дом №2")}" maxlength="120" style="width:100%">
                </div>
                <div>
                  <div class="row sp" style="margin-bottom:4px">
                    <label class="small" style="font-weight:700">Что именно сделает клуб вне поля:</label>
                    <button type="button" class="btn alt sm" id="comm_fill_example" style="white-space:nowrap">Подставить пример</button>
                  </div>
                  <textarea id="comm_desc" rows="3" maxlength="320" placeholder="Опишите встречу с детьми, жителями, подопечными…" style="width:100%;resize:vertical">${saEsc(COMM_DRAFT.description)}</textarea>
                </div>
                <div>
                  <label class="small" style="font-weight:700;display:block;margin-bottom:5px">Кто из состава поедет лично (до 5 игроков):</label>
                  <div class="sa-roster-grid">
                    ${roster.length ? roster.map((p) => {
                      const on = COMM_DRAFT.playerIds.includes(p.id);
                      return `<button type="button" class="sa-player-btn ${on ? "on" : ""}" data-comm-pid="${saEsc(p.id)}">${saEsc(p.name)}${p.pos ? ` · ${saEsc(p.pos)}` : ""}</button>`;
                    }).join("") : `<span class="small muted">В заявке пока нет игроков.</span>`}
                  </div>
                  ${hub.coachName ? `
                    <label style="display:inline-flex;align-items:center;gap:7px;margin-top:8px;font-size:12.5px;cursor:pointer">
                      <input type="checkbox" id="comm_coach_chk" ${COMM_DRAFT.includeCoach ? "checked" : ""} style="accent-color:#0d2f21">
                      <span>Вместе с командой поедет главный тренер <b>${saEsc(hub.coachName)}</b></span>
                    </label>
                  ` : ""}
                </div>
                <div>
                  <div class="row sp" style="margin-bottom:4px">
                    <label class="small" style="font-weight:700">Подарки, форма, инвентарь или помощь (₽, необязательно):</label>
                    <span class="small muted sa-num">${COMM_DRAFT.aidRub > 0 ? `${saRub(COMM_DRAFT.aidRub)} (${saEur(aidEur)})` : "0 ₽ — личное время и участие"}</span>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
                    ${[0, 25000, 80000, 150000].map((v) => `
                      <button type="button" class="sa-preset-btn ${Number(COMM_DRAFT.aidRub) === v ? "on" : ""}" data-comm-aid="${v}">${v === 0 ? "0 ₽ (без трат)" : saRub(v)}</button>
                    `).join("")}
                    <input id="comm_aid_inp" type="number" min="0" max="1000000" step="5000" value="${Number(COMM_DRAFT.aidRub || 0)}" style="width:130px" class="sa-num">
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="sa-summary-box">
            <div class="sa-sec-hdr" style="margin-bottom:6px">
              <span>Сводка выезда вне поля</span>
              <span class="small muted sa-num">${formatDateRuShort(COMM_DRAFT.activityDate)}</span>
            </div>
            <div class="sa-stat-row"><span>Направление</span><b>${selectedCat.icon || ""} ${saEsc(selectedCat.shortTitle || "")}</b></div>
            <div class="sa-stat-row"><span>День недели</span><b class="sa-num">${saEsc(dateStatus.weekdayLabel)}</b></div>
            <div class="sa-stat-row"><span>Статус дня</span><b>${dateStatus.dayKind === "ordinary_weekday" ? "Будний день (×1.35)" : dateStatus.dayKind === "matchday" ? "День матча (×0.40)" : "Выходной (×0.95)"}</b></div>
            <div class="sa-stat-row"><span>Участники от клуба</span><b class="sa-num">${COMM_DRAFT.playerIds.length} игр.${COMM_DRAFT.includeCoach && hub.coachName ? " + тренер" : ""}</b></div>
            <div class="sa-stat-row"><span>Помощь и подарки</span><b class="sa-num">${COMM_DRAFT.aidRub > 0 ? `${saRub(COMM_DRAFT.aidRub)} (${saEur(-aidEur)})` : "0 ₽"}</b></div>
            <div class="sa-stat-row"><span>Бюджет клуба</span><b class="sa-num">${saEur(hub.budgetEur)}</b></div>
            <div class="sa-rule-box" style="margin-top:10px">
              В зачёт Народного рейтинга идут искренние выезды в обычные будние дни с участием игроков, а не билеты или заполняемость трибун.
            </div>
            <div style="margin-top:12px">
              <button type="button" class="btn" id="comm_submit_btn" style="width:100%;padding:10px 14px;font-weight:700" ${dateStatus.alreadyLogged ? "disabled" : ""}>
                Провести акцию вне поля
              </button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="row sp" style="margin-bottom:10px;gap:8px;flex-wrap:wrap">
            <h3 style="margin:0">Хроника работы клуба с обществом (${activities.length})</h3>
            <span class="small muted">Все будничные и социальные инициативы сезона</span>
          </div>
          ${activities.length ? `
            <div style="display:flex;flex-direction:column;gap:9px">
              ${activities.map((a) => {
                const isNew = a.id === COMM_DRAFT.lastCreatedId;
                const names = (a.participants || []).map((p: any) => p.name).join(", ");
                return `
                  <div class="sa-act-item ${isNew ? "highlight" : ""}">
                    <div class="row sp" style="gap:8px;flex-wrap:wrap">
                      <div style="font-weight:800;font-size:14px;color:var(--deep)">
                        ${a.icon || "🤝"} ${saEsc(a.categoryTitle)} · ${saEsc(a.venueName)}
                      </div>
                      <div class="sa-num" style="font-weight:800;color:#15803d">+${Number(a.deltaPoints || 0).toFixed(1)} к рейтингу</div>
                    </div>
                    <div class="small muted sa-num">
                      ${saEsc(a.weekdayLabel)}, ${formatDateRuShort(a.activityDate)} · ${saEsc(a.dayKindLabel)}${a.aidRub > 0 ? ` · Помощь: ${saRub(a.aidRub)}` : ""}
                    </div>
                    <div style="font-size:13px;line-height:1.45;color:var(--ink)">${saEsc(a.description)}</div>
                    ${(names || a.includeCoach) ? `
                      <div class="small" style="color:#334155">
                        <b>Участники:</b> ${saEsc(names)}${names && a.includeCoach && a.coachName ? ", " : ""}${a.includeCoach && a.coachName ? `гл. тренер ${saEsc(a.coachName)}` : ""}
                      </div>
                    ` : ""}
                    ${a.reactionText ? `
                      <div style="font-size:12.5px;color:#14532d;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:7px;padding:7px 10px;line-height:1.4">
                        <b>Отклик людей:</b> ${saEsc(a.reactionText)}
                      </div>
                    ` : ""}
                  </div>
                `;
              }).join("")}
            </div>
          ` : `
            <div class="empty">Клуб ещё не проводил акций вне поля. Выберите направление и ближайший обычный будний день выше — например, визит игроков в детский дом.</div>
          `}
        </div>
      </div>
    `;

    container.querySelectorAll("[data-comm-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextCatId = (btn as HTMLElement).dataset.commCat || "orphanage_visit";
        const prevCat = catalog.find((x) => x.id === COMM_DRAFT.categoryId);
        const nextCat = catalog.find((x) => x.id === nextCatId);
        COMM_DRAFT.categoryId = nextCatId;
        if (!COMM_DRAFT.venueName || COMM_DRAFT.venueName === prevCat?.defaultVenueHint) {
          COMM_DRAFT.venueName = nextCat?.defaultVenueHint || "";
        }
        paintFormAndHistory();
      });
    });

    container.querySelectorAll("[data-comm-date]").forEach((btn) => {
      btn.addEventListener("click", () => {
        COMM_DRAFT.activityDate = (btn as HTMLElement).dataset.commDate || COMM_DRAFT.activityDate;
        paintFormAndHistory();
      });
    });

    container.querySelector("#comm_date_inp")?.addEventListener("change", (ev: any) => {
      const val = String(ev.target.value || "").trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
        COMM_DRAFT.activityDate = val;
        paintFormAndHistory();
      }
    });

    container.querySelector("#comm_venue")?.addEventListener("input", (ev: any) => {
      COMM_DRAFT.venueName = ev.target.value;
    });

    container.querySelector("#comm_desc")?.addEventListener("input", (ev: any) => {
      COMM_DRAFT.description = ev.target.value;
    });

    container.querySelector("#comm_fill_example")?.addEventListener("click", () => {
      COMM_DRAFT.description = quickExamples[COMM_DRAFT.categoryId] || quickExamples.custom_community;
      if (!COMM_DRAFT.venueName) COMM_DRAFT.venueName = selectedCat.defaultVenueHint || "";
      paintFormAndHistory();
    });

    container.querySelectorAll("[data-comm-pid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pid = (btn as HTMLElement).dataset.commPid || "";
        if (!pid) return;
        if (COMM_DRAFT.playerIds.includes(pid)) {
          COMM_DRAFT.playerIds = COMM_DRAFT.playerIds.filter((x) => x !== pid);
        } else {
          if (COMM_DRAFT.playerIds.length >= 5) {
            if (toast) toast("Можно выбрать до 5 игроков для одного выезда", "err");
            return;
          }
          COMM_DRAFT.playerIds.push(pid);
        }
        paintFormAndHistory();
      });
    });

    container.querySelector("#comm_coach_chk")?.addEventListener("change", (ev: any) => {
      COMM_DRAFT.includeCoach = !!ev.target.checked;
      paintFormAndHistory();
    });

    container.querySelectorAll("[data-comm-aid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        COMM_DRAFT.aidRub = Number((btn as HTMLElement).dataset.commAid || 0);
        paintFormAndHistory();
      });
    });

    container.querySelector("#comm_aid_inp")?.addEventListener("change", (ev: any) => {
      COMM_DRAFT.aidRub = Math.max(0, Math.min(1_000_000, Math.round(Number(ev.target.value || 0))));
      paintFormAndHistory();
    });

    container.querySelector("#comm_submit_btn")?.addEventListener("click", async () => {
      if (COMM_DRAFT.description.trim().length < 10) {
        if (toast) toast("Коротко опишите, что именно команда сделала вне поля (или нажмите «Подставить пример»)", "err");
        return;
      }
      const res = await act(
        () =>
          api("/club/community/activity", {
            teamId: tid,
            categoryId: COMM_DRAFT.categoryId,
            activityDate: COMM_DRAFT.activityDate,
            venueName: COMM_DRAFT.venueName,
            description: COMM_DRAFT.description,
            playerIds: COMM_DRAFT.playerIds,
            includeCoach: COMM_DRAFT.includeCoach,
            aidRub: COMM_DRAFT.aidRub,
          }),
        "Акция вне поля проведена! Народный рейтинг обновлён."
      );
      if (res?.hub) {
        COMM_DRAFT.lastCreatedId = res.activity?.id || "";
        COMM_DRAFT.description = "";
        clubData.fanRating = res.hub.fanRating;
        onRefresh();
      }
    });
  };

  paintFormAndHistory();
}

async function renderClubStadiumTab(
  container: HTMLElement,
  clubData: any,
  onRefresh: () => void,
  preselectFid?: string
) {
  ensureStadiumActStyles();
  const { api, act, fmtD } = getAppBridge();
  const tid = clubData?.team?.id || clubData?.stadiumMatchday?.teamId;
  if (!tid) {
    container.innerHTML = `<div class="panel warn">Клуб не выбран</div>`;
    return;
  }

  let hub = clubData?.stadiumMatchday || null;
  if (!hub && typeof api === "function") {
    container.innerHTML = `<div class="panel"><div class="empty">Загрузка билетов и расписания стадиона…</div></div>`;
    try {
      hub = await api(`/club/matchday-hub?teamId=${encodeURIComponent(tid)}`);
    } catch (err: any) {
      container.innerHTML = `<div class="panel warn">Ошибка загрузки: ${saEsc(err?.message || err)}</div>`;
      return;
    }
  }

  const upcoming: any[] = hub?.upcoming || [];
  if (preselectFid && upcoming.some((u) => u.fixtureId === preselectFid)) {
    SELECTED_CLUB_FID = preselectFid;
  } else if (!SELECTED_CLUB_FID || !upcoming.some((u) => u.fixtureId === SELECTED_CLUB_FID)) {
    const motPending = upcoming.find((u) => u.role === "home" && u.isMatchOfTheTour && !u.forecast?.motCompliant);
    SELECTED_CLUB_FID = (motPending || upcoming[0])?.fixtureId || "";
  }

  const recentSettled: any[] = hub?.recentSettled || [];
  const motPendingCount = Number(hub?.motNeedActionCount || 0);

  const selectedFx = upcoming.find((x) => x.fixtureId === SELECTED_CLUB_FID) || upcoming[0] || null;
  const draft = selectedFx
    ? {
        homeTicketPriceRub: selectedFx.plan.homeTicketPriceRub,
        homeQuotaChoicePct: selectedFx.plan.homeQuotaChoicePct,
        showActivities: [...(selectedFx.plan.showActivities || [])],
        starArtistName: selectedFx.plan.starArtistName || "",
        bannerText: selectedFx.plan.bannerText || "",
        homeOutreach: [...(selectedFx.plan.homeOutreach || [])],
        homeAppealText: selectedFx.plan.homeAppealText || "",
        awayPaymentGuarantee: !!selectedFx.plan.awayPaymentGuarantee,
        awayBuyoutPct: Number(selectedFx.plan.awayBuyoutPct || 0),
        awayResalePriceRub: Number(selectedFx.plan.awayResalePriceRub ?? selectedFx.plan.homeTicketPriceRub),
        awayOutreach: [...(selectedFx.plan.awayOutreach || [])],
        awayAppealText: selectedFx.plan.awayAppealText || "",
      }
    : null;

  const paintEditor = () => {
    const editorHost = container.querySelector("#sa_editor_host") as HTMLElement | null;
    if (!editorHost || !selectedFx || !draft) return;

    const est = computeClientKnownParams(hub, selectedFx, draft);
    const comp = String(selectedFx.comp || "rpl").toLowerCase();
    const lockDisabled = selectedFx.locked ? "disabled" : "";
    const qr = selectedFx.forecast?.quotaRule || {};

    if (selectedFx.role === "home") {
      const defAvgRub = Number(est.defAnchor || hub?.catalog?.defaultTicketPriceRub || (comp === "rpl" ? 1400 : comp === "cup" ? 800 : 500));
      const priceEurText = (est.price / est.rubPerEur).toFixed(est.price < 500 ? 2 : 1).replace(/\.0$/, "");
      const presetPrices = [
        { lbl: `1 € (${est.rubPerEur} ₽)`, val: est.rubPerEur },
        { lbl: "500 ₽", val: 500 },
        { lbl: `Рынок (${saRub(defAvgRub)})`, val: defAvgRub },
        { lbl: "10 000 ₽", val: 10000 },
        { lbl: "50 000 ₽", val: 50000 },
      ];

      editorHost.innerHTML = `
        ${selectedFx.isMatchOfTheTour ? `
          <div class="sa-mot-alert" style="margin-bottom:12px">
            <div style="min-width:0">
              <div style="font-weight:800;font-size:13.5px;color:#92400e">
                ⭐ МАТЧ ТУРА: ${saEsc(selectedFx.matchOfTheTourReason || "Центральная игра тура")}
                ${est.motReady
                  ? `<span style="color:#166534;margin-left:8px">· Шоу-программа готова</span>`
                  : `<span style="color:#991b1b;margin-left:8px">· Требуются обязательные активности (ещё ${est.motNeedActs})</span>`}
              </div>
              <div class="small" style="color:#78350f;margin-top:3px">
                В Матче тура больше внимания ТВ и трибун — по регламенту обязательны предматчевые активности (звезда, огни, плакаты). Если не настроить до старта, лига запустит базовый шоу-пакет.
              </div>
            </div>
            ${!selectedFx.locked ? `<button type="button" class="btn sm" id="sa_btn_mot_pack" style="background:#0d2f21;color:#f0c419;white-space:nowrap">⚡ Включить пакет «Матч тура»</button>` : ""}
          </div>
        ` : ""}

        <div class="sa-grid-2">
          <div style="display:flex;flex-direction:column;gap:12px">
            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>🎟️ Цена билета на матч (задаёт клуб в ₽ или €) и квота гостей</span>
                <span class="small muted">${saEsc(est.priceLabel)}</span>
              </div>
              <div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:8px">
                <div style="flex:1;min-width:190px">
                  <label class="small muted" style="display:block;margin-bottom:4px">Быстрый ползунок (1 – 15 000 ₽):</label>
                  <input id="sa_home_price_range" type="range" min="1" max="15000" step="10" value="${Math.min(15000, Math.max(1, draft.homeTicketPriceRub))}" ${lockDisabled} style="width:100%;accent-color:#0d2f21">
                </div>
                <div style="width:125px">
                  <label class="small muted" style="display:block;margin-bottom:3px">Цена в ₽</label>
                  <input id="sa_home_price" type="number" min="1" max="100000" step="1" value="${draft.homeTicketPriceRub}" ${lockDisabled} style="width:100%;font-weight:800" class="sa-num">
                </div>
                <div style="width:110px">
                  <label class="small muted" style="display:block;margin-bottom:3px">В € (курс ${est.rubPerEur})</label>
                  <input id="sa_home_price_eur" type="number" min="0.01" max="952" step="0.5" value="${priceEurText}" ${lockDisabled} style="width:100%;font-weight:700" class="sa-num">
                </div>
              </div>
              <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">
                ${presetPrices.map((p) => `<button type="button" class="sa-preset-btn ${Number(est.price) === p.val ? "on" : ""}" data-price-preset="${p.val}" ${lockDisabled}>${saEsc(p.lbl)}</button>`).join("")}
              </div>
              <div class="small muted" style="margin-bottom:6px">
                Среднерыночный ориентир для турнира — <b>${saRub(defAvgRub)}</b> (≈ ${saEur(Math.round(defAvgRub / est.rubPerEur))}). Вы можете поставить любую цену от 1 ₽ до 100 000 ₽.
              </div>

              ${est.isGuaranteedDumpingLoss ? `
                <div class="sa-rule-box" style="background:#fef2f2;border-color:#fca5a5;color:#991b1b;margin-top:6px">
                  <b>Внимание — плановый минус!</b> Даже при полном стадионе максимальная выручка с разовых билетов (${saRub(est.maxPossibleGateAtSelloutRub)}) меньше расходов на базовую организацию матча и шоу (${saRub(est.homeOutlayRub)}). Клуб гарантированно уйдёт в минус.
                </div>
              ` : ""}

              ${est.ratio >= 4.0 ? `
                <div class="sa-rule-box" style="background:#fffbeb;border-color:#fcd34d;color:#92400e;margin-top:6px">
                  <b>Заградительная цена (в ${est.ratio.toFixed(1)}× выше рынка):</b> разовые билеты по такой цене купят буквально пару человек${est.seasonPassHolders > 0 ? `, на трибуны придут в основном владельцы заранее купленных абонементов (${saNum(est.seasonPassHolders)} чел.)` : ""}.
                </div>
              ` : ""}

              <div class="sa-rule-box" style="background:#f0fdf4;border-color:#86efac;color:#14532d;margin-top:8px">
                <b>${saEsc(qr.ruleLabel || (comp === "rpl" ? "РПЛ: квота гостей всегда 7%" : "Кубок / ФНЛ: квота гостей всегда 10%"))}</b><br>
                Домашним болельщикам: <b>${100 - est.effAwayPct}%</b> (${saNum(est.homeQuotaSeats)} мест) · Гостям: <b>${est.effAwayPct}%</b> (${saNum(est.awayQuotaSeats)} мест).
              </div>
            </div>

            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>🎭 Предматчевое шоу и активности на стадионе</span>
                <span class="small muted sa-num">Затраты: <b>${saRub(est.showCostRub)}</b></span>
              </div>
              <div class="sa-opt-grid">
                ${(hub.catalog?.shows || []).map((it: any) => {
                  const on = draft.showActivities.includes(it.id);
                  return `
                    <label class="sa-chk-card ${on ? "on" : ""}">
                      <input type="checkbox" data-show-chk="${saEsc(it.id)}" ${on ? "checked" : ""} ${lockDisabled}>
                      <div style="min-width:0;flex:1">
                        <div style="font-weight:700;font-size:13px">${it.icon} ${saEsc(it.shortTitle)}</div>
                        <div class="small muted" style="line-height:1.35;margin-top:2px">${saEsc(it.description)}</div>
                        <div class="small sa-num" style="margin-top:4px;font-weight:700;color:#0d2f21">
                          Стоимость: ${saRub(it.costRub)}
                        </div>
                      </div>
                    </label>
                  `;
                }).join("")}
              </div>

              ${draft.showActivities.includes("star_concert") ? `
                <div style="margin-top:10px;padding:9px 11px;border-radius:8px;background:#fefce8;border:1px solid #fde047">
                  <label class="small" style="font-weight:700;display:block;margin-bottom:4px">🎤 Кто выступает перед матчем (артист / шоу):</label>
                  <input id="sa_star_artist" value="${saEsc(draft.starArtistName)}" placeholder="Например: Баста, Симфонический оркестр, Сектор Газа трибьют…" maxlength="90" ${lockDisabled} style="width:100%">
                  <div class="row" style="gap:5px;flex-wrap:wrap;margin-top:6px">
                    ${(hub.catalog?.presetArtists || []).map((a: string) => `<button type="button" class="sa-preset-btn" data-artist-pick="${saEsc(a)}" ${lockDisabled}>${saEsc(a)}</button>`).join("")}
                  </div>
                </div>
              ` : ""}

              ${draft.showActivities.includes("banners_tifo") ? `
                <div style="margin-top:8px">
                  <label class="small" style="font-weight:700;display:block;margin-bottom:3px">🚩 Надпись на главном баннере / плакате трибун:</label>
                  <input id="sa_banner_text" value="${saEsc(draft.bannerText)}" placeholder="Например: «Город с тобой! Вперёд к победе!»" maxlength="110" ${lockDisabled} style="width:100%">
                </div>
              ` : ""}
            </div>

            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>📣 Пригласить зрителей на стадион (влияет только на явку и сборы)</span>
                <span class="small muted sa-num">Бюджет акций: <b>${saRub(est.homeOutCost)}</b></span>
              </div>
              <div class="sa-opt-grid">
                ${(hub.catalog?.outreach || []).map((it: any) => {
                  const on = draft.homeOutreach.includes(it.id);
                  return `
                    <label class="sa-chk-card ${on ? "on" : ""}">
                      <input type="checkbox" data-home-out="${saEsc(it.id)}" ${on ? "checked" : ""} ${lockDisabled}>
                      <div style="min-width:0;flex:1">
                        <div style="font-weight:700;font-size:13px">${it.icon} ${saEsc(it.shortTitle)}</div>
                        <div class="small muted" style="line-height:1.35;margin-top:2px">${saEsc(it.description)}</div>
                        <div class="small sa-num" style="margin-top:4px;font-weight:700;color:#15803d">
                          ${it.costRub > 0 ? `Бюджет: ${saRub(it.costRub)}` : "Бесплатно"}
                        </div>
                      </div>
                    </label>
                  `;
                }).join("")}
              </div>
              <div style="margin-top:9px">
                <label class="small" style="font-weight:700;display:block;margin-bottom:3px">Свой призыв к болельщикам (прозвучит в афише и эфире матча):</label>
                <input id="sa_home_appeal" value="${saEsc(draft.homeAppealText)}" placeholder="Например: «Все на стадион! Нам нужна ваша громкая поддержка с первой минуты!»" maxlength="160" ${lockDisabled} style="width:100%">
              </div>
            </div>
          </div>

          <div class="sa-summary-box">
            <div class="sa-sec-hdr" style="margin-bottom:6px">
              <span>📋 Параметры и расходы матча</span>
              <span class="small muted sa-num">${saNum(est.capacity)} мест</span>
            </div>
            <div style="font-size:12.5px;color:#334155;margin-bottom:8px">
              🏟 <b>${saEsc(selectedFx.stadiumName)}</b> · ${saEsc(selectedFx.homeName)} — ${saEsc(selectedFx.awayName)}
            </div>
            <div class="sa-stat-row"><span>Домашние трибуны (${100 - est.effAwayPct}%)</span><b class="sa-num">${saNum(est.homeQuotaSeats)} мест</b></div>
            <div class="sa-stat-row"><span>Гостевая квота (${est.effAwayPct}%)</span><b class="sa-num">${saNum(est.awayQuotaSeats)} мест</b></div>
            ${est.seasonPassHolders > 0 ? `<div class="sa-stat-row"><span>Абонементы на этом матче</span><b class="sa-num" style="color:#15803d">${saNum(est.seasonPassHolders)} чел. (оплачены заранее)</b></div>` : ""}
            <div class="sa-stat-row"><span>Цена разового билета</span><b class="sa-num">${saRub(est.price)} <span class="muted small">(≈ ${priceEurText} €)</span></b></div>
            <div class="sa-stat-row"><span>Базовая организация матча (охрана, арена, коммуналка)</span><b class="sa-num" style="color:#b91c1c">−${saRub(est.homeBaseOrgCostRub)}</b></div>
            <div class="sa-stat-row"><span>Предматчевое шоу (${est.actCount})</span><b class="sa-num" style="${est.showCostRub > 0 ? "color:#b91c1c" : ""}">${est.showCostRub > 0 ? `−${saRub(est.showCostRub)}` : "0 ₽"}</b></div>
            <div class="sa-stat-row"><span>Акции привлечения (${(draft.homeOutreach || []).length})</span><b class="sa-num" style="${est.homeOutCost > 0 ? "color:#b91c1c" : ""}">${est.homeOutCost > 0 ? `−${saRub(est.homeOutCost)}` : "0 ₽"}</b></div>
            <div class="sa-stat-row" style="border-top:2px solid #cbd5e1;margin-top:4px;padding-top:8px">
              <b>Обязательные расходы матча</b>
              <b class="sa-num" style="color:#b91c1c;font-size:14.5px">−${saRub(est.homeOutlayRub)} <span class="muted small">(${saEur(-est.homeOutlayEur)})</span></b>
            </div>
            <div class="sa-rule-box" style="margin-top:10px;background:#f8fafc;border-color:#cbd5e1;color:#334155">
              Посещаемость и чистый баланс определит симуляция матча (сборы от разовых билетов минус базовая организация и шоу). На <b>Народный рейтинг</b> влияет только работа вне поля.
            </div>
            ${draft.awayBuyoutPct > 0 ? `
              <div class="sa-rule-box" style="margin-top:10px;background:#eff6ff;border-color:#93c5fd;color:#1e3a8a">
                🚌 Клуб-гость выкупает <b>${draft.awayBuyoutPct}%</b> сектора (${saNum(est.awayBoughtSeats)} бил.) и продаёт своим фанатам по <b>${saRub(draft.awayResalePriceRub)}</b>.
              </div>
            ` : ""}
            <div style="margin-top:12px">
              ${selectedFx.locked
                ? `<div class="tag" style="width:100%;justify-content:center;background:#fee2e2;color:#991b1b">🔒 ${saEsc(selectedFx.lockReason || "Правки закрыты")}</div>`
                : `<button type="button" class="btn" id="sa_save_home" style="width:100%;padding:10px 14px;font-weight:700">💾 Сохранить цену билета и программу</button>`}
            </div>
          </div>
        </div>
      `;

      const priceInp = editorHost.querySelector("#sa_home_price") as HTMLInputElement | null;
      const priceEurInp = editorHost.querySelector("#sa_home_price_eur") as HTMLInputElement | null;
      const priceRange = editorHost.querySelector("#sa_home_price_range") as HTMLInputElement | null;
      if (priceInp) {
        priceInp.onchange = () => {
          draft.homeTicketPriceRub = Math.max(1, Math.min(100_000, Math.round(Number(priceInp.value || defAvgRub))));
          paintEditor();
        };
      }
      if (priceEurInp) {
        priceEurInp.onchange = () => {
          const eurVal = Math.max(0.01, Math.min(952, Number(priceEurInp.value || 1)));
          draft.homeTicketPriceRub = Math.max(1, Math.min(100_000, Math.round(eurVal * est.rubPerEur)));
          paintEditor();
        };
      }
      if (priceRange) {
        priceRange.onchange = () => {
          draft.homeTicketPriceRub = Math.max(1, Math.min(100_000, Math.round(Number(priceRange.value || defAvgRub))));
          paintEditor();
        };
        priceRange.oninput = () => {
          if (priceInp) priceInp.value = priceRange.value;
          if (priceEurInp) {
            const v = Number(priceRange.value || 0);
            priceEurInp.value = (v / est.rubPerEur).toFixed(v < 500 ? 2 : 1).replace(/\.0$/, "");
          }
        };
      }
      editorHost.querySelectorAll("[data-price-preset]").forEach((btn) => {
        btn.addEventListener("click", () => {
          draft.homeTicketPriceRub = Math.max(1, Math.min(100_000, Number((btn as HTMLElement).dataset.pricePreset || defAvgRub)));
          paintEditor();
        });
      });
      editorHost.querySelector("#sa_btn_mot_pack")?.addEventListener("click", () => {
        for (const id of ["banners_tifo", "lights_pyro", ...(comp === "rpl" || comp === "cup" || comp === "supercup" ? ["star_concert"] : [])]) {
          if (!draft.showActivities.includes(id)) draft.showActivities.push(id);
        }
        if (!draft.homeOutreach.includes("social_appeal")) draft.homeOutreach.push("social_appeal");
        if (!draft.starArtistName) draft.starArtistName = hub.catalog?.presetArtists?.[0] || "Хэдлайнер матча тура";
        paintEditor();
      });
      editorHost.querySelectorAll("[data-show-chk]").forEach((el) => {
        el.addEventListener("change", (ev: any) => {
          const id = (el as HTMLElement).dataset.showChk!;
          if (ev.target.checked) {
            if (!draft.showActivities.includes(id)) draft.showActivities.push(id);
          } else {
            draft.showActivities = draft.showActivities.filter((x: string) => x !== id);
          }
          paintEditor();
        });
      });
      editorHost.querySelectorAll("[data-home-out]").forEach((el) => {
        el.addEventListener("change", (ev: any) => {
          const id = (el as HTMLElement).dataset.homeOut!;
          if (ev.target.checked) {
            if (!draft.homeOutreach.includes(id)) draft.homeOutreach.push(id);
          } else {
            draft.homeOutreach = draft.homeOutreach.filter((x: string) => x !== id);
          }
          paintEditor();
        });
      });
      editorHost.querySelectorAll("[data-artist-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          draft.starArtistName = (btn as HTMLElement).dataset.artistPick || "";
          paintEditor();
        });
      });
      editorHost.querySelector("#sa_star_artist")?.addEventListener("input", (ev: any) => {
        draft.starArtistName = ev.target.value;
      });
      editorHost.querySelector("#sa_banner_text")?.addEventListener("input", (ev: any) => {
        draft.bannerText = ev.target.value;
      });
      editorHost.querySelector("#sa_home_appeal")?.addEventListener("input", (ev: any) => {
        draft.homeAppealText = ev.target.value;
      });
      editorHost.querySelector("#sa_save_home")?.addEventListener("click", async () => {
        const res = await act(
          () =>
            api("/club/stadium/plan", {
              teamId: tid,
              fixtureId: selectedFx.fixtureId,
              homeTicketPriceRub: draft.homeTicketPriceRub,
              homeQuotaChoicePct: draft.homeQuotaChoicePct,
              showActivities: draft.showActivities,
              starArtistName: draft.starArtistName,
              bannerText: draft.bannerText,
              homeOutreach: draft.homeOutreach,
              homeAppealText: draft.homeAppealText,
            }),
          "Цена билетов, расходы и программа матча сохранены!"
        );
        if (res?.hub) {
          clubData.stadiumMatchday = res.hub;
          clubData.fanRating = res.hub.fanRating;
          onRefresh();
        }
      });
    } else {
      const hostPrice = Number(selectedFx.plan?.homeTicketPriceRub || est.price);
      const buyoutPcts = [0, 25, 50, 75, 100];
      const discountRub = est.awayBoughtSeats > 0 ? Math.max(0, hostPrice - est.resalePrice) : 0;

      editorHost.innerHTML = `
        <div class="sa-grid-2">
          <div style="display:flex;flex-direction:column;gap:12px">
            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>🚌 Гостевой сектор, квота и выкуп билетов (₽)</span>
                <span class="small muted">Средняя цена хозяев: ${saRub(hostPrice)}</span>
              </div>
              <div class="sa-rule-box" style="margin-top:0;margin-bottom:10px">
                <b>${saEsc(qr.ruleLabel || "Гостевая квота")}</b><br>
                <span>${saEsc(qr.ruleExplanation || "")} Вместимость гостевой квоты: <b>${saNum(est.awayQuotaSeats)}</b> мест (${est.effAwayPct}%).</span>
              </div>

              <div style="margin-bottom:10px">
                <div class="small" style="font-weight:700;margin-bottom:5px">Сколько билетов из гостевой квоты выкупит клуб для своих болельщиков:</div>
                <div class="row" style="gap:6px;flex-wrap:wrap">
                  ${buyoutPcts.map((pct) => {
                    return `<button type="button" class="sa-preset-btn ${Number(est.effBuyoutPct) === pct ? "on" : ""}" data-buyout-pct="${pct}" ${lockDisabled}>${pct}% квоты</button>`;
                  }).join("")}
                </div>
              </div>

              ${est.awayBoughtSeats > 0 ? `
                <div style="padding:10px 12px;border-radius:9px;background:#f0fdf4;border:1px solid #86efac">
                  <div class="row sp" style="margin-bottom:4px">
                    <label class="small" style="font-weight:700;color:#14532d">💸 Цена перепродажи своим болельщикам (₽):</label>
                    <b class="sa-num" style="color:#15803d">${saRub(draft.awayResalePriceRub)} ${discountRub > 0 ? `(дешевле на ${saRub(discountRub)}!)` : "(без скидки)"}</b>
                  </div>
                  <input id="sa_away_resale" type="range" min="0" max="${hostPrice}" step="${hostPrice <= 200 ? 1 : 50}" value="${Math.min(hostPrice, Number(draft.awayResalePriceRub || 0))}" ${lockDisabled} style="width:100%;accent-color:#0d2f21">
                  <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">
                    <button type="button" class="sa-preset-btn ${draft.awayResalePriceRub === 0 ? "on" : ""}" data-resale-rub="0" ${lockDisabled}>0 ₽ (бесплатный выезд!)</button>
                    <button type="button" class="sa-preset-btn ${draft.awayResalePriceRub === Math.round(hostPrice * 0.5) ? "on" : ""}" data-resale-rub="${Math.round(hostPrice * 0.5)}" ${lockDisabled}>Полцены (${saRub(Math.round(hostPrice * 0.5))})</button>
                    <button type="button" class="sa-preset-btn ${draft.awayResalePriceRub === hostPrice ? "on" : ""}" data-resale-rub="${hostPrice}" ${lockDisabled}>По номиналу (${saRub(hostPrice)})</button>
                  </div>
                </div>
              ` : `<div class="small muted">Выберите долю выкупа выше, чтобы снизить цену билета для своих болельщиков.</div>`}
            </div>

            <div class="sa-section">
              <div class="sa-sec-hdr">
                <span>📣 Позвать болельщиков на гостевой выезд</span>
                <span class="small muted sa-num">Затраты: <b>${saRub(est.awayOutCost)}</b></span>
              </div>
              <div class="sa-opt-grid">
                ${(hub.catalog?.outreach || []).map((it: any) => {
                  const on = draft.awayOutreach.includes(it.id);
                  return `
                    <label class="sa-chk-card ${on ? "on" : ""}">
                      <input type="checkbox" data-away-out="${saEsc(it.id)}" ${on ? "checked" : ""} ${lockDisabled}>
                      <div style="min-width:0;flex:1">
                        <div style="font-weight:700;font-size:13px">${it.icon} ${saEsc(it.shortTitle)}</div>
                        <div class="small muted" style="line-height:1.35;margin-top:2px">${saEsc(it.description)}</div>
                        <div class="small sa-num" style="margin-top:4px;font-weight:700;color:#15803d">
                          ${it.costRub > 0 ? `Бюджет: ${saRub(it.costRub)}` : "Бесплатно"}
                        </div>
                      </div>
                    </label>
                  `;
                }).join("")}
              </div>
              <div style="margin-top:9px">
                <label class="small" style="font-weight:700;display:block;margin-bottom:3px">Призыв к выездному сектору:</label>
                <input id="sa_away_appeal" value="${saEsc(draft.awayAppealText)}" placeholder="Например: «Едем в гости! Клуб оплачивает половину билета!»" maxlength="160" ${lockDisabled} style="width:100%">
              </div>
            </div>
          </div>

          <div class="sa-summary-box">
            <div class="sa-sec-hdr"><span>🚌 Условия выездной квоты</span></div>
            <div class="sa-stat-row"><span>Доступно мест гостям (${est.effAwayPct}%)</span><b class="sa-num">${saNum(est.awayQuotaSeats)} мест</b></div>
            <div class="sa-stat-row"><span>Средняя цена билета хозяев</span><b class="sa-num">${saRub(hostPrice)}</b></div>
            <div class="sa-stat-row"><span>Клуб выкупает билетов</span><b class="sa-num">${saNum(est.awayBoughtSeats)} шт. (${saRub(est.awayBuyoutGrossRub)})</b></div>
            <div class="sa-stat-row"><span>Цена для своих болельщиков</span><b class="sa-num" style="color:#15803d">${est.awayBoughtSeats > 0 ? `${saRub(est.resalePrice)}${discountRub > 0 ? ` (−${saRub(discountRub)})` : ""}` : "по номиналу"}</b></div>
            <div class="sa-stat-row"><span>Акции и фан-автобусы</span><b class="sa-num" style="color:#b91c1c">−${saRub(est.awayOutCost)}</b></div>
            <div class="sa-stat-row" style="border-top:2px solid #cbd5e1;margin-top:4px;padding-top:8px">
              <b>Максимальные вложения до возврата</b>
              <b class="sa-num" style="color:${est.awayMaxOutlayRub > 0 ? "#b91c1c" : "#334155"}">${est.awayMaxOutlayRub > 0 ? `−${saRub(est.awayMaxOutlayRub)}` : "0 ₽"} <span class="muted small">(${saEur(-est.awayMaxOutlayEur)})</span></b>
            </div>
            <div class="sa-rule-box" style="margin-top:10px;background:#f8fafc;border-color:#cbd5e1;color:#334155">
              Число выездных болельщиков определит симуляция матча (часть суммы вернётся от перепродажи фанатам по ${saRub(est.resalePrice)}).
            </div>
            <div style="margin-top:12px">
              ${selectedFx.locked
                ? `<div class="tag" style="width:100%;justify-content:center;background:#fee2e2;color:#991b1b">🔒 ${saEsc(selectedFx.lockReason || "Правки закрыты")}</div>`
                : `<button type="button" class="btn" id="sa_save_away" style="width:100%;padding:10px 14px;font-weight:700">💾 Подтвердить выездную квоту и скидку</button>`}
            </div>
          </div>
        </div>
      `;

      editorHost.querySelectorAll("[data-buyout-pct]").forEach((btn) => {
        btn.addEventListener("click", () => {
          draft.awayBuyoutPct = Number((btn as HTMLElement).dataset.buyoutPct || 0);
          paintEditor();
        });
      });
      editorHost.querySelector("#sa_away_resale")?.addEventListener("input", (ev: any) => {
        draft.awayResalePriceRub = Number(ev.target.value || 0);
        paintEditor();
      });
      editorHost.querySelectorAll("[data-resale-rub]").forEach((btn) => {
        btn.addEventListener("click", () => {
          draft.awayResalePriceRub = Number((btn as HTMLElement).dataset.resaleRub || 0);
          paintEditor();
        });
      });
      editorHost.querySelectorAll("[data-away-out]").forEach((el) => {
        el.addEventListener("change", (ev: any) => {
          const id = (el as HTMLElement).dataset.awayOut!;
          if (ev.target.checked) {
            if (!draft.awayOutreach.includes(id)) draft.awayOutreach.push(id);
          } else {
            draft.awayOutreach = draft.awayOutreach.filter((x: string) => x !== id);
          }
          paintEditor();
        });
      });
      editorHost.querySelector("#sa_away_appeal")?.addEventListener("input", (ev: any) => {
        draft.awayAppealText = ev.target.value;
      });
      editorHost.querySelector("#sa_save_away")?.addEventListener("click", async () => {
        const res = await act(
          () =>
            api("/club/stadium/away-tickets", {
              teamId: tid,
              fixtureId: selectedFx.fixtureId,
              awayBuyoutPct: draft.awayBuyoutPct,
              awayResalePriceRub: draft.awayResalePriceRub,
              awayOutreach: draft.awayOutreach,
              awayAppealText: draft.awayAppealText,
            }),
          "Выкуп гостевых билетов и призыв болельщиков сохранены!"
        );
        if (res?.hub) {
          clubData.stadiumMatchday = res.hub;
          clubData.fanRating = res.hub.fanRating;
          onRefresh();
        }
      });
    }
  };

  const stState = hub?.seasonTicket || null;
  if (stState && ST_DRAFT.teamId !== tid) {
    ST_DRAFT.teamId = tid;
    ST_DRAFT.priceRub = Number(stState.fairPassAnchorRub || 15000);
    ST_DRAFT.quotaPct = 25;
    ST_DRAFT.includeCup = false;
  }
  const rubPerEurSt = Number(hub?.rubPerEur || 105);

  container.innerHTML = `
    <div class="sa-wrap">
      <div class="sa-hero">
        <div style="flex:1;min-width:250px">
          <div style="font-size:11px;letter-spacing:.4px;color:#f0c419;font-weight:700">Стадион, билеты (₽ / €), абонементы и предматчевое шоу</div>
          <h2 style="margin:4px 0 6px;color:#fff;font-size:20px;text-wrap:balance">${saEsc(hub.teamName)} · Билеты, абонементы и экономика арены</h2>
          <div style="font-size:12.5px;color:#d6e8dc;line-height:1.45;max-width:690px">
            Клуб сам задаёт цену билетов на каждый матч (от 1 ₽ / 1 € до 100 000 ₽) и запускает продажу сезонных абонементов. Каждый домашний матч несёт базовый платёж за организацию арены; Народный рейтинг формируется во вкладке «Общество и будни».
          </div>
          <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
            <a href="#/peoples-rating" class="btn sm" style="background:#f0c419;color:#0d2f21;font-weight:800;text-decoration:none;white-space:nowrap">Открыть Народный рейтинг (вне поля)</a>
            ${motPendingCount > 0 ? `<span class="small" style="color:#fde68a;font-weight:700">⭐ Матчей тура ждёт активности: ${motPendingCount}</span>` : ""}
          </div>
        </div>
        <div class="sa-hero-kpis">
          <div class="sa-kpi">
            <div class="sa-kpi-l">Ближайших игр</div>
            <div class="sa-kpi-v" style="color:#f0c419">${upcoming.length}</div>
            <div class="small" style="color:#b8d4c3">Официальный календарь</div>
          </div>
          <div class="sa-kpi">
            <div class="sa-kpi-l">Абонементы</div>
            <div class="sa-kpi-v" style="color:${stState?.launched ? "#86efac" : "#fff"}">${stState?.launched ? saNum(stState.campaign?.soldCount) : "Открыты"}</div>
            <div class="small" style="color:#b8d4c3">${stState?.launched ? "Активно на сезон" : "Кампания сезона"}</div>
          </div>
        </div>
      </div>

      ${stState ? `<div id="sa_season_tickets_host"></div>` : ""}

      ${upcoming.length ? `
        <div class="panel" style="padding:12px 14px">
          <div class="small muted" style="font-weight:700;margin-bottom:8px">Выберите ближайший матч (дома или на выезде):</div>
          <div class="sa-fx-strip">
            ${upcoming.map((u) => `
              <button type="button" class="sa-fx-btn ${u.fixtureId === SELECTED_CLUB_FID ? "on" : ""}" data-select-fx="${saEsc(u.fixtureId)}">
                <div class="row sp" style="gap:6px;margin-bottom:3px">
                  <span class="small" style="font-weight:700;color:${u.role === "home" ? "#166534" : "#1d4ed8"}">${u.role === "home" ? "ДОМА" : "ВЫЕЗД"}</span>
                  ${u.isMatchOfTheTour ? `<span class="small" style="font-weight:700;color:#92400e">⭐ МАТЧ ТУРА</span>` : `<span class="small muted">${saEsc(u.label)}</span>`}
                </div>
                <div style="font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
                  ${u.role === "home" ? `против ${saEsc(u.oppName)}` : `в гостях у ${saEsc(u.oppName)}`}
                </div>
                <div class="small muted sa-num" style="margin-top:2px">
                  ${fmtD ? fmtD(u.realDate) : saEsc(u.realDate)} · ${saRub(u.plan.homeTicketPriceRub)} · квота ${u.forecast?.quotaRule?.effectiveAwayQuotaPct || 10}%
                </div>
              </button>
            `).join("")}
          </div>
        </div>
        <div id="sa_editor_host"></div>
      ` : `<div class="panel"><div class="empty">Ближайших официальных матчей пока нет.</div></div>`}

      ${recentSettled.length ? `
        <div class="panel">
          <h3 style="margin:0 0 10px">📈 Посещаемость, организация и сборы последних матчей</h3>
          <div class="wrap">
            <table>
              <thead>
                <tr>
                  <th class="l">Матч</th>
                  <th>Счёт</th>
                  <th>Посещаемость</th>
                  <th>Билет</th>
                  <th>Сборы / Чистыми</th>
                  <th class="l">Шоу и атмосфера</th>
                </tr>
              </thead>
              <tbody>
                ${recentSettled.map((r) => {
                  const att = r.attendance || {};
                  const netEur = Number(att.homeNetEur ?? 0);
                  return `
                    <tr>
                      <td class="l"><a href="#/match/${saEsc(r.fixtureId)}"><b>${saEsc(r.homeName)} — ${saEsc(r.awayName)}</b></a><div class="small muted">${saEsc(r.compName)}</div></td>
                      <td class="sa-num"><b>${saEsc(r.score)}</b></td>
                      <td class="sa-num"><b>${saNum(att.total)}</b> <span class="muted small">/ ${saNum(att.capacity)} (${att.pct || 0}%)</span>${Number(att.seasonPassAttendees || 0) > 0 ? `<div class="small muted">в т.ч. аб.: ${saNum(att.seasonPassAttendees)}</div>` : ""}</td>
                      <td class="sa-num">${saRub(att.ticketPriceRub)}</td>
                      <td class="sa-num">
                        ${r.isHome && att.homeNetRub != null
                          ? `<b style="color:${Number(att.homeNetRub) < 0 ? "#b91c1c" : "#15803d"}">${saRub(att.homeNetRub)}</b><div class="small muted">${saEur(netEur)} · баз. ${saRub(att.homeBaseOrgCostRub)}</div>`
                          : `<span class="muted small">Гостевой выезд</span>`}
                      </td>
                      <td class="l">${att.showHighlights ? saEsc(att.showHighlights) : `<span class="muted small">Без шоу-программы</span>`}</td>
                    </tr>
                  `;
                }).join("")}
              </tbody>
            </table>
          </div>
        </div>
      ` : ""}
    </div>
  `;

  const paintSeasonTicketsCard = () => {
    const host = container.querySelector("#sa_season_tickets_host") as HTMLElement | null;
    if (!host || !stState) return;

    if (stState.launched && stState.campaign) {
      const c = stState.campaign;
      const fillPct = c.maxQuotaSeats > 0 ? Math.round((c.soldCount / c.maxQuotaSeats) * 100) : 0;
      const perMatchRub = c.homeLeagueMatchesCount > 0 ? Math.round(c.priceRub / c.homeLeagueMatchesCount) : c.priceRub;
      host.innerHTML = `
        <div class="sa-section">
          <div class="sa-sec-hdr">
            <span>🎫 Сезонные абонементы (${saEsc(c.season)}) — проданы и действуют</span>
            <span class="small sa-num" style="color:#15803d;font-weight:700">+${saRub(c.grossRevenueRub)} (${saEur(c.grossRevenueEur)})</span>
          </div>
          <div class="sa-pillar-grid">
            <div class="sa-pillar-box">
              <div class="small muted">Продано абонементов</div>
              <div class="sa-num" style="font-size:18px;font-weight:800;color:var(--deep);margin-top:2px">${saNum(c.soldCount)} <span class="small muted">/ ${saNum(c.maxQuotaSeats)} (${fillPct}%)</span></div>
            </div>
            <div class="sa-pillar-box">
              <div class="small muted">Цена абонемента</div>
              <div class="sa-num" style="font-size:18px;font-weight:800;color:var(--deep);margin-top:2px">${saRub(c.priceRub)} <span class="small muted">(≈ ${saRub(perMatchRub)}/матч)</span></div>
            </div>
            <div class="sa-pillar-box">
              <div class="small muted">Покрытие матчей</div>
              <div class="sa-num" style="font-size:15px;font-weight:800;color:var(--deep);margin-top:4px">${c.homeLeagueMatchesCount} игр лиги${c.includeCup ? " + Кубок" : ""}</div>
            </div>
            <div class="sa-pillar-box">
              <div class="small muted">Выделенная квота трибун</div>
              <div class="sa-num" style="font-size:18px;font-weight:800;color:var(--deep);margin-top:2px">${c.quotaPct}% <span class="small muted">домашних мест</span></div>
            </div>
          </div>
          <div class="sa-rule-box" style="margin-top:10px;background:#f0fdf4;border-color:#86efac;color:#14532d">
            ${saEsc(c.demandSummary)} Владельцы абонементов уже оплатили вход заранее и приходят на домашние матчи даже при высоких ценах на разовые билеты.
          </div>
        </div>
      `;
      return;
    }

    const homeMatchCnt = Math.max(1, Number(stState.remainingHomeLeagueMatches || stState.totalHomeLeagueMatches || 15));
    const maxQuotaSeats = Math.max(10, Math.round(Number(stState.homeQuotaSeats || 1000) * (ST_DRAFT.quotaPct / 100)));
    const stEurText = (ST_DRAFT.priceRub / rubPerEurSt).toFixed(ST_DRAFT.priceRub < 500 ? 2 : 1).replace(/\.0$/, "");
    const perMatchEqRub = Math.round(ST_DRAFT.priceRub / homeMatchCnt);
    const fairPassAnchor = Number(stState.fairPassAnchorRub || 15000);
    const stRatio = ST_DRAFT.priceRub / Math.max(200, fairPassAnchor);

    host.innerHTML = `
      <div class="sa-section">
        <div class="sa-sec-hdr">
          <span>🎫 Сезонные абонементы (карта на ${homeMatchCnt} домашних матчей лиги)</span>
          <span class="small muted sa-num">Ориентир: ${saRub(fairPassAnchor)} (≈ ${saEur(Math.round(fairPassAnchor / rubPerEurSt))})</span>
        </div>
        <div class="sa-grid-2" style="align-items:start">
          <div style="display:flex;flex-direction:column;gap:10px">
            <div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap">
              <div style="width:140px">
                <label class="small muted" style="display:block;margin-bottom:3px">Цена абонемента (₽)</label>
                <input id="st_price_rub" type="number" min="1" max="500000" step="50" value="${ST_DRAFT.priceRub}" style="width:100%;font-weight:800" class="sa-num">
              </div>
              <div style="width:115px">
                <label class="small muted" style="display:block;margin-bottom:3px">В € (курс ${rubPerEurSt})</label>
                <input id="st_price_eur" type="number" min="0.01" max="4760" step="1" value="${stEurText}" style="width:100%;font-weight:700" class="sa-num">
              </div>
              <div style="flex:1;min-width:170px">
                <div class="row sp small muted" style="margin-bottom:3px">
                  <span>Квота мест под абонементы</span>
                  <b id="st_quota_lbl" class="sa-num">${ST_DRAFT.quotaPct}% (${saNum(maxQuotaSeats)} мест)</b>
                </div>
                <input id="st_quota_pct" type="range" min="5" max="${stState.maxAllowedQuotaPct || 55}" step="1" value="${ST_DRAFT.quotaPct}" style="width:100%;accent-color:#0d2f21">
              </div>
            </div>

            <div class="row" style="gap:6px;flex-wrap:wrap">
              <button type="button" class="sa-preset-btn ${ST_DRAFT.priceRub === rubPerEurSt ? "on" : ""}" data-st-preset="${rubPerEurSt}">1 € (${rubPerEurSt} ₽)</button>
              <button type="button" class="sa-preset-btn ${ST_DRAFT.priceRub === Math.round(fairPassAnchor * 0.7 / 100) * 100 ? "on" : ""}" data-st-preset="${Math.round(fairPassAnchor * 0.7 / 100) * 100}">Скидка 30%</button>
              <button type="button" class="sa-preset-btn ${ST_DRAFT.priceRub === fairPassAnchor ? "on" : ""}" data-st-preset="${fairPassAnchor}">Рыночная (${saRub(fairPassAnchor)})</button>
              <button type="button" class="sa-preset-btn ${ST_DRAFT.priceRub === fairPassAnchor * 3 ? "on" : ""}" data-st-preset="${fairPassAnchor * 3}">Премиум ×3</button>
              <button type="button" class="sa-preset-btn ${ST_DRAFT.priceRub === 150000 ? "on" : ""}" data-st-preset="150000">150 000 ₽</button>
            </div>

            <label style="display:inline-flex;align-items:center;gap:7px;font-size:12.5px;cursor:pointer">
              <input type="checkbox" id="st_include_cup" ${ST_DRAFT.includeCup ? "checked" : ""} style="accent-color:#0d2f21">
              <span>Включить в абонемент домашние матчи Кубка России (повышает спрос болельщиков)</span>
            </label>
          </div>

          <div style="background:#f8fbf9;border:1px solid #cce0d2;border-radius:9px;padding:12px 14px;display:flex;flex-direction:column;gap:6px">
            <div class="sa-stat-row"><span>Домашних игр лиги в запасе</span><b class="sa-num">${homeMatchCnt}</b></div>
            <div class="sa-stat-row"><span>Удельная цена 1 матча по карте</span><b class="sa-num">${saRub(perMatchEqRub)}</b></div>
            <div class="sa-stat-row"><span>Базовая организация 1 матча арены</span><b class="sa-num" style="color:#b91c1c">−${saRub(stState.baseOrgPerMatchRub)}</b></div>
            ${stRatio <= 0.16 ? `<div class="small" style="color:#991b1b;font-weight:700">По символической цене квоту выкупят мгновенно, но выручка не покроет расходы матчей.</div>` : stRatio >= 4.0 ? `<div class="small" style="color:#92400e;font-weight:700">Завышенная цена отпугнёт фанатов — купят считанные единицы.</div>` : `<div class="small muted">Выручка сразу поступит на счёт клуба, а владельцы карт обеспечат базу посещаемости дома.</div>`}
            <button type="button" class="btn" id="st_launch_btn" style="width:100%;margin-top:4px;padding:9px 12px;font-weight:700">🚀 Запустить продажу абонементов на сезон</button>
          </div>
        </div>
      </div>
    `;

    host.querySelector("#st_price_rub")?.addEventListener("change", (ev: any) => {
      ST_DRAFT.priceRub = Math.max(1, Math.min(500_000, Math.round(Number(ev.target.value || fairPassAnchor))));
      paintSeasonTicketsCard();
    });
    host.querySelector("#st_price_eur")?.addEventListener("change", (ev: any) => {
      const eur = Math.max(0.01, Math.min(4760, Number(ev.target.value || 1)));
      ST_DRAFT.priceRub = Math.max(1, Math.min(500_000, Math.round(eur * rubPerEurSt)));
      paintSeasonTicketsCard();
    });
    const quotaInp = host.querySelector("#st_quota_pct") as HTMLInputElement | null;
    if (quotaInp) {
      quotaInp.oninput = () => {
        const pct = Math.max(5, Math.min(stState.maxAllowedQuotaPct || 55, Math.round(Number(quotaInp.value || 25))));
        ST_DRAFT.quotaPct = pct;
        const lbl = host.querySelector("#st_quota_lbl");
        const seats = Math.max(10, Math.round(Number(stState.homeQuotaSeats || 1000) * (pct / 100)));
        if (lbl) lbl.textContent = `${pct}% (${saNum(seats)} мест)`;
      };
      quotaInp.onchange = () => paintSeasonTicketsCard();
    }
    host.querySelector("#st_include_cup")?.addEventListener("change", (ev: any) => {
      ST_DRAFT.includeCup = !!ev.target.checked;
      paintSeasonTicketsCard();
    });
    host.querySelectorAll("[data-st-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ST_DRAFT.priceRub = Math.max(1, Math.min(500_000, Number((btn as HTMLElement).dataset.stPreset || fairPassAnchor)));
        paintSeasonTicketsCard();
      });
    });
    host.querySelector("#st_launch_btn")?.addEventListener("click", async () => {
      const res = await act(
        () =>
          api("/club/stadium/season-tickets", {
            teamId: tid,
            priceRub: ST_DRAFT.priceRub,
            quotaPct: ST_DRAFT.quotaPct,
            includeCup: ST_DRAFT.includeCup,
          }),
        "Сезонные абонементы проданы! Средства зачислены на счёт клуба."
      );
      if (res?.hub) {
        clubData.stadiumMatchday = res.hub;
        clubData.fanRating = res.hub.fanRating;
        onRefresh();
      }
    });
  };

  paintSeasonTicketsCard();

  container.querySelectorAll("[data-select-fx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      SELECTED_CLUB_FID = (btn as HTMLElement).dataset.selectFx || "";
      renderClubStadiumTab(container, clubData, onRefresh, SELECTED_CLUB_FID);
    });
  });

  if (selectedFx && draft) paintEditor();
}

function renderMatchdaySummaryStrip(matchData: any): string {
  ensureStadiumActStyles();
  const f = matchData?.fixture;
  if (!f || f.intraSquad) return "";
  const att = matchData?.attendance || f?.attendance || null;
  const sp = matchData?.stadiumPlan || null;
  if (!att && !sp) return "";

  if (att && (att.total != null || att.totalAttendance != null) && (Number(att.total ?? att.totalAttendance) > 0 || att.homeNetRub != null)) {
    const total = att.total ?? att.totalAttendance ?? 0;
    const pct = att.pct ?? att.fillPct ?? 0;
    const stPass = Number(att.seasonPassAttendees || 0);
    const hasFinance = att.homeNetRub != null;
    const netPos = Number(att.homeNetRub || 0) >= 0;
    return `
      <div class="sa-match-strip">
        <div class="sa-match-strip-top">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <span style="font-weight:800;color:var(--deep)">👥 Посещаемость: <span class="sa-num">${saNum(total)} / ${saNum(att.capacity)}</span> (${pct}%)${stPass > 0 ? ` <span class="small muted">(в т.ч. ${saNum(stPass)} по абонементам)</span>` : ""}</span>
            <span>·</span>
            <span>🚌 Гостевых болельщиков: <b class="sa-num">${saNum(att.awayFans)}</b> <span class="muted small">(квота ${att.awayQuotaPct || 10}%)</span></span>
            <span>·</span>
            <span>🎟️ Билет: <b class="sa-num">${saRub(att.ticketPriceRub)}</b>${att.awayBuyoutPct > 0 && att.awayResalePriceRub < att.ticketPriceRub ? ` <span class="small" style="color:#15803d">(выездным фанатам по ${saRub(att.awayResalePriceRub)})</span>` : ""}</span>
          </div>
          ${att.recordBroken ? `<span class="small" style="color:#713f12;font-weight:800">🏆 Рекорд арены!</span>` : ""}
        </div>
        ${hasFinance ? `
          <div class="small sa-num" style="color:#334155">
            💰 Разовые сборы: <b>${saRub(att.homeGateRevenueRub)}</b> · Базовая орг. матча: <b style="color:#b91c1c">−${saRub(att.homeBaseOrgCostRub)}</b> · Итог арены: <b style="color:${netPos ? "#15803d" : "#b91c1c"}">${saRub(att.homeNetRub)} (${saEur(att.homeNetEur)})</b>
          </div>
        ` : ""}
        ${att.showHighlights ? `<div class="small" style="color:#0d2f21">🎭 <b>Шоу перед матчем:</b> ${saEsc(att.showHighlights)}</div>` : ""}
        ${att.atmosphereLabel ? `<div class="small muted">📢 ${saEsc(att.atmosphereLabel)}</div>` : ""}
      </div>
    `;
  }

  if (sp && sp.totalAttendance != null && Number(sp.totalAttendance) > 0) {
    const pct = sp.fillPct ?? 0;
    return `
      <div class="sa-match-strip">
        <div class="sa-match-strip-top">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13px">
            <span style="font-weight:800;color:var(--deep)">👥 На трибунах: <span class="sa-num">${saNum(sp.totalAttendance)} / ${saNum(sp.capacity)}</span> (${pct}%)</span>
            <span>·</span>
            <span>🚌 Гостевой сектор: <b class="sa-num">${saNum(sp.awayFans)}</b> <span class="muted small">(квота ${sp.effectiveAwayQuotaPct}%)</span></span>
            <span>·</span>
            <span>🎟️ Билет: <b class="sa-num">${saRub(sp.homeTicketPriceRub)}</b></span>
          </div>
          ${sp.isMatchOfTheTour ? `<span class="small" style="color:#92400e;font-weight:700">⭐ Шоу-программа Матча тура</span>` : ""}
        </div>
        ${sp.showHighlights ? `<div class="small" style="color:#0d2f21">🎭 <b>Программа на арене:</b> ${saEsc(sp.showHighlights)}</div>` : ""}
        ${sp.atmosphereLabel ? `<div class="small muted">📢 ${saEsc(sp.atmosphereLabel)}</div>` : ""}
      </div>
    `;
  }

  return `
    <div class="sa-match-strip">
      <div class="sa-match-strip-top">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13px">
          <span>🏟 Вместимость: <b class="sa-num">${saNum(sp.capacity)}</b> мест</span>
          <span>·</span>
          <span>🎟️ Средний билет: <b class="sa-num">${saRub(sp.homeTicketPriceRub)}</b></span>
          ${Number(sp.seasonPassHolders || 0) > 0 ? `<span>·</span><span>🎫 Абонементы: <b class="sa-num">${saNum(sp.seasonPassHolders)}</b></span>` : ""}
          <span>·</span>
          <span>🚌 Квота гостей: <b>${sp.effectiveAwayQuotaPct}%</b> (до <b class="sa-num">${saNum(sp.awayQuotaSeats)}</b> мест)${sp.awayBuyoutPct > 0 && sp.awayResalePriceRub < sp.homeTicketPriceRub ? ` · <span style="color:#15803d">выкуп клуба по ${saRub(sp.awayResalePriceRub)}</span>` : ""}</span>
        </div>
        ${sp.isMatchOfTheTour ? `<span class="small" style="color:#92400e;font-weight:700">⭐ Шоу-программа Матча тура</span>` : ""}
      </div>
      ${sp.showHighlights ? `<div class="small" style="color:#0d2f21">🎭 <b>Программа на арене:</b> ${saEsc(sp.showHighlights)}</div>` : ""}
      ${sp.homeAppealText || sp.awayAppealText ? `<div class="small muted">📣 ${sp.homeAppealText ? `Хозяева: «${saEsc(sp.homeAppealText)}»` : ""}${sp.homeAppealText && sp.awayAppealText ? " · " : ""}${sp.awayAppealText ? `Гости: «${saEsc(sp.awayAppealText)}»` : ""}</div>` : ""}
    </div>
  `;
}

async function renderPeoplesRatingPanel(container: HTMLElement) {
  ensureStadiumActStyles();
  const { api } = getAppBridge();
  container.innerHTML = `<div class="panel"><div class="empty">Загрузка Народного рейтинга клубов…</div></div>`;

  let data: any;
  try {
    data = await api("/stadium/peoples-rating");
  } catch (err: any) {
    container.innerHTML = `<div class="panel warn">Не удалось загрузить рейтинг: ${saEsc(err?.message || err)}</div>`;
    return;
  }

  const fullList: any[] = data?.leaderboard || [];
  const activeCount = fullList.filter((x) => (x.stats?.totalActions || 0) > 0).length;

  const drawTable = () => {
    const q = PR_SEARCH_Q.trim().toLowerCase();
    const filtered = fullList.filter((r) => {
      if (PR_FILTER_COMP && r.comp !== PR_FILTER_COMP) return false;
      if (PR_ONLY_ACTIVE && !(r.stats?.totalActions > 0)) return false;
      if (
        q &&
        !String(r.teamName || "").toLowerCase().includes(q) &&
        !String(r.city || "").toLowerCase().includes(q) &&
        !String(r.stadiumName || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const box = container.querySelector("#pr_table_host") as HTMLElement | null;
    if (!box) return;
    if (!filtered.length) {
      box.innerHTML = `<div class="panel"><div class="empty">Клубы по фильтру не найдены.</div></div>`;
      return;
    }

    box.innerHTML = `
      <div class="panel wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th class="l">Клуб</th>
              <th class="l">Лига / Город</th>
              <th>Народный рейтинг</th>
              <th>Акций вне поля</th>
              <th>В будние дни</th>
              <th>Состав / Тренер</th>
              <th class="l">Последняя работа с обществом</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map((r, idx) => {
              const st = r.stats || {};
              const last = st.lastActivity || null;
              const isOpen = PR_EXPANDED_TID === r.teamId;
              const logs: any[] = r.recentLogs || [];
              const pillars = r.pillars || {};
              return `
                <tr data-pr-row="${saEsc(r.teamId)}" style="cursor:pointer">
                  <td class="pos sa-num">${idx + 1}</td>
                  <td class="l">
                    <a href="#/team/${saEsc(r.teamId)}" class="t-cell" style="text-decoration:none;color:inherit" onclick="event.stopPropagation()">
                      ${r.logo ? `<img class="t-logo" src="${saEsc(r.logo)}" alt=""/>` : ""}
                      <b>${saEsc(r.teamName)}</b>
                    </a>
                  </td>
                  <td class="l">
                    <div class="small" style="font-weight:700">${saEsc(r.compName)}</div>
                    <div class="small muted">${saEsc(r.city || r.stadiumName || "—")}</div>
                  </td>
                  <td>
                    <div class="sa-nr-pill-track">
                      <b class="sa-num" style="font-size:15px;color:${r.score >= 70 ? "#15803d" : r.score >= 45 ? "#0d2f21" : "#64748b"}">${r.score}</b>
                      <span class="small muted">/100</span>
                    </div>
                    <div class="sa-bar-track"><div class="sa-bar-fill" style="width:${r.score}%"></div></div>
                  </td>
                  <td class="sa-num">
                    <b>${st.totalActions || 0}</b>
                    <div class="small muted">${st.uniqueCategoriesCount ? `тем: ${st.uniqueCategoriesCount}` : "не велась"}</div>
                  </td>
                  <td class="sa-num">
                    <b>${st.weekdayActions || 0}</b>
                    <div class="small muted">${st.orphanageAndHospitalActions ? `детдома/больн.: ${st.orphanageAndHospitalActions}` : "будни вне игр"}</div>
                  </td>
                  <td class="sa-num">
                    <b>${st.playersParticipatedTotal || 0} игр.</b>
                    <div class="small muted">${st.coachParticipatedCount ? `с тренером: ${st.coachParticipatedCount}` : "—"}</div>
                  </td>
                  <td class="l">
                    ${last ? `
                      <div class="small" style="font-weight:700;color:#14532d">${last.icon || "🤝"} ${saEsc(last.categoryTitle)} · ${saEsc(last.venueName)}</div>
                      <div class="small muted sa-num">${saEsc(last.weekdayShort)}, ${formatDateRuShort(last.activityDate)} · +${Number(last.deltaPoints || 0).toFixed(1)}</div>
                    ` : `<span class="small muted">Акций вне поля пока нет</span>`}
                  </td>
                </tr>
                ${isOpen ? `
                  <tr class="sa-pr-detail-row">
                    <td colspan="8" class="l">
                      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:8px">
                        <div class="small" style="color:#0d2f21;font-weight:700">
                          Составляющие Народного рейтинга: Будни ${pillars.weekdayWork || 0}/35 · Забота ${pillars.socialCare || 0}/30 · Состав ${pillars.playerPresence || 0}/20 · Город ${pillars.cityImpact || 0}/15
                        </div>
                        <a href="#/team/${saEsc(r.teamId)}" class="small" style="font-weight:700;color:#15803d">Открыть профиль клуба →</a>
                      </div>
                      ${logs.length ? `
                        <div style="display:flex;flex-direction:column;gap:6px">
                          ${logs.map((lg) => `
                            <div style="background:#fff;border:1px solid var(--line);border-radius:8px;padding:8px 10px">
                              <div class="row sp" style="gap:8px;flex-wrap:wrap">
                                <span class="small" style="font-weight:700">${saEsc(lg.label)}</span>
                                <span class="small sa-num" style="font-weight:800;color:#15803d">+${Number(lg.delta || 0).toFixed(1)}</span>
                              </div>
                              ${lg.reactionText ? `<div class="small muted" style="margin-top:3px">${saEsc(lg.reactionText)}</div>` : ""}
                            </div>
                          `).join("")}
                        </div>
                      ` : `<div class="small muted">Клуб ещё не выезжал на общественные инициативы вне поля (детские дома, школы, больницы, дворовые площадки).</div>`}
                    </td>
                  </tr>
                ` : ""}
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;

    box.querySelectorAll("[data-pr-row]").forEach((tr) => {
      tr.addEventListener("click", () => {
        const tid = (tr as HTMLElement).dataset.prRow || "";
        PR_EXPANDED_TID = PR_EXPANDED_TID === tid ? "" : tid;
        drawTable();
      });
    });
  };

  const comps = [
    ["", "Все лиги"],
    ["rpl", "РПЛ"],
    ["fnl", "ФНЛ"],
    ["2la_gold", "2Л-А Золото"],
    ["2la_silver", "2Л-А Серебро"],
    ["media", "Медиалига"],
  ];

  container.innerHTML = `
    <div class="sa-wrap">
      <div class="sa-hero">
        <div style="flex:1;min-width:260px">
          <div style="font-size:11px;letter-spacing:.4px;color:#f0c419;font-weight:700">Активность вне поля и работа с обществом</div>
          <h2 style="margin:4px 0 6px;color:#fff;text-wrap:balance">🔥 Народный рейтинг клубов</h2>
          <div style="font-size:12.5px;color:#d6e8dc;max-width:700px;line-height:1.5">
            Считается не по количеству зрителей на стадионе и не по цене билетов, а по реальным делам клуба вне поля в обычные будние дни: визитам игроков в детские дома, больницы и школы, тренировкам во дворах и помощи жителям города.
          </div>
        </div>
        ${fullList[0] ? `
          <div class="sa-kpi" style="min-width:205px">
            <div class="sa-kpi-l">Лидер Народного рейтинга</div>
            <div class="sa-kpi-v" style="font-size:15px;color:#f0c419">${saEsc(fullList[0].teamName)}</div>
            <div class="small sa-num" style="color:#d6e8dc">${fullList[0].score}/100 · будних акций: ${fullList[0].stats?.weekdayActions || 0}</div>
          </div>
        ` : ""}
      </div>

      <div class="panel" style="padding:12px 14px">
        <div class="row sp" style="gap:10px;flex-wrap:wrap">
          <div class="row" style="gap:6px;flex-wrap:wrap">
            ${comps.map(([id, lbl]) => `<button type="button" class="btn sm ${PR_FILTER_COMP === id ? "" : "alt"}" data-pr-comp="${id}" style="white-space:nowrap">${lbl}</button>`).join("")}
            <button type="button" class="btn sm ${PR_ONLY_ACTIVE ? "" : "alt"}" id="pr_only_active" style="white-space:nowrap">С акциями (${activeCount})</button>
          </div>
          <input id="pr_search" value="${saEsc(PR_SEARCH_Q)}" placeholder="🔍 Поиск клуба или города…" style="min-width:210px">
        </div>
      </div>

      <div id="pr_table_host"></div>
    </div>
  `;

  drawTable();
  container.querySelectorAll("[data-pr-comp]").forEach((btn) => {
    btn.addEventListener("click", () => {
      PR_FILTER_COMP = (btn as HTMLElement).dataset.prComp || "";
      renderPeoplesRatingPanel(container);
    });
  });
  container.querySelector("#pr_only_active")?.addEventListener("click", () => {
    PR_ONLY_ACTIVE = !PR_ONLY_ACTIVE;
    renderPeoplesRatingPanel(container);
  });
  container.querySelector("#pr_search")?.addEventListener("input", (ev: any) => {
    PR_SEARCH_Q = ev.target.value;
    drawTable();
  });
}

async function renderPeoplesRatingPage(container: HTMLElement) {
  await renderPeoplesRatingPanel(container);
}

async function fetchTeamRatingBadge(teamId: string) {
  const { api } = getAppBridge();
  if (!api || !teamId) return null;
  try {
    const data = await api("/stadium/peoples-rating");
    const list: any[] = data?.leaderboard || [];
    const idx = list.findIndex((x) => x.teamId === teamId);
    if (idx < 0) return null;
    return { rank: idx + 1, total: list.length, ...list[idx] };
  } catch {
    return null;
  }
}

window.__RPL_STADIUM_ACT__ = {
  renderClubStadiumTab,
  renderClubCommunityTab,
  renderMatchdaySummaryStrip,
  renderPeoplesRatingPage,
  renderPeoplesRatingPanel,
  fetchTeamRatingBadge,
};
