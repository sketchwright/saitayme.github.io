import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { NSK_FORM_ACTION, NSK_VIDEO, NSK_LAUNCH, NSK_PRICE } from '@/data/nsk';

const FEATURES = [
  'Steam + Epic (EOS) cross-play sessions and lobbies',
  'Ready-made lobby and server browser menus as editable Widget Blueprints',
  'Blueprint-only setup, no C++ needed',
  'Password-protected sessions, plus kick and ban',
  'Tested on UE 5.8, updated for every engine release',
];

const TITLE = 'Network Session Kit | Steam + Epic cross-play for Unreal';
const DESCRIPTION =
  'Network Session Kit for Unreal Engine: Steam + Epic (EOS) cross-play sessions, lobbies and a server browser with ready-made Widget Blueprint menus. Blueprint-only. Launching on Fab.';

type Status = 'idle' | 'sending' | 'done' | 'error';

/** Sets title + description while the page is mounted (crawlers get the static tags from /nsk/index.html). */
const usePageMeta = () => {
  useEffect(() => {
    const prevTitle = document.title;
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const prevDesc = meta?.content;
    document.title = TITLE;
    if (meta) meta.content = DESCRIPTION;
    return () => {
      document.title = prevTitle;
      if (meta && prevDesc !== undefined) meta.content = prevDesc;
    };
  }, []);
};

const VideoSlot = () => {
  if (NSK_VIDEO.type === 'youtube') {
    return (
      <iframe
        className="absolute inset-0 w-full h-full"
        src={`https://www.youtube-nocookie.com/embed/${NSK_VIDEO.id}?rel=0`}
        title="Network Session Kit cross-play demo"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
      />
    );
  }
  if (NSK_VIDEO.type === 'mp4') {
    return <video className="absolute inset-0 w-full h-full object-cover" src={NSK_VIDEO.src} poster={NSK_VIDEO.poster} controls playsInline preload="metadata" />;
  }
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 nsk-placeholder">
      <span className="font-mono text-[10px] sm:text-xs tracking-[0.3em] text-gray-500">// 75 S CROSS-PLAY DEMO</span>
      <span className="mt-3 font-cyber text-xl sm:text-3xl tracking-[0.2em] text-gray-100">
        DEMO <span className="text-primary">//</span> INCOMING
      </span>
    </div>
  );
};

const NskWaitlist = () => {
  usePageMeta();
  const [email, setEmail] = useState('');
  const [trap, setTrap] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const open = NSK_FORM_ACTION.trim() !== '';

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!open || status === 'sending') return;
    if (trap) {
      setStatus('done'); // honeypot filled: act like it worked, send nothing
      return;
    }
    setStatus('sending');
    try {
      const body = new FormData();
      body.append('fields[email]', email.trim());
      body.append('ml-submit', '1');
      body.append('anticsrf', 'true');
      await fetch(NSK_FORM_ACTION, { method: 'POST', mode: 'no-cors', body });
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-cyber-black text-gray-100 nsk-bg">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 pt-6 pb-16">
        {/* top bar */}
        <div className="flex items-center justify-between font-mono text-[11px] tracking-widest text-gray-500">
          <Link to="/" className="inline-flex items-center min-h-[40px] hover:text-primary transition-colors">
            ← JULIANSTRUNZ.COM
          </Link>
          <span>FAB // {NSK_LAUNCH.toUpperCase()}</span>
        </div>

        {/* hero */}
        <header className="mt-8 sm:mt-14">
          <p className="font-mono text-xs tracking-[0.3em] text-primary">UNREAL ENGINE PLUGIN // NSK</p>
          <h1 className="mt-4 font-cyber font-bold text-3xl sm:text-5xl leading-tight max-w-4xl">
            Steam + Epic cross-play for Unreal. <span className="text-primary">Menus included.</span>
          </h1>
          <p className="mt-5 text-gray-300 text-base sm:text-lg max-w-2xl leading-relaxed">
            Network Session Kit: sessions, lobbies and a server browser, ready to drop into your project.
          </p>
        </header>

        {/* video */}
        <section className="mt-10 brackets border border-white/10 bg-black/40">
          <div className="relative w-full" style={{ aspectRatio: '16 / 9' }}>
            <VideoSlot />
          </div>
        </section>

        <div className="mt-12 grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-14">
          {/* features */}
          <section>
            <h2 className="font-mono text-xs tracking-[0.3em] text-gray-500">// WHAT YOU GET</h2>
            <ul className="mt-5 space-y-4">
              {FEATURES.map((f, i) => (
                <li key={f} className="flex gap-4 border-b border-white/5 pb-4">
                  <span className="font-mono text-xs text-primary pt-0.5">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-gray-200 leading-snug">{f}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 font-mono text-xs text-gray-500">Console-ready architecture.</p>
          </section>

          {/* form */}
          <section className="brackets border border-white/10 bg-black/40 p-5 sm:p-7 self-start order-first md:order-none">
            <h2 className="font-cyber text-lg tracking-wider">GET THE LAUNCH EMAIL</h2>
            <p className="mt-2 text-sm text-gray-400 leading-relaxed">
              Launch price {NSK_PRICE} on Fab. One email when it's live, nothing else.
            </p>
            {status === 'done' ? (
              <p className="mt-6 border border-primary/50 px-4 py-3 font-mono text-sm text-gray-100" role="status">
                <span className="text-primary">✓</span> Check your inbox to confirm.
              </p>
            ) : (
              <form className="mt-6 space-y-3" onSubmit={submit} noValidate={false}>
                <label htmlFor="nsk-email" className="sr-only">Email</label>
                <input
                  id="nsk-email"
                  type="email"
                  name="fields[email]"
                  required
                  autoComplete="email"
                  placeholder="you@studio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!open}
                  className="w-full min-h-[48px] bg-black border border-white/20 px-4 font-mono text-sm text-gray-100 placeholder:text-gray-600 focus:outline-none focus:border-primary disabled:opacity-50"
                />
                {/* honeypot: hidden from people, bots fill it */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={trap}
                  onChange={(e) => setTrap(e.target.value)}
                  className="absolute -left-[9999px] w-px h-px opacity-0"
                  aria-hidden
                />
                <button
                  type="submit"
                  disabled={!open || status === 'sending'}
                  className="w-full min-h-[48px] bg-primary text-black font-cyber font-semibold tracking-wider text-sm hover:bg-[#ff9a63] transition-colors disabled:bg-transparent disabled:text-gray-400 disabled:border disabled:border-white/20 disabled:cursor-not-allowed"
                >
                  {!open ? 'Waitlist opens soon' : status === 'sending' ? 'Sending…' : 'Email me at launch'}
                </button>
                {status === 'error' && (
                  <p className="font-mono text-xs text-primary" role="alert">
                    That didn't go through. Check your connection and try again.
                  </p>
                )}
              </form>
            )}
            <p className="mt-5 text-[11px] leading-relaxed text-gray-500">
              Double opt-in. Your email is only used for NSK launch news, stored by MailerLite (EU), and you can unsubscribe in one click.
            </p>
          </section>
        </div>

        <footer className="mt-16 pt-6 border-t border-white/5 flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] text-gray-500">
          <span>Network Session Kit · by Julian Strunz</span>
          <Link to="/" className="hover:text-primary transition-colors">Main site</Link>
        </footer>
      </div>
    </div>
  );
};

export default NskWaitlist;
