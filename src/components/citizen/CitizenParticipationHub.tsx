import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  BarChart3,
  Lightbulb,
  Building2,
  Megaphone,
  MapPin,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  AlertCircle,
  Star,
  FileText,
} from 'lucide-react';
import { CIVIC_CATEGORIES } from '../../constants/civicCategories';
import { useLocationContext } from '../../context/LocationContext';
import { noticeService, MunicipalWard } from '../../services/noticeService';
import { reportService } from '../../services/reportService';
import { auditService } from '../../services/auditService';
import { supabase } from '../../lib/supabase';
import { useRealtimeSubscription } from '../../hooks/useRealtime';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { CivicCategoryId, CivicNotice, ReportItem } from '../../types';

export type ParticipationType =
  | 'public_consultation'
  | 'municipal_survey'
  | 'community_suggestion'
  | 'ward_proposal';

export interface CitizenParticipationEntry {
  id: string;
  type: ParticipationType;
  typeLabel: string;
  wardNumber: string;
  wardLabel: string;
  category: CivicCategoryId;
  categoryName: string;
  title: string;
  details: string;
  serviceRating?: number;
  createdAt: string;
}

const PARTICIPATION_STORAGE_KEY = 'jalsetu_citizen_participation_v1';

const PARTICIPATION_TYPE_META: {
  id: ParticipationType;
  label: string;
  shortLabel: string;
  placeholderTitle: string;
  placeholderDetails: string;
}[] = [
  {
    id: 'public_consultation',
    label: 'Public Consultation',
    shortLabel: 'Consultation',
    placeholderTitle: 'e.g., Feedback on morning water supply hours in Ward 12',
    placeholderDetails:
      'Share your observations, household impact, or recommendations on ongoing municipal consultations in your ward...',
  },
  {
    id: 'municipal_survey',
    label: 'Municipal Survey',
    shortLabel: 'Survey',
    placeholderTitle: 'e.g., Ward service quality assessment for drinking water & roads',
    placeholderDetails:
      'Describe current service reliability, cleanliness, response times, or maintenance needs in your ward...',
  },
  {
    id: 'community_suggestion',
    label: 'Community Suggestion',
    shortLabel: 'Suggestion',
    placeholderTitle: 'e.g., Install secondary waste collection bins near main crossing',
    placeholderDetails:
      'Share your ideas for a cleaner, safer, and better ward...',
  },
  {
    id: 'ward_proposal',
    label: 'Ward Development Proposal',
    shortLabel: 'Proposal',
    placeholderTitle: 'e.g., Precast RCC culvert slab upgrade on Station Road footpath',
    placeholderDetails:
      'Propose and prioritize infrastructure improvements like roads, drainage, lighting, parks, and water lines...',
  },
];

function loadSavedParticipations(): CitizenParticipationEntry[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(PARTICIPATION_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveParticipations(entries: CitizenParticipationEntry[]) {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(PARTICIPATION_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore storage errors
  }
}

/* ============================================================================
   SVG ILLUSTRATIONS MATCHING THE REFERENCE DESIGN
   ============================================================================ */

const HeaderCityWaterTowerIllustration: React.FC = () => (
  <svg
    viewBox="0 0 460 150"
    fill="none"
    aria-hidden="true"
    className="w-full h-full object-contain object-right-bottom select-none pointer-events-none"
  >
    {/* Soft sky cloud backdrop */}
    <path
      d="M40 138C40 120 56 108 75 110C84 94 106 86 126 92C142 74 174 72 194 88C212 78 238 82 252 98C272 86 302 88 318 106C338 96 365 102 378 118H445V148H20L40 138Z"
      fill="#dceeff"
      fillOpacity="0.7"
    />

    {/* Small bird in flight */}
    <path
      d="M276 34C279 31 283 31 285 35C287 31 291 31 294 34"
      stroke="#60a5fa"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Distant pastel city skyline buildings */}
    <g opacity="0.85">
      <rect x="122" y="76" width="24" height="64" rx="2" fill="#d0e6ff" />
      <rect x="152" y="54" width="30" height="86" rx="2" fill="#c2dfff" />
      <rect x="158" y="62" width="5" height="6" rx="1" fill="#eff6ff" />
      <rect x="169" y="62" width="5" height="6" rx="1" fill="#eff6ff" />
      <rect x="158" y="74" width="5" height="6" rx="1" fill="#eff6ff" />
      <rect x="169" y="74" width="5" height="6" rx="1" fill="#eff6ff" />

      <rect x="190" y="68" width="28" height="72" rx="2" fill="#d6e9ff" />
      <rect x="224" y="46" width="34" height="94" rx="2" fill="#c4e0ff" />
      <rect x="232" y="55" width="6" height="6" rx="1" fill="#eff6ff" />
      <rect x="244" y="55" width="6" height="6" rx="1" fill="#eff6ff" />
      <rect x="232" y="67" width="6" height="6" rx="1" fill="#eff6ff" />
      <rect x="244" y="67" width="6" height="6" rx="1" fill="#eff6ff" />

      <rect x="266" y="72" width="26" height="68" rx="2" fill="#d0e6ff" />
      <rect x="300" y="60" width="28" height="80" rx="2" fill="#c7e2ff" />
      <rect x="394" y="64" width="30" height="76" rx="2" fill="#d0e6ff" />
    </g>

    {/* Rolling green foliage hills along base */}
    <path
      d="M70 146C85 130 118 128 138 138C158 124 195 124 218 138C244 126 280 128 304 140C330 126 368 126 395 140C415 130 442 132 456 146H70Z"
      fill="#86efac"
      fillOpacity="0.65"
    />

    {/* Left Green Tree */}
    <g>
      <circle cx="104" cy="96" r="18" fill="#22c55e" />
      <circle cx="91" cy="105" r="13" fill="#16a34a" />
      <circle cx="116" cy="106" r="13" fill="#4ade80" />
      <rect x="102" y="108" width="4" height="36" rx="1.5" fill="#14532d" />
      <path d="M104 120L96 113" stroke="#14532d" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M104 118L111 112" stroke="#14532d" strokeWidth="2.2" strokeLinecap="round" />
    </g>

    {/* Center-Left Bushy Tree */}
    <g>
      <circle cx="198" cy="116" r="15" fill="#22c55e" />
      <circle cx="186" cy="124" r="11" fill="#16a34a" />
      <circle cx="210" cy="124" r="11" fill="#4ade80" />
      <rect x="196.5" y="124" width="3.5" height="20" rx="1.5" fill="#14532d" />
    </g>

    {/* Iconic Blue Municipal Water Tower (Right-Center) */}
    <g>
      {/* Support legs */}
      <line x1="340" y1="68" x2="330" y2="144" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
      <line x1="376" y1="68" x2="386" y2="144" stroke="#2563eb" strokeWidth="4" strokeLinecap="round" />
      <line x1="352" y1="70" x2="348" y2="144" stroke="#1d4ed8" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="364" y1="70" x2="368" y2="144" stroke="#1d4ed8" strokeWidth="3.2" strokeLinecap="round" />
      {/* Horizontal struts */}
      <line x1="336" y1="92" x2="380" y2="92" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />
      <line x1="333" y1="116" x2="383" y2="116" stroke="#3b82f6" strokeWidth="3" strokeLinecap="round" />

      {/* Tank Shadow Base */}
      <path d="M328 62H388L382 72H334L328 62Z" fill="#1d4ed8" />
      {/* Main Cylindrical Water Tank */}
      <rect x="326" y="26" width="64" height="36" rx="5" fill="#60a5fa" stroke="#2563eb" strokeWidth="1.5" />
      {/* Tank Highlight & Details */}
      <rect x="330" y="30" width="22" height="28" rx="3" fill="#93c5fd" fillOpacity="0.6" />
      <circle cx="342" cy="44" r="2.2" fill="#1e3a8a" />
      <circle cx="372" cy="44" r="2.2" fill="#1e3a8a" />
      {/* Tank Rim & Dome Cap */}
      <rect x="322" y="23" width="72" height="5" rx="2.5" fill="#2563eb" />
      <path d="M332 23C338 14 378 14 384 23H332Z" fill="#93c5fd" stroke="#2563eb" strokeWidth="1.2" />
      <rect x="353" y="12" width="10" height="4" rx="1.5" fill="#1d4ed8" />
    </g>

    {/* Cypress Trees & Right Green Tree */}
    <g>
      <path d="M398 92C402 92 405 110 405 138H391C391 110 394 92 398 92Z" fill="#16a34a" />
      <path d="M410 100C413 100 416 115 416 138H404C404 115 407 100 410 100Z" fill="#15803d" />
      <circle cx="436" cy="84" r="20" fill="#22c55e" />
      <circle cx="424" cy="96" r="15" fill="#4ade80" />
      <circle cx="448" cy="98" r="14" fill="#16a34a" />
      <rect x="434" y="98" width="4" height="46" rx="1.5" fill="#14532d" />
      <path d="M436 114L428 106" stroke="#14532d" strokeWidth="2.2" strokeLinecap="round" />
    </g>

    {/* Ground baseline */}
    <rect x="10" y="143" width="445" height="3" rx="1.5" fill="#bfdbfe" />
  </svg>
);

const ConsultationCardArt: React.FC = () => (
  <svg
    viewBox="0 0 150 130"
    fill="none"
    aria-hidden="true"
    className="w-32 sm:w-36 h-auto absolute right-0 bottom-0 pointer-events-none select-none"
  >
    <circle cx="105" cy="85" r="52" fill="#dceeff" fillOpacity="0.65" />
    {/* Document Sheet */}
    <rect x="64" y="42" width="54" height="72" rx="6" fill="#ffffff" stroke="#b9dcff" strokeWidth="1.5" />
    <circle cx="77" cy="57" r="4.5" fill="#60a5fa" />
    <rect x="86" y="54" width="22" height="4" rx="2" fill="#93c5fd" />
    <rect x="73" y="68" width="35" height="4" rx="2" fill="#bfdbfe" />
    <rect x="73" y="77" width="35" height="4" rx="2" fill="#bfdbfe" />
    <rect x="73" y="86" width="26" height="4" rx="2" fill="#dbeafe" />

    {/* Blue Speech Bubble Top-Right */}
    <rect x="96" y="18" width="38" height="24" rx="7" fill="#0077ff" />
    <path d="M106 42L102 49L113 42H106Z" fill="#0077ff" />
    <circle cx="107" cy="30" r="2.2" fill="#ffffff" />
    <circle cx="115" cy="30" r="2.2" fill="#ffffff" />
    <circle cx="123" cy="30" r="2.2" fill="#ffffff" />

    {/* Left Blue Tree */}
    <circle cx="54" cy="105" r="11" fill="#60a5fa" />
    <rect x="53" y="108" width="2.2" height="18" fill="#1d4ed8" />

    {/* 3 Citizen Silhouettes Bottom-Right */}
    <g>
      <circle cx="100" cy="103" r="5" fill="#1e3a8a" />
      <path d="M91 122C91 115 95 111 100 111C105 111 109 115 109 122H91Z" fill="#1e3a8a" />
      <circle cx="126" cy="103" r="5" fill="#1e3a8a" />
      <path d="M117 122C117 115 121 111 126 111C131 111 135 115 135 122H117Z" fill="#1e3a8a" />
      <circle cx="113" cy="100" r="6" fill="#0f294a" />
      <path d="M102 124C102 116 107 111 113 111C119 111 124 116 124 124H102Z" fill="#0f294a" />
    </g>
  </svg>
);

const SurveyCardArt: React.FC = () => (
  <svg
    viewBox="0 0 150 130"
    fill="none"
    aria-hidden="true"
    className="w-32 sm:w-36 h-auto absolute right-0 bottom-0 pointer-events-none select-none"
  >
    <circle cx="105" cy="88" r="50" fill="#ede6ff" fillOpacity="0.6" />
    {/* Survey Form Card */}
    <rect x="64" y="42" width="58" height="76" rx="7" fill="#ffffff" stroke="#d8b4fe" strokeWidth="1.5" />
    {/* 3 Checkboxes + Lines */}
    {[56, 74, 92].map((y, idx) => (
      <g key={idx}>
        <rect x="74" y={y} width="11" height="11" rx="3" fill="#6d28d9" />
        <path
          d={`M76.8 ${y + 5.5}L79 ${y + 7.8}L82.5 ${y + 3.8}`}
          stroke="#ffffff"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="91" y={y + 2} width="22" height="3.5" rx="1.7" fill="#c4b5fd" />
        <rect x="91" y={y + 7.5} width="15" height="2.8" rx="1.4" fill="#e9d5ff" />
      </g>
    ))}
    {/* Tilted Purple Pencil */}
    <g transform="translate(132 38) rotate(32)">
      <rect x="0" y="0" width="11" height="58" rx="2" fill="#5b21b6" />
      <rect x="0" y="0" width="5" height="58" rx="1" fill="#7c3aed" />
      <rect x="0" y="-6" width="11" height="6" rx="2" fill="#c4b5fd" />
      <path d="M0 58L5.5 68L11 58H0Z" fill="#fde68a" />
      <path d="M3.5 64L5.5 68L7.5 64H3.5Z" fill="#4c1d95" />
    </g>
  </svg>
);

const SuggestionCardArt: React.FC = () => (
  <svg
    viewBox="0 0 155 130"
    fill="none"
    aria-hidden="true"
    className="w-34 sm:w-38 h-auto absolute right-0 bottom-0 pointer-events-none select-none"
  >
    <circle cx="106" cy="84" r="48" fill="#fef3c7" fillOpacity="0.7" />
    {/* Speech bubble on left */}
    <rect x="38" y="72" width="34" height="24" rx="6" fill="#fde68a" />
    <path d="M58 96L63 102L52 96H58Z" fill="#fde68a" />
    <rect x="44" y="79" width="22" height="3" rx="1.5" fill="#ffffff" />
    <rect x="44" y="85" width="15" height="3" rx="1.5" fill="#ffffff" />

    {/* Light Rays */}
    <line x1="106" y1="26" x2="106" y2="33" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="78" y1="40" x2="84" y2="45" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="134" y1="40" x2="128" y2="45" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="70" y1="66" x2="77" y2="66" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
    <line x1="142" y1="66" x2="135" y2="66" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />

    {/* Glowing Lightbulb */}
    <path
      d="M106 38C92.7 38 82 48.7 82 62C82 70.6 86.6 78.1 93.5 82.3C95.4 83.5 96.5 85.6 96.5 87.9V94H115.5V87.9C115.5 85.6 116.6 83.5 118.5 82.3C125.4 78.1 130 70.6 130 62C130 48.7 119.3 38 106 38Z"
      fill="#fcd34d"
    />
    <path
      d="M106 42C95 42 86 51 86 62C86 69.2 89.8 75.5 95.5 79"
      stroke="#fef08a"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* Filament */}
    <path
      d="M101 94V72L97 65M111 94V72L115 65"
      stroke="#d97706"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Screw Base */}
    <rect x="96" y="94" width="20" height="5" rx="2.5" fill="#64748b" />
    <rect x="97.5" y="100" width="17" height="4.5" rx="2.2" fill="#475569" />
    <path d="M101 105H111L108 110H104L101 105Z" fill="#334155" />
  </svg>
);

const ProposalCardArt: React.FC = () => (
  <svg
    viewBox="0 0 165 130"
    fill="none"
    aria-hidden="true"
    className="w-36 sm:w-40 h-auto absolute right-0 bottom-0 pointer-events-none select-none"
  >
    {/* Distant pastel green city blocks */}
    <rect x="92" y="38" width="20" height="55" rx="2" fill="#bbf7d0" fillOpacity="0.7" />
    <rect x="116" y="28" width="24" height="65" rx="2" fill="#a7f3d0" fillOpacity="0.7" />

    {/* Streetlights */}
    <path d="M98 92V50C98 46 101 44 105 44" stroke="#047857" strokeWidth="1.8" strokeLinecap="round" />
    <ellipse cx="106" cy="44" rx="3" ry="1.5" fill="#fbbf24" />
    <path d="M126 88V38C126 34 129 32 134 32" stroke="#047857" strokeWidth="1.8" strokeLinecap="round" />
    <ellipse cx="135" cy="32" rx="3" ry="1.5" fill="#fbbf24" />

    {/* Green Trees */}
    <circle cx="78" cy="84" r="11" fill="#4ade80" />
    <rect x="77" y="88" width="2" height="16" fill="#15803d" />
    <circle cx="144" cy="76" r="14" fill="#22c55e" />
    <circle cx="154" cy="86" r="10" fill="#16a34a" />
    <rect x="143" y="84" width="2.5" height="22" fill="#14532d" />

    {/* Curved Road Perspective */}
    <path
      d="M52 130C68 106 90 92 120 84L142 84C130 96 126 112 128 130H52Z"
      fill="#334155"
    />
    <path
      d="M90 130C96 112 108 98 128 86"
      stroke="#ffffff"
      strokeWidth="2"
      strokeDasharray="5 5"
      strokeLinecap="round"
    />
  </svg>
);

const AnnouncementCardArt: React.FC = () => (
  <svg
    viewBox="0 0 155 130"
    fill="none"
    aria-hidden="true"
    className="w-34 sm:w-38 h-auto absolute right-0 bottom-0 pointer-events-none select-none"
  >
    <circle cx="108" cy="88" r="46" fill="#ffe4e0" fillOpacity="0.6" />
    {/* Bottom Notice Board Card */}
    <rect x="64" y="84" width="66" height="42" rx="6" fill="#ffffff" stroke="#fecdd3" strokeWidth="1.5" />
    <rect x="74" y="95" width="46" height="4" rx="2" fill="#fda4af" />
    <rect x="74" y="103" width="46" height="4" rx="2" fill="#fecdd3" />
    <rect x="74" y="111" width="30" height="4" rx="2" fill="#ffe4e6" />

    {/* Tilted Red/Coral Megaphone */}
    <g transform="translate(76 46) rotate(-18)">
      {/* Handle */}
      <rect x="12" y="24" width="7" height="16" rx="3" transform="rotate(18 12 24)" fill="#991b1b" />
      {/* Rear Cap */}
      <rect x="2" y="12" width="8" height="14" rx="3" fill="#dc2626" />
      {/* Cone Body */}
      <path d="M8 12L42 2V36L8 26V12Z" fill="#f87171" />
      <path d="M24 7.3L42 2V36L24 30.7V7.3Z" fill="#ef4444" />
      {/* Front Rim */}
      <ellipse cx="42" cy="19" rx="3.5" ry="17.5" fill="#dc2626" />
      {/* Sound waves */}
      <line x1="50" y1="10" x2="58" y2="6" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="52" y1="19" x2="61" y2="19" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="50" y1="28" x2="58" y2="32" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  </svg>
);

const UpdatesCardArt: React.FC = () => (
  <svg
    viewBox="0 0 155 130"
    fill="none"
    aria-hidden="true"
    className="w-34 sm:w-38 h-auto absolute right-0 bottom-0 pointer-events-none select-none"
  >
    <circle cx="106" cy="86" r="48" fill="#dceeff" fillOpacity="0.65" />
    {/* Left Blue Tree */}
    <circle cx="58" cy="96" r="12" fill="#60a5fa" />
    <circle cx="50" cy="104" r="9" fill="#3b82f6" />
    <rect x="57" y="102" width="2.2" height="22" fill="#1e3a8a" />

    {/* News / Update Portal Card */}
    <rect x="72" y="42" width="58" height="80" rx="6" fill="#ffffff" stroke="#b9dcff" strokeWidth="1.5" />
    <rect x="80" y="52" width="20" height="4" rx="2" fill="#93c5fd" />
    <rect x="80" y="60" width="16" height="4" rx="2" fill="#bfdbfe" />
    {/* Thumbnail Picture Frame */}
    <rect x="104" y="52" width="18" height="16" rx="3" fill="#0284c7" />
    <circle cx="109" cy="57" r="2" fill="#bae6fd" />
    <path d="M105 66L110 61L114 64L118 59L121 66H105Z" fill="#7dd3fc" />
    {/* Text Lines */}
    <rect x="80" y="76" width="42" height="4" rx="2" fill="#93c5fd" />
    <rect x="80" y="85" width="42" height="4" rx="2" fill="#bfdbfe" />
    <rect x="80" y="94" width="42" height="4" rx="2" fill="#bfdbfe" />
    <rect x="80" y="103" width="28" height="4" rx="2" fill="#dbeafe" />

    {/* Right Blue Tree */}
    <circle cx="138" cy="88" r="12" fill="#93c5fd" />
    <rect x="137" y="94" width="2" height="26" fill="#1e40af" />
  </svg>
);

/* ============================================================================
   MAIN COMPONENT: CITIZEN PARTICIPATION HUB
   ============================================================================ */

export const CitizenParticipationHub: React.FC = () => {
  const navigate = useNavigate();
  const { location, selectManualWard } = useLocationContext();

  const [wards, setWards] = useState<MunicipalWard[]>([]);
  const [notices, setNotices] = useState<CivicNotice[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);

  // Default to Ward 12 (matching reference) or user's active detected ward
  const [selectedWardNumber, setSelectedWardNumber] = useState<string>(
    location?.wardNumber || '12'
  );
  const [entries, setEntries] = useState<CitizenParticipationEntry[]>(() =>
    loadSavedParticipations()
  );

  // Modal State for "Participate in Your Ward" & Interactive Cards
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeType, setActiveType] = useState<ParticipationType>('public_consultation');
  const [formWardNumber, setFormWardNumber] = useState<string>(location?.wardNumber || '12');
  const [formCategory, setFormCategory] = useState<CivicCategoryId>('water');
  const [formTitle, setFormTitle] = useState('');
  const [formDetails, setFormDetails] = useState('');
  const [formRating, setFormRating] = useState<number>(4);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedEntry, setSubmittedEntry] = useState<CitizenParticipationEntry | null>(null);

  const fetchHubData = async () => {
    const [wardsRes, noticesRes, reportsRes] = await Promise.allSettled([
      noticeService.getWards(),
      noticeService.getNotices(),
      reportService.getReports(),
    ]);

    if (wardsRes.status === 'fulfilled') {
      setWards(wardsRes.value);
    }
    if (noticesRes.status === 'fulfilled') {
      setNotices(noticesRes.value);
    }
    if (reportsRes.status === 'fulfilled') {
      setReports(reportsRes.value);
    }
  };

  useEffect(() => {
    void fetchHubData();
  }, []);

  useRealtimeSubscription('water_notices', () => {
    void fetchHubData();
  });

  useRealtimeSubscription('reports', () => {
    void fetchHubData();
  });

  useEffect(() => {
    if (location?.wardNumber) {
      setSelectedWardNumber(location.wardNumber);
      setFormWardNumber(location.wardNumber);
    }
  }, [location?.wardNumber]);

  const wardOptions = useMemo(() => {
    if (wards.length > 0) {
      return wards.map((w) => ({
        number: w.ward_number,
        displayLabel: `Ward ${w.ward_number}, Muzaffarpur`,
        fullLabel: w.ward_name.toLowerCase().includes('ward')
          ? w.ward_name
          : `Ward ${w.ward_number} · ${w.ward_name}`,
      }));
    }
    return Array.from({ length: 49 }, (_, idx) => {
      const num = String(idx + 1);
      return {
        number: num,
        displayLabel: `Ward ${num}, Muzaffarpur`,
        fullLabel: `Ward ${num}, Muzaffarpur`,
      };
    });
  }, [wards]);

  const handleWardSelectChange = (wardNum: string) => {
    setSelectedWardNumber(wardNum);
    setFormWardNumber(wardNum);
    selectManualWard(wardNum);
  };

  const handleOpenParticipateModal = (type: ParticipationType = 'public_consultation') => {
    setActiveType(type);
    setSubmittedEntry(null);
    setFormError('');
    setFormWardNumber(selectedWardNumber || location?.wardNumber || '12');
    setIsModalOpen(true);
  };

  const handleViewAnnouncements = () => {
    navigate('/notices');
  };

  const handleViewCommunityUpdates = () => {
    navigate('/my-reports');
  };

  const handleSubmitParticipation = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedTitle = formTitle.trim();
    const trimmedDetails = formDetails.trim();
    const targetWardNum = formWardNumber || selectedWardNumber || '12';

    if (trimmedTitle.length < 5) {
      setFormError('Please provide a clear subject (at least 5 characters).');
      return;
    }
    if (trimmedDetails.length < 10) {
      setFormError('Please provide supporting details (at least 10 characters).');
      return;
    }

    setIsSubmitting(true);
    try {
      const wardMeta = wardOptions.find((w) => w.number === targetWardNum);
      const catMeta = CIVIC_CATEGORIES.find((c) => c.id === formCategory) || CIVIC_CATEGORIES[0];
      const typeMeta =
        PARTICIPATION_TYPE_META.find((t) => t.id === activeType) || PARTICIPATION_TYPE_META[0];

      selectManualWard(targetWardNum);
      setSelectedWardNumber(targetWardNum);

      const newEntry: CitizenParticipationEntry = {
        id: `CP-${Date.now().toString(36).toUpperCase()}`,
        type: activeType,
        typeLabel: typeMeta.label,
        wardNumber: targetWardNum,
        wardLabel: wardMeta?.displayLabel || `Ward ${targetWardNum}, Muzaffarpur`,
        category: catMeta.id,
        categoryName: catMeta.name,
        title: trimmedTitle,
        details: trimmedDetails,
        serviceRating: activeType === 'municipal_survey' ? formRating : undefined,
        createdAt: new Date().toISOString(),
      };

      try {
        const { data: authData } = await supabase.auth.getUser();
        if (authData?.user) {
          await auditService.logAction('CITIZEN_WARD_PARTICIPATION', 'WARD', targetWardNum, {
            participation_id: newEntry.id,
            type: newEntry.type,
            category: newEntry.category,
            title: newEntry.title,
            rating: newEntry.serviceRating,
          });
        }
      } catch {
        // Non-blocking if anonymous
      }

      const updated = [newEntry, ...entries];
      setEntries(updated);
      saveParticipations(updated);
      setSubmittedEntry(newEntry);
      setFormTitle('');
      setFormDetails('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeTypeConfig =
    PARTICIPATION_TYPE_META.find((t) => t.id === activeType) || PARTICIPATION_TYPE_META[0];

  const wardNoticesCount = notices.length;
  const wardReportsCount = reports.length;

  return (
    <section
      aria-labelledby="citizen-participation-hub-heading"
      data-testid="citizen-participation-hub"
      className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-[#eef7ff] via-[#f5faff] to-[#ffffff] text-[#091e3a] p-5 sm:p-7 lg:p-9 shadow-sm border border-[#d6e8fa]"
    >
      {/* 1. Header Area with Right-Side City, Trees & Water Tower Illustration */}
      <div className="relative pb-6 sm:pb-8">
        {/* Right-Side Civic City & Water Tower Illustration (Positioned in Header Right Background) */}
        <div className="hidden md:block absolute right-0 bottom-0 w-[340px] lg:w-[450px] xl:w-[490px] h-[135px] lg:h-[155px] pointer-events-none select-none z-0">
          <HeaderCityWaterTowerIllustration />
        </div>

        <div className="relative z-10 space-y-4">
          {/* Top Row: CITIZEN PARTICIPATION Badge + Ward Selector + Participate in Your Ward Button */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4">
            {/* Left Pill Badge */}
            <div className="self-start inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#dceeff] border border-[#c5e2ff] text-[#0066dc] text-[11px] sm:text-xs font-extrabold uppercase tracking-wider shadow-2xs">
              <Users className="w-3.5 h-3.5 text-[#0066dc] shrink-0" strokeWidth={2.4} />
              <span>CITIZEN PARTICIPATION</span>
            </div>

            {/* Right Controls: Ward Selector + Primary CTA Button */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3">
              {/* Ward Selector Dropdown */}
              <div className="relative inline-flex items-center bg-white border border-slate-200/90 hover:border-sky-300 rounded-xl px-3.5 py-2.5 shadow-2xs transition-colors min-w-[200px] sm:min-w-[225px]">
                <MapPin className="w-4 h-4 text-[#0066dc] shrink-0 mr-2 pointer-events-none" strokeWidth={2.2} />
                <select
                  aria-label="Select Municipal Ward"
                  value={selectedWardNumber}
                  onChange={(e) => handleWardSelectChange(e.target.value)}
                  className="appearance-none bg-transparent pr-7 text-xs sm:text-sm font-bold text-[#0b2239] focus:outline-none cursor-pointer w-full"
                >
                  {wardOptions.map((w) => (
                    <option key={w.number} value={w.number}>
                      {w.displayLabel}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-600 absolute right-3 pointer-events-none" />
              </div>

              {/* Primary CTA Button: Participate in Your Ward -> */}
              <button
                type="button"
                data-testid="participate-in-ward-cta"
                onClick={() => handleOpenParticipateModal('public_consultation')}
                className="inline-flex items-center justify-center gap-2 bg-[#004f9e] hover:bg-[#003d7e] text-white font-bold text-xs sm:text-sm px-5 py-2.5 sm:py-3 rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer whitespace-nowrap shrink-0 group active:scale-[0.99]"
              >
                <span>Participate in Your Ward</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 shrink-0" />
              </button>
            </div>
          </div>

          {/* Main Heading & Description */}
          <div className="max-w-2xl pt-0.5">
            <h2
              id="citizen-participation-hub-heading"
              className="text-2xl sm:text-3xl lg:text-[38px] font-extrabold tracking-tight text-[#091e3a] leading-[1.15]"
            >
              Your Voice. Your Ward.{' '}
              <span className="text-[#0066ea]">Your Future.</span>
            </h2>

            <p className="text-xs sm:text-sm lg:text-[15.5px] text-[#475b74] mt-2.5 leading-relaxed max-w-xl">
              Participate in local development, share improvement ideas, respond to public
              consultations, and stay informed about community initiatives in your ward.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Six Feature Cards in a 3-Column × 2-Row Desktop Grid (2 cols tablet, 1 col mobile) */}
      <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* Card 1: Public Consultations */}
        <div
          onClick={() => handleOpenParticipateModal('public_consultation')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenParticipateModal('public_consultation');
            }
          }}
          className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#d6e9ff] hover:border-[#a8d1ff] bg-gradient-to-br from-[#ffffff] via-[#f7fbff] to-[#e7f3ff] p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between min-h-[202px] sm:min-h-[216px] cursor-pointer text-left"
        >
          <ConsultationCardArt />

          <div className="relative z-10 flex items-start gap-3.5 sm:gap-4 max-w-[78%] sm:max-w-[75%]">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#dceeff] text-[#0066ea] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-[18.5px] font-extrabold text-[#091e3a] tracking-tight leading-snug">
                Public Consultations
              </h3>
              <p className="text-xs sm:text-[13px] text-[#4b5e76] mt-1.5 leading-relaxed">
                Review and participate in ongoing municipal consultations on ward development
                projects and policies.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenParticipateModal('public_consultation');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 sm:px-4.5 sm:py-2.5 rounded-xl bg-[#e1f0ff] hover:bg-[#cfe6ff] text-[#0058cc] font-bold text-xs sm:text-[13px] transition-colors cursor-pointer"
            >
              <span>View Consultations</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* Card 2: Municipal Surveys */}
        <div
          onClick={() => handleOpenParticipateModal('municipal_survey')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenParticipateModal('municipal_survey');
            }
          }}
          className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#e5dcff] hover:border-[#cbb8ff] bg-gradient-to-br from-[#ffffff] via-[#faf8ff] to-[#f1ebff] p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between min-h-[202px] sm:min-h-[216px] cursor-pointer text-left"
        >
          <SurveyCardArt />

          <div className="relative z-10 flex items-start gap-3.5 sm:gap-4 max-w-[78%] sm:max-w-[75%]">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#ede6ff] text-[#5b3fd6] flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-[18.5px] font-extrabold text-[#091e3a] tracking-tight leading-snug">
                Municipal Surveys
              </h3>
              <p className="text-xs sm:text-[13px] text-[#4b5e76] mt-1.5 leading-relaxed">
                Take part in official surveys to help improve civic services in your ward.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenParticipateModal('municipal_survey');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 sm:px-4.5 sm:py-2.5 rounded-xl bg-[#ede6ff] hover:bg-[#dfd4ff] text-[#4c2ec4] font-bold text-xs sm:text-[13px] transition-colors cursor-pointer"
            >
              <span>Take Survey</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* Card 3: Community Suggestions */}
        <div
          onClick={() => handleOpenParticipateModal('community_suggestion')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenParticipateModal('community_suggestion');
            }
          }}
          className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#f9e7b8] hover:border-[#f3d078] bg-gradient-to-br from-[#ffffff] via-[#fffdf6] to-[#fef5dc] p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between min-h-[202px] sm:min-h-[216px] cursor-pointer text-left"
        >
          <SuggestionCardArt />

          <div className="relative z-10 flex items-start gap-3.5 sm:gap-4 max-w-[78%] sm:max-w-[75%]">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#fff1cc] text-[#d97706] flex items-center justify-center shrink-0">
              <Lightbulb className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-[18.5px] font-extrabold text-[#091e3a] tracking-tight leading-snug">
                Community Suggestions
              </h3>
              <p className="text-xs sm:text-[13px] text-[#4b5e76] mt-1.5 leading-relaxed">
                Share your ideas for a cleaner, safer and better ward.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenParticipateModal('community_suggestion');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 sm:px-4.5 sm:py-2.5 rounded-xl bg-[#f9e8be] hover:bg-[#f4dc9e] text-[#854d0e] font-bold text-xs sm:text-[13px] transition-colors cursor-pointer"
            >
              <span>Share Suggestion</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* Card 4: Ward Development Proposals */}
        <div
          onClick={() => handleOpenParticipateModal('ward_proposal')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleOpenParticipateModal('ward_proposal');
            }
          }}
          className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#cdeed9] hover:border-[#9ce0b8] bg-gradient-to-br from-[#ffffff] via-[#f5fcf8] to-[#e3f8ec] p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between min-h-[202px] sm:min-h-[216px] cursor-pointer text-left"
        >
          <ProposalCardArt />

          <div className="relative z-10 flex items-start gap-3.5 sm:gap-4 max-w-[78%] sm:max-w-[75%]">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#dcfce7] text-[#059669] flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-[18.5px] font-extrabold text-[#091e3a] tracking-tight leading-snug">
                Ward Development Proposals
              </h3>
              <p className="text-xs sm:text-[13px] text-[#4b5e76] mt-1.5 leading-relaxed">
                Propose and prioritize infrastructure improvements like roads, drainage, lighting,
                parks and more.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenParticipateModal('ward_proposal');
              }}
              className="inline-flex items-center gap-2 px-4 py-2 sm:px-4.5 sm:py-2.5 rounded-xl bg-[#d6f5e3] hover:bg-[#bfeccf] text-[#065f46] font-bold text-xs sm:text-[13px] transition-colors cursor-pointer"
            >
              <span>Submit Proposal</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* Card 5: Official Announcements */}
        <div
          onClick={handleViewAnnouncements}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleViewAnnouncements();
            }
          }}
          className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#ffd8d1] hover:border-[#ffb5a8] bg-gradient-to-br from-[#ffffff] via-[#fff8f7] to-[#ffeae6] p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between min-h-[202px] sm:min-h-[216px] cursor-pointer text-left"
        >
          <AnnouncementCardArt />

          <div className="relative z-10 flex items-start gap-3.5 sm:gap-4 max-w-[78%] sm:max-w-[75%]">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#ffe4e0] text-[#dc2626] flex items-center justify-center shrink-0">
              <Megaphone className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-[18.5px] font-extrabold text-[#091e3a] tracking-tight leading-snug">
                Official Announcements
              </h3>
              <p className="text-xs sm:text-[13px] text-[#4b5e76] mt-1.5 leading-relaxed">
                Stay updated with important announcements from the municipal authority.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleViewAnnouncements();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 sm:px-4.5 sm:py-2.5 rounded-xl bg-[#ffe2dd] hover:bg-[#ffd0c8] text-[#b91c1c] font-bold text-xs sm:text-[13px] transition-colors cursor-pointer"
            >
              <span>View Announcements</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        {/* Card 6: Community Updates */}
        <div
          onClick={handleViewCommunityUpdates}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleViewCommunityUpdates();
            }
          }}
          className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#d6e9ff] hover:border-[#a8d1ff] bg-gradient-to-br from-[#ffffff] via-[#f7fbff] to-[#e7f3ff] p-5 sm:p-6 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between min-h-[202px] sm:min-h-[216px] cursor-pointer text-left"
        >
          <UpdatesCardArt />

          <div className="relative z-10 flex items-start gap-3.5 sm:gap-4 max-w-[78%] sm:max-w-[75%]">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#dceeff] text-[#0066ea] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-[18.5px] font-extrabold text-[#091e3a] tracking-tight leading-snug">
                Community Updates
              </h3>
              <p className="text-xs sm:text-[13px] text-[#4b5e76] mt-1.5 leading-relaxed">
                Get the latest updates on projects, initiatives and development activities in your
                ward.
              </p>
            </div>
          </div>

          <div className="relative z-10 pt-4">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleViewCommunityUpdates();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 sm:px-4.5 sm:py-2.5 rounded-xl bg-[#e1f0ff] hover:bg-[#cfe6ff] text-[#0058cc] font-bold text-xs sm:text-[13px] transition-colors cursor-pointer"
            >
              <span>View Updates</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive "Participate in Your Ward" Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Participate in Your Ward"
        description={`Ward ${selectedWardNumber}, Muzaffarpur · ${wardNoticesCount} active notice(s) & ${wardReportsCount} tracked civic report(s) in database`}
        maxWidth="lg"
      >
        {submittedEntry ? (
          <div className="space-y-4 py-1 text-slate-700">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                    {submittedEntry.typeLabel} Recorded
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-white border border-emerald-200 text-emerald-900">
                    Ref: {submittedEntry.id}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900">{submittedEntry.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{submittedEntry.details}</p>
                <p className="text-[11px] text-emerald-800 font-semibold pt-1">
                  {submittedEntry.wardLabel} · {submittedEntry.categoryName}
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-900">
                  Does this require an urgent field repair crew?
                </p>
                <p className="text-[11px] text-slate-600">
                  You can also file a geo-tagged civic issue report with photo evidence for
                  immediate field team dispatch.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsModalOpen(false);
                  navigate(`/report?category=${submittedEntry.category}`, {
                    state: { selectedCategory: submittedEntry.category },
                  });
                }}
                className="shrink-0"
              >
                File Field Report →
              </Button>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => setSubmittedEntry(null)}
              >
                Submit Another Input
              </Button>
              <Button
                type="button"
                variant="civic"
                size="md"
                onClick={() => setIsModalOpen(false)}
              >
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitParticipation} className="space-y-4">
            {/* Participation Type Selector Pills */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                1. Select Participation Type
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PARTICIPATION_TYPE_META.map((typeItem) => {
                  const isSelected = activeType === typeItem.id;
                  return (
                    <button
                      key={typeItem.id}
                      type="button"
                      onClick={() => setActiveType(typeItem.id)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border text-center transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#004f9e] text-white border-[#004f9e] shadow-2xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {typeItem.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ward & Civic Category Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="participation-ward-select"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Municipal Ward
                </label>
                <select
                  id="participation-ward-select"
                  value={formWardNumber}
                  onChange={(e) => setFormWardNumber(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {wardOptions.map((w) => (
                    <option key={w.number} value={w.number}>
                      {w.displayLabel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="participation-category-select"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Civic Service Sector
                </label>
                <select
                  id="participation-category-select"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as CivicCategoryId)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  {CIVIC_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Interactive Service Rating if Municipal Survey is selected */}
            {activeType === 'municipal_survey' && (
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Ward Service Delivery Rating (1 = Poor, 5 = Excellent)
                  </span>
                  <span className="text-xs font-extrabold text-[#004f9e]">{formRating} / 5</span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {[1, 2, 3, 4, 5].map((ratingVal) => (
                    <button
                      key={ratingVal}
                      type="button"
                      onClick={() => setFormRating(ratingVal)}
                      className={`py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1 transition-all cursor-pointer ${
                        formRating === ratingVal
                          ? 'bg-[#004f9e] text-white border-[#004f9e] shadow-2xs'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-sky-50'
                      }`}
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          formRating >= ratingVal
                            ? formRating === ratingVal
                              ? 'fill-white text-white'
                              : 'fill-amber-400 text-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                      <span>{ratingVal}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Title / Topic Input */}
            <div>
              <label
                htmlFor="participation-title-input"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                {activeTypeConfig.label} Subject
              </label>
              <input
                id="participation-title-input"
                type="text"
                value={formTitle}
                onChange={(e) => {
                  setFormTitle(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder={activeTypeConfig.placeholderTitle}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            {/* Detailed Input */}
            <div>
              <label
                htmlFor="participation-details-input"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Detailed Input &amp; Ward Location Context
              </label>
              <textarea
                id="participation-details-input"
                rows={3}
                value={formDetails}
                onChange={(e) => {
                  setFormDetails(e.target.value);
                  if (formError) setFormError('');
                }}
                placeholder={activeTypeConfig.placeholderDetails}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
              />
            </div>

            {formError && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{formError}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="civic" size="md" isLoading={isSubmitting}>
                Submit {activeTypeConfig.shortLabel}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </section>
  );
};
