import { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { PageHeader, Spinner, Tabs } from '../components/ui';
import AiTool from '../components/AiTool';

const LANGUAGES = ['Telugu', 'Hindi', 'Tamil', 'Kannada', 'English', 'Spanish', 'French', 'German'];

function Chat() {
  const toast = useToast();
  const [convs, setConvs] = useState([]);
  const [active, setActive] = useState(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  const loadList = () => api('/conversations').then(setConvs).catch((e) => toast(e.message, 'error'));
  useEffect(() => { loadList(); }, []); // eslint-disable-line
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [active, sending]);

  const send = async (e) => {
    e.preventDefault();
    const message = input.trim();
    if (!message || sending) return;
    setInput('');
    setSending(true);
    setActive((a) => ({ ...(a || {}), messages: [...(a?.messages || []), { role: 'user', content: message }] }));
    try {
      const conv = await api('/ai/chat', { method: 'POST', body: { conversationId: active?._id, message } });
      setActive(conv);
      loadList();
    } catch (err) {
      toast(err.message, 'error');
      setActive((a) => ({ ...a, messages: a.messages.slice(0, -1) }));
      setInput(message);
    } finally {
      setSending(false);
    }
  };

  const remove = async (id) => {
    await api(`/conversations/${id}`, { method: 'DELETE' }).catch((e) => toast(e.message, 'error'));
    if (active?._id === id) setActive(null);
    loadList();
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
      <div className="card max-h-[70vh] space-y-1 overflow-y-auto">
        <button className="btn w-full" onClick={() => setActive(null)}>+ New chat</button>
        {convs.map((c) => (
          <div key={c._id} className={`group flex items-center justify-between rounded-lg px-2 py-1.5 text-sm ${active?._id === c._id ? 'bg-teal-600/10' : 'hover:bg-slate-100 dark:hover:bg-ink-800'}`}>
            <button className="flex-1 truncate text-left" onClick={() => setActive(c)}>{c.title}</button>
            <button className="btn-danger ml-2" onClick={() => remove(c._id)} aria-label="Delete chat">✕</button>
          </div>
        ))}
        {!convs.length && <p className="muted py-3 text-center">No chats yet</p>}
      </div>

      <div className="card flex h-[70vh] flex-col">
        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
          {!active?.messages?.length && <p className="muted pt-10 text-center">Ask anything. For example: "Explain REST APIs like I'm a beginner".</p>}
          {active?.messages?.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : ''}`}>
              <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === 'user' ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-ink-800'}`}>{m.content}</div>
            </div>
          ))}
          {sending && <div className="muted flex items-center gap-2"><Spinner /> Thinking...</div>}
          <div ref={endRef} />
        </div>
        <form onSubmit={send} className="mt-3 flex gap-2">
          <input className="input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your message" maxLength={4000} />
          <button className="btn" disabled={sending || !input.trim()}>Send</button>
        </form>
      </div>
    </div>
  );
}

export default function Assistant() {
  const [tab, setTab] = useState('Chat');
  return (
    <>
      <PageHeader title="AI Assistant" subtitle="Powered by a local open-source model running on your own machine." />
      <Tabs tabs={['Chat', 'Summarize', 'Translate', 'Write', 'Document Q&A']} value={tab} onChange={setTab} />
      {tab === 'Chat' && <Chat />}
      {tab === 'Summarize' && <AiTool task="summarize" button="Summarize" fields={[{ name: 'text', label: 'Text to summarize', type: 'textarea' }]} />}
      {tab === 'Translate' && (
        <AiTool task="translate" button="Translate" fields={[
          { name: 'language', label: 'Translate into', type: 'select', options: LANGUAGES },
          { name: 'text', label: 'Text', type: 'textarea' },
        ]} />
      )}
      {tab === 'Write' && (
        <AiTool task="generate" button="Write it" fields={[
          { name: 'topic', label: 'What to write', type: 'select', options: ['email', 'blog post', 'social media post', 'essay', 'short story', 'cover letter'] },
          { name: 'text', label: 'Instructions', type: 'textarea', placeholder: 'Who is it for, what should it say, what tone?' },
        ]} />
      )}
      {tab === 'Document Q&A' && (
        <AiTool task="document-qa" button="Get answer" fields={[
          { name: 'text', label: 'Paste your document', type: 'textarea' },
          { name: 'question', label: 'Your question', type: 'text' },
        ]} />
      )}
    </>
  );
}
