import fs from 'fs';
try {
  const text = fs.readFileSync('models_new.json', 'utf16le');
  const matches = text.match(/"name":\s*"models\/[^"]+"/g);
  if (matches) {
      console.log("AVAILABLE MODELS:");
      console.log(matches.map(m => m.split('"')[3]).join('\n'));
  } else {
      console.log("No models found.");
      // console.log(text.substring(0, 500)); 
  }
} catch(e) { console.error(e); }
