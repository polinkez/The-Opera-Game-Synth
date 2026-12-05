import { writeFile } from 'node:fs/promises';
import { build } from 'vite';

const { output } = await build({
  build: {
    assetsInlineLimit: () => true,
    cssCodeSplit: false,
    cssMinify: false,
    modulePreload: false,
    write: false,
  },
});

const html = output.find((file) => file.fileName === 'index.html');
const script = output.find((file) => file.type === 'chunk' && file.isEntry);
const styles = output.find((file) => file.fileName.endsWith('.css'));

if (output.length !== 3 || !html || !script || !styles || script.imports.length || script.dynamicImports.length) {
  throw new Error('Expected one self-contained JavaScript entry, stylesheet and HTML page.');
}

const scriptTag = '<script type="module" crossorigin src="./' + script.fileName + '"></script>';
const styleTag = '<link rel="stylesheet" crossorigin href="./' + styles.fileName + '">';
const stylesheetName = 'The-Opera-Game.css';
const markup = html.source.toString();

if (!markup.includes(scriptTag) || !markup.includes(styleTag)) {
  throw new Error('Could not locate the JavaScript and CSS tags in the Vite build.');
}

const standalone = markup
  .replace(scriptTag, () => '<script type="module">' + script.code.replace(/<\/script/gi, '<\\/script') + '</script>')
  .replace(styleTag, `<link rel="stylesheet" href="./${stylesheetName}">`);

await writeFile(stylesheetName, styles.source);
await writeFile('The-Opera-Game.html', standalone);
