import katex from 'katex';
import 'katex/dist/katex.min.css';
import { useMemo } from 'react';
import { buildLatex } from '../equations/buildLatex';
import { useSimStore } from '../store/useSimStore';

export function EquationPanel() {
  const s = useSimStore();
  const html = useMemo(() => {
    try {
      return katex.renderToString(buildLatex(s), {
        displayMode: true,
        throwOnError: false,
      });
    } catch {
      return '';
    }
  }, [s]);

  if (!s.showEquation) return null;

  return (
    <aside className="eq-panel" aria-label="Equation">
      <div className="eq-panel-inner" dangerouslySetInnerHTML={{ __html: html }} />
    </aside>
  );
}
