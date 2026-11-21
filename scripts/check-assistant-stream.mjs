import assert from 'node:assert/strict';
import {geminiTextFromEvent} from '../lib/gemini-stream.mjs';

assert.equal(geminiTextFromEvent(JSON.stringify({event_type:'step.delta',delta:{type:'text',text:'Hello'}})),'Hello');
assert.equal(geminiTextFromEvent(JSON.stringify({event_type:'step.delta',delta:{type:'thought',text:'private reasoning'}})),'');
assert.equal(geminiTextFromEvent(JSON.stringify({event_type:'step.delta',delta:{type:'text',text:42}})),'');
assert.equal(geminiTextFromEvent('[DONE]'),'');
assert.equal(geminiTextFromEvent('malformed'),'');
console.log('Gemini assistant stream checks passed.');
