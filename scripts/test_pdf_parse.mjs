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

            try {
                // Attempt 1: As function
                console.log('Attempting PDFParse(buffer)...');
                const data = await PDFParse(buffer);
                console.log('Success! Text length:', data.text.length);
            } catch (e) {
                console.log('Attempt 1 failed:', e.message);

                try {
                    // Attempt 2: New instance
                    console.log('Attempting new PDFParse(buffer)...');
                    const instance = new PDFParse(buffer);
                    console.log('Instance created. Text?', instance.text);
                } catch (e2) {
                    console.log('Attempt 2 failed:', e2.message);
                }
            }
        }
    } catch (e) {
        console.error(e);
    }
}
test();
