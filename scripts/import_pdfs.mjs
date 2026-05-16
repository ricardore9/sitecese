import fs from 'fs';
import path from 'path';
import { PDFParse } from 'pdf-parse';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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

        let sql = "SET NAMES utf8mb4;\n";
        sql += "ALTER TABLE artigos MODIFY conteudo LONGTEXT;\n";
        sql += "INSERT INTO artigos (titulo, slug, autor, conteudo, data_publicacao, destaque) VALUES \n";
        const values = [];

        console.log(`Found ${files.length} PDFs. Processing...`);

        function slugify(text) {
            return text.toString().toLowerCase()
                .replace(/[àáâãäå]/g, 'a')
                .replace(/ç/g, 'c')
                .replace(/[èéêë]/g, 'e')
                .replace(/[ìíîï]/g, 'i')
                .replace(/[ñ]/g, 'n')
                .replace(/[òóôõö]/g, 'o')
                .replace(/[ùúûü]/g, 'u')
                .replace(/[ýÿ]/g, 'y')
                .replace(/\s+/g, '-')       // Replace spaces with -
                .replace(/[^\w\-]+/g, '')   // Remove all non-word chars
                .replace(/\-\-+/g, '-')     // Replace multiple - with single -
                .replace(/^-+/, '')         // Trim - from start of text
                .replace(/-+$/, '');        // Trim - from end of text
        }

        for (const file of files) {
            const filePath = path.join(PDF_DIR, file);

            try {
                // Read as Buffer
                const buffer = fs.readFileSync(filePath);
                // Convert to Uint8Array (Required by PDFParse)
                const uint8Array = new Uint8Array(buffer);

                // Parse
                const instance = new PDFParse(uint8Array);
                const data = await instance.getText();
                const text = data.text;

                // Content Cleaning
                let content = text
                    .replace(/'/g, "''") // SQL escape
                    .replace(/\\/g, "\\\\")
                    .trim();

                // Formatting: Preserve paragraphs
                content = content.replace(/\n\s*\n/g, '<br/><br/>');
                content = content.replace(/\n/g, ' ');

                // Parse Filename: "Title - Author.pdf"
                const filename = path.basename(file, '.pdf');
                const parts = filename.split(' - ');

                let titulo = filename;
                let autor = 'Equipe CESE';

                if (parts.length >= 2) {
                    titulo = parts[0].trim();
                    if (parts[1]) autor = parts[1].trim();
                }

                // Generate Slug
                const slug = slugify(titulo);

                // Escape SQL
                titulo = titulo.replace(/'/g, "''");
                autor = autor.replace(/'/g, "''");

                // Default values
                const data_publicacao = new Date().toISOString().split('T')[0];
                const destaque = 0;

                values.push(`('${titulo}', '${slug}', '${autor}', '${content}', '${data_publicacao}', ${destaque})`);
                console.log(`[OK] Processed: "${titulo}" (slug: ${slug})`);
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
