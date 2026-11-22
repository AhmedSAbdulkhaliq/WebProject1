import { useEffect, useState, type FormEvent } from 'react';
import { Code2, Copy, Download, Mail, Phone } from 'lucide-react';
import type { Language, StoreSettings } from '../types/ecommerce.ts';
import { getCopy } from '../i18n/translations.ts';
import { apiRequest } from '../utils/api.ts';

interface ContactPageProps {
  lang: Language;
  settings: StoreSettings;
}

export function ContactPage({ lang, settings }: ContactPageProps) {
  const t = getCopy(lang);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, subject, message }),
      });
      setSent(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    }
  }

  const inputClass =
    'w-full px-3.5 py-2.5 rounded-lg bg-[#10182A] border border-slate-700 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#3B82F6]';

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid md:grid-cols-12 gap-10 items-start">
      <div className="md:col-span-5 space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold text-[#F8FAFC]">{t.contactTitle}</h1>
          <p className="text-sm text-[#94A3B8] leading-relaxed">{t.contactSubtitle}</p>
        </div>

        <div className="bg-[#141C2F] border border-slate-800 rounded-2xl p-6 space-y-4 text-sm">
          <div className="flex items-center gap-3 text-slate-200">
            <Mail className="w-4 h-4 text-[#3B82F6] shrink-0" aria-hidden="true" />
            <span>{settings.supportEmail}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-200">
            <Phone className="w-4 h-4 text-[#14B8A6] shrink-0" aria-hidden="true" />
            <span className="font-mono-num">{settings.supportPhone}</span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="md:col-span-7 bg-[#141C2F] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-4 shadow-xl"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cnt-name" className="block text-xs font-semibold text-slate-300 mb-1">
              {t.fullName}
            </label>
            <input
              id="cnt-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="cnt-email" className="block text-xs font-semibold text-slate-300 mb-1">
              {t.email}
            </label>
            <input
              id="cnt-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="cnt-subj" className="block text-xs font-semibold text-slate-300 mb-1">
            {t.subject}
          </label>
          <input
            id="cnt-subj"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="cnt-msg" className="block text-xs font-semibold text-slate-300 mb-1">
            {t.message}
          </label>
          <textarea
            id="cnt-msg"
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className={inputClass}
          />
        </div>

        {sent && (
          <div className="p-3 rounded-lg bg-[#14B8A6]/15 border border-[#14B8A6]/40 text-xs text-[#14B8A6]">
            {t.messageSent}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs text-red-300">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="px-6 py-3 rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-sm font-semibold btn-glow"
        >
          {t.sendMessage}
        </button>
      </form>
    </section>
  );
}

export function PhpSourceExplorerPage() {
  const [files, setFiles] = useState<Array<{ path: string; size: number }>>([]);
  const [selectedPath, setSelectedPath] = useState('README.md');
  const [content, setContent] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    apiRequest<{ files: Array<{ path: string; size: number }>; content?: string }>(
      `/api/php-source?file=${encodeURIComponent(selectedPath)}`
    )
      .then((res) => {
        setFiles(res.files);
        if (res.content !== undefined) setContent(res.content);
      })
      .catch(() => {});
  }, [selectedPath]);

  function handleDownloadFile() {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedPath.split('/').pop() || 'file.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6" dir="ltr">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#14B8A6]">
            <Code2 className="w-4 h-4" aria-hidden="true" />
            <span>Native PHP + MySQL + Bootstrap 5 Deliverable (/ecommerce)</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#F8FAFC] mt-1">
            Complete Source Code & XAMPP Package ({files.length} files)
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(content);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1200);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 bg-[#141C2F] text-xs font-semibold text-[#F8FAFC] hover:border-slate-500"
          >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copied ? 'Copied' : 'Copy File'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadFile}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#3B82F6] hover:bg-blue-500 text-white text-xs font-semibold btn-glow"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download File</span>
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 bg-[#10182A] border border-slate-800 rounded-xl p-3 max-h-[640px] overflow-y-auto space-y-1">
          {files.map((f) => (
            <button
              key={f.path}
              type="button"
              onClick={() => setSelectedPath(f.path)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono-num text-start transition-colors ${
                selectedPath === f.path
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#141C2F]'
              }`}
            >
              <span className="truncate">{f.path}</span>
              <span className="text-[11px] opacity-75 shrink-0 ms-2">
                {(f.size / 1024).toFixed(1)} KB
              </span>
            </button>
          ))}
        </aside>

        <div className="lg:col-span-8 bg-[#10182A] text-slate-100 rounded-xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="px-4 py-2.5 bg-[#141C2F] border-b border-slate-800 text-xs font-mono-num text-[#14B8A6]">
            /ecommerce/{selectedPath}
          </div>
          <pre className="p-5 text-xs font-mono-num overflow-x-auto max-h-[590px] leading-relaxed">
            <code>{content}</code>
          </pre>
        </div>
      </div>
    </section>
  );
}
