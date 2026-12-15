import { companionPrompt, cleanHistory, urgentFallReply, replyLanguage } from './companion-core.js';

const unavailable = message => Object.assign(new Error(message), { status: 503 });
const GROQ_BASE = 'https://api.groq.com/openai';
const GROQ_CHAT_PREFERENCE = ['qwen/qwen3.8-27b', 'openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];

export function createCompanionService(env = process.env, request = fetch) {
  const groqKey = (env.GROQ_API_KEY || '').trim();
  const useGroq = !!groqKey && !env.LLAMA_URL;
  const base = (env.LLAMA_URL || (useGroq ? GROQ_BASE : 'http://127.0.0.1:8080')).replace(/\/$/, '');
  const apiKey = (env.LLAMA_API_KEY || groqKey || '').trim();
  let activeModel = env.LLAMA_MODEL || (useGroq ? (env.GROQ_MODEL || 'qwen/qwen3.8-27b') : 'Qwen3 4B');
  const asrModel = env.GROQ_ASR_MODEL || 'whisper-large-v3-turbo';
  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  async function resolveGroqModel(listData) {
    const ids = (listData?.data || []).map(item => item?.id).filter(Boolean);
    if (!ids.length || ids.includes(activeModel)) return activeModel;
    const preferred = GROQ_CHAT_PREFERENCE.find(candidate => ids.includes(candidate));
    if (preferred) activeModel = preferred;
    return activeModel;
  }

  async function available() {
    if (useGroq || base.includes('api.groq.com')) {
      if (!apiKey) return false;
      try {
        const response = await request(`${base}/v1/models`, {
          headers: { Authorization: `Bearer ${apiKey}` },
          signal: AbortSignal.timeout(4000)
        });
        if (!response.ok) return false;
        const data = await response.json().catch(() => null);
        await resolveGroqModel(data);
        return true;
      } catch { return false; }
    }
    try {
      const response = await request(`${base}/health`, { headers, signal: AbortSignal.timeout(3000) });
      if (response.ok) {
        const data = await response.json().catch(() => null);
        if (data?.status === 'ok') return true;
      }
      if (apiKey) {
        const modelsResponse = await request(`${base}/v1/models`, {
          headers: { Authorization: `Bearer ${apiKey}` },
          signal: AbortSignal.timeout(4000)
        });
        return modelsResponse.ok;
      }
      return false;
    } catch { return false; }
  }

  function asrAvailable(language) {
    return ['hi', 'en'].includes(language) && !!apiKey && (useGroq || base.includes('api.groq.com'));
  }

  async function chatRequest(modelId, message, language, history, safeReminders) {
    return request(`${base}/v1/chat/completions`, {
      method: 'POST', headers, signal: AbortSignal.timeout(90000),
      body: JSON.stringify({ model: modelId, stream: false, temperature: 0.6, top_p: 0.95, max_tokens: 1024,
        messages: [{ role: 'system', content: companionPrompt(language, safeReminders, message) }, ...cleanHistory(history), { role: 'user', content: message }] })
    });
  }

  async function reply(message, language, history = [], reminders = []) {
    const effectiveLang = replyLanguage(language, message);
    const urgent = urgentFallReply(message, effectiveLang);
    if (urgent) return { text: urgent, mode: 'safety' };
    const safeReminders = (Array.isArray(reminders) ? reminders : []).slice(0, 8).map(r => ({
      title: String(r?.title || '').slice(0, 80), time: String(r?.time || '').slice(0, 5)
    })).filter(r => r.title);
    let response;
    try {
      response = await chatRequest(activeModel, message, language, history, safeReminders);
      if (!response.ok && response.status === 404 && (useGroq || base.includes('api.groq.com'))) {
        const modelsRes = await request(`${base}/v1/models`, {
          headers: { Authorization: `Bearer ${apiKey}` },
          signal: AbortSignal.timeout(4000)
        });
        if (modelsRes.ok) {
          const previous = activeModel;
          const next = await resolveGroqModel(await modelsRes.json().catch(() => null));
          if (next !== previous) {
            response = await chatRequest(next, message, language, history, safeReminders);
          }
        }
      }
    } catch { throw unavailable('AI service is unavailable. Check your API key or model server and try again.'); }
    if (!response.ok) {
      const detail = await response.text?.().catch(() => '') || '';
      console.error(`Companion upstream HTTP ${response.status}:`, detail.slice(0, 300));
      throw unavailable('AI service could not answer. Please try again.');
    }
    const data = await response.json();
    const text = String(data.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim().slice(0, 1200);
    if (!text) throw unavailable('AI service gave an empty answer. Please try again.');
    return { text, mode: 'model' };
  }

  async function transcribe(audioContent, language) {
    if (!asrAvailable(language)) throw unavailable('Voice transcription is not connected.');
    const form = new FormData();
    form.append('file', new Blob([Buffer.from(audioContent, 'base64')], { type: 'audio/wav' }), 'speech.wav');
    form.append('model', asrModel);
    form.append('language', language);
    form.append('response_format', 'json');
    let response;
    try {
      response = await request(`${base}/v1/audio/transcriptions`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: form,
        signal: AbortSignal.timeout(30000)
      });
    } catch { throw unavailable('Voice transcription service is unavailable.'); }
    if (!response.ok) throw unavailable('Could not transcribe audio. Please try again.');
    const data = await response.json();
    const text = String(data.text || '').trim().slice(0, 1000);
    if (!text) throw unavailable('No speech detected. Please try again.');
    return text;
  }

  return { get model() { return activeModel; }, available, asrAvailable, reply, transcribe };
}
