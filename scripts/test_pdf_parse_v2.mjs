import { PDFParse } from 'pdf-parse';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PDF_DIR = path.join(__dirname, '../pdfs');

async function test() {
    try {
        const files = fs.readdirSync(PDF_DIR).filter(file => file.endsWith('.pdf'));
        if (files.length > 0) {
            const buffer = fs.readFileSync(path.join(PDF_DIR, files[0]));
            console.log('Testing with file:', files[0]);

            const instance = new PDFParse(buffer);
            console.log('Instance created. Calling getText()...');
            const data = await instance.getText();
            console.log('Success? Type:', typeof data);
            if (typeof data === 'string') {
                console.log('Text length:', data.length);
                console.log('Preview:', data.substring(0, 50));
            } else if (data && data.text) {
                console.log('Text length:', data.text.length);
            }
        }
    } catch (e) {
        console.error('Failed:', e);
    }
}
test();
