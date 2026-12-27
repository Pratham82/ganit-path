import { buildQuestion, type Topic } from '@/modules/curriculum';
import { Figure, MathText, Steps } from './MathText';

/* A fixed seed per topic, so a lesson's examples don't change between visits. */
const exampleSeed = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

function WorkedExample({ topic, gen }: { topic: Topic; gen: number }) {
  const q = buildQuestion(topic.id, gen, exampleSeed(topic.id) + gen);
  return (
    <div className="example">
      <MathText block className="ask small scroll">{q.q}</MathText>
      {q.fig && <Figure svg={q.fig} />}
      <Steps steps={q.s} />
    </div>
  );
}
/** Works on the server and in the browser. */
export function Lesson({ topic }: { topic: Topic }) {
  return (
    <div className="lesson">
      <MathText block className="prose">{topic.idea}</MathText>
      {topic.fig && <Figure svg={topic.fig()} />}
      <section><h3>Worked example</h3><WorkedExample topic={topic} gen={0} /></section>
      {topic.gens.length > 1 && <section><h3>A harder one</h3><WorkedExample topic={topic} gen={topic.gens.length - 1} /></section>}
      <section className="prose"><h3>Watch out</h3><MathText block>{topic.watch}</MathText></section>
      <section className="prose"><h3>{topic.track === 'ml' ? 'Where it shows up' : 'Why it matters for ML'}</h3><MathText block>{topic.use}</MathText></section>
    </div>
  );
}
