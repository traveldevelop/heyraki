'use client';

import React, { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Rotate3d } from 'lucide-react';
import { GarmentSilhouette } from '@/lib/catalog-data';

interface GarmentVisualProps {
  silhouette: GarmentSilhouette;
  primaryColor: string;
  secondaryColor?: string;
  accentColor?: string;
  graphicCode?: string;
  view?: 'front' | 'back' | 'detail';
  className?: string;
  showSpecTag?: boolean;
  gsm?: string;
  interactive3D?: boolean;
}

export default function GarmentVisual({
  silhouette,
  primaryColor,
  secondaryColor = '#27272A',
  accentColor = '#E11D48',
  graphicCode = 'HEYR',
  view = 'front',
  className = '',
  showSpecTag = true,
  gsm = '280 GSM',
  interactive3D = true,
}: GarmentVisualProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [flipped3D, setFlipped3D] = useState(false);

  const uniqueId = `${silhouette}-${view}-${graphicCode.replace(/[^a-zA-Z0-9]/g, '')}`;
  const isLightGarment =
    primaryColor.toUpperCase() === '#E7E5E4' ||
    primaryColor.toUpperCase() === '#D6D3D1' ||
    primaryColor.toUpperCase() === '#D6CFC7' ||
    primaryColor.toUpperCase() === '#F5F5F4';
  const strokeTone = isLightGarment ? 'rgba(24,24,27,0.32)' : 'rgba(255,255,255,0.25)';
  const textTone = isLightGarment ? '#18181B' : '#FAFAFA';

  // Motion values for smooth 3D perspective mouse tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 180, damping: 20, mass: 0.6 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [14, -14]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-18, 18]), springConfig);
  const glareX = useSpring(useTransform(mouseX, [-0.5, 0.5], ['20%', '80%']), springConfig);
  const glareY = useSpring(useTransform(mouseY, [-0.5, 0.5], ['20%', '80%']), springConfig);
  const glareBackground = useTransform(
    [glareX, glareY],
    ([x, y]) =>
      `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.0) 62%)`
  );
  const shadowX = useSpring(useTransform(mouseX, [-0.5, 0.5], [16, -16]), springConfig);
  const shadowY = useSpring(useTransform(mouseY, [-0.5, 0.5], [22, 8]), springConfig);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive3D || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const activeView = flipped3D ? (view === 'front' ? 'back' : 'front') : view;

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ perspective: '1100px' }}
      className={`relative w-full h-full overflow-hidden bg-[#F2EFE9] flex items-center justify-center select-none group/garment ${className}`}
    >
      {/* Dynamic 3D Studio Architectural Lighting & Floor Grid */}
      <div
        className="absolute inset-0 opacity-85 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, #FFFFFF 0%, #F3F0E8 52%, #E2DDD2 100%)',
        }}
      />

      {/* Subtle 3D Perspective Studio Floor Grid */}
      <div
        className="absolute inset-x-0 bottom-0 h-[34%] opacity-35 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(24,24,27,0.12) 1px, transparent 1px), linear-gradient(to top, rgba(24,24,27,0.12) 1px, transparent 1px)',
          backgroundSize: '24px 16px',
          transform: 'perspective(320px) rotateX(62deg)',
          transformOrigin: 'bottom center',
        }}
      />

      {/* Top-left subtle angle label + 3D Spin button */}
      {showSpecTag && (
        <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between text-[10px] font-mono tracking-wider text-zinc-500 uppercase">
          <div className="flex items-center gap-1.5">
            <span>
              {activeView === 'front'
                ? '01 / 3D FRONT'
                : activeView === 'back'
                ? '02 / 3D BACK'
                : '03 / MACRO WEAVE'}
            </span>
            {gsm && (
              <>
                <span>·</span>
                <span>{gsm}</span>
              </>
            )}
          </div>
          {interactive3D && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFlipped3D((prev) => !prev);
              }}
              className="px-2 py-1 rounded bg-white/85 hover:bg-zinc-950 hover:text-white text-zinc-800 border border-zinc-300/80 flex items-center gap-1 text-[9px] font-mono font-bold transition-all shadow-2xs cursor-pointer"
              title="Rotate 180° 3D View"
            >
              <Rotate3d className="w-3 h-3" />
              <span>180°</span>
            </button>
          )}
        </div>
      )}

      {/* Ground Contact 3D Floating Shadow */}
      <motion.div
        style={{
          x: shadowX,
          y: shadowY,
        }}
        className="absolute bottom-6 w-[54%] h-5 rounded-full bg-zinc-950/20 blur-md pointer-events-none"
      />

      {/* 3D Tilted & Floating Garment Layer */}
      <motion.div
        style={{
          rotateX: interactive3D ? rotateX : 0,
          rotateY: interactive3D ? rotateY : 0,
          transformStyle: 'preserve-3d',
        }}
        animate={{
          rotateY: flipped3D ? 180 : 0,
        }}
        transition={{
          rotateY: { type: 'spring', stiffness: 160, damping: 20 },
        }}
        className="relative w-full h-full flex items-center justify-center"
      >
        <motion.svg
          viewBox="0 0 300 360"
          style={{
            transform: 'translateZ(36px)',
            transformStyle: 'preserve-3d',
            scaleX: flipped3D ? -1 : 1,
          }}
          className={`w-[83%] h-[83%] drop-shadow-[0_26px_28px_rgba(15,15,20,0.24)] transition-transform duration-300 ${
            activeView === 'detail' ? 'scale-150 translate-y-6' : 'group-hover/garment:scale-[1.04]'
          }`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id={`grad-${uniqueId}`}
              x1="40"
              y1="25"
              x2="265"
              y2="335"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor={primaryColor} />
              <stop offset="55%" stopColor={primaryColor} />
              <stop offset="100%" stopColor={secondaryColor} />
            </linearGradient>
            {/* 3D Cylindrical Cloth Drape & Fold Shading */}
            <linearGradient
              id={`folds-${uniqueId}`}
              x1="75"
              y1="150"
              x2="225"
              y2="155"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="rgba(0,0,0,0.26)" />
              <stop offset="18%" stopColor="rgba(255,255,255,0.14)" />
              <stop offset="38%" stopColor="rgba(0,0,0,0.08)" />
              <stop offset="56%" stopColor="rgba(255,255,255,0.18)" />
              <stop offset="78%" stopColor="rgba(0,0,0,0.06)" />
              <stop offset="90%" stopColor="rgba(255,255,255,0.10)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.32)" />
            </linearGradient>
            {/* Top Rim Specular Highlight */}
            <linearGradient
              id={`Highlight-${uniqueId}`}
              x1="150"
              y1="30"
              x2="150"
              y2="320"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="rgba(255,255,255,0.24)" />
              <stop offset="32%" stopColor="rgba(255,255,255,0.04)" />
              <stop offset="100%" stopColor="rgba(0,0,0,0.24)" />
            </linearGradient>
          </defs>

          {/* 1. OVERSIZED TEE / GYM SHIRT / VARSITY JERSEY */}
          {(silhouette === 'oversized-tee' ||
            silhouette === 'gym-shirt' ||
            silhouette === 'varsity-jersey') && (
            <g>
              {/* Back Extrusion Rim for 3D Garment Thickness */}
              <path
                d="M98 56 C118 67, 182 67, 202 56 L274 99 L248 168 L216 152 L216 316 L84 316 L84 152 L52 168 L26 99 Z"
                fill="rgba(0,0,0,0.28)"
              />
              {/* Main Torso & Boxy Drop Sleeves */}
              <path
                d="M98 52 C118 63, 182 63, 202 52 L272 95 L246 164 L214 148 L214 312 L86 312 L86 148 L54 164 L28 95 Z"
                fill={`url(#grad-${uniqueId})`}
                stroke={strokeTone}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              {/* 3D Cloth Drape Folds Overlay */}
              <path
                d="M98 52 C118 63, 182 63, 202 52 L272 95 L246 164 L214 148 L214 312 L86 312 L86 148 L54 164 L28 95 Z"
                fill={`url(#folds-${uniqueId})`}
              />
              {/* Specular Studio Rim Overlay */}
              <path
                d="M98 52 C118 63, 182 63, 202 52 L272 95 L246 164 L214 148 L214 312 L86 312 L86 148 L54 164 L28 95 Z"
                fill={`url(#Highlight-${uniqueId})`}
              />
              {/* Inner Neck Depth Shadow */}
              <path
                d="M104 51 C124 66, 176 66, 196 51 C184 44, 116 44, 104 51 Z"
                fill="rgba(0,0,0,0.45)"
              />
              {/* Thick 1.2-Inch 3D Ribbed Crew Collar */}
              <path
                d="M98 52 C122 72, 178 72, 202 52 C192 43, 108 43, 98 52 Z"
                fill={secondaryColor}
                stroke={strokeTone}
                strokeWidth="2"
              />
              <path
                d="M93 57 C120 82, 180 82, 207 57"
                stroke={silhouette === 'varsity-jersey' ? accentColor : strokeTone}
                strokeWidth={silhouette === 'varsity-jersey' ? '3.5' : '1.8'}
                strokeDasharray={silhouette === 'gym-shirt' ? '3 3' : undefined}
              />
              {/* Drop-Shoulder Architectural 3D Seams */}
              <path d="M98 53 L86 148" stroke={strokeTone} strokeWidth="1.5" strokeDasharray="3 2" />
              <path d="M202 53 L214 148" stroke={strokeTone} strokeWidth="1.5" strokeDasharray="3 2" />
              {/* Hem Stitch */}
              <line
                x1="87"
                y1="298"
                x2="213"
                y2="298"
                stroke={strokeTone}
                strokeWidth="1.5"
                strokeDasharray="4 2"
              />

              {/* Varsity / Active / Street Print Details */}
              {silhouette === 'varsity-jersey' && (
                <>
                  <line x1="36" y1="142" x2="62" y2="155" stroke={accentColor} strokeWidth="4" />
                  <line x1="264" y1="142" x2="238" y2="155" stroke={accentColor} strokeWidth="4" />
                  <circle
                    cx={activeView === 'back' ? '150' : '180'}
                    cy={activeView === 'back' ? '150' : '122'}
                    r={activeView === 'back' ? '34' : '18'}
                    stroke={accentColor}
                    strokeWidth="2.5"
                    fill="rgba(0,0,0,0.24)"
                  />
                </>
              )}

              {activeView === 'front' ? (
                <>
                  {/* Raised 3D Puff-Ink Chest Graphic */}
                  <rect
                    x="108"
                    y="116"
                    width="84"
                    height="28"
                    rx="3"
                    fill="rgba(0,0,0,0.35)"
                  />
                  <rect
                    x="106"
                    y="113"
                    width="84"
                    height="28"
                    rx="3"
                    fill="rgba(0,0,0,0.22)"
                    stroke={accentColor}
                    strokeWidth="1.6"
                  />
                  <text
                    x="148"
                    y="131"
                    textAnchor="middle"
                    fill={textTone}
                    fontSize="11"
                    fontWeight="800"
                    fontFamily="monospace"
                    letterSpacing="2"
                  >
                    {graphicCode}
                  </text>
                  <text
                    x="150"
                    y="155"
                    textAnchor="middle"
                    fill={accentColor}
                    fontSize="7"
                    fontWeight="700"
                    fontFamily="sans-serif"
                    letterSpacing="3"
                  >
                    HEYR 3D ARCHIVE
                  </text>
                </>
              ) : (
                <>
                  {/* Large Back 3D Puff-Ink Print */}
                  <rect
                    x="104"
                    y="104"
                    width="94"
                    height="114"
                    rx="3"
                    fill="rgba(0,0,0,0.35)"
                  />
                  <rect
                    x="102"
                    y="101"
                    width="94"
                    height="114"
                    rx="3"
                    stroke={accentColor}
                    strokeWidth="1.8"
                    fill="rgba(0,0,0,0.18)"
                  />
                  <line x1="102" y1="135" x2="196" y2="135" stroke={strokeTone} strokeWidth="1.2" />
                  <text
                    x="149"
                    y="123"
                    textAnchor="middle"
                    fill={textTone}
                    fontSize="12"
                    fontWeight="800"
                    fontFamily="sans-serif"
                    letterSpacing="2"
                  >
                    heyraki
                  </text>
                  <text
                    x="149"
                    y="165"
                    textAnchor="middle"
                    fill={accentColor}
                    fontSize="13"
                    fontWeight="800"
                    fontFamily="monospace"
                    letterSpacing="1.5"
                  >
                    {graphicCode}
                  </text>
                  <text
                    x="149"
                    y="196"
                    textAnchor="middle"
                    fill={textTone}
                    fontSize="7"
                    fontFamily="monospace"
                    letterSpacing="2"
                    opacity="0.85"
                  >
                    COLOMBO // 06.9271° N
                  </text>
                </>
              )}
            </g>
          )}

          {/* 2. HOODIE / SWEATER */}
          {(silhouette === 'hoodie' || silhouette === 'sweater') && (
            <g>
              {silhouette === 'hoodie' && (
                <path
                  d="M102 62 C95 22, 205 22, 198 62 C180 72, 120 72, 102 62 Z"
                  fill={secondaryColor}
                  stroke={strokeTone}
                  strokeWidth="2"
                />
              )}
              <path
                d="M100 58 C122 70, 178 70, 200 58 L266 104 L250 288 L216 284 L210 156 L210 308 L90 308 L90 156 L84 284 L50 288 L34 104 Z"
                fill={`url(#grad-${uniqueId})`}
                stroke={strokeTone}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M100 58 C122 70, 178 70, 200 58 L266 104 L250 288 L216 284 L210 156 L210 308 L90 308 L90 156 L84 284 L50 288 L34 104 Z"
                fill={`url(#folds-${uniqueId})`}
              />
              <rect
                x="90"
                y="286"
                width="120"
                height="22"
                fill={secondaryColor}
                stroke={strokeTone}
                strokeWidth="1.5"
              />
              <rect
                x="50"
                y="272"
                width="34"
                height="16"
                fill={secondaryColor}
                stroke={strokeTone}
                strokeWidth="1.5"
              />
              <rect
                x="216"
                y="272"
                width="34"
                height="16"
                fill={secondaryColor}
                stroke={strokeTone}
                strokeWidth="1.5"
              />
              {silhouette === 'hoodie' && activeView !== 'back' && (
                <path
                  d="M106 218 L120 198 L180 198 L194 218 L194 285 L106 285 Z"
                  fill="rgba(0,0,0,0.16)"
                  stroke={strokeTone}
                  strokeWidth="1.6"
                />
              )}
              <text
                x="150"
                y="134"
                textAnchor="middle"
                fill={textTone}
                fontSize="13"
                fontWeight="800"
                fontFamily="monospace"
                letterSpacing="2.5"
              >
                {graphicCode}
              </text>
              <line x1="122" y1="144" x2="178" y2="144" stroke={accentColor} strokeWidth="2.5" />
            </g>
          )}

          {/* 3. SLEEVELESS / TANK TOP */}
          {silhouette === 'sleeveless' && (
            <g>
              <path
                d="M114 54 C132 76, 168 76, 186 54 L208 58 C196 112, 202 146, 214 166 L214 308 L86 308 L86 166 C98 146, 104 112, 92 58 Z"
                fill={`url(#grad-${uniqueId})`}
                stroke={strokeTone}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M114 54 C132 76, 168 76, 186 54 L208 58 C196 112, 202 146, 214 166 L214 308 L86 308 L86 166 C98 146, 104 112, 92 58 Z"
                fill={`url(#folds-${uniqueId})`}
              />
              <line
                x1="150"
                y1="74"
                x2="150"
                y2="306"
                stroke={strokeTone}
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <text
                x="150"
                y="138"
                textAnchor="middle"
                fill={textTone}
                fontSize="12"
                fontWeight="800"
                fontFamily="monospace"
                letterSpacing="2"
              >
                {graphicCode}
              </text>
              <circle cx="150" cy="160" r="4" fill={accentColor} />
            </g>
          )}

          {/* 4. SHORTS */}
          {silhouette === 'shorts' && (
            <g>
              <rect
                x="78"
                y="68"
                width="144"
                height="24"
                rx="2"
                fill={secondaryColor}
                stroke={strokeTone}
                strokeWidth="2"
              />
              <path
                d="M78 92 L222 92 L240 258 L160 258 L150 176 L140 258 L60 258 Z"
                fill={`url(#grad-${uniqueId})`}
                stroke={strokeTone}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M78 92 L222 92 L240 258 L160 258 L150 176 L140 258 L60 258 Z"
                fill={`url(#folds-${uniqueId})`}
              />
              <path
                d="M144 80 L140 124"
                stroke={accentColor}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M156 80 L160 124"
                stroke={accentColor}
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path d="M84 102 L106 154" stroke={strokeTone} strokeWidth="1.6" />
              <path d="M216 102 L194 154" stroke={strokeTone} strokeWidth="1.6" />
              <text
                x="102"
                y="234"
                textAnchor="middle"
                fill={textTone}
                fontSize="10"
                fontWeight="800"
                fontFamily="monospace"
                letterSpacing="1.5"
              >
                {graphicCode}
              </text>
            </g>
          )}

          {/* 5. CARGO PANTS / LEGGINGS */}
          {(silhouette === 'cargo-pants' || silhouette === 'leggings') && (
            <g>
              <rect
                x="86"
                y="42"
                width="128"
                height={silhouette === 'leggings' ? '30' : '22'}
                rx="2"
                fill={secondaryColor}
                stroke={strokeTone}
                strokeWidth="2"
              />
              <path
                d={
                  silhouette === 'cargo-pants'
                    ? 'M86 64 L214 64 L232 324 L168 324 L150 144 L132 324 L68 324 Z'
                    : 'M86 72 L214 72 L206 324 L166 324 L150 148 L134 324 L94 324 Z'
                }
                fill={`url(#grad-${uniqueId})`}
                stroke={strokeTone}
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d={
                  silhouette === 'cargo-pants'
                    ? 'M86 64 L214 64 L232 324 L168 324 L150 144 L132 324 L68 324 Z'
                    : 'M86 72 L214 72 L206 324 L166 324 L150 148 L134 324 L94 324 Z'
                }
                fill={`url(#folds-${uniqueId})`}
              />
              {silhouette === 'cargo-pants' && (
                <>
                  <rect
                    x="66"
                    y="156"
                    width="38"
                    height="54"
                    rx="2"
                    fill={secondaryColor}
                    stroke={strokeTone}
                    strokeWidth="1.6"
                  />
                  <rect
                    x="196"
                    y="156"
                    width="38"
                    height="54"
                    rx="2"
                    fill={secondaryColor}
                    stroke={strokeTone}
                    strokeWidth="1.6"
                  />
                  <line x1="66" y1="172" x2="104" y2="172" stroke={accentColor} strokeWidth="2" />
                  <line x1="196" y1="172" x2="234" y2="172" stroke={accentColor} strokeWidth="2" />
                </>
              )}
              <text
                x="108"
                y="122"
                textAnchor="middle"
                fill={textTone}
                fontSize="9"
                fontWeight="800"
                fontFamily="monospace"
                letterSpacing="1.5"
              >
                {graphicCode}
              </text>
            </g>
          )}
        </motion.svg>
      </motion.div>

      {/* Dynamic Specular 3D Light Glare Overlay */}
      {interactive3D && (
        <motion.div
          style={{
            background: glareBackground,
          }}
          className="absolute inset-0 pointer-events-none opacity-0 group-hover/garment:opacity-100 transition-opacity duration-300"
        />
      )}

      {/* Bottom Corner Color Swatch Dots */}
      {showSpecTag && (
        <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-end text-[10px] font-mono text-zinc-500">
          <div className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full border border-zinc-900/20 shadow-2xs"
              style={{ backgroundColor: primaryColor }}
            />
            <span
              className="w-2.5 h-2.5 rounded-full border border-zinc-900/20 shadow-2xs"
              style={{ backgroundColor: accentColor }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
