import { PDFDocument } from 'pdf-lib';
import fs from 'fs';
import path from 'path';

async function splitPdf() {
  const publicDir = path.join(process.cwd(), 'public');
  // Check exact filename in public folder. User said "NIMC DOC.pdf"
  const sourcePath = path.join(publicDir, 'NIMC DOC.pdf');
  const outputDir = path.join(publicDir, 'split-pdf');

  if (!fs.existsSync(sourcePath)) {
    console.error('Source PDF not found at:', sourcePath);
    // Listing directory to help debug
    console.log('Contents of public:', fs.readdirSync(publicDir));
    process.exit(1);
  }

  if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
  }

  console.log('Loading PDF... This might take a moment for 300MB.');
  const pdfBytes = fs.readFileSync(sourcePath);
  // load with ignoreEncryption true just in case, though likely not needed if viewing is allowed
  const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
  const pageCount = pdfDoc.getPageCount();

  console.log(`PDF loaded. Total pages: ${pageCount}`);
  console.log('Starting split process...');

  for (let i = 0; i < pageCount; i++) {
    const newPdf = await PDFDocument.create();
    const [page] = await newPdf.copyPages(pdfDoc, [i]);
    newPdf.addPage(page);
    const savedBytes = await newPdf.save();

    // 1-based index for filenames
    const pageNum = i + 1;
    const outputPath = path.join(outputDir, `page-${pageNum}.pdf`);
    fs.writeFileSync(outputPath, savedBytes);

    // Log every 10 pages to avoid spamming
    if (pageNum % 10 === 0 || pageNum === pageCount) {
        console.log(`Saved page ${pageNum}/${pageCount}`);
    }
  }

  const metadata = {
    totalPages: pageCount,
    sourceFile: 'NIMC DOC.pdf',
    generatedAt: new Date().toISOString()
  };

  fs.writeFileSync(path.join(outputDir, 'metadata.json'), JSON.stringify(metadata, null, 2));
  console.log('Splitting complete. Metadata saved.');
}

splitPdf().catch(err => {
    console.error('Error processing PDF:', err);
    process.exit(1);
});
