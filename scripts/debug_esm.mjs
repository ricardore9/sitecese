import * as pdfLib from 'pdf-parse';
console.log('Keys:', Object.keys(pdfLib));
console.log('PDFParse type:', typeof pdfLib.PDFParse);
try {
    console.log('Default:', pdfLib.default);
} catch (e) {
    console.log('No default');
}
