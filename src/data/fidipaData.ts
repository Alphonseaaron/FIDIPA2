export interface HeroSlide {
  src: string;
  alt: string;
  tag: string;
  title: string;
  sub: string;
}

export interface CoreValue {
  num: string;
  title: string;
  description: string;
}

export interface ImpactMetric {
  value: number;
  suffix: string;
  label: string;
  sub: string;
}

export interface ProgramImage {
  src: string;
  caption: string;
}

export interface ProgramItem {
  num: string;
  slug: string;
  category: string;
  shortTitle: string;
  title: string;
  excerpt: string;
  description: string;
  cover: string;
  images: ProgramImage[];
  outcomes: string[];
  featured?: boolean;
}

export interface TeamMember {
  name: string;
  initials: string;
  role: string;
  credential: string;
  photoUrl: string | null;
  tier: 'board' | 'management';
}

export interface PartnerItem {
  code: string;
  name: string;
  domain: string;
}

export type GalleryCategory = 'all' | 'land' | 'leadership' | 'youth' | 'climate' | 'community';

export interface GalleryPhoto {
  src: string;
  cat: Exclude<GalleryCategory, 'all'>;
  title: string;
  tag?: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    src: './assets/AT LANDESA.JPG',
    alt: "FIDIPA CEO advocating for women's land rights at Landesa forum",
    tag: 'Advocacy · Stand For Her Land',
    title: "Women's Land Rights & Justice",
    sub: 'Rights-holders becoming community champions across Kenya.',
  },
  {
    src: './assets/fidipa-masumbi 001.jpg',
    alt: 'Women participating in outdoor FIDIPA community dialogue circle',
    tag: 'Grassroots · Masumbi Circle',
    title: 'Empowering Communities Since 2007',
    sub: 'Fostering unity, participation, and dignified livelihoods.',
  },
  {
    src: './assets/mentorship of girls.jpg',
    alt: 'FIDIPA mentorship and soft skills session with girls',
    tag: 'Education · Youth Mentorship',
    title: 'Nurturing Young Leaders',
    sub: 'Soft skills, mentorship, and visioning for girls and rural youth.',
  },
  {
    src: './assets/The Munara WWD tree nursary project.jpg',
    alt: 'Women inspecting saplings at the Munara tree nursery project',
    tag: 'Climate Justice · Munara Nursery',
    title: 'Stewardship & Sustainable Livelihoods',
    sub: 'Community-led tree nurseries and climate-resilient agriculture.',
  },
  {
    src: './assets/kwale women group.jpg',
    alt: 'Women leadership group meeting in Kwale County',
    tag: 'Leadership · Kwale County',
    title: 'Inclusive Community Governance',
    sub: 'Working hand-in-hand with rural and urban populations.',
  },
];

export const CORE_VALUES: CoreValue[] = [
  {
    num: '01',
    title: 'Professionalism & Teamwork',
    description: 'Delivering services efficiently and reliably through disciplined collaboration.',
  },
  {
    num: '02',
    title: 'Integrity & Accountability',
    description: 'Upholding transparent, ethical standards in all operations and stakeholder engagements.',
  },
  {
    num: '03',
    title: 'Partnerships & Collaboration',
    description: 'Promoting deep cooperation across institutions for mutual goals and shared learning.',
  },
  {
    num: '04',
    title: 'Equity & Inclusivity',
    description: 'Ensuring equal access to opportunities, resources, representation, and fundamental rights.',
  },
  {
    num: '05',
    title: 'Dynamism',
    description: 'Respecting diverse voices while fostering innovation and steadfast dedication to service.',
  },
];

export const IMPACT_METRICS: ImpactMetric[] = [
  { value: 18, suffix: '+', label: 'Years Experience', sub: 'Registered Since 2007' },
  { value: 200, suffix: '+', label: 'Community Paralegals', sub: 'Grassroots Legal Defenders' },
  { value: 7, suffix: '', label: 'Counties Served', sub: 'Rural & Urban Footprint' },
  { value: 50, suffix: '+', label: 'Community Partners', sub: 'National & Global Allies' },
];

export const PROGRAMS_DATA: ProgramItem[] = [
  {
    num: '01',
    slug: 'women-land-rights-food-security',
    category: 'Land & Food Sovereignty',
    shortTitle: "Women's Land Rights & Food Security",
    title: "Women's Land Rights & Food Security",
    excerpt:
      "FIDIPA advocates for women's secure land tenure and food sovereignty — transforming rights-holders from passive recipients into influential champions who shift community norms for sustainable livelihoods.",
    description:
      "FIDIPA advocates for women's land rights and food security. The project is rooted in the conviction that rights-holders become champions: rather than remaining beneficiaries dependent on external aid, women and community leaders influence peers and local structures to secure land tenure and improved livelihoods.",
    cover: './assets/SPEAKING AT LANDESA.JPG',
    featured: true,
    images: [
      { src: './assets/AT LANDESA.JPG', caption: 'Stand For Her Land Advocacy Forum' },
      { src: './assets/SPEAKING AT LANDESA.JPG', caption: 'Ardhi Caucus & Landesa Dialogue' },
      {
        src: './assets/Paralegals follow-up on women land rights.jpg',
        caption: 'Community Paralegals Land Rights Follow-up',
      },
    ],
    outcomes: [],
  },
  {
    num: '02',
    slug: 'women-leadership-socio-economic',
    category: 'Leadership & Enterprise',
    shortTitle: "Women's Leadership & Socio-Economic Project",
    title: "Women's Leadership & Socio-Economic Project",
    excerpt:
      'Addressing historic structural inequalities by training women and girls in leadership, entrepreneurship, soft skills, and group dynamics — empowering them to arise, participate, and lead.',
    description:
      'Historically, cultural and institutional structures have created gender disparities that have marginalized women across social and civic spheres, leading to leadership underrepresentation. FIDIPA trains women and girls in soft skills, transformative leadership, entrepreneurship, and group dynamics with a focus on empowerment to arise and shine.',
    cover: './assets/fidipa-masumbi 001.jpg',
    featured: true,
    images: [
      { src: './assets/fidipa-masumbi 001.jpg', caption: 'Masumbi Women Leadership Circle' },
      { src: './assets/Women kinango - 2.jpg', caption: 'Kinango Women Empowerment Session' },
      {
        src: './assets/The Munara WWD tree nursary project.jpg',
        caption: 'Munara Community Enterprise',
      },
      { src: './assets/M&E TO WWD.JPG', caption: 'Monitoring & Evaluation Visit with WWD' },
    ],
    outcomes: [],
  },
  {
    num: '03',
    slug: 'climate-justice-resilience',
    category: 'Climate & Environment',
    shortTitle: 'Climate Justice, Environment & Livelihoods',
    title: 'Climate Justice — Resilience, Environment & Livelihood Project',
    excerpt:
      'Partnering with farmer CBOs and stakeholders to champion sustainable land management, community tree nurseries, resilient household incomes, and institutional environmental stewardship.',
    description:
      'FIDIPA recognizes that environmental degradation and climate change are urgent global challenges disproportionately affecting rural communities. Working alongside farmer community-based organizations and regional stakeholders, FIDIPA advances sustainable natural resource stewardship and resilient household economies through four core outcomes:',
    cover: './assets/The Munara WWD tree nursary project.jpg',
    featured: true,
    images: [
      {
        src: './assets/The Munara WWD tree nursary project.jpg',
        caption: 'The Munara Tree Nursery Project',
      },
      {
        src: './assets/girls firewood koru.JPG',
        caption: 'Clean Energy & Forest Conservation Context, Koru',
      },
      { src: './assets/During the training of WWD.jpg', caption: 'Community Resilience Training' },
    ],
    outcomes: [
      'Individuals practicing sustainable land management practices across target communities.',
      'Households achieving diversified and stable sources of livelihood income.',
      'CSOs effectively influencing stakeholders on sustainable natural resource governance.',
      'Local institutions adopting long-term strategies for sustainable use of natural resources.',
    ],
  },
  {
    num: '04',
    slug: 'widows-disability-agribusiness',
    category: 'Inclusive Agribusiness',
    shortTitle: 'Widows & WWD Agribusiness',
    title: 'Widows & Women with Disability Agribusiness Project',
    excerpt:
      'Supporting vulnerable widows and women with disabilities through climate-smart smallholder farming and market linkages.',
    description:
      'FIDIPA remains deeply responsive to the needs of vulnerable and marginalized women — including widows and women with disabilities — restoring dignity, pride, and economic agency. Participants engage in small-scale climate-smart farming for household nutrition and market surplus, with FIDIPA supporting market linkages for their produce.',
    cover: './assets/christmas gift nyakach.jpg',
    images: [
      { src: './assets/christmas gift nyakach.jpg', caption: 'Community Outreach & Support in Nyakach' },
      { src: './assets/deaf lady rapped.jpg', caption: 'Advocacy & Dignified Protection Support' },
      {
        src: './assets/Millys house- she is locked out.jpg',
        caption: 'Housing & Land Rights Case Follow-up',
      },
    ],
    outcomes: [],
  },
  {
    num: '05',
    slug: 'women-prison-project',
    category: 'Reintegration & Justice',
    shortTitle: 'Women in Prison Empowerment',
    title: 'Women in Prison Empowerment Project',
    excerpt:
      'Accompanying women in and transitioning out of correctional facilities with rights advocacy and socio-economic reintegration.',
    description:
      'Women in and transitioning out of correctional facilities frequently face compounding harassment, stigma, oppression, and economic exclusion. FIDIPA accompanies these women through rights advocacy, psychosocial support, and socio-economic empowerment to restore stability and dignified reintegration.',
    cover: './assets/Follow up visit.jpg',
    images: [
      { src: './assets/Follow up visit.jpg', caption: 'Community Reintegration Follow-up Visit' },
      {
        src: './assets/Mrs Noel visit to FIDIPA office.jpg',
        caption: 'Partner & Stakeholder Office Consultation',
      },
    ],
    outcomes: [],
  },
  {
    num: '06',
    slug: 'grandmothers-ovc-project',
    category: 'Intergenerational Care',
    shortTitle: 'Grandmothers & OVC Support',
    title: 'Grandmothers & Orphans / Vulnerable Children (OVC) Project',
    excerpt:
      'Strengthening household nutrition, health, and livelihoods for grandmothers caring for orphans and vulnerable children.',
    description:
      'Supporting grandmothers who serve as primary caregivers for orphans and vulnerable children (OVC) — strengthening household food security, child nutrition, healthcare access, and resilient family livelihoods across Kisumu and Kwale.',
    cover: './assets/kwale women group.jpg',
    images: [
      { src: './assets/OVCs firewood.jpg', caption: 'Household Livelihood & Care Support' },
      { src: './assets/JP and girls visioning at Sabako.jpg', caption: 'Visioning & Mentorship at Sabako' },
      { src: './assets/Linda talking girls Sabako.jpg', caption: 'Girls Dialogue Session, Sabako' },
      { src: './assets/mentorship of girls.jpg', caption: 'Intergenerational Girls Mentorship' },
      { src: './assets/kwale women group.jpg', caption: 'Kwale Caregivers & Women Group' },
      { src: './assets/Innocent YILA.jpg', caption: 'Youth & Community Engagement Partner' },
    ],
    outcomes: [],
  },
  {
    num: '07',
    slug: 'youth-engagement',
    category: 'Youth & Enterprise',
    shortTitle: 'Youth Soft Skills & Advocacy',
    title: 'Youth Soft Skills & Advocacy Engagement',
    excerpt:
      'Equipping youth across Kisumu and Kwale Counties with business start-up skills, creative thinking, and civic advocacy.',
    description:
      'Envisioning recognized, respected, and actively engaged young people able to redefine their futures and strengthen their socio-economic standing through inclusive development, business start-up skills, entrepreneurial mindset, creative thinking, visionary leadership, and resource mobilization across Kisumu and Kwale Counties.',
    cover: './assets/Youth advocacy training.jpg',
    images: [
      { src: './assets/Youth advocacy training.jpg', caption: 'Youth Advocacy & Civic Leadership Training' },
      { src: './assets/SOFT SKILLS SESSIONS.jpg', caption: 'Youth Soft Skills Workshop' },
      {
        src: './assets/creative thinking at SABAKO TVET group 1.jpg',
        caption: 'Creative Thinking at Sabako TVET',
      },
      { src: './assets/visioning game at TVET.jpg', caption: 'Visioning Exercise at TVET' },
    ],
    outcomes: [],
  },
  {
    num: '08',
    slug: 'school-mentorship-program',
    category: 'Education & Protection',
    shortTitle: 'School Mentorship Program',
    title: 'School Mentorship Program',
    excerpt:
      'Empowering rural primary school boys and girls with life skills and career guidance to curb dropout and elevate education.',
    description:
      "Empowering boys and girls from rural primary schools in Kenya with practical life skills, confidence, and career mentorship — directly reducing teenage pregnancy and school dropout rates while elevating girls' educational outcomes in marginalized communities.",
    cover: './assets/life skills and mentorship sessions.jpg',
    images: [
      {
        src: './assets/life skills and mentorship sessions.jpg',
        caption: 'Life Skills & Mentorship Session',
      },
      {
        src: './assets/Creative thinking NITA.jpg',
        caption: 'Student Creative Thinking Workshop, NITA',
      },
      {
        src: './assets/lifeskilsl creatical thinking workshop.jpg',
        caption: 'Critical Thinking & Career Workshop',
      },
      { src: './assets/visioning game by JPaul TVET.jpg', caption: 'Career Visioning Session' },
    ],
    outcomes: [],
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    name: 'Mrs. Rosemary N. Meyo',
    initials: 'RM',
    role: 'Chairperson',
    credential: 'MBA, Business & Administration Expert — Maseno University',
    photoUrl: './assets/Mrs. Rosemary N. Meyo - Chairperson.jpg',
    tier: 'board',
  },
  {
    name: 'Dr. Josephine Munthali',
    initials: 'JM',
    role: 'Vice Chairperson',
    credential: 'Education & Gender Expert — PhD, University of Edinburgh',
    photoUrl: './assets/Dr. Josephine Munthali - Vice Chairperson.png',
    tier: 'board',
  },
  {
    name: 'Ms. Jayne Paul',
    initials: 'JP',
    role: 'Chief Executive Officer',
    credential: 'Gender & Project Management Expert — M.A., Catholic University of Eastern Africa',
    photoUrl: './assets/Ms Jayne A. I. Wasonga - Secretary & CEO.jpg',
    tier: 'board',
  },
  {
    name: 'Sr. Mildred Mayeye',
    initials: 'MM',
    role: 'Treasurer',
    credential: 'Higher Diploma, Interior Designer — Lwak',
    photoUrl: null,
    tier: 'board',
  },
  {
    name: 'Dr. Rev. Simon J. Oriedo',
    initials: 'SO',
    role: 'Theology & Evangelism Expert',
    credential: 'PhD — Africa International University',
    photoUrl: './assets/Dr. Rev. Simon Oriedo - Committee Member.png',
    tier: 'board',
  },
  {
    name: 'Leah Wanaswa',
    initials: 'LW',
    role: 'Peace & Conflict Resolution Expert',
    credential: 'MSc — Masinde Muliro University',
    photoUrl: null,
    tier: 'board',
  },
  {
    name: 'Samwel O. Onyango',
    initials: 'SO',
    role: 'Marketing Expert',
    credential: 'B.Com — University of Nairobi',
    photoUrl: './assets/Mr. Samwel O. Onyango - Committee Member.png',
    tier: 'board',
  },
  {
    name: 'Prof. Esther Mombo',
    initials: 'EM',
    role: 'Theology & Gender Expert',
    credential: 'Advisory & Theological Gender Scholarship',
    photoUrl: null,
    tier: 'management',
  },
  {
    name: 'Ms. Grace Ananda',
    initials: 'GA',
    role: 'Policy & Governance Expert',
    credential: 'Institutional Policy & Public Governance',
    photoUrl: null,
    tier: 'management',
  },
  {
    name: 'Ms. Christine Sanguli',
    initials: 'CS',
    role: 'Gender Expert',
    credential: 'Gender-Responsive Community Programs',
    photoUrl: null,
    tier: 'management',
  },
];

export const PARTNERS_DATA: PartnerItem[] = [
  { code: '01', name: 'American Space', domain: 'Civic & Digital Space' },
  { code: '02', name: 'Kenya Land Alliance', domain: 'National Land Rights Coalition' },
  { code: '03', name: 'Landesa — Stand For Her Land', domain: 'Global Land Tenure Partner' },
  { code: '04', name: 'World Pulse', domain: 'Global Women Media Network' },
  { code: '05', name: 'PACJA', domain: 'Pan-African Climate Justice' },
  { code: '06', name: 'Progressive Baptist', domain: 'Faith & Solidarity Alliance' },
  { code: '07', name: 'Youth Initiative for Land in Africa (YILAA)', domain: 'Youth Land Governance' },
  { code: '08', name: 'Haki Nawiri', domain: 'Food Sovereignty & Justice' },
  { code: '09', name: 'Inclusive Climate Change Adaptation (ICCASA)', domain: 'Climate Resilience Network' },
];

export const HOMEPAGE_BENTO_GALLERY: GalleryPhoto[] = [
  { src: './assets/AT LANDESA.JPG', cat: 'land', tag: 'Land Rights', title: 'Stand For Her Land Advocacy Forum' },
  { src: './assets/Creative thinking NITA.jpg', cat: 'youth', tag: 'Youth Innovation', title: 'Creative Thinking Workshop at NITA' },
  { src: './assets/During the training of WWD.jpg', cat: 'leadership', tag: 'Inclusivity', title: 'Women with Disabilities Capacity Training' },
  { src: './assets/kwale women group.jpg', cat: 'leadership', tag: 'Kwale County', title: 'Women Leadership Community Circle' },
  { src: './assets/JP PACJA - UN meeting preparation.jpg', cat: 'climate', tag: 'Climate Action', title: 'PACJA & UN Climate Meeting Preparation' },
  { src: './assets/entrepreneurship training with Dr- Janipher Awiti.jpg', cat: 'leadership', tag: 'Enterprise', title: 'Entrepreneurship Training with Dr. Janipher Awiti' },
  { src: './assets/mentorship of girls.jpg', cat: 'youth', tag: 'Mentorship', title: 'Girls Leadership & Visioning Session' },
];

export const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, string> = {
  all: 'All Photos',
  land: 'Land Rights',
  leadership: 'Women & Enterprise',
  youth: 'Youth & Mentorship',
  climate: 'Climate & Livelihoods',
  community: 'Partnerships & Field',
};

export const FULL_GALLERY_PHOTOS: GalleryPhoto[] = [
  { src: './assets/AT LANDESA.JPG', cat: 'land', title: 'Stand For Her Land Advocacy Forum' },
  { src: './assets/SPEAKING AT LANDESA.JPG', cat: 'land', title: 'Ardhi Caucus & Landesa Dialogue' },
  { src: './assets/WITH JESSY LANDESA.JPG', cat: 'land', title: 'Partnership Consultation at Landesa' },
  { src: './assets/Paralegals follow-up on women land rights.jpg', cat: 'land', title: "Community Paralegals Women's Land Rights Follow-up" },
  { src: './assets/women land rights.jpg', cat: 'land', title: "Women's Land Rights Radio & Advocacy Session" },
  { src: './assets/fidipa-masumbi 001.jpg', cat: 'leadership', title: 'Masumbi Women Community Dialogue Circle' },
  { src: './assets/kwale women group.jpg', cat: 'leadership', title: 'Kwale County Women Leadership Group' },
  { src: './assets/Leadership training sessions in Kwale.jpg', cat: 'leadership', title: 'Leadership Training Sessions in Kwale' },
  { src: './assets/Women kinango - 2.jpg', cat: 'leadership', title: 'Women Empowerment Gathering, Kinango' },
  { src: './assets/Jayne training leadership and gender at NITA.jpg', cat: 'leadership', title: 'Leadership & Gender Training at NITA' },
  { src: './assets/women digital empowerment.jpg', cat: 'leadership', title: 'Women Digital Empowerment Workshop' },
  { src: './assets/During the training of WWD.jpg', cat: 'leadership', title: 'Capacity Training for Women with Disabilities' },
  { src: './assets/M&E TO WWD.JPG', cat: 'leadership', title: 'Monitoring & Evaluation Visit — WWD Program' },
  { src: './assets/The Munara WWD tree nursary project.jpg', cat: 'climate', title: 'The Munara WWD Tree Nursery Project' },
  { src: './assets/FARM 1 - WWD .JPG', cat: 'climate', title: 'Climate-Smart Smallholder Farming Initiative' },
  { src: './assets/crops of pWD.jpg', cat: 'climate', title: 'Sustainable Crop Cultivation by Women with Disabilities' },
  { src: './assets/JP PACJA - UN meeting preparation.jpg', cat: 'climate', title: 'PACJA & UN Climate Meeting Preparation' },
  { src: './assets/girls firewood koru.JPG', cat: 'climate', title: 'Environmental & Clean Energy Context in Koru' },
  { src: './assets/OVCs firewood.jpg', cat: 'climate', title: 'Rural Household Livelihood & Energy Outreach' },
  { src: './assets/mentorship of girls.jpg', cat: 'youth', title: 'Girls Mentorship & Empowerment Session' },
  { src: './assets/JP and girls visioning at Sabako.jpg', cat: 'youth', title: 'Girls Visioning Workshop at Sabako' },
  { src: './assets/Linda talking girls Sabako.jpg', cat: 'youth', title: 'Mentorship Dialogue with Girls at Sabako' },
  { src: './assets/Creative thinking NITA.jpg', cat: 'youth', title: 'Creative Thinking Workshop at NITA' },
  { src: './assets/creative thinking at SABAKO TVET group 1.jpg', cat: 'youth', title: 'Creative Thinking — Sabako TVET Group 1' },
  { src: './assets/creative thinking at Sabako.jpg', cat: 'youth', title: 'Creative Thinking Workshop at Sabako' },
  { src: './assets/creative thinking group 2.jpg', cat: 'youth', title: 'Youth Creative Thinking — Group 2' },
  { src: './assets/creative thinking group 3.jpg', cat: 'youth', title: 'Youth Creative Thinking — Group 3' },
  { src: './assets/creative thinking group1b.jpg', cat: 'youth', title: 'Youth Creative Thinking — Team Activity' },
  { src: './assets/Youth advocacy training.jpg', cat: 'youth', title: 'Youth Advocacy & Civic Engagement Training' },
  { src: './assets/SOFT SKILLS SESSIONS.jpg', cat: 'youth', title: 'Youth Soft Skills Interactive Session' },
  { src: './assets/soft skills session.jpg', cat: 'youth', title: 'Soft Skills & Personal Development' },
  { src: './assets/soft skills training.jpg', cat: 'youth', title: 'Youth Soft Skills Training Cohort' },
  { src: './assets/life skills and mentorship sessions.jpg', cat: 'youth', title: 'Life Skills & School Mentorship Session' },
  { src: './assets/life skills training sessions in Kwale.jpg', cat: 'youth', title: 'Life Skills Training in Kwale County' },
  { src: './assets/life skills training sessions.jpg', cat: 'youth', title: 'Community Life Skills Training Workshop' },
  { src: './assets/lifeskills sessions in Kisumu.jpg', cat: 'youth', title: 'Life Skills Sessions in Kisumu' },
  { src: './assets/lifeskilsl creatical thinking workshop.jpg', cat: 'youth', title: 'Life Skills & Critical Thinking Workshop' },
  { src: './assets/youth life skills training.jpg', cat: 'youth', title: 'Youth Life Skills & Leadership Training' },
  { src: './assets/youth life skils training.jpg', cat: 'youth', title: 'Youth Empowerment Field Workshop' },
  { src: './assets/visioning game at TVET.jpg', cat: 'youth', title: 'Career Visioning Exercise at TVET' },
  { src: './assets/visioning game by JPaul TVET.jpg', cat: 'youth', title: 'Facilitated Visioning Workshop at TVET' },
  { src: './assets/interactive group 2 sianda.jpg', cat: 'youth', title: 'Interactive Youth Group Workshop, Sianda' },
  { src: './assets/entrepreneurship training with Dr- Janipher Awiti.jpg', cat: 'leadership', title: 'Entrepreneurship Training with Dr. Janipher Awiti' },
  { src: './assets/Enterpreneurship by Mrs Awiti.jpg', cat: 'leadership', title: 'Small Enterprise Training Led by Dr. Awiti' },
  { src: './assets/Enterpreneuship training sessions.jpg', cat: 'leadership', title: 'Community Entrepreneurship Training Sessions' },
  { src: './assets/Au Zambia presentation.jpg', cat: 'community', title: 'African Union Presentation in Zambia' },
  { src: './assets/JP with Ambassadeur Seku - AU.jpg', cat: 'community', title: 'Diplomatic Engagement with Ambassador Seku (AU)' },
  { src: './assets/Innocent YILA.jpg', cat: 'community', title: 'Collaboration with YILAA Youth Leadership' },
  { src: './assets/PNBC.jpg', cat: 'community', title: 'FIDIPA Leadership & Partner Delegation' },
  { src: './assets/Mrs Noel visit to FIDIPA office.jpg', cat: 'community', title: 'Partner Visit to the FIDIPA Office' },
  { src: './assets/Rev. Karen visit to FIDIPA office.jpg', cat: 'community', title: 'Rev. Karen Solidarity Visit to FIDIPA' },
  { src: './assets/Follow up visit.jpg', cat: 'community', title: 'Community Outreach & Reintegration Follow-up' },
  { src: './assets/christmas gift nyakach.jpg', cat: 'community', title: 'Seasonal Community Gift Outreach, Nyakach' },
  { src: './assets/Israel ch.jpg', cat: 'community', title: 'Faith & Community Fellowship Gathering' },
  { src: './assets/deaf lady rapped.jpg', cat: 'community', title: 'Dignified Rights Protection & Community Support' },
  { src: './assets/Millys house- she is locked out.jpg', cat: 'land', title: 'Housing & Property Rights Field Intervention' },
  { src: './assets/20240405_103802.jpg', cat: 'community', title: 'FIDIPA Field Engagement — April 2024' },
  { src: './assets/20250117_162229.jpg', cat: 'community', title: 'Community Program Milestone — January 2025' },
  { src: './assets/20250531_143420.jpg', cat: 'community', title: 'Grassroots Field Forum — May 2025' },
  { src: './assets/20250531_143746.jpg', cat: 'community', title: 'Community Dialogue & Documentation — May 2025' },
];

export interface ContributionPreset {
  amount: number;
  impact: string;
}

export interface ContributionCause {
  id: string;
  label: string;
  accountRef: string;
}

/**
 * Centralized M-Pesa Paybill Configuration
 * Replace `paybill` and flip `isPlaceholder` to `false` once FIDIPA confirms
 * its official Safaricom Paybill number and Daraja API keys on cPanel.
 */
export const MPESA_CONFIG = {
  paybill: '000000',
  defaultAccount: 'FIDIPA',
  isPlaceholder: true,
  minAmount: 10,
  maxAmount: 150000,
};

export const CONTRIBUTION_PRESETS: ContributionPreset[] = [
  { amount: 500, impact: 'Mentorship & life-skills materials for 2 rural primary school students' },
  { amount: 1000, impact: 'Native tree nursery saplings for a women-led climate resilience group' },
  { amount: 2500, impact: "Community paralegal follow-up clinic defending women's land tenure" },
  { amount: 5000, impact: 'Youth TVET creative thinking & entrepreneurship workshop kit' },
  { amount: 10000, impact: 'Climate-smart agribusiness seed support for widows & women with disabilities' },
];

export const CONTRIBUTION_CAUSES: ContributionCause[] = [
  { id: 'general', label: 'General Grassroots Fund (Where Most Needed)', accountRef: 'FIDIPA' },
  { id: 'land', label: "Women's Land Rights & Food Security", accountRef: 'FIDIPA-LAND' },
  { id: 'leadership', label: "Women's Leadership & Enterprise", accountRef: 'FIDIPA-LEAD' },
  { id: 'climate', label: 'Climate Justice & Tree Nurseries', accountRef: 'FIDIPA-CLIM' },
  { id: 'youth', label: 'Youth & Girls School Mentorship', accountRef: 'FIDIPA-YOUTH' },
  { id: 'wwd', label: 'Widows, WWD & Vulnerable Families', accountRef: 'FIDIPA-CARE' },
];
