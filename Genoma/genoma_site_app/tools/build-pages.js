const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const publicRoot = path.join(projectRoot, "public");
const outputRoot = path.resolve(process.argv[2] || path.join(projectRoot, "dist"));
const pages = ["index", "app", "ebook", "suporte", "privacidade"];

fs.mkdirSync(outputRoot, { recursive: true });
for (const directory of ["assets", "css", "js"]) {
  fs.cpSync(path.join(publicRoot, directory), path.join(outputRoot, directory), { recursive: true });
}

for (const page of pages) {
  let html = fs.readFileSync(path.join(publicRoot, "html", `${page}.html`), "utf8");
  html = html
    .replaceAll("../assets/", "./assets/")
    .replaceAll("../css/", "./css/")
    .replaceAll("../js/", "./js/")
    .replaceAll('href="/html/', 'href="./')
    .replaceAll('href="/#', 'href="./index.html#')
    .replaceAll('href="/"', 'href="./index.html"')
    .replace("<head>", '<head>\n  <script>window.GENOMA_STATIC_PREVIEW = true;</script>');
  fs.writeFileSync(path.join(outputRoot, `${page}.html`), html);
}

fs.writeFileSync(path.join(outputRoot, ".nojekyll"), "");
console.log(`GitHub Pages preview built at ${outputRoot}`);
