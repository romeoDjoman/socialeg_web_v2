import PDFDocument from 'pdfkit';
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import type { LegalAnalysis, LegalCode, LegalDocument, LegalMagazine } from '../types/legal';

function collectPdfBuffer(buildFn: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 56, bottom: 56, left: 54, right: 54 },
      bufferPages: true,
    });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    try {
      buildFn(doc);
      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

function addInstitutionalHeader(doc: PDFKit.PDFDocument, subtitle: string, title: string, metaLines: string[]) {
  doc
    .font('Helvetica-Bold')
    .fontSize(9)
    .fillColor('#2A4DD0')
    .text('SOCIALEG — BIBLIOTHÈQUE DU DROIT SOCIAL IVOIRIEN', { align: 'left' });
  doc.moveDown(0.3);
  doc.font('Helvetica-Bold').fontSize(18).fillColor('#0F172A').text(title);
  doc.moveDown(0.3);
  doc.font('Helvetica').fontSize(10.5).fillColor('#475569').text(subtitle);
  doc.moveDown(0.7);
  doc
    .moveTo(54, doc.y)
    .lineTo(541, doc.y)
    .strokeColor('#CBD5E1')
    .lineWidth(0.8)
    .stroke();
  doc.moveDown(0.7);
  for (const line of metaLines) {
    doc.font('Helvetica').fontSize(9.5).fillColor('#334155').text(line);
  }
  doc.moveDown(0.8);
  doc
    .font('Helvetica-Oblique')
    .fontSize(8.5)
    .fillColor('#64748B')
    .text(
      'Avertissement légal : Document consolidé et mis en forme par Socialeg. Seule la publication au Journal officiel de la République de Côte d’Ivoire (JORCI) fait foi.'
    );
  doc.moveDown(1.1);
}

function addPageFooters(doc: PDFKit.PDFDocument) {
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i += 1) {
    doc.switchToPage(i);
    doc
      .font('Helvetica')
      .fontSize(8)
      .fillColor('#64748B')
      .text(
        `Socialeg Pro · Export officiel généré le ${new Date().toLocaleDateString('fr-FR')} · Page ${i + 1} / ${range.count}`,
        54,
        doc.page.height - 38,
        { align: 'center', width: doc.page.width - 108 }
      );
  }
}

export async function generateCodePdfBuffer(code: LegalCode): Promise<Buffer> {
  return collectPdfBuffer((doc) => {
    addInstitutionalHeader(doc, code.officialTitle, code.title, [
      `Référence : ${code.reference}`,
      `Autorité : ${code.issuingAuthority}`,
      `Source officielle : ${code.officialSource} (${code.sourceReference})`,
      `Date d'entrée en vigueur : ${code.effectiveDate} · Articles indexés : ${code.articles.length}`,
    ]);

    for (const article of code.articles) {
      if (doc.y > doc.page.height - 140) doc.addPage();
      const heading = article.title ? `${article.number} — ${article.title}` : article.number;
      doc.font('Helvetica-Bold').fontSize(11).fillColor('#0F172A').text(heading);
      if (article.hierarchyPath.length > 0) {
        doc
          .font('Helvetica-Oblique')
          .fontSize(8.5)
          .fillColor('#64748B')
          .text(article.hierarchyPath.join(' › '));
      }
      doc.moveDown(0.25);
      const currentVersion = article.versions[0];
      if (currentVersion && currentVersion.content.length > 0) {
        for (const para of currentVersion.content) {
          doc.font('Helvetica').fontSize(9.8).fillColor('#1E293B').text(para, { align: 'justify', lineGap: 2 });
          doc.moveDown(0.3);
        }
      }
      doc.moveDown(0.5);
    }

    addPageFooters(doc);
  });
}

export async function generateCodeDocxBuffer(code: LegalCode): Promise<Buffer> {
  const children: Paragraph[] = [
    new Paragraph({
      text: 'SOCIALEG — BIBLIOTHÈQUE DU DROIT SOCIAL IVOIRIEN',
      heading: HeadingLevel.HEADING_4,
    }),
    new Paragraph({
      text: code.title,
      heading: HeadingLevel.TITLE,
    }),
    new Paragraph({
      children: [new TextRun({ text: code.officialTitle, italics: true })],
    }),
    new Paragraph({
      text: `Référence : ${code.reference} | Source : ${code.officialSource} (${code.sourceReference}) | En vigueur : ${code.effectiveDate}`,
    }),
    new Paragraph({
      children: [
        new TextRun({
          text: 'Seule la publication au Journal officiel de la République de Côte d’Ivoire (JORCI) fait foi.',
          italics: true,
        }),
      ],
    }),
    new Paragraph({ text: '' }),
  ];

  for (const article of code.articles) {
    children.push(
      new Paragraph({
        text: article.title ? `${article.number} — ${article.title}` : article.number,
        heading: HeadingLevel.HEADING_2,
      })
    );
    if (article.hierarchyPath.length > 0) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: article.hierarchyPath.join(' › '), italics: true, size: 18 })],
        })
      );
    }
    const currentVersion = article.versions[0];
    if (currentVersion) {
      for (const para of currentVersion.content) {
        children.push(new Paragraph({ text: para }));
      }
    }
    children.push(new Paragraph({ text: '' }));
  }

  const wordDoc = new Document({
    sections: [{ children }],
  });
  return Packer.toBuffer(wordDoc);
}

export async function generateDocumentPdfBuffer(legalDoc: LegalDocument): Promise<Buffer> {
  return collectPdfBuffer((doc) => {
    addInstitutionalHeader(doc, legalDoc.officialTitle, legalDoc.title, [
      `Référence : ${legalDoc.reference} · Catégorie : ${legalDoc.category}`,
      `Autorité : ${legalDoc.issuingAuthority}`,
      `Publication : ${legalDoc.publicationDate} · En vigueur : ${legalDoc.effectiveDate}`,
      `Source : ${legalDoc.officialSource} (${legalDoc.sourceReference})`,
    ]);

    if (legalDoc.summary) {
      doc.font('Helvetica-Bold').fontSize(11).fillColor('#0F172A').text('Résumé officiel');
      doc.moveDown(0.2);
      doc.font('Helvetica').fontSize(10).fillColor('#1E293B').text(legalDoc.summary, { align: 'justify' });
      doc.moveDown(0.8);
    }

    const latestVersion = legalDoc.versions[0];
    if (latestVersion) {
      for (const sec of latestVersion.sections) {
        if (doc.y > doc.page.height - 120) doc.addPage();
        doc.font('Helvetica-Bold').fontSize(11.5).fillColor('#0F172A').text(sec.heading);
        doc.moveDown(0.25);
        for (const p of sec.paragraphs) {
          doc.font('Helvetica').fontSize(10).fillColor('#1E293B').text(p, { align: 'justify', lineGap: 2 });
          doc.moveDown(0.35);
        }
        doc.moveDown(0.45);
      }
    }

    addPageFooters(doc);
  });
}

export async function generateDocumentDocxBuffer(legalDoc: LegalDocument): Promise<Buffer> {
  const children: Paragraph[] = [
    new Paragraph({
      text: 'SOCIALEG — BIBLIOTHÈQUE DU DROIT SOCIAL IVOIRIEN',
      heading: HeadingLevel.HEADING_4,
    }),
    new Paragraph({ text: legalDoc.title, heading: HeadingLevel.TITLE }),
    new Paragraph({ children: [new TextRun({ text: legalDoc.officialTitle, italics: true })] }),
    new Paragraph({
      text: `Référence : ${legalDoc.reference} | Autorité : ${legalDoc.issuingAuthority} | Source : ${legalDoc.officialSource}`,
    }),
    new Paragraph({ text: '' }),
  ];

  if (legalDoc.summary) {
    children.push(new Paragraph({ text: 'Résumé', heading: HeadingLevel.HEADING_2 }));
    children.push(new Paragraph({ text: legalDoc.summary }));
    children.push(new Paragraph({ text: '' }));
  }

  const latestVersion = legalDoc.versions[0];
  if (latestVersion) {
    for (const sec of latestVersion.sections) {
      children.push(new Paragraph({ text: sec.heading, heading: HeadingLevel.HEADING_2 }));
      for (const p of sec.paragraphs) {
        children.push(new Paragraph({ text: p }));
      }
      children.push(new Paragraph({ text: '' }));
    }
  }

  const wordDoc = new Document({ sections: [{ children }] });
  return Packer.toBuffer(wordDoc);
}

export async function generateMagazinePdfBuffer(
  magazine: LegalMagazine,
  featuredAnalyses: LegalAnalysis[]
): Promise<Buffer> {
  return collectPdfBuffer((doc) => {
    // Cover Page
    doc.rect(0, 0, doc.page.width, 190).fill('#0F172A');
    doc
      .font('Helvetica-Bold')
      .fontSize(10)
      .fillColor('#93C5FD')
      .text('SOCIALEG ÉDITIONS — REVUE JURIDIQUE & SOCIALE DE CÔTE D’IVOIRE', 54, 52);
    doc
      .font('Helvetica-Bold')
      .fontSize(24)
      .fillColor('#FFFFFF')
      .text(magazine.title, 54, 80, { width: doc.page.width - 108 });
    doc
      .font('Helvetica')
      .fontSize(11)
      .fillColor('#CBD5E1')
      .text(`${magazine.issueNumber} · Parution : ${magazine.publishedDate}`, 54, 148);

    doc.y = 225;
    doc.font('Helvetica-Bold').fontSize(13).fillColor('#0F172A').text('Éditorial & Présentation du numéro');
    doc.moveDown(0.5);
    doc.font('Helvetica').fontSize(10.5).fillColor('#1E293B').text(magazine.description, {
      align: 'justify',
      lineGap: 3,
    });
    doc.moveDown(1.2);

    doc.font('Helvetica-Bold').fontSize(12).fillColor('#0F172A').text('Sommaire des dossiers doctrinaux inclus');
    doc.moveDown(0.5);
    featuredAnalyses.forEach((a, idx) => {
      doc
        .font('Helvetica-Bold')
        .fontSize(10)
        .fillColor('#2A4DD0')
        .text(`${idx + 1}. ${a.title}`);
      doc.font('Helvetica').fontSize(9.2).fillColor('#475569').text(a.excerpt);
      doc.moveDown(0.5);
    });

    for (const analysis of featuredAnalyses) {
      doc.addPage();
      doc
        .font('Helvetica-Bold')
        .fontSize(9)
        .fillColor('#2A4DD0')
        .text(`${magazine.title.toUpperCase()} · ${magazine.issueNumber}`);
      doc.moveDown(0.4);
      doc.font('Helvetica-Bold').fontSize(15).fillColor('#0F172A').text(analysis.title);
      doc
        .font('Helvetica-Oblique')
        .fontSize(9)
        .fillColor('#64748B')
        .text(`Publié le ${analysis.publishedAt} · Temps de lecture estimé : ${analysis.readingTimeMinutes} min`);
      doc.moveDown(0.8);

      const blocks = analysis.content
        .split(/\n{2,}/)
        .map((b) => b.trim())
        .filter(Boolean);
      for (const block of blocks) {
        if (doc.y > doc.page.height - 100) doc.addPage();
        const isHeading = block.startsWith('#');
        const cleanText = block.replace(/^#+\s*/, '').replace(/\*\*/g, '');
        if (isHeading) {
          doc.moveDown(0.3);
          doc.font('Helvetica-Bold').fontSize(11.5).fillColor('#0F172A').text(cleanText);
          doc.moveDown(0.25);
        } else {
          doc.font('Helvetica').fontSize(10).fillColor('#1E293B').text(cleanText, { align: 'justify', lineGap: 2.5 });
          doc.moveDown(0.45);
        }
      }
    }

    addPageFooters(doc);
  });
}
