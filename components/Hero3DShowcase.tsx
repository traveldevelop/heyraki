'use client';

import React, { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Rotate3d, Layers, Sparkles } from 'lucide-react';
import GarmentVisual from '@/components/GarmentVisual';
import { Product } from '@/lib/catalog-data';

interface Hero3DShowcaseProps {
  products: Product[];
  onInspectProduct: (product: Product) => void;
}

export default function Hero3DShowcase({
  products,
  onInspectProduct,
}: Hero3DShowcaseProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewSide, setViewSide] = useState<'front' | 'back'>('back');
  const [explodedLayers, setExplodedLayers] = useState(false);

  const featuredTees = products.slice(0, 4);
  const currentTee = featuredTees[activeIndex] || products[0];

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springCfg = { stiffness: 140, damping: 18, mass: 0.8 };
  const stageRotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [16, -16]), springCfg);
  const stageRotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-22, 22]), springCfg);
  const floatRingX = useSpring(useTransform(mouseX, [-0.5, 0.5], [-18, 18]), springCfg);
  const floatRingY = useSpring(useTransform(mouseY, [-0.5, 0.5], [-14, 14]), springCfg);

  const handleStageMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleStageLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handleStageMove}
      onPointerLeave={handleStageLeave}
      style={{ perspective: '1400px' }}
      className="relative w-full h-[380px] sm:h-[430px] lg:h-[470px] flex flex-col items-center justify-center select-none"
    >
      {/* 3D Orbiting Ambient Halo Ring Behind Garment */}
      <motion.div
        style={{
          x: floatRingX,
          y: floatRingY,
          rotateX: 68,
        }}
        animate={{
          rotateZ: [0, 360],
        }}
        transition={{
          rotateZ: { duration: 26, repeat: Infinity, ease: 'linear' },
        }}
        className="absolute w-72 sm:w-88 h-72 sm:h-88 rounded-full border border-dashed border-white/20 pointer-events-none"
      />

      {/* Interactive 3D Floating Stage Card Stack */}
      <motion.div
        style={{
          rotateX: stageRotateX,
          rotateY: stageRotateY,
          transformStyle: 'preserve-3d',
        }}
        animate={{
          y: [0, -8, 0],
        }}
        transition={{
          y: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="relative w-[240px] sm:w-[275px] h-[300px] sm:h-[345px]"
      >
        {/* Layer 1 (Back 3D Structural Blueprint Plate) */}
        <motion.div
          animate={{
            z: explodedLayers ? -70 : -28,
            x: explodedLayers ? -34 : -14,
            y: explodedLayers ? 18 : 10,
          }}
          transition={{ type: 'spring', stiffness: 160, damping: 20 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="absolute inset-0 rounded-2xl bg-zinc-900/90 border border-white/15 p-4 flex flex-col justify-between pointer-events-none shadow-2xl"
        >
          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-400">
            <span>LAYER 01 // 280 GSM WEAVE</span>
            <span>COMBED COTTON</span>
          </div>
          <div className="my-auto border border-dashed border-white/15 rounded-xl h-40 flex items-center justify-center">
            <span className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">
              3D BOX-FIT ARCHITECTURE
            </span>
          </div>
          <div className="flex items-center justify-between text-[9px] font-mono text-zinc-400">
            <span>PRE-SHRUNK ENZYME</span>
            <span>COLOMBO 07</span>
          </div>
        </motion.div>

        {/* Layer 2 (Main Interactive 3D T-Shirt Studio Showcase) */}
        <motion.div
          key={`${currentTee.id}-${viewSide}`}
          initial={{ opacity: 0, scale: 0.92, rotateY: -25 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0, z: 20 }}
          transition={{ type: 'spring', stiffness: 180, damping: 20 }}
          onClick={() => onInspectProduct(currentTee)}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative w-full h-full rounded-2xl overflow-hidden border-2 border-white/30 shadow-[0_32px_64px_rgba(0,0,0,0.65)] cursor-pointer"
        >
          <GarmentVisual
            silhouette={currentTee.silhouette}
            primaryColor={currentTee.primaryColor}
            secondaryColor={currentTee.secondaryColor}
            accentColor={currentTee.accentColor}
            graphicCode={currentTee.graphicCode}
            view={viewSide}
            gsm={currentTee.gsm}
            interactive3D={false}
          />
        </motion.div>

        {/* Layer 3 (Front Floating 3D Spec Tag) */}
        <motion.div
          animate={{
            z: explodedLayers ? 75 : 46,
            x: explodedLayers ? 28 : 16,
            y: explodedLayers ? -16 : -10,
          }}
          transition={{ type: 'spring', stiffness: 180, damping: 18 }}
          className="absolute -bottom-3 -right-4 bg-zinc-950/95 text-white border border-white/25 rounded-xl px-3.5 py-2 shadow-2xl pointer-events-none"
        >
          <div className="flex items-center gap-1.5 text-[10px] font-mono text-amber-400">
            <Sparkles className="w-3 h-3" />
            <span>{currentTee.gsm} · {currentTee.fit}</span>
          </div>
          <p className="text-xs font-bold text-white truncate max-w-[175px]">
            {currentTee.name.split('—')[0]}
          </p>
        </motion.div>
      </motion.div>

      {/* Bottom Interactive 3D Turntable Controls Dock */}
      <div className="mt-5 z-20 flex flex-wrap items-center justify-center gap-2 bg-zinc-900/90 border border-white/15 px-3.5 py-2 rounded-full shadow-xl">
        {/* Colorway Switcher Swatches */}
        <div className="flex items-center gap-1.5 pr-2 border-r border-white/15">
          {featuredTees.map((tee, idx) => (
            <button
              key={tee.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                activeIndex === idx
                  ? 'scale-125 ring-2 ring-white'
                  : 'opacity-70 hover:opacity-100'
              }`}
              style={{ backgroundColor: tee.primaryColor }}
              title={tee.name}
            />
          ))}
        </div>

        {/* 180° Front/Back 3D Flip Button */}
        <button
          type="button"
          onClick={() => setViewSide((prev) => (prev === 'front' ? 'back' : 'front'))}
          className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-mono font-semibold text-white flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Rotate3d className="w-3.5 h-3.5 text-amber-400" />
          <span>{viewSide === 'back' ? '3D Back Print' : '3D Front View'}</span>
        </button>

        {/* Exploded 3D Layers Toggle */}
        <button
          type="button"
          onClick={() => setExplodedLayers((prev) => !prev)}
          className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
            explodedLayers
              ? 'bg-[#E11D48] text-white'
              : 'bg-white/10 hover:bg-white/20 text-zinc-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>3D Layers</span>
        </button>
      </div>
    </div>
  );
}
