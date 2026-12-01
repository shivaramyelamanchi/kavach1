const puppeteer = require("puppeteer");

async function generatePdf(html) {
  if (typeof html !== "string" || !html.trim()) {
    throw new TypeError("HTML content is required to generate a PDF");
  }

  let browser;

  try {
    browser = await puppeteer.launch({ headless: "shell" });
    const page = await browser.newPage();

    await page.setContent(html, { waitUntil: "load" });
    await page.emulateMediaType("print");

    const pdf = await page.pdf({
      format: "A4",
      margin: {
        top: "12mm",
        right: "12mm",
        bottom: "12mm",
        left: "12mm",
      },
      printBackground: true,
    });

    return Buffer.from(pdf);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

module.exports = generatePdf;
