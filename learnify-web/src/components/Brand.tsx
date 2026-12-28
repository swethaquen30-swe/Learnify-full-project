import { GraduationCap } from 'lucide-react';

export default function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className="inline-flex items-center gap-3">
      <span
        className={`grid size-10 place-items-center rounded-xl ${
          inverse ? 'bg-white text-slate-950' : 'bg-slate-950 text-white'
        }`}
      >
        <GraduationCap aria-hidden="true" size={22} strokeWidth={2.2} />
      </span>
      <span className={`text-xl font-bold tracking-tight ${inverse ? 'text-white' : 'text-slate-950'}`}>
        Learnify
      </span>
    </span>
  );
}
