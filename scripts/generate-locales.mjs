import {
  mkdir,
  readFile,
  writeFile,
} from "node:fs/promises";

import {
  dirname,
  resolve,
} from "node:path";

import {
  pathToFileURL,
} from "node:url";

const projectRoot = process.cwd();

const templatePath = resolve(
  projectRoot,
  "templates/index.html",
);

const defaultLocale = "en";

// Add translation modules here and their generated pages to the Vite inputs.
const locales = {
  en: "src/i18n/en.js",
};

function getNestedValue(
  object,
  path,
) {
  return path
    .split(".")
    .reduce(
      (value, key) => value?.[key],
      object,
    );
}

function renderTemplate(
  template,
  translations,
) {
  return template.replace(
    /\{\{\s*([\w.-]+)\s*\}\}/g,
    (match, key) => {
      const value =
        getNestedValue(
          translations,
          key,
        );

      if (value === undefined) {
        throw new Error(
          `Missing translation: ${key}`,
        );
      }

      return String(value);
    },
  );
}

const template = await readFile(templatePath, "utf8");

for (
  const [locale, translationPath]
  of Object.entries(locales)
) {
  const {
    default: translations,
  } = await import(
    pathToFileURL(
      resolve(projectRoot, translationPath),
    ).href,
  );

  const html =
    renderTemplate(
      template,
      translations,
    );

  const outputFile =
    locale === defaultLocale ? "index.html" : `${locale}/index.html`;
  const outputPath = resolve(projectRoot, outputFile);

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, html, "utf8");

  console.log(`Generated ${outputFile} (${locale})`);
}
