import React, { useEffect, useState } from "react";

// Sample utility: format date
const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

// Simple local storage hook
function useLocalStorage(key, initial) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch (e) {
      return initial;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) {}
  }, [key, state]);
  return [state, setState];
}

export default function FitJourneyApp() {
  const [route, setRoute] = useState('home');
  const [entries, setEntries] = useLocalStorage('fj_entries', [
    { id: 1, date: new Date().toISOString(), weight: 100, note: 'Starting point. Goal: visible abs in 12 months', photos: [] }
  ]);
  const [emailList, setEmailList] = useLocalStorage('fj_subs', []);
  const [showSubscribe, setShowSubscribe] = useState(false);

  useEffect(() => {
    const onHash = () => setRoute(location.hash.replace('#','') || 'home');
    window.addEventListener('hashchange', onHash);
    onHash();
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const addEntry = (entry) => {
    setEntries([ { ...entry, id: Date.now() }, ...entries ]);
    setRoute('journal');
  };

  const updateEntry = (id, fields) => {
    setEntries(entries.map(e => e.id === id ? { ...e, ...fields } : e));
  };

  const deleteEntry = (id) => setEntries(entries.filter(e=>e.id!==id));

  const subscribe = (email) => {
    if (!email) return false;
    if (!emailList.includes(email)) setEmailList([email, ...emailList]);
    setShowSubscribe(false);
    return true;
  };

  return (
    <div style={{minHeight: '100vh', fontFamily: 'system-ui, Arial', background:'#f7fafc', color:'#111827'}}>
      <Header onNav={(r)=>{ setRoute(r); location.hash = r; }} onSubscribe={()=>setShowSubscribe(true)} />
      <main style={{maxWidth: '800px', margin:'0 auto', padding:'24px'}}>
        {route === 'home' && (
          <Home entries={entries} setRoute={(r)=>{ setRoute(r); location.hash=r; }} onSubscribe={()=>setShowSubscribe(true)} />
        )}
        {route === 'journal' && (
          <JournalList entries={entries} onAdd={addEntry} onUpdate={updateEntry} onDelete={deleteEntry} />
        )}
        {route === 'write' && (
          <JournalEntryForm onSave={addEntry} initial={{ date: new Date().toISOString(), weight: '', note: '' }} />
        )}
        {route === 'tips' && (
          <Tips />
        )}
        {route === 'progress' && (
          <Progress entries={entries} />
        )}
      </main>
      <Footer onNavigate={(r)=>{ setRoute(r); location.hash=r; }} />

      {showSubscribe && (
        <SubscribeModal onClose={()=>setShowSubscribe(false)} onSubscribe={subscribe} />
      )}
    </div>
  );
}

function Header({ onNav, onSubscribe }){
  return (
    <header style={{background:'#fff', borderBottom:'1px solid #e5e7eb', position:'sticky', top:0, zIndex:20}}>
      <div style={{maxWidth: '1000px', margin:'0 auto', display:'flex', alignItems:'center', justifyContent:'space-between', padding:'16px'}}>
        <div style={{display:'flex', alignItems:'center', gap:12}}>
          <div style={{width:40, height:40, borderRadius:10, background:'linear-gradient(135deg,#34d399,#3b82f6)', color:'#fff', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700}}>FJ</div>
          <div>
            <h1 style={{margin:0, fontSize:18, fontWeight:600}}>FitJourney</h1>
            <p style={{margin:0, fontSize:12, color:'#6b7280'}}>A personal weight-loss journal — Indian friendly</p>
          </div>
        </div>
        <nav style={{display:'flex', gap:8, alignItems:'center'}}>
          <NavButton onClick={()=>onNav('home')}>Home</NavButton>
          <NavButton onClick={()=>onNav('journal')}>Journal</NavButton>
          <NavButton onClick={()=>onNav('tips')}>Tips</NavButton>
          <NavButton onClick={()=>onNav('progress')}>Progress</NavButton>
          <button onClick={onSubscribe} style={{padding:'8px 12px', borderRadius:8, background:'#2563eb', color:'#fff', border:'none', fontSize:13}}>Subscribe</button>
        </nav>
      </div>
    </header>
  );
}
const NavButton = ({children, onClick}) => (
  <button onClick={onClick} style={{padding:'8px 10px', borderRadius:8, background:'transparent', border:'none', cursor:'pointer', fontSize:13}}>{children}</button>
);

function Home({ entries, setRoute, onSubscribe }){
  const latest = entries[0];
  return (
    <section>
      <div style={{borderRadius:16, padding:20, background:'#fff', boxShadow:'0 1px 3px rgba(0,0,0,0.06)'}}>
        <h2 style={{fontSize:22, margin:0}}>Start your journey — document progress, share what you learn</h2>
        <p style={{marginTop:8, color:'#4b5563'}}>Use this site to publish weekly updates, healthy Indian recipes, and practical tips for sustainable weight loss.</p>
        <div style={{marginTop:12, display:'flex', gap:8}}>
          <button onClick={()=>setRoute('write')} style={{padding:'8px 14px', borderRadius:8, background:'#16a34a', color:'#fff', border:'none'}}>Write update</button>
          <button onClick={()=>setRoute('journal')} style={{padding:'8px 14px', borderRadius:8, border:'1px solid #e5e7eb'}}>View journal</button>
          <button onClick={onSubscribe} style={{padding:'8px 14px', borderRadius:8, background:'#2563eb', color:'#fff', border:'none'}}>Subscribe</button>
        </div>
      </div>

      <div style={{marginTop:18, display:'grid', gap:12}}>
        <div style={{background:'#fff', borderRadius:8, padding:14, boxShadow:'0 1px 2px rgba(0,0,0,0.04)'}}>
          <h3 style={{margin:0, fontSize:16}}>Latest update</h3>
          {latest ? (
            <div style={{marginTop:8, color:'#374151'}}>
              <div style={{fontSize:12, color:'#6b7280'}}>{fmtDate(latest.date)}</div>
              <div style={{marginTop:6}}>Weight: <strong>{latest.weight} kg</strong></div>
              <div style={{marginTop:8}}>{latest.note}</div>
            </div>
          ) : <p style={{marginTop:8, color:'#6b7280'}}>No updates yet — write your first entry!</p>}
        </div>

        <div style={{background:'#fff', borderRadius:8, padding:14, boxShadow:'0 1px 2px rgba(0,0,0,0.04)'}}>
          <h3 style={{margin:0, fontSize:16}}>Why an Indian-focused journey matters</h3>
          <p style={{marginTop:8, color:'#374151'}}>Local foods, markets, and cooking styles influence sustainability. Share recipes that use dals, millets, rotis, and seasonal produce — readers will relate.</p>
        </div>
      </div>
    </section>
  );
}

function JournalList({ entries, onAdd, onUpdate, onDelete }){
  return (
    <section>
      <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12}}>
        <h2 style={{fontSize:22, margin:0}}>Journal</h2>
        <a href="#write" style={{fontSize:13, padding:'8px 10px', borderRadius:8, background:'#16a34a', color:'#fff', textDecoration:'none'}}>New entry</a>
      </div>
      <div style={{display:'grid', gap:10}}>
        {entries.length === 0 && <p style={{color:'#6b7280'}}>No entries yet. Start with your baseline measurement and note your plan.</p>}
        {entries.map(e => (
          <JournalCard key={e.id} entry={e} onUpdate={onUpdate} onDelete={onDelete} />
        ))}
      </div>
    </section>
  );
}

function JournalCard({ entry, onUpdate, onDelete }){
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(entry.note);
  const [weight, setWeight] = useState(entry.weight);

  return (
    <article style={{background:'#fff', padding:12, borderRadius:8, boxShadow:'0 1px 2px rgba(0,0,0,0.04)'}}>
      <div style={{display:'flex', justifyContent:'space-between', alignItems:'start'}}>
        <div>
          <div style={{fontSize:12, color:'#6b7280'}}>{fmtDate(entry.date)}</div>
          <h3 style={{fontWeight:600, marginTop:6}}>Weight: {entry.weight} kg</h3>
        </div>
        <div style={{display:'flex', gap:8}}>
          <button onClick={()=>setEditing(!editing)} style={{padding:'6px 8px', borderRadius:6, border:'1px solid #e5e7eb'}}>{editing? 'Cancel' : 'Edit'}</button>
          <button onClick={()=>onDelete(entry.id)} style={{padding:'6px 8px', borderRadius:6, border:'1px solid #e5e7eb', color:'#dc2626'}}>Delete</button>
        </div>
      </div>
      {!editing ? (
        <p style={{marginTop:10, color:'#374151'}}>{entry.note}</p>
      ) : (
        <div style={{marginTop:10, display:'grid', gap:8}}>
          <input value={weight} onChange={(e)=>setWeight(e.target.value)} style={{padding:8, borderRadius:6, border:'1px solid #e5e7eb'}} placeholder="Weight (kg)" />
          <textarea value={note} onChange={(e)=>setNote(e.target.value)} style={{padding:8, borderRadius:6, border:'1px solid #e5e7eb'}} rows={3} />
          <div style={{display:'flex', gap:8}}>
            <button onClick={()=>{ onUpdate(entry.id, { weight, note }); setEditing(false); }} style={{padding:'8px 12px', borderRadius:6, background:'#2563eb', color:'#fff', border:'none'}}>Save</button>
            <button onClick={()=>{ setEditing(false); setNote(entry.note); setWeight(entry.weight); }} style={{padding:'8px 12px', borderRadius:6, border:'1px solid #e5e7eb'}}>Cancel</button>
          </div>
        </div>
      )}
    </article>
  );
}

function JournalEntryForm({ onSave, initial }){
  const [date, setDate] = useState(initial.date);
  const [weight, setWeight] = useState(initial.weight || '');
  const [note, setNote] = useState(initial.note || '');

  return (
    <section>
      <h2 style={{fontSize:22, marginBottom:12}}>Write update</h2>
      <div style={{background:'#fff', padding:14, borderRadius:8, boxShadow:'0 1px 2px rgba(0,0,0,0.04)'}}>
        <label style={{display:'block', fontSize:13, color:'#6b7280'}}>Date</label>
        <input type="date" value={date.split('T')[0]} onChange={(e)=>setDate(new Date(e.target.value).toISOString())} style={{marginTop:8, marginBottom:12, padding:8, borderRadius:6, border:'1px solid #e5e7eb', width:'100%'}} />

        <label style={{display:'block', fontSize:13, color:'#6b7280'}}>Weight (kg)</label>
        <input value={weight} onChange={(e)=>setWeight(e.target.value)} style={{marginTop:8, marginBottom:12, padding:8, borderRadius:6, border:'1px solid #e5e7eb', width:'100%'}} placeholder="e.g., 100" />

        <label style={{display:'block', fontSize:13, color:'#6b7280'}}>Notes</label>
        <textarea value={note} onChange={(e)=>setNote(e.target.value)} style={{marginTop:8, marginBottom:12, padding:8, borderRadius:6, border:'1px solid #e5e7eb', width:'100%'}} rows={6} placeholder="What did you do this week? Meals, workouts, feelings, lessons." />

        <div style={{display:'flex', gap:8}}>
          <button onClick={()=>onSave({ date, weight, note })} style={{padding:'10px 14px', borderRadius:8, background:'#16a34a', color:'#fff', border:'none'}}>Save entry</button>
          <a href="#journal" style={{padding:'10px 14px', borderRadius:8, border:'1px solid #e5e7eb', textDecoration:'none'}}>Cancel</a>
        </div>
      </div>
    </section>
  );
}

function Tips(){
  const tips = [
    { id:1, title: 'Use portion control with Indian meals', body: 'Follow plate division: half veg, quarter protein, quarter carbs. Prefer whole grains and millets.' },
    { id:2, title: 'Protein at every meal', body: 'Include dal, paneer, eggs, or lean meat to keep you full longer.' },
    { id:3, title: 'Smart swaps', body: 'Swap white rice for brown rice or millet; swap fried snacks for roasted options.' },
    { id:4, title: 'Consistency > intensity', body: 'Small daily habits beat weekend heroics. Build 30-minute daily movement.' }
  ];

  return (
    <section>
      <h2 style={{fontSize:22, marginBottom:12}}>Tips & Facts</h2>
      <div style={{display:'grid', gap:12}}>
        {tips.map(t => (
          <article key={t.id} style={{background:'#fff', padding:12, borderRadius:8, boxShadow:'0 1px 2px rgba(0,0,0,0.04)'}}>
            <h3 style={{margin:0, fontWeight:600}}>{t.title}</h3>
            <p style={{marginTop:8, color:'#374151'}}>{t.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Progress({ entries }){
  const sorted = [...entries].sort((a,b)=> new Date(a.date) - new Date(b.date));
  const start = sorted[0]?.weight;
  const latest = sorted[sorted.length-1]?.weight;
  const diff = start && latest ? (Number(start) - Number(latest)) : 0;

  return (
    <section>
      <h2 style={{fontSize:22, marginBottom:12}}>Progress</h2>
      <div style={{background:'#fff', padding:14, borderRadius:8, boxShadow:'0 1px 2px rgba(0,0,0,0.04)'}}>
        <div style={{display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12}}>
          <div>
            <div style={{fontSize:12, color:'#6b7280'}}>Start</div>
            <div style={{fontSize:20, fontWeight:600}}>{start ?? '-' } kg</div>
          </div>
          <div>
            <div style={{fontSize:12, color:'#6b7280'}}>Latest</div>
            <div style={{fontSize:20, fontWeight:600}}>{latest ?? '-' } kg</div>
          </div>
          <div>
            <div style={{fontSize:12, color:'#6b7280'}}>Change</div>
            <div style={{fontSize:20, fontWeight:600, color: diff>0? '#16a34a' : '#374151'}}>{diff ? `${diff} kg` : '-'}</div>
          </div>
        </div>

        <div style={{marginTop:12, color:'#6b7280'}}>Tip: Export your entries to CSV or connect to a charting library (Recharts) for a visual trend.</div>
      </div>

      <div style={{marginTop:12, display:'grid', gap:8}}>
        {sorted.map(e => (
          <div key={e.id} style={{background:'#fff', padding:10, borderRadius:8, border:'1px solid #eef2f7', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <div>
              <div style={{fontSize:12, color:'#6b7280'}}>{fmtDate(e.date)}</div>
              <div style={{fontWeight:600}}>{e.weight} kg</div>
            </div>
            <div style={{fontSize:13, color:'#6b7280'}}>{e.note.slice(0,60)}{e.note.length>60? '...':''}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function SubscribeModal({ onClose, onSubscribe }){
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState(null);
  const submit = () => {
    if (!email.includes('@')) { setMsg('Please enter a valid email'); return; }
    const ok = onSubscribe(email);
    if (ok) setMsg('Subscribed — check your inbox');
  };
  return (
    <div style={{position:'fixed', inset:0, display:'flex', alignItems:'center', justifyContent:'center', zIndex:50}}>
      <div onClick={onClose} style={{position:'absolute', inset:0, background:'rgba(0,0,0,0.3)'}} />
      <div style={{position:'relative', background:'#fff', borderRadius:8, padding:18, width:'100%', maxWidth:420, boxShadow:'0 10px 25px rgba(0,0,0,0.12)'}}>
        <h3 style={{margin:0, fontSize:16, fontWeight:600}}>Subscribe for updates</h3>
        <p style={{marginTop:6, color:'#6b7280'}}>Get weekly journal updates and Indian-friendly tips.</p>
        <input value={email} onChange={(e)=>setEmail(e.target.value)} style={{marginTop:12, width:'100%', padding:10, borderRadius:6, border:'1px solid #e5e7eb'}} placeholder="your@email.com" />
        <div style={{marginTop:12, display:'flex', gap:8}}>
          <button onClick={submit} style={{padding:'8px 12px', borderRadius:6, background:'#2563eb', color:'#fff', border:'none'}}>Subscribe</button>
          <button onClick={onClose} style={{padding:'8px 12px', borderRadius:6, border:'1px solid #e5e7eb'}}>Close</button>
        </div>
        {msg && <div style={{marginTop:8, color:'#374151'}}>{msg}</div>}
      </div>
    </div>
  );
}

function Footer({ onNavigate }){
  return (
    <footer style={{borderTop:'1px solid #e5e7eb', marginTop:40, background:'#fff'}}>
      <div style={{maxWidth:1000, margin:'0 auto', padding:16, display:'flex', justifyContent:'space-between', alignItems:'center', gap:12}}>
        <div style={{fontSize:13, color:'#6b7280'}}>© {new Date().getFullYear()} FitJourney — Share your path, help others.</div>
        <div style={{display:'flex', gap:12, alignItems:'center'}}>
          <button onClick={()=>onNavigate('tips')} style={{background:'transparent', border:'none', cursor:'pointer'}}>Tips</button>
          <button onClick={()=>onNavigate('journal')} style={{background:'transparent', border:'none', cursor:'pointer'}}>Journal</button>
          <a href="/privacy" style={{fontSize:13, color:'#6b7280', textDecoration:'none'}}>Privacy</a>
        </div>
      </div>
    </footer>
  );
}
