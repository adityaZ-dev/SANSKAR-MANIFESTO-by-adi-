import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { IMPACT_METRICS } from '../data/campaignData';

function CountUpNumber({ target, suffix }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let startTime = null;
    const duration = 1100;

    const tick = (now) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    const rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, target]);

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  );
}

export default function ImpactCounters() {
  return (
    <section aria-label="Target Impact Metrics" className="px-4 sm:px-6 pb-8 sm:pb-10">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {IMPACT_METRICS.map((metric, idx) => {
            const isGold = metric.accent === 'gold';
            return (
              <motion.div
                key={metric.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="glass-card rounded-2xl p-4 sm:p-5 relative overflow-hidden group hover:border-white/20 transition-colors"
              >
                <div
                  className={`absolute top-0 inset-x-0 h-[2px] ${
                    isGold
                      ? 'bg-gradient-to-r from-transparent via-[#F59E0B]/70 to-transparent'
                      : 'bg-gradient-to-r from-transparent via-[#3B82F6]/70 to-transparent'
                  }`}
                />
                <div
                  className={`font-display font-extrabold text-3xl sm:text-4xl tracking-tight mb-1 ${
                    isGold ? 'text-[#F59E0B]' : 'text-[#60A5FA]'
                  }`}
                >
                  <CountUpNumber target={metric.value} suffix={metric.suffix} />
                </div>
                <div className="font-display font-bold text-xs sm:text-sm text-white">
                  {metric.label}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
