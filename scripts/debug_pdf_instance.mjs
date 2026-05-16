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
            const instance = new PDFParse(buffer);
            console.log('Instance keys:', Object.keys(instance));
            console.log('Instance prototype keys:', Object.getOwnPropertyNames(Object.getPrototypeOf(instance)));

            // Try common methods if found
            if (instance.extractText) {
                console.log('Found extractText');
            }
        }
    } catch (e) {
        console.error(e);
    }
}
test();
