import katex from 'katex';

const tex = (t: string, displayMode: boolean) => katex.renderToString(t, { displayMode, throwOnError: false, strict: false });
/** Course text to HTML. The text is ours, never the learner's. */
export const toHtml = (s: string) =>
  s.split(/(@@[\s\S]+?@@|\$[\s\S]+?\$)/).map((p) =>
    p.startsWith('@@') ? tex(p.slice(2, -2), true) : p.length > 1 && p[0] === '$' ? tex(p.slice(1, -1), false) : p.replace(/(^|[\s(])-(?=\d)/g, '$1−'),
  ).join('');

export function MathText({ children, className, block }: { children: string; className?: string; block?: boolean }) {
  const Tag = block ? 'div' : 'span';
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: toHtml(children) }} />;
}
/** An SVG string made by plot(). */
export const Figure = ({ svg }: { svg: string }) => <div dangerouslySetInnerHTML={{ __html: svg }} />;
export const Steps = ({ steps }: { steps: string[] }) => <ol className="steps">{steps.map((s, i) => <li key={i}><MathText>{s}</MathText></li>)}</ol>;
