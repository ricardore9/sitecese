const fs = require('fs');
const path = require('path');
const pdf = require('pdf-parse');

const PDF_DIR = path.join(__dirname, '../pdfs');
const OUTPUT_FILE = path.join(__dirname, '../public/api/articles_import.sql');

async function processPdfs() {
    try {
        if (!fs.existsSync(PDF_DIR)) {
            console.error(`Directory not found: ${PDF_DIR}`);
            return;
        }

        const files = fs.readdirSync(PDF_DIR).filter(file => file.endsWith('.pdf'));

        if (files.length === 0) {
            console.log('No PDF files found.');
            return;
        }

        let sql = "INSERT INTO artigos (titulo, autor, conteudo, data_publicacao, destaque) VALUES \n";
        const values = [];

        console.log(`Found ${files.length} PDFs. Processing...`);

        for (const file of files) {
            const filePath = path.join(PDF_DIR, file);
            const dataBuffer = fs.readFileSync(filePath);

            try {
                // Extract text
                const data = await pdf(dataBuffer);

                // Clean content: remove extra spaces, handle quotes
                let content = data.text
                    .replace(/'/g, "''") // SQL escape
                    .replace(/\\/g, "\\\\") // Backslash escape
                    .trim();

                // Basic formatting: conserve paragraphs
                content = content.replace(/\n\s*\n/g, '<br/><br/>'); // Double newline to break
                content = content.replace(/\n/g, ' '); // Single newline to space

                // Parse Filename: "Title - Author.pdf"
                // Example: "A Expiação pelo Sangue - pr Eduardo Cicote.pdf"
                const filename = path.basename(file, '.pdf');
                const parts = filename.split(' - ');

                let titulo = filename;
                let autor = 'Equipe CESE';

                if (parts.length >= 2) {
                    titulo = parts[0].trim().replace(/'/g, "''");
                    autor = parts[1].trim().replace(/'/g, "''");
                }

                // Default values
                const data_publicacao = new Date().toISOString().split('T')[0];
                const destaque = 0;

                values.push(`('${titulo}', '${autor}', '${content}', '${data_publicacao}', ${destaque})`);
                console.log(`[OK] Processed: "${titulo}" by ${autor}`);
            } catch (err) {
                console.error(`[ERROR] Failed to parse ${file}:`, err.message);
            }
        }

        if (values.length > 0) {
            sql += values.join(",\n") + ";";
            fs.writeFileSync(OUTPUT_FILE, sql);
            console.log(`\nSUCCESS! SQL file generated at: ${OUTPUT_FILE}`);
            console.log('Run this SQL on your database to import the articles.');
        } else {
            console.log('No articles were processed.');
        }

    } catch (error) {
        console.error('Fatal error:', error);
    }
}

processPdfs();
