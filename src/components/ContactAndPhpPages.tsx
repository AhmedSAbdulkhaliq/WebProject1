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

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 grid md:grid-cols-12 gap-10 items-start">
      <div className="md:col-span-5 space-y-6">
        <div className="space-y-2">
          <h1 className="font-display text-3xl font-bold text-[#0A192F]">{t.contactTitle}</h1>
          <p className="text-sm text-slate-600 leading-relaxed">{t.contactSubtitle}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 text-sm">
          <div className="flex items-center gap-3 text-slate-700">
            <Mail className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
            <span>{settings.supportEmail}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-700">
            <Phone className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <span className="font-mono-num">{settings.supportPhone}</span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="md:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cnt-name" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.fullName}
            </label>
            <input
              id="cnt-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cnt-email" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.email}
            </label>
            <input
              id="cnt-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cnt-subj" className="block text-xs font-semibold text-slate-700 mb-1">
            {t.subject}
          </label>
          <input
            id="cnt-subj"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        <div>
          <label htmlFor="cnt-msg" className="block text-xs font-semibold text-slate-700 mb-1">
            {t.message}
          </label>
          <textarea
            id="cnt-msg"
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
          />
        </div>

        {sent && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
            {t.messageSent}
          </div>
        )}
        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="px-6 py-3 rounded-lg bg-[#0A192F] hover:bg-blue-600 text-white text-sm font-semibold transition-colors"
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700">
            <Code2 className="w-4 h-4" aria-hidden="true" />
            <span>Native PHP + MySQL + Bootstrap 5 Deliverable (/ecommerce)</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#0A192F] mt-1">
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copied ? 'Copied' : 'Copy File'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadFile}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0A192F] text-white text-xs font-semibold hover:bg-blue-600"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Download File</span>
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-3 max-h-[640px] overflow-y-auto space-y-1">
          {files.map((f) => (
            <button
              key={f.path}
              type="button"
              onClick={() => setSelectedPath(f.path)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-mono-num text-start transition-colors ${
                selectedPath === f.path
                  ? 'bg-[#0A192F] text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="truncate">{f.path}</span>
              <span className="text-[11px] opacity-70 shrink-0 ms-2">
                {(f.size / 1024).toFixed(1)} KB
              </span>
            </button>
          ))}
        </aside>

        <div className="lg:col-span-8 bg-[#0A192F] text-slate-100 rounded-xl border border-slate-800 overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-xs font-mono-num text-emerald-400">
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
