import fs from 'fs';
const buf = fs.readFileSync('models.json');
// simple cleaning
const text = buf.toString('latin1');
const clean = text.replace(/[^a-zA-Z0-9":\/_\-\.\s]/g, ' '); 
const matches = clean.match(/"name"\s*:\s*"models\/[^"]+"/g);
if (matches) {
    console.log("FOUND MODELS:");
    console.log(matches.map(m => m.replace(/"name"\s*:\s*"/, '').replace(/"/, '')).join('\n'));
} else {
    console.log("No models found.");
    console.log("Snippet:", clean.substring(0, 200));
}
