const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function walkSync(dir, filelist = []) {
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    if (fs.statSync(dirFile).isDirectory()) {
      filelist = walkSync(dirFile, filelist);
    } else {
      if (dirFile.endsWith('.vue')) {
        filelist.push(dirFile);
      }
    }
  });
  return filelist;
}

const vueFiles = walkSync(path.join(__dirname, 'resources', 'js'));

vueFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf-8');
  // Replace React style comments with Vue/HTML comments
  content = content.replace(/\{\/\* /g, '<!-- ');
  content = content.replace(/ \*\/\}/g, ' -->');
  content = content.replace(/\{\/\*(.*?)\*\/\}/g, '<!--$1-->');
  fs.writeFileSync(file, content, 'utf-8');
  console.log(`Cleaned comments in ${file}`);
});
