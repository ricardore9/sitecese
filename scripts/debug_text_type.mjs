import fs from 'fs';
import path from 'path';
import { PDFParse } from 'pdf-parse';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PDF_DIR = path.join(__dirname, '../pdfs');

async function test() {
    try {
        const files = fs.readdirSync(PDF_DIR).filter(file => file.endsWith('.pdf'));
        if (files.length > 0) {
            const buffer = fs.readFileSync(path.join(PDF_DIR, files[0]));
            const uint8Array = new Uint8Array(buffer);
            const instance = new PDFParse(uint8Array);

            console.log('Calling getText()...');
            const result = await instance.getText();

            console.log('Result Type:', typeof result);
            console.log('Is Awaited?', result instanceof Promise ? 'No (Promise)' : 'Yes');

            if (typeof result === 'object') {
                console.log('Keys:', Object.keys(result));
                if (result.text) console.log('Found .text property');
            }

            const strVal = typeof result === 'string' ? result : (result?.text || JSON.stringify(result));
            console.log('Preview:', strVal && strVal.length > 50 ? strVal.substring(0, 50) + '...' : strVal);
        }
    } catch (e) {
        console.error(e);
    }
}
test();
