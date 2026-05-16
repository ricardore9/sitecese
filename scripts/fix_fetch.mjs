import fs from 'fs';
import path from 'path';

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('app/admin', function(filePath) {
  if (filePath.endsWith('.tsx')) {
    let content = fs.readFileSync(filePath, 'utf8');
    if (content.includes('ithAuth(fetch(')) {
        // We have cases like: const res = await ithAuth(fetch('/novo/api/admin_users.php');
        // We need to change it to: const res = await fetchWithAuth('/novo/api/admin_users.php');
        // Because of the missing closing parenthesis, let's just replace the exact text
        content = content.replace(/ithAuth\(fetch\(/g, "fetchWithAuth(");
        fs.writeFileSync(filePath, content);
        console.log("Fixed", filePath);
    }
  }
});
