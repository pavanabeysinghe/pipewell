import Shell from '../../components/Shell';
import { INSTRUMENTS, SOURCES } from '../../lib/instruments';

export const metadata = { title: 'Credits | Pipewell', description: 'The recordings Pipewell plays, who made them and their licences.' };

export default function Page() {
  return (
    <Shell>
      <div className="page narrow">
        <header className="page-head"><div><h1>Credits</h1><p>The recordings behind the recorded instruments, and their licences.</p></div></header>
        {Object.entries(SOURCES).map(([key, src]) => (
          <section className="card" key={key}>
            <h2>{src.name}</h2>
            {src.permission
              ? <p>Maker’s site: <a href={src.url}>{src.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a>.</p>
              : <p>By {src.author}. Licence: <a href={src.licenceUrl}>{src.licence}</a>. Source: <a href={src.url}>{src.url.replace(/^https?:\/\//, '')}</a>.</p>}
            <p>{src.note}</p>
            <p className="small">Used by: {INSTRUMENTS.filter((i) => i.sources?.includes(key)).map((i) => i.name).join(', ')}.</p>
            {src.shareAlike && <p className="small">The converted samples in <code>/samples/{key}/</code> are shared under the same licence.</p>}
            {src.nonCommercial && <p className="small">This licence allows non-commercial use only. Pipewell is free and has no ads.</p>}
          </section>
        ))}
        <section className="card">
          <h2>Synthesised instruments</h2>
          <p>Instruments without a recording are synthesised in the browser by Pipewell’s own code. Recorded stops also use the synthesised tone while their samples load.</p>
        </section>
        <section className="card">
          <h2>Typeface</h2>
          <p>Inter by Rasmus Andersson, <a href="https://openfontlicense.org/">SIL Open Font License 1.1</a>.</p>
        </section>
      </div>
    </Shell>
  );
}
