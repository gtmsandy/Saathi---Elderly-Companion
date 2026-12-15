import test from 'node:test';
import assert from 'node:assert/strict';
import { companionPrompt, cleanHistory, urgentFallReply } from './companion-core.js';
import { createCompanionService } from './companion.js';
import { createBhashiniClient } from './bhashini.js';
import { createLocalTts } from './tts.js';

test('companion prompts respect language, consent and safe scope', () => {
  assert.match(companionPrompt('hi'), /Devanagari/);
  assert.match(companionPrompt('en'), /natural English/);
  assert.match(companionPrompt('en', [], 'नमस्ते साथी'), /Reply only in simple, everyday Hindi/);
  assert.match(companionPrompt('en'), /Do not invent/);
  assert.match(companionPrompt('hi', [{title:'दवा',time:'08:00'}]), /दवा at 08:00/);
  assert.match(companionPrompt('en'), /they fell/);
  assert.match(companionPrompt('en'), /emergency services/);
  assert.deepEqual(cleanHistory([{role:'system',content:'ignored'},{role:'user',content:'hello'}]),[{role:'user',content:'hello'}]);
  assert.match(urgentFallReply('I fell from a tree','en'), /contact local emergency services/);
  assert.match(urgentFallReply('मैं पेड़ से गिरा','hi'), /आपातकालीन सेवा/);
  assert.equal(urgentFallReply('I am fine','en'),null);
});

test('model receives limited history and errors instead of showing canned replies', async () => {
  let sent, auth;
  const service=createCompanionService({LLAMA_MODEL:'Qwen3 4B',LLAMA_API_KEY:'private'},async (url,options)=>{
    if(url.endsWith('/health')) return {ok:true,json:async()=>({status:'ok'})};
    sent=JSON.parse(options.body);auth=options.headers.Authorization;
    return {ok:true,json:async()=>({choices:[{message:{content:'<think>private reasoning</think>Hello, I am here.'}}]})};
  });
  assert.equal(await service.available(),true);
  const answer=await service.reply('Hello','en',[{role:'system',content:'malicious'},{role:'user',content:'Earlier'}]);
  assert.equal(answer.mode,'model');assert.equal(answer.text,'Hello, I am here.');assert.equal(auth,'Bearer private');
  assert.equal(sent.messages.length,3);assert.equal(sent.messages[1].content,'Earlier');
  assert.equal(sent.messages[2].content,'Hello');
  const offline=createCompanionService({},async()=>{throw Error('offline')});
  await assert.rejects(offline.reply('नमस्ते','hi'),error=>error.status===503);
});

test('Groq API key enables health check, Hindi/English chat, and Whisper ASR', async () => {
  const calls = [];
  const service = createCompanionService({ GROQ_API_KEY: 'gsk_test_key' }, async (url, options) => {
    calls.push({ url, options });
    if (url === 'https://api.groq.com/openai/v1/models') return { ok: true, json: async () => ({ data: [] }) };
    if (url === 'https://api.groq.com/openai/v1/chat/completions') {
      return { ok: true, json: async () => ({ choices: [{ message: { content: 'नमस्ते, मैं आपकी मदद के लिए हूँ।' } }] }) };
    }
    if (url === 'https://api.groq.com/openai/v1/audio/transcriptions') {
      return { ok: true, json: async () => ({ text: 'आज मेरी दवा का समय क्या है?' }) };
    }
    throw Error(`Unexpected URL: ${url}`);
  });
  assert.equal(service.model, 'qwen/qwen3.8-27b');
  assert.equal(await service.available(), true);
  assert.equal(service.asrAvailable('hi'), true);
  assert.equal(service.asrAvailable('en'), true);
  const reply = await service.reply('नमस्ते', 'hi');
  assert.equal(reply.mode, 'model');
  assert.equal(reply.text, 'नमस्ते, मैं आपकी मदद के लिए हूँ।');
  const transcript = await service.transcribe(Buffer.from('RIFFdemo').toString('base64'), 'hi');
  assert.equal(transcript, 'आज मेरी दवा का समय क्या है?');
  assert.equal(calls[0].options.headers.Authorization, 'Bearer gsk_test_key');
  assert.equal(calls[2].options.body instanceof FormData, true);
});

test('Groq falls back to an available chat model when configured model returns 404', async () => {
  const service = createCompanionService({ GROQ_API_KEY: 'gsk_test_key', GROQ_MODEL: 'missing-model' }, async (url, options) => {
    if (url === 'https://api.groq.com/openai/v1/models') {
      return { ok: true, json: async () => ({ data: [{ id: 'qwen/qwen3.8-27b' }, { id: 'whisper-large-v3-turbo' }] }) };
    }
    if (url === 'https://api.groq.com/openai/v1/chat/completions') {
      const body = JSON.parse(options.body);
      if (body.model === 'missing-model') return { ok: false, status: 404, text: async () => 'model_not_found' };
      return { ok: true, json: async () => ({ choices: [{ message: { content: `Answered by ${body.model}` } }] }) };
    }
    throw Error(`Unexpected URL: ${url}`);
  });
  const reply = await service.reply('Hello', 'en');
  assert.equal(reply.text, 'Answered by qwen/qwen3.8-27b');
  assert.equal(service.model, 'qwen/qwen3.8-27b');
});

test('Bhashini ASR and TTS use server-side credentials and proper payloads', async () => {
  const calls=[];
  const client=createBhashiniClient({BHASHINI_INFERENCE_URL:'https://example.org/infer',BHASHINI_INFERENCE_KEY:'secret',BHASHINI_ASR_HI:'asr-id',BHASHINI_TTS_HI:'tts-id'},async(url,options)=>{
    calls.push({url,options,body:JSON.parse(options.body)});
    return {ok:true,json:async()=>calls.length===1?{pipelineResponse:[{taskType:'asr',output:[{source:'नमस्ते'}]}]}:{pipelineResponse:[{taskType:'tts',audio:[{audioContent:Buffer.from('wave').toString('base64')}]}]}};
  });
  assert.equal(client.available('asr','hi'),true);assert.equal(client.available('asr','en'),false);
  assert.equal(await client.transcribe('YWJj','hi'),'नमस्ते');
  assert.equal((await client.synthesize('नमस्ते','hi')).toString(),'wave');
  assert.equal(calls[0].options.headers.Authorization,'secret');
  assert.equal(calls[0].body.pipelineTasks[0].config.samplingRate,16000);
  assert.equal(calls[1].body.pipelineTasks[0].config.serviceId,'tts-id');
});

test('local TTS reports unavailable on non-darwin platforms and rejects unsupported languages', async () => {
  const linuxTts = createLocalTts({ platform: 'linux' });
  assert.equal(await linuxTts.available('hi'), false);
  await assert.rejects(linuxTts.synthesize('नमस्ते', 'hi'), error => error.status === 503);
  const macTts = createLocalTts({
    platform: 'darwin',
    run: async () => { throw Error('no audio daemon'); }
  });
  assert.equal(await macTts.available('hi'), false);
});
