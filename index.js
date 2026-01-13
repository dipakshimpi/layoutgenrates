const puppeteer = require('puppeteer');
const fs = require('fs-extra');
const hbs = require('handlebars');
const path = require('path');
const QRCode = require('qrcode');
const axios = require('axios');

// Helper to fetch any logo from the web and convert it to Base64
async function getImageBase64(url) {
    try {
        const response = await axios.get(url, { responseType: 'arraybuffer' });
        const buffer = Buffer.from(response.data, 'binary').toString('base64');
        return `data:${response.headers['content-type']};base64,${buffer}`;
    } catch (e) {
        console.error("Logo fetch failed, using empty string");
        return "";
    }
}

async function generateInvoice() {
    try {
        // 1. Get Logo (Using a professional generic organization logo)
        const logoBase64 = await getImageBase64('https://cdn-icons-png.flaticon.com/512/3665/3665923.png');

        // 2. Generate Working QR Code
        const qrContent = "upi://pay?pa=8412906903@hdfcbank&pn=ELECTROSOURCE&am=177.00"; 
        const qrImageBase64 = await QRCode.toDataURL(qrContent, { margin: 1, width: 200 });

        const data = {
            logoBase64: logoBase64,
            qrCodeImage: qrImageBase64,
            billNo: "PI-ESPL-2526JAN0134",
            date: "09/01/2026",
            placeSupply: "Maharashtra (27)",
            billTo: "<b>Miraiyug LLP</b><br>Krishna-kamal Complex, CIDCO<br>Nashik: 422009, Maharashtra<br>GSTIN 27ACEFM3737A1ZI",
            shipTo: "<b>Miraiyug LLP</b><br>Krishna-kamal Complex, CIDCO<br>Nashik: 422009, Maharashtra<br>Contact: 7887803054",
            bankDetails: "<b>ELECTROSOURCE PRIVATE LIMITED</b><br>HDFC Bank - Account: 50200047011371<br>IFSC: HDFC0000064"
        };

        const templatePath = path.join(__dirname, 'templates', 'invoice.hbs');
        const templateHtml = await fs.readFile(templatePath, 'utf8');
        const compiled = hbs.compile(templateHtml)(data);

        const browser = await puppeteer.launch({ headless: "new" });
        const page = await browser.newPage();
        
        await page.setContent(compiled, { waitUntil: 'networkidle0' });

        await page.pdf({
            path: 'Invoice_Perfect_Layout.pdf',
            format: 'A4',
            printBackground: true,
            margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' }
        });

        await browser.close();
        console.log("-----------------------------------------");
        console.log("✅ Success! PDF Created: Invoice_Perfect_Layout.pdf");
        console.log("-----------------------------------------");
    } catch (err) {
        console.error("Error generating PDF:", err);
    }
}

generateInvoice();