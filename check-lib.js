import * as lib from '@travisvn/edge-tts';
console.log('Exports:', Object.keys(lib));
try {
    if (lib.EdgeTTS) {
        console.log('EdgeTTS found');
    }
} catch (e) { console.error(e); }
