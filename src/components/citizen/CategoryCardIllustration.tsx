import React from 'react';
import { CivicCategoryId } from '../../types';

interface CategoryCardIllustrationProps {
  categoryId: CivicCategoryId;
}

export const CategoryCardIllustration: React.FC<CategoryCardIllustrationProps> = ({ categoryId }) => {
  switch (categoryId) {
    case 'water':
      return (
        <svg
          viewBox="0 0 180 180"
          fill="none"
          aria-hidden="true"
          className="absolute right-0 bottom-0 w-36 h-36 sm:w-44 sm:h-44 pointer-events-none select-none opacity-90"
        >
          {/* Floating water droplets */}
          <circle cx="96" cy="56" r="5" fill="#93c5fd" fillOpacity="0.55" />
          <circle cx="88" cy="76" r="8" fill="#60a5fa" fillOpacity="0.35" stroke="#93c5fd" strokeWidth="1.5" />
          <circle cx="104" cy="96" r="3.5" fill="#60a5fa" fillOpacity="0.5" />
          {/* Large main droplet */}
          <path
            d="M138 22C138 22 106 66 106 91C106 108.673 120.327 123 138 123C155.673 123 170 108.673 170 91C170 66 138 22 138 22Z"
            fill="url(#waterDropGrad)"
          />
          <path
            d="M124 82C121 93 127 106 138 110"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />
          {/* Flowing waves at bottom */}
          <path
            d="M35 162C65 148 92 136 124 142C148 146 164 132 180 126V180H20L35 162Z"
            fill="#93c5fd"
            fillOpacity="0.45"
          />
          <path
            d="M65 180C92 156 122 148 150 154C164 157 174 150 180 145V180H65Z"
            fill="#60a5fa"
            fillOpacity="0.45"
          />
          <defs>
            <linearGradient id="waterDropGrad" x1="114" y1="30" x2="162" y2="120" gradientUnits="userSpaceOnUse">
              <stop stopColor="#93c5fd" stopOpacity="0.75" />
              <stop offset="1" stopColor="#3b82f6" stopOpacity="0.55" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'roads_transport':
      return (
        <svg
          viewBox="0 0 190 180"
          fill="none"
          aria-hidden="true"
          className="absolute right-0 bottom-0 w-40 h-36 sm:w-48 sm:h-44 pointer-events-none select-none opacity-95"
        >
          {/* Soft hills & trees */}
          <path d="M50 130C85 112 135 104 190 114V180H50V130Z" fill="#fde68a" fillOpacity="0.45" />
          <circle cx="164" cy="92" r="16" fill="#fcd34d" fillOpacity="0.6" />
          <circle cx="176" cy="82" r="14" fill="#fbbf24" fillOpacity="0.5" />
          <rect x="169" y="96" width="3" height="22" rx="1.5" fill="#d97706" fillOpacity="0.45" />
          {/* Road sign diamond */}
          <rect x="115" y="78" width="2.5" height="36" fill="#d97706" fillOpacity="0.45" />
          <rect
            x="116.2"
            y="67"
            width="12"
            height="12"
            rx="2"
            transform="rotate(45 116.2 67)"
            fill="#fbbf24"
            fillOpacity="0.65"
          />
          {/* Perspective curved highway */}
          <path
            d="M64 180L142 114H176L154 180H64Z"
            fill="#d97706"
            fillOpacity="0.28"
          />
          <path
            d="M78 180L146 114H168L146 180H78Z"
            fill="#b45309"
            fillOpacity="0.22"
          />
          {/* Dashed center road lines */}
          <path
            d="M112 176L155 118"
            stroke="#ffffff"
            strokeWidth="3"
            strokeDasharray="8 7"
            strokeLinecap="round"
            strokeOpacity="0.85"
          />
        </svg>
      );

    case 'electricity':
      return (
        <svg
          viewBox="0 0 190 180"
          fill="none"
          aria-hidden="true"
          className="absolute right-0 bottom-0 w-40 h-40 sm:w-48 sm:h-44 pointer-events-none select-none opacity-95"
        >
          {/* Warm light cone from streetlight */}
          <path
            d="M126 36L68 180H164L138 36H126Z"
            fill="url(#lightConeGrad)"
          />
          {/* Background utility poles */}
          <g opacity="0.45" stroke="#eab308" strokeWidth="2.5" strokeLinecap="round">
            <line x1="172" y1="68" x2="172" y2="165" />
            <line x1="162" y1="78" x2="182" y2="78" />
            <line x1="164" y1="90" x2="180" y2="90" />
            <line x1="116" y1="96" x2="116" y2="165" />
            <line x1="108" y1="104" x2="124" y2="104" />
            <line x1="110" y1="114" x2="122" y2="114" />
          </g>
          {/* Main Streetlight Pole */}
          <path
            d="M156 178V48C156 36 147 30 135 30H124"
            stroke="#a16207"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeOpacity="0.75"
          />
          {/* Lamp head */}
          <path
            d="M112 32C112 27.5 118 24 126 24H136C140 24 142 27 142 30L112 32Z"
            fill="#a16207"
            fillOpacity="0.8"
          />
          <ellipse cx="126" cy="33" rx="10" ry="3" fill="#fef08a" />
          <defs>
            <linearGradient id="lightConeGrad" x1="128" y1="36" x2="118" y2="176" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fde047" stopOpacity="0.55" />
              <stop offset="1" stopColor="#fef08a" stopOpacity="0.05" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'sanitation':
      return (
        <svg
          viewBox="0 0 185 180"
          fill="none"
          aria-hidden="true"
          className="absolute right-0 bottom-0 w-36 h-36 sm:w-44 sm:h-44 pointer-events-none select-none opacity-95"
        >
          {/* Background buildings silhouette */}
          <rect x="136" y="48" width="28" height="95" rx="3" fill="#a7f3d0" fillOpacity="0.35" />
          <rect x="160" y="68" width="20" height="75" rx="2" fill="#6ee7b7" fillOpacity="0.3" />
          {/* Wheeled Municipal Bin */}
          <rect x="102" y="88" width="40" height="6" rx="3" fill="#34d399" fillOpacity="0.85" />
          <rect x="114" y="83" width="16" height="5" rx="2" fill="#10b981" fillOpacity="0.8" />
          <path d="M106 94H138L134 152H110L106 94Z" fill="#6ee7b7" fillOpacity="0.85" />
          <line x1="116" y1="104" x2="117" y2="142" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.55" />
          <line x1="128" y1="104" x2="127" y2="142" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.55" />
          <circle cx="109" cy="152" r="5" fill="#047857" fillOpacity="0.75" />
          {/* Trash Bag next to bin */}
          <path
            d="M148 118C141 118 134 128 134 140C134 150 140 155 151 155C162 155 168 150 168 140C168 128 159 118 148 118Z"
            fill="#10b981"
            fillOpacity="0.75"
          />
          <path d="M145 112L153 112L150 119H147L145 112Z" fill="#059669" fillOpacity="0.8" />
        </svg>
      );

    case 'public_health':
      return (
        <svg
          viewBox="0 0 190 180"
          fill="none"
          aria-hidden="true"
          className="absolute right-0 bottom-0 w-40 h-36 sm:w-48 sm:h-44 pointer-events-none select-none opacity-95"
        >
          {/* Hospital Building */}
          <rect x="108" y="72" width="56" height="86" rx="4" fill="#fecdd3" fillOpacity="0.7" />
          <rect x="120" y="54" width="32" height="22" rx="4" fill="#fda4af" fillOpacity="0.75" />
          {/* Medical Cross */}
          <circle cx="136" cy="65" r="9" fill="#fb7185" fillOpacity="0.8" />
          <path d="M136 60V70M131 65H141" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
          {/* Hospital Windows & Entrance */}
          <rect x="118" y="86" width="36" height="7" rx="2" fill="#fda4af" fillOpacity="0.75" />
          <rect x="118" y="99" width="36" height="7" rx="2" fill="#fda4af" fillOpacity="0.75" />
          <rect x="127" y="122" width="18" height="36" rx="2" fill="#fda4af" fillOpacity="0.85" />
          {/* Soft trees */}
          <circle cx="164" cy="134" r="14" fill="#fda4af" fillOpacity="0.65" />
          <line x1="164" y1="138" x2="164" y2="160" stroke="#e11d48" strokeWidth="2" strokeOpacity="0.45" />
        </svg>
      );

    case 'infrastructure':
      return (
        <svg
          viewBox="0 0 190 180"
          fill="none"
          aria-hidden="true"
          className="absolute right-0 bottom-0 w-40 h-36 sm:w-48 sm:h-44 pointer-events-none select-none opacity-95"
        >
          {/* High-rise Municipal Buildings */}
          <rect x="138" y="42" width="36" height="106" rx="3" fill="#c7d2fe" fillOpacity="0.8" />
          <rect x="106" y="78" width="28" height="70" rx="3" fill="#ddd6fe" fillOpacity="0.7" />
          {/* Windows */}
          <g fill="#818cf8" fillOpacity="0.55">
            <rect x="145" y="54" width="6" height="8" rx="1" />
            <rect x="157" y="54" width="6" height="8" rx="1" />
            <rect x="145" y="70" width="6" height="8" rx="1" />
            <rect x="157" y="70" width="6" height="8" rx="1" />
            <rect x="145" y="86" width="6" height="8" rx="1" />
            <rect x="157" y="86" width="6" height="8" rx="1" />
            <rect x="145" y="102" width="6" height="8" rx="1" />
            <rect x="157" y="102" width="6" height="8" rx="1" />
          </g>
          {/* Park Bench in foreground */}
          <g stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
            <line x1="104" y1="128" x2="148" y2="128" />
            <line x1="104" y1="135" x2="148" y2="135" />
            <line x1="100" y1="142" x2="152" y2="142" />
            <line x1="110" y1="142" x2="107" y2="156" />
            <line x1="142" y1="142" x2="145" y2="156" />
          </g>
        </svg>
      );

    case 'parks_environment':
      return (
        <svg
          viewBox="0 0 200 180"
          fill="none"
          aria-hidden="true"
          className="absolute right-0 bottom-0 w-44 h-36 sm:w-52 sm:h-44 pointer-events-none select-none opacity-95"
        >
          {/* Birds */}
          <path
            d="M84 68C87 65 91 65 93 68C95 65 99 65 102 68"
            stroke="#34d399"
            strokeWidth="2"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />
          {/* Background soft tree */}
          <circle cx="118" cy="112" r="20" fill="#a7f3d0" fillOpacity="0.6" />
          {/* Main lush park tree */}
          <circle cx="158" cy="72" r="24" fill="#6ee7b7" fillOpacity="0.75" />
          <circle cx="144" cy="92" r="20" fill="#34d399" fillOpacity="0.65" />
          <circle cx="172" cy="92" r="20" fill="#10b981" fillOpacity="0.55" />
          <path d="M158 84V156" stroke="#047857" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.75" />
          <path d="M158 112L147 100" stroke="#047857" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.75" />
          <path d="M158 106L169 95" stroke="#047857" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.75" />
          {/* Park Bench */}
          <g stroke="#059669" strokeWidth="2.5" strokeLinecap="round" opacity="0.75">
            <line x1="92" y1="132" x2="136" y2="132" />
            <line x1="92" y1="139" x2="136" y2="139" />
            <line x1="88" y1="146" x2="140" y2="146" />
            <line x1="98" y1="146" x2="95" y2="158" />
            <line x1="130" y1="146" x2="133" y2="158" />
          </g>
        </svg>
      );

    case 'other_civic':
    default:
      return (
        <svg
          viewBox="0 0 190 180"
          fill="none"
          aria-hidden="true"
          className="absolute right-0 bottom-0 w-40 h-36 sm:w-48 sm:h-44 pointer-events-none select-none opacity-95"
        >
          {/* Clipboard / Report card */}
          <rect x="86" y="64" width="58" height="74" rx="10" fill="#e2e8f0" fillOpacity="0.85" />
          <line x1="100" y1="84" x2="118" y2="84" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <line x1="100" y1="98" x2="130" y2="98" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          <line x1="100" y1="112" x2="124" y2="112" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
          {/* Circular More / Ellipsis Badge */}
          <circle cx="144" cy="122" r="22" fill="#94a3b8" fillOpacity="0.75" />
          <circle cx="135" cy="122" r="2.8" fill="#ffffff" />
          <circle cx="144" cy="122" r="2.8" fill="#ffffff" />
          <circle cx="153" cy="122" r="2.8" fill="#ffffff" />
        </svg>
      );
  }
};
