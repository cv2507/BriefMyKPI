export type Cadence = 'Weekly' | 'Monthly'
export type AudienceTab = 'Executive' | 'Product' | 'Operations'

export interface SummaryKpiRow {
  id: string
  label: string
  value: string
}

export interface AudienceBriefContent {
  bullets: [string, string, string]
  blindSpot: string
}

export interface IndustryPreset {
  id: string
  name: string
  group:
    | 'PRIMARY'
    | 'CREATIVE & CULTURE'
    | 'OPERATIONS & SERVICES'
    | 'TECH & BUSINESS'
    | 'CUSTOM'
  kpis: Array<{ label: string; value: string }>
  defaultContext: string
  sampleBriefs: Record<AudienceTab, AudienceBriefContent>
}

export const PRIMARY_PRESET_IDS = [
  'trust-safety-ops',
  'fintech-payments',
  'operations-queues',
] as const

export const DROPDOWN_GROUPS: Array<{
  heading: 'CREATIVE & CULTURE' | 'OPERATIONS & SERVICES' | 'TECH & BUSINESS'
  ids: string[]
}> = [
  {
    heading: 'CREATIVE & CULTURE',
    ids: ['arts-culture', 'fashion-apparel', 'music-entertainment'],
  },
  {
    heading: 'OPERATIONS & SERVICES',
    ids: [
      'aviation',
      'healthcare-clinics',
      'hospitality',
      'nonprofit-education',
      'supply-chain-logistics',
    ],
  },
  {
    heading: 'TECH & BUSINESS',
    ids: ['ecommerce-retail', 'hr-recruiting', 'marketing-growth', 'saas-sales'],
  },
]

export const INDUSTRY_PRESETS: IndustryPreset[] = [
  // Primary quick-access pills
  {
    id: 'trust-safety-ops',
    name: 'Trust & Safety Ops',
    group: 'PRIMARY',
    kpis: [
      { label: 'Policy Review SLA', value: '96.2%' },
      { label: 'False Positive Rate', value: '4.1% -> 2.8%' },
      { label: 'Appeal Reversal Volume', value: '-14%' },
    ],
    defaultContext: 'Automated moderation triage queue',
    sampleBriefs: {
      Executive: {
        bullets: [
          'SLA compliance held at **96.2%** while cutting false-positive removals from **4.1% to 2.8%**, materially lowering customer friction risk.',
          'Appeal reversals declined **14%**, signaling stronger alignment between automated classifiers and human policy judgment.',
          '**Maintain current reviewer capacity** while directing QA time toward emerging synthetic-media edge cases.',
        ],
        blindSpot:
          'Does the 2.8% false-positive gain mask slower escalation on high-severity categories that make up less than 2% of total queue volume?',
      },
      Product: {
        bullets: [
          'Classifier precision improved (false positives down from **4.1% to 2.8%**) without extending review turnaround past SLA.',
          'Appeal reversals fell **14%**, suggesting recent policy-label clarifications reduced ambiguous borderline enforcement.',
          '**Prioritize telemetry on first-time flagged users** so repeat false positives do not quietly depress onboarding activation.',
        ],
        blindSpot:
          'Are appeals declining because enforcement accuracy improved, or because friction in the appeal submission UI discouraged users from contesting decisions?',
      },
      Operations: {
        bullets: [
          'Team hit **96.2%** Policy Review SLA across the period with improved first-pass accuracy (**4.1% to 2.8%** false positives).',
          'Lower appeal volume (**-14%**) freed secondary escalation hours that can now clear aging complex-case backlogs.',
          '**Audit shift handoffs** during peak overnight spikes to keep turnaround variance tight across all regional queues.',
        ],
        blindSpot:
          'Average SLA can hide tail latency: check whether the oldest 5% of escalated tickets still sit past 24 hours.',
      },
    },
  },
  {
    id: 'fintech-payments',
    name: 'Fintech Payments',
    group: 'PRIMARY',
    kpis: [
      { label: 'Authorization Rate', value: '97.4%' },
      { label: 'Dispute / Chargeback Rate', value: '0.42% -> 0.51%' },
      { label: 'Instant Payout Adoption', value: '+22%' },
    ],
    defaultContext: 'Card checkout and merchant payouts',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Core payment reliability stayed healthy at **97.4%** authorization, supporting strong merchant volume and **+22%** instant payout adoption.',
          'Chargeback rate drifted from **0.42% to 0.51%**; still manageable, though nearing card-network monitoring comfort thresholds.',
          '**Tighten merchant risk checks** on newly onboarded high-ticket categories before next cycle.',
        ],
        blindSpot:
          'Is the +22% surge in instant payouts coming primarily from low-risk tenured merchants, or from newly onboarded cohorts where fraud lag has not yet surfaced?',
      },
      Product: {
        bullets: [
          'Authorization rate at **97.4%** validates recent smart-routing retries, while instant payout adoption rose **22%** after fee-clarity updates.',
          'Rising disputes (**0.42% to 0.51%**) warrant stronger step-up verification only on flagged checkout flows so conversion stays intact.',
          '**Surface clearer billing descriptors** on receipts to reduce unrecognized-charge disputes before customers contact their issuer.',
        ],
        blindSpot:
          'Friendly fraud and descriptor confusion often drive early dispute spikes. Check how much of the +9 bps jump came from a single merchant vertical.',
      },
      Operations: {
        bullets: [
          'Authorization held firm at **97.4%**, keeping support ticket volume around declined transactions stable across peak hours.',
          'Dispute rate ticked up from **0.42% to 0.51%**, increasing manual evidence-pack preparation load for risk operations.',
          '**Automate receipt and delivery-proof attachment** on top dispute reason codes to recover analyst capacity this cycle.',
        ],
        blindSpot:
          'Track payout reversal exposure alongside adoption: instant settlements remove the multi-day buffer that typically catches late fraud.',
      },
    },
  },
  {
    id: 'operations-queues',
    name: 'Operations & Queues',
    group: 'PRIMARY',
    kpis: [
      { label: 'First Response SLA', value: '91.5%' },
      { label: 'Queue Backlog Depth', value: '420 -> 510' },
      { label: 'Cost per Resolution', value: '-8%' },
    ],
    defaultContext: 'Customer support desk and escalations',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Unit efficiency improved with cost per resolution down **8%**, while First Response SLA stayed above **91%**.',
          'Queue backlog expanded from **420 to 510** open cases (**+21%**), signaling intake demand outpaced resolution throughput.',
          '**Add temporary flex coverage or tighten deflection** before backlog growth erodes SLA margins.',
        ],
        blindSpot:
          'Lower cost per resolution (-8%) can signal healthier automation, or it can hide rushed closures that inflate reopened tickets next week.',
      },
      Product: {
        bullets: [
          'Growing queue depth (**420 to 510**) points to a **self-service gap** rather than pure agent pacing, despite 91.5% initial response.',
          'Resolution unit costs dropped **8%**, creating headroom to invest in top-3 issue deflection flows inside the help center.',
          '**Review tag frequency on the 90 net backlog additions** to isolate recent release regressions driving repeat contacts.',
        ],
        blindSpot:
          'Check reopen rates and CSAT alongside resolution cost; premature deflection often hides frustrated users who abandon support altogether.',
      },
      Operations: {
        bullets: [
          'First Response SLA landed at **91.5%**, yet active backlog climbed from **420 to 510** as complex Tier-2 transfers aged.',
          'Resolution cost improved **8%** through macro standardization and streamlined intake categorization.',
          '**Rebalance two senior specialists** toward backlog burn-down blocks until open cases drop back below 400.',
        ],
        blindSpot:
          'Are new tickets arriving evenly across the week, or concentrated inside a 4-hour weekday surge that masks steady baseline staffing?',
      },
    },
  },

  // CREATIVE & CULTURE (A to Z)
  {
    id: 'arts-culture',
    name: 'Arts & Culture',
    group: 'CREATIVE & CULTURE',
    kpis: [
      { label: 'Exhibition Attendance', value: '84% cap.' },
      { label: 'Member Renewal Rate', value: '76% -> 81%' },
      { label: 'Online Ticket Share', value: '+19%' },
    ],
    defaultContext: 'Seasonal gallery programming & memberships',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Programming demand reached **84% capacity** alongside a 5-point lift in member renewals (**76% to 81%**), strengthening recurring support.',
          'Online ticket share grew **19%**, improving advance revenue predictability and lowering walk-up ticketing volatility.',
          '**Lock next season’s flagship calendar early** to capture renewal momentum and sponsor commitments.',
        ],
        blindSpot:
          'Is the 84% capacity driven by one marquee weekend exhibition while weekday gallery hours remain underutilized?',
      },
      Product: {
        bullets: [
          'Digital ticketing adoption (**+19%**) confirms mobile entry reduced checkout drop-off ahead of peak gallery weekends.',
          'Member renewal gains (**76% to 81%**) reflect stronger perceived value from early-access member previews.',
          '**Test simplified mobile pass renewals** and companion guest passes to convert single-visit buyers into annual members.',
        ],
        blindSpot:
          'Verify whether older walk-up patrons are experiencing friction as digital ticket share accelerates.',
      },
      Operations: {
        bullets: [
          'Attendance at **84% capacity** keeps front-of-house traffic steady while digital pre-sales (**+19%**) shorten lobby entry queues.',
          'Higher member renewals (**76% to 81%**) increase demand for timed-entry check-in support on preview evenings.',
          '**Align docent and security rosters** with advance online ticket curves rather than trailing prior-year averages.',
        ],
        blindSpot:
          'Check coat-check, restroom, and cafe flow during peak afternoon slots. Bottlenecks usually show up in exit surveys before attendance drops.',
      },
    },
  },
  {
    id: 'fashion-apparel',
    name: 'Fashion & Apparel',
    group: 'CREATIVE & CULTURE',
    kpis: [
      { label: 'Monthly Sell-Through', value: '78%' },
      { label: 'Return Rate', value: '11% -> 14%' },
      { label: 'Repeat Buyers', value: '+16%' },
    ],
    defaultContext: 'Seasonal DTC apparel collection',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Full-price velocity remains strong with **78%** monthly sell-through and **+16%** growth in repeat buyer volume.',
          'Return rate rose from **11% to 14%**, trimming net realized margin and adding reverse-logistics overhead.',
          '**Tighten fit and sizing consistency** on top-selling silhouettes before expanding next season’s unit buy.',
        ],
        blindSpot:
          'Strong sell-through (78%) measures gross demand, not net margin. Confirm which hero SKUs stay profitable after deducting 14% returns.',
      },
      Product: {
        bullets: [
          'Repeat buyer growth (**+16%**) and **78%** sell-through confirm collection resonance with core returning customers.',
          'A 3-point return climb (**11% to 14%**) points to **fit uncertainty, colorway mismatch, or bracketing** at checkout.',
          '**Test garment measurement tables** and verified-buyer fit sliders above the fold on the highest-return product pages.',
        ],
        blindSpot:
          'Segment returns by reason code before changing the site: "too small" vs. "arrived late" demand completely different fixes.',
      },
      Operations: {
        bullets: [
          '**78%** sell-through accelerates warehouse replenishment while repeat buyer volume (**+16%**) lifts steady weekly fulfillment.',
          'Returns climbing from **11% to 14%** add inspection, steaming, and restocking pressure that can slow outbound dispatch.',
          '**Fast-track grade-A returns back into live inventory** within 48 hours to avoid stockouts on core sizes.',
        ],
        blindSpot:
          'Check whether return surges concentrate in a single carrier lane or factory lot where sizing tolerances drifted out of spec.',
      },
    },
  },
  {
    id: 'music-entertainment',
    name: 'Music & Entertainment',
    group: 'CREATIVE & CULTURE',
    kpis: [
      { label: 'Active Stream Retention', value: '64%' },
      { label: 'Merch / VIP Attach Rate', value: '12% -> 15%' },
      { label: 'Presave Conversion', value: '+21%' },
    ],
    defaultContext: 'Album release cycle and live tour presale',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Fan engagement deepened across the cycle: **64%** stream retention paired with a **+21%** lift in presave conversion.',
          'High-margin merch and VIP attach climbed from **12% to 15%**, diversifying revenue beyond baseline streaming payouts.',
          '**Bundle exclusive digital editions** ahead of the next announcement window to capture peak audience warmth.',
        ],
        blindSpot:
          'Verify whether the +21% presave lift translated into week-two listening durability rather than one-day release curiosity.',
      },
      Product: {
        bullets: [
          'Presave conversion (**+21%**) and **64%** stream retention validate a tighter path from short-form clips to streaming apps.',
          'Merch and VIP attach rising from **12% to 15%** shows fans respond well to contextual post-ticket upsells.',
          '**Reduce checkout steps on mobile merch bundles** to preserve conversion during high-traffic release drops.',
        ],
        blindSpot:
          'Compare organic and paid fan cohorts separately. Paid traffic often lifts presaves while diluting 30-day retention.',
      },
      Operations: {
        bullets: [
          'Rising merch and VIP attach (**12% to 15%**) increases fulfillment packing complexity and venue credentialing load.',
          '**64%** stream retention and **+21%** presave velocity confirm release-day traffic peaks stayed well supported.',
          '**Lock supplier safety stock** on top-size apparel and confirm tour-stop VIP check-in lists 72 hours before doors.',
        ],
        blindSpot:
          'Delayed merch fulfillment after strong attach spikes generates outsized customer service volume and chargeback risk.',
      },
    },
  },

  // OPERATIONS & SERVICES (A to Z)
  {
    id: 'aviation',
    name: 'Aviation',
    group: 'OPERATIONS & SERVICES',
    kpis: [
      { label: 'On-Time Departure', value: '86.4%' },
      { label: 'Turnaround Time', value: '41 -> 47 min' },
      { label: 'Baggage Mishandling', value: '-18%' },
    ],
    defaultContext: 'Airport gate operations and customer desk',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Baggage reliability improved sharply (**-18%** mishandling), strengthening passenger trust while on-time departures held at **86.4%**.',
          'Gate turnaround widened from **41 to 47 min** (**+15%**), creating downstream schedule recovery pressure on peak banks.',
          '**Prioritize a turnaround root-cause review** before seasonal schedule density tightens aircraft utilization further.',
        ],
        blindSpot:
          'A single weather or air-traffic event can skew station averages. Separate controllable ramp delays from external airspace holds.',
      },
      Product: {
        bullets: [
          'Digital bag-tag scanning supported an **18%** drop in mishandling, improving self-service journey confidence.',
          'Longer turnarounds (**41 to 47 min**) elevate missed-connection risk and rebooking volume in the passenger app.',
          '**Push proactive boarding-group nudges** and clear standby rebooking options earlier during tight turnaround windows.',
        ],
        blindSpot:
          'Check whether mobile boarding notifications are creating early gate congestion that slows wheelchair and priority pre-boarding.',
      },
      Operations: {
        bullets: [
          'Ramp teams delivered an **18%** reduction in mishandled bags while maintaining **86.4%** on-time departure.',
          'Average turnaround slipped 6 minutes (**41 to 47 min**), compressing buffer between inbound arrival and outbound pushback.',
          '**Audit cabin-clean, fueling, and catering handoffs** on the slowest 10% of turns to recover those 6 minutes.',
        ],
        blindSpot:
          'Confirm whether ground-crew overtime is masking a structural staffing gap during evening arrival banks.',
      },
    },
  },
  {
    id: 'healthcare-clinics',
    name: 'Healthcare & Clinics',
    group: 'OPERATIONS & SERVICES',
    kpis: [
      { label: 'Appointment Fill Rate', value: '92%' },
      { label: 'Avg. Patient Wait Time', value: '14 -> 17 days' },
      { label: 'No-Show Rate', value: '-2.1 pp' },
    ],
    defaultContext: 'Outpatient clinic scheduling & intake',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Schedule utilization hit **92%** and automated reminders trimmed no-shows by **2.1 pp**, lifting effective clinic throughput.',
          'New-patient wait times widened from **14 to 17 days**, signaling demand growth outpacing available provider templates.',
          '**Evaluate extended-hour or floating clinician blocks** at the highest-backlog locations before patient attrition rises.',
        ],
        blindSpot:
          'High fill rates (92%) look efficient financially, yet leave zero slack for urgent same-week visits or acute follow-ups.',
      },
      Product: {
        bullets: [
          'Digital SMS reminders reduced no-shows by **2.1 pp** and kept appointment fill rates firmly at **92%**.',
          'Rising **17-day wait times** create a clear opening for **waitlist auto-fill notifications** when cancellations happen within 48 hours.',
          '**Simplify mobile pre-visit intake forms** so front-desk teams spend less check-in time fixing missing insurance fields.',
        ],
        blindSpot:
          'Track cancellation timing closely. Patients who cancel late may not respond to reminders sent only 48 hours ahead.',
      },
      Operations: {
        bullets: [
          'Clinic schedules ran at **92%** capacity with **2.1 pp** fewer no-shows, keeping daily clinician hours highly productive.',
          'Wait time drifted from **14 to 17 days**, raising inbound call volume from patients seeking earlier openings.',
          '**Shift routine follow-ups to telehealth blocks** where appropriate to reopen in-person new-patient slots.',
        ],
        blindSpot:
          'Break down wait times by specialty and site; network averages often conceal 25+ day bottlenecks at one clinic.',
      },
    },
  },
  {
    id: 'hospitality',
    name: 'Hospitality',
    group: 'OPERATIONS & SERVICES',
    kpis: [
      { label: 'Occupancy Rate', value: '81%' },
      { label: 'Guest Check-In Wait', value: '6 -> 9 min' },
      { label: 'Direct Booking Share', value: '+14%' },
    ],
    defaultContext: 'Boutique hotel front desk & bookings',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Core demand remained robust at **81%** occupancy while direct bookings rose **14%**, reducing third-party OTA commission drag.',
          'Check-in waits stretched from **6 to 9 min**, risking softer arrival impressions on peak corporate and weekend nights.',
          '**Smooth afternoon check-in throughput** without sacrificing direct-channel margin gains.',
        ],
        blindSpot:
          'Occupancy (81%) without ADR or RevPAR can hide rate discounting. Confirm that direct bookings (+14%) protected average nightly rate.',
      },
      Product: {
        bullets: [
          'Direct booking share (**+14%**) validates clearer mobile room comparisons and member-only booking perks.',
          'Check-in waits expanding to **9 min** point to strong ROI for **optional mobile pre-arrival ID verification** and digital keys.',
          '**Send morning SMS arrival-time prompts** so guests self-select early check-in windows before lobby lines build.',
        ],
        blindSpot:
          'Audit whether guests using mobile check-in still queue at the desk for physical key backup or local recommendations.',
      },
      Operations: {
        bullets: [
          'Housekeeping and front desk supported **81%** occupancy while absorbing a **14%** shift toward direct reservations.',
          'Lobby check-in wait climbed from **6 to 9 min** during the 3 to 5 PM arrival peak.',
          '**Cross-train one concierge shift for Friday and Sunday peaks** and pre-assign ready rooms for early arrivals.',
        ],
        blindSpot:
          'Check room-turn readiness timestamps. Late housekeeping releases often cause front-desk queues even when staff are available.',
      },
    },
  },
  {
    id: 'nonprofit-education',
    name: 'Nonprofit & Education',
    group: 'OPERATIONS & SERVICES',
    kpis: [
      { label: 'Program Completion', value: '74%' },
      { label: 'Cost per Outcome', value: '$280 -> $254' },
      { label: 'Partner Renewal', value: '+9 pp' },
    ],
    defaultContext: 'Regional learner cohort & partner grants',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Mission efficiency strengthened: cost per verified outcome dropped from **$280 to $254** while completion held at **74%**.',
          'Partner renewal jumped **+9 pp**, deepening multi-year funding stability and simplifying next cycle’s grant pipeline.',
          '**Share these verified outcomes** in a short stewardship memo ahead of upcoming donor renewal conversations.',
        ],
        blindSpot:
          'Check completion equity across learner groups. An overall 74% completion rate can hide higher drop-off among underserved cohorts.',
      },
      Product: {
        bullets: [
          '**74%** completion and lower unit cost (**$254**) reflect stronger engagement with shorter, mobile-friendly learning modules.',
          'Partner renewal gains (**+9 pp**) align with clearer cohort progress dashboards shared with institutional coordinators.',
          '**Add automated mid-course nudges** for learners who go inactive for more than seven days.',
        ],
        blindSpot:
          'Confirm completion counts reflect genuine skill mastery rather than easier assessment thresholds.',
      },
      Operations: {
        bullets: [
          'Delivery teams lowered cost per outcome by **$26** while sustaining **74%** cohort completion across active sites.',
          'Stronger partner renewals (**+9 pp**) allow earlier facilitator scheduling and steadier mentor-to-learner ratios.',
          '**Standardize onboarding toolkits for new sites** to keep launch effort flat as cohorts expand.',
        ],
        blindSpot:
          'Watch mentor workload variance. Lower unit cost can sometimes come from unsustainable caseloads near cohort end.',
      },
    },
  },
  {
    id: 'supply-chain-logistics',
    name: 'Supply Chain & Logistics',
    group: 'OPERATIONS & SERVICES',
    kpis: [
      { label: 'On-Time In-Full (OTIF)', value: '93.8%' },
      { label: 'Dock-to-Stock Lead Time', value: '18 -> 23 hrs' },
      { label: 'Freight Cost / Unit', value: '-6%' },
    ],
    defaultContext: 'Regional distribution center & carrier lanes',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Customer delivery reliability held at **93.8%** OTIF while consolidated carrier lanes reduced freight cost per unit by **6%**.',
          'Receiving lead time lengthened from **18 to 23 hrs** (**+28%**), gradually eroding safety-stock agility on fast-moving SKUs.',
          '**Clear receiving bottlenecks** before peak inbound shipment volume arrives while keeping freight savings intact.',
        ],
        blindSpot:
          'Verify whether the 6% freight savings came from slower transit modes that increase inventory carrying costs downstream.',
      },
      Product: {
        bullets: [
          'OTIF reliability (**93.8%**) protects promised delivery dates, though slower dock-to-stock (**23 hrs**) delays back-in-stock updates online.',
          'Freight efficiency improved **6%**, leaving margin room for expedited split-shipments on high-value orders.',
          '**Improve ASN advance-notice validation** so warehouse teams receive cleaner pallet manifests before trucks arrive.',
        ],
        blindSpot:
          'Check how often "out of stock" flags appear online simply because received pallets are still waiting in receiving lanes.',
      },
      Operations: {
        bullets: [
          'Outbound teams achieved **93.8%** OTIF and cut per-unit freight spend by **6%** via tighter load consolidation.',
          'Inbound dock-to-stock slipped from **18 to 23 hrs** due to clustered late-afternoon supplier deliveries.',
          '**Stagger morning receiving appointments** and add pre-labeling checks for the top three high-variance vendors.',
        ],
        blindSpot:
          'Audit damaged-carton exceptions inside the 23-hour receiving lag. Untracked discrepancies often cause pick-face shortages later.',
      },
    },
  },

  // TECH & BUSINESS (A to Z)
  {
    id: 'ecommerce-retail',
    name: 'E-Commerce & Retail',
    group: 'TECH & BUSINESS',
    kpis: [
      { label: 'Mobile Conversion Rate', value: '3.4%' },
      { label: 'Cart Abandonment', value: '68% -> 72%' },
      { label: 'Average Order Value', value: '+9%' },
    ],
    defaultContext: 'Mobile checkout and promotional bundles',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Higher order value (**+9%**) and **3.4%** mobile conversion supported top-line momentum across core retail categories.',
          'Cart abandonment crept from **68% to 72%**, signaling unexpected shipping or discount friction right before payment.',
          '**Fix total-cost transparency at checkout** before putting additional spend into paid acquisition.',
        ],
        blindSpot:
          'Higher AOV (+9%) paired with rising abandonment (+4 pp) can happen when free-shipping thresholds push price-sensitive shoppers out.',
      },
      Product: {
        bullets: [
          'A **3.4%** conversion rate holds healthy baseline intent, yet **72%** abandonment points to late-stage mobile checkout friction.',
          'AOV climbed **9%**, validating product-bundle prompts on cart drawers.',
          '**Show estimated shipping and delivery date earlier** on product pages alongside one-tap express wallet buttons.',
        ],
        blindSpot:
          'Break abandonment down by iOS vs. Android and wallet vs. card users before redesigning the full checkout flow.',
      },
      Operations: {
        bullets: [
          'Higher order value (**+9%**) increases multi-unit pick complexity per parcel across fulfillment stations.',
          'Conversion at **3.4%** keeps parcel volume steady; watch for promo-driven spikes if abandonment recovery emails trigger.',
          '**Audit promised vs. actual delivery cutoffs** so unexpected shipping fees do not trigger avoidable status-check tickets.',
        ],
        blindSpot:
          'Check stockout rates on bundle anchor SKUs. One missing item often causes shoppers to abandon the entire cart.',
      },
    },
  },
  {
    id: 'hr-recruiting',
    name: 'HR & Recruiting',
    group: 'TECH & BUSINESS',
    kpis: [
      { label: 'Offer Acceptance Rate', value: '84%' },
      { label: 'Time to Fill', value: '36 -> 43 days' },
      { label: 'Qualified Pipeline', value: '+18%' },
    ],
    defaultContext: 'Technical and operations hiring funnel',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Employer appeal remains strong with an **84%** offer acceptance rate and **+18%** expansion in qualified candidate pipeline.',
          'Average time to fill lengthened from **36 to 43 days** (**+19%**), delaying planned ramp capacity on key teams.',
          '**Tighten interview-panel turnaround** rather than loosening the hiring bar or raising compensation bands prematurely.',
        ],
        blindSpot:
          'Confirm whether the 7-day slip in time-to-fill reflects a few niche executive searches skewing the mean rather than systemic delay.',
      },
      Product: {
        bullets: [
          'Qualified pipeline (**+18%**) and **84%** acceptance indicate role descriptions and candidate experience resonate cleanly.',
          'A **43-day fill cycle** flags friction between hiring-manager screen and final debrief scheduling.',
          '**Automate structured interviewer slot booking** and feedback reminders within 24 hours of each loop.',
        ],
        blindSpot:
          'Watch why finalists drop out. Strong candidates often withdraw quietly after day 30 even when offer acceptance stays high.',
      },
      Operations: {
        bullets: [
          'Recruiting coordinators sustained **84%** offer acceptance while screening an **18%** larger qualified applicant pool.',
          'Time to fill rose from **36 to 43 days** primarily around panel availability and asynchronous scorecard completion.',
          '**Cap active loops to two set days per week** and enforce a 48-hour post-loop decision SLA.',
        ],
        blindSpot:
          'Track internal hiring-manager responsiveness separately from sourcing speed so bottlenecks are escalated to the right owner.',
      },
    },
  },
  {
    id: 'marketing-growth',
    name: 'Marketing & Growth',
    group: 'TECH & BUSINESS',
    kpis: [
      { label: 'MQL-to-SQL Conversion', value: '27%' },
      { label: 'Blended CAC', value: '$410 -> $465' },
      { label: 'Organic Search Share', value: '+15%' },
    ],
    defaultContext: 'Demand generation and lifecycle campaigns',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Lead quality held firm at **27%** MQL-to-SQL conversion while organic search share expanded **15%**, strengthening durable demand.',
          'Blended CAC rose from **$410 to $465** (**+13%**), reflecting higher auction costs on paid acquisition channels.',
          '**Shift incremental budget toward organic and partner content** while trimming underperforming paid keywords.',
        ],
        blindSpot:
          'Blended CAC ($465) can mask paid-only efficiency. Check marginal CAC on the last 20% of spend alongside the payback window.',
      },
      Product: {
        bullets: [
          'Organic growth (**+15%**) and steady **27%** SQL conversion show educational landing pages attract high-intent buyers.',
          'Rising CAC (**$410 to $465**) raises the payoff of small onboarding improvements that lift free-to-paid conversion.',
          '**Add interactive ROI or preview entry points** on top organic pages to capture higher-intent demo requests.',
        ],
        blindSpot:
          'Compare activation and 90-day retention between paid and organic cohorts before scaling spend on either channel.',
      },
      Operations: {
        bullets: [
          'Steady **27%** MQL-to-SQL conversion keeps sales-development routing predictable without inflating unqualified handoffs.',
          'Higher blended CAC (**$465**) requires tighter weekly pacing audits across ad accounts and campaign UTM hygiene.',
          '**Pause duplicate keyword overlap** and refresh creative variants showing declining CTR over the last two cycles.',
        ],
        blindSpot:
          'Check that attribution windows did not shift. Delayed offline conversions can temporarily inflate reported CAC.',
      },
    },
  },
  {
    id: 'saas-sales',
    name: 'SaaS & Sales',
    group: 'TECH & BUSINESS',
    kpis: [
      { label: 'Net Revenue Retention', value: '118%' },
      { label: 'Sales Cycle Length', value: '48 -> 55 days' },
      { label: 'Pipeline Coverage', value: '3.6x' },
    ],
    defaultContext: 'Mid-market & enterprise subscription motion',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Expansion durability remains strong at **118%** NRR, backed by healthy **3.6x** pipeline coverage entering next cycle.',
          'Average sales cycle widened from **48 to 55 days** (**+15%**), increasing end-of-period close concentration risk.',
          '**Equip reps earlier with security and ROI proof** to shorten procurement review while protecting expansion focus.',
        ],
        blindSpot:
          'Check pipeline stage aging. Coverage of 3.6x looks healthy on paper unless stalled deals make up over a quarter of it.',
      },
      Product: {
        bullets: [
          '**118%** NRR confirms multi-seat expansion and add-on value resonate strongly once accounts reach full adoption.',
          'Longer **55-day cycles** signal friction during technical proof-of-value or security sign-off stages.',
          '**Package self-serve sandboxes and SOC-2 trust packets** directly inside shared trial workspaces.',
        ],
        blindSpot:
          'Segment cycle lengthening by deal size: deliberate enterprise move-up looks very different from mid-market buyer hesitation.',
      },
      Operations: {
        bullets: [
          'RevOps delivered clean **3.6x** pipeline coverage alongside **118%** net retention across renewing accounts.',
          'Deals stretching from **48 to 55 days** cluster around legal redlines and multi-stakeholder security questionnaires.',
          '**Use pre-approved mutual action plans** and simpler standard MSAs to recover 5 to 7 days per closing cycle.',
        ],
        blindSpot:
          'Check how often close dates slip. Pushed deals can skew forecast confidence more than average cycle length reveals.',
      },
    },
  },

  // Custom / Other
  {
    id: 'custom-other',
    name: 'Custom / Other',
    group: 'CUSTOM',
    kpis: [
      { label: 'Primary Output KPI', value: '94%' },
      { label: 'Quality / Error Rate', value: '2.4% -> 3.1%' },
      { label: 'Efficiency vs. Prior', value: '+11%' },
    ],
    defaultContext: '',
    sampleBriefs: {
      Executive: {
        bullets: [
          'Core execution stayed on plan at **94%** output alongside an **+11%** efficiency gain relative to the prior period.',
          'Quality and error rate shifted from **2.4% to 3.1%**, warranting targeted review before scaling volume further.',
          '**Hold current resource allocation** and assign one owner to bring error rates back below 2.5%.',
        ],
        blindSpot:
          'Check whether efficiency gains (+11%) and rising errors (2.4% to 3.1%) share a root cause such as compressed review steps.',
      },
      Product: {
        bullets: [
          'Primary throughput reached **94%** with **+11%** efficiency improvement, showing recent workflow changes reduced friction.',
          'Error uptick (**2.4% to 3.1%**) points to a specific edge case worth instrumenting before broad rollout.',
          '**Inspect the top two exception categories** and tighten inline validation to cut rework automatically.',
        ],
        blindSpot:
          'Verify whether end-user complaints correlate with the 3.1% error rate or remain concentrated in internal handoffs.',
      },
      Operations: {
        bullets: [
          'Operations maintained **94%** primary output and lifted efficiency **11%** across the reporting window.',
          'Error rate drifted from **2.4% to 3.1%**, modestly adding manual QA and rework time.',
          '**Run a short checklist audit** on the highest-volume shift window to return error rates under 2.5%.',
        ],
        blindSpot:
          'Track rework hours explicitly so hidden cleanup effort does not distort reported efficiency gains.',
      },
    },
  },
]

export function getPresetById(id: string): IndustryPreset {
  return (
    INDUSTRY_PRESETS.find((p) => p.id === id) ??
    INDUSTRY_PRESETS.find((p) => p.id === 'fashion-apparel')!
  )
}
