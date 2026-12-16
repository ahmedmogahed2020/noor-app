import { motion } from 'framer-motion';
import { ChevronLeft, HandHeart, Moon, Sun, Sunrise, Sunset } from 'lucide-react';
import { Link } from 'react-router';
import { itemVariants, Page } from '../components/Page';
import { ProgressRing } from '../components/ProgressRing';
import { ADHKAR, ADHKAR_REFERENCE_NOTE } from '../data/adhkar';
import type { AdhkarCategory } from '../data/types';
import { useCategoryProgress } from '../hooks/useCategoryProgress';
import { toArabicDigits } from '../lib/arabic';

const ICONS = { sunrise: Sunrise, sunset: Sunset, prayer: HandHeart, moon: Moon, sun: Sun };

function CategoryCard({ cat }: { cat: AdhkarCategory }) {
  const { done, total, ratio } = useCategoryProgress(cat.id);
  const Icon = ICONS[cat.icon];
  return (
    <motion.div variants={itemVariants} whileTap={{ scale: 0.98 }}>
      <Link to={`/adhkar/${cat.id}`} className="card flex items-center gap-4 p-4" data-testid={`cat-${cat.id}`}>
        <ProgressRing value={ratio} size={58} stroke={4}>
          <Icon size={22} className="text-gold" />
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <div className="text-lg font-bold">{cat.title}</div>
          <div className="mt-0.5 text-xs text-muted">{cat.subtitle}</div>
          <div className="mt-1.5 text-xs text-gold">
            {done === total ? 'أتممتها اليوم، تقبّل الله منك' : `${toArabicDigits(done)} من ${toArabicDigits(total)} ذكرًا`}
          </div>
        </div>
        <ChevronLeft size={20} className="text-muted" />
      </Link>
    </motion.div>
  );
}

export default function AdhkarIndex() {
  return (
    <Page title="الأذكار" subtitle="حصّن يومك بذكر الله">
      <div className="space-y-3">
        {ADHKAR.map((c) => (
          <CategoryCard key={c.id} cat={c} />
        ))}
      </div>
      <motion.p variants={itemVariants} className="mt-5 px-2 text-center text-xs leading-relaxed text-muted">
        {ADHKAR_REFERENCE_NOTE}
      </motion.p>
    </Page>
  );
}
