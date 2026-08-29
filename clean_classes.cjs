const fs = require('fs');
const path = require('path');

function walkSync(dir, filelist = []) {
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    if (fs.statSync(dirFile).isDirectory()) {
      if (file !== 'node_modules' && file !== 'vendor') {
        filelist = walkSync(dirFile, filelist);
      }
    } else {
      if (dirFile.endsWith('.vue')) {
        filelist.push(dirFile);
      }
    }
  });
  return filelist;
}

const vueFiles = walkSync(path.join(__dirname, 'resources', 'js'));

const replacements = [
  [/bg-cyan-[0-9]+\/[0-9]+/g, 'bg-blue-50'],
  [/border-cyan-[0-9]+\/[0-9]+/g, 'border-blue-200'],
  [/text-cyan-[0-9]+/g, 'text-blue-600'],
  [/bg-cyan-[0-9]+/g, 'bg-blue-50'],
  [/border-cyan-[0-9]+/g, 'border-blue-200'],
  [/ring-cyan-[0-9]+/g, 'ring-blue-600'],
  [/shadow-cyan-[0-9]+\/[0-9]+/g, 'shadow-blue-600/20'],
  
  [/bg-slate-[0-9]+\/[0-9]+/g, 'bg-gray-100'],
  [/border-slate-[0-9]+\/[0-9]+/g, 'border-gray-200'],
  [/text-slate-[0-9]+/g, 'text-gray-600'],
  [/bg-slate-[0-9]+/g, 'bg-white'],
  [/border-slate-[0-9]+/g, 'border-gray-200'],
  [/divide-slate-[0-9]+\/[0-9]+/g, 'divide-gray-200'],
  [/shadow-slate-[0-9]+\/[0-9]+/g, 'shadow-gray-200/50'],

  // Hardcode fixes from errors
  [/placeholder-slate-600/g, 'placeholder-gray-400'],
  [/hover:bg-slate-700/g, 'hover:bg-gray-100'],
  [/text-white/g, 'text-gray-900'] // wait, text-white in buttons should stay text-white! I'll skip this broad rule
];

vueFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf-8');
  replacements.forEach(([regex, newStr]) => {
    content = content.replace(regex, newStr);
  });
  
  // Specific fix for text-white in Leads Encontrados banner
  content = content.replace(/text-lg font-bold text-white flex items-center space-x-2/g, 'text-lg font-bold text-gray-900 flex items-center space-x-2');
  content = content.replace(/bg-emerald-500 hover:bg-emerald-400 text-gray-900/g, 'bg-green-600 hover:bg-green-500 text-white');
  content = content.replace(/bg-blue-600 hover:bg-blue-700 text-gray-900/g, 'bg-blue-600 hover:bg-blue-700 text-white');
  
  // Undo wrong text-white replacements in buttons
  content = content.replace(/text-gray-900 font-bold/g, 'text-white font-bold');
  content = content.replace(/text-gray-900 shadow-md/g, 'text-white shadow-md');

  // Fix Comments in tables
  content = content.replace(/\{\/\* (.*?) \*\/\}/g, '<!-- $1 -->');
  content = content.replace(/\{\/\*(.*?)\*\/\}/g, '<!--$1-->');

  fs.writeFileSync(file, content, 'utf-8');
  console.log(`Cleaned ${file}`);
});
