async function criarDocumentoPdf(campos, configuracao, labels, fotografia) {
    const {
        PDFDocument, PDFName, PDFString, StandardFonts, rgb,
        pushGraphicsState, popGraphicsState, rectangle, clip, endPath
    } = PDFLib;

    const MM_TO_PT = 72 / 25.4;
    const PX_TO_PT = 0.75;
    const PAGE_WIDTH = 210 * MM_TO_PT;
    const PAGE_HEIGHT = 297 * MM_TO_PT;
    const margin = configuracao.margem * MM_TO_PT;
    const contentWidth = PAGE_WIDTH - 2 * margin;
    const baseSize = configuracao.tamanho * PX_TO_PT;
    const lineHeightRatio = 1.35;

    const BLUE = rgb(0, 68 / 255, 148 / 255);
    const GRAY_800 = rgb(31 / 255, 41 / 255, 55 / 255);
    const GRAY_700 = rgb(55 / 255, 65 / 255, 81 / 255);
    const GRAY_600 = rgb(75 / 255, 85 / 255, 99 / 255);
    const GRAY_200 = rgb(229 / 255, 231 / 255, 235 / 255);
    const GRAY_100 = rgb(243 / 255, 244 / 255, 246 / 255);

    const pdfDoc = await PDFDocument.create();
    pdfDoc.setCreator('CV Editor');
    pdfDoc.setProducer('CV Editor');
    if (campos.nome) {
        pdfDoc.setTitle(`CV - ${campos.nome}`);
        pdfDoc.setAuthor(campos.nome);
    } else {
        pdfDoc.setTitle('CV');
    }
    if (campos.cargo) pdfDoc.setSubject(campos.cargo);

    const isSerif = /Georgia|Times New Roman/i.test(configuracao.fonte);
    const fontRegular = await pdfDoc.embedFont(isSerif ? StandardFonts.TimesRoman : StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(isSerif ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold);

    const charCache = new Map();
    const fallbackMap = {
        '\u00A0': ' ', '\u2007': ' ', '\u202F': ' ', '\u200B': '', '\uFEFF': '',
        '\u25CF': '\u2022', '\u25AA': '\u2022', '\u25AB': '\u2022', '\u25E6': '\u2022',
        '\u2023': '\u2022', '\u25B8': '\u2022', '\u25BA': '\u2022', '\u25C6': '\u2022', '\u25C7': '\u2022',
        '\u2713': '*', '\u2714': '*', '\u2605': '*', '\u2606': '*',
        '\u2010': '-', '\u2011': '-', '\u2012': '-', '\u2212': '-',
        '\u2192': '->', '\u2190': '<-', '\u2194': '<->', '\u2264': '<=', '\u2265': '>=',
        '\u2248': '~=', '\u2260': '!=',
        '\t': '    '
    };

    function sanitize(text, font = fontRegular) {
        if (!text) return '';
        const normalized = String(text).normalize('NFC').replace(/\r\n?/g, '\n');
        let result = '';
        for (const ch of normalized) {
            if (ch === '\n') {
                result += ch;
                continue;
            }
            const mapped = Object.hasOwn(fallbackMap, ch) ? fallbackMap[ch] : ch;
            for (const sub of mapped) {
                let safe = charCache.get(sub);
                if (safe === undefined) {
                    try {
                        font.encodeText(sub);
                        safe = sub;
                    } catch {
                        const stripped = sub.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
                        try {
                            if (stripped) {
                                font.encodeText(stripped);
                                safe = stripped;
                            } else {
                                safe = '';
                            }
                        } catch {
                            safe = '';
                        }
                    }
                    charCache.set(sub, safe);
                }
                result += safe;
            }
        }
        return result;
    }

    function measure(text, font, size) {
        return text ? font.widthOfTextAtSize(text, size) : 0;
    }

    function wrapText(text, font, size, maxWidth) {
        const clean = sanitize(text, font);
        if (!clean) return [];
        const lines = [];
        for (const rawLine of clean.split('\n')) {
            if (!rawLine) {
                lines.push('');
                continue;
            }
            const words = rawLine.split(/\s+/);
            let current = '';
            for (const word of words) {
                if (!word) continue;
                const candidate = current ? `${current} ${word}` : word;
                if (measure(candidate, font, size) <= maxWidth) {
                    current = candidate;
                } else {
                    if (current) lines.push(current);
                    if (measure(word, font, size) <= maxWidth) {
                        current = word;
                    } else {
                        let chunk = '';
                        for (const ch of word) {
                            if (measure(chunk + ch, font, size) > maxWidth && chunk) {
                                lines.push(chunk);
                                chunk = ch;
                            } else {
                                chunk += ch;
                            }
                        }
                        current = chunk;
                    }
                }
            }
            if (current) lines.push(current);
        }
        return lines;
    }

    function addLinkAnnotation(page, rect, uri) {
        if (!uri) return;
        const linkAnnot = pdfDoc.context.obj({
            Type: 'Annot',
            Subtype: 'Link',
            Rect: rect,
            Border: [0, 0, 0],
            A: {
                Type: 'Action',
                S: 'URI',
                URI: PDFString.of(uri)
            }
        });
        const linkRef = pdfDoc.context.register(linkAnnot);
        const existing = page.node.lookup(PDFName.of('Annots'));
        if (existing && typeof existing.push === 'function') {
            existing.push(linkRef);
        } else {
            page.node.set(PDFName.of('Annots'), pdfDoc.context.obj([linkRef]));
        }
    }

    const URL_PATTERN = /(?:https?:\/\/|www\.)[^\s,;<>()[\]]+/gi;
    const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

    function annotateInlineLinks(page, line, x, baselineY, font, size) {
        if (!line) return;
        for (const match of line.matchAll(URL_PATTERN)) {
            const raw = match[0].replace(/[.)]+$/, '');
            const uri = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
            const startX = x + measure(line.slice(0, match.index), font, size);
            const width = measure(raw, font, size);
            addLinkAnnotation(page, [startX, baselineY - size * 0.2, startX + width, baselineY + size], uri);
        }
        for (const match of line.matchAll(EMAIL_PATTERN)) {
            const addr = match[0];
            const startX = x + measure(line.slice(0, match.index), font, size);
            const width = measure(addr, font, size);
            addLinkAnnotation(page, [startX, baselineY - size * 0.2, startX + width, baselineY + size], `mailto:${addr}`);
        }
    }

    let page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    let cursorY = PAGE_HEIGHT - margin;
    const topY = PAGE_HEIGHT - margin;
    const bottomY = margin;

    const leftColWidth = contentWidth * (2 / 12) - 4;
    const borderX = margin + leftColWidth + 4;
    const rightColX = borderX + 8;
    const rightColWidth = PAGE_WIDTH - margin - rightColX;

    function newPage() {
        page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
        cursorY = topY;
    }

    function ensureSpace(needed) {
        if (cursorY - needed < bottomY && cursorY < topY - 1) {
            newPage();
            return true;
        }
        return false;
    }

    function drawTextLine(targetPage, text, x, topLineY, font, size, color, options = {}) {
        const baselineY = topLineY - size * 0.85;
        if (text) {
            targetPage.drawText(text, { x, y: baselineY, font, size, color });
            if (options.linkUri) {
                const width = measure(text, font, size);
                addLinkAnnotation(targetPage, [x, baselineY - size * 0.2, x + width, baselineY + size], options.linkUri);
            } else if (options.detectLinks !== false) {
                annotateInlineLinks(targetPage, text, x, baselineY, font, size);
            }
        }
        return topLineY - size * (options.lineHeight || lineHeightRatio);
    }

    function base64ToUint8Array(dataUrl) {
        const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        return bytes;
    }

    // --- Header (Photo + Personal Data) ---
    let headerX = margin;
    let headerWidth = contentWidth;
    let photoBottomY = cursorY;

    if (fotografia && fotografia.data) {
        const photoW = Math.min(80 * PX_TO_PT, leftColWidth + 4);
        const photoH = photoW * (105 / 80);
        const photoX = margin;
        const photoY = cursorY - photoH;
        const imgBytes = base64ToUint8Array(fotografia.data);
        const embedded = fotografia.data.startsWith('data:image/png;')
            ? await pdfDoc.embedPng(imgBytes)
            : await pdfDoc.embedJpg(imgBytes);
        const imgRatio = embedded.width / embedded.height;
        const boxRatio = photoW / photoH;
        let drawW = photoW;
        let drawH = photoH;
        let drawX = photoX;
        let drawY = photoY;
        if (imgRatio > boxRatio) {
            drawW = photoH * imgRatio;
            drawX = photoX - (drawW - photoW) / 2;
        } else {
            drawH = photoW / imgRatio;
            drawY = photoY - (drawH - photoH) / 2;
        }
        page.pushOperators(
            pushGraphicsState(),
            rectangle(photoX, photoY, photoW, photoH),
            clip(),
            endPath()
        );
        page.drawImage(embedded, { x: drawX, y: drawY, width: drawW, height: drawH });
        page.pushOperators(popGraphicsState());
        photoBottomY = photoY;
        headerX = rightColX;
        headerWidth = rightColWidth;
    }

    let headerY = cursorY;
    const nomeSize = baseSize * 2;
    const cargoSize = baseSize * 1.2;
    const contactSize = baseSize * 1.05;

    if (campos.nome) {
        for (const line of wrapText(campos.nome, fontBold, nomeSize, headerWidth)) {
            headerY = drawTextLine(page, line, headerX, headerY, fontBold, nomeSize, BLUE, { lineHeight: 1.2, detectLinks: false });
        }
        headerY -= 2;
    }
    if (campos.cargo) {
        for (const line of wrapText(campos.cargo, fontBold, cargoSize, headerWidth)) {
            headerY = drawTextLine(page, line, headerX, headerY, fontBold, cargoSize, GRAY_800, { lineHeight: 1.25 });
        }
        headerY -= 3;
    }

    const contacts = [
        ['morada', labels.address, null],
        ['email', labels.email, 'mailto'],
        ['telefone', labels.phone, 'tel']
    ].filter(([key]) => campos[key]);

    if (contacts.length) {
        const contactColGap = 10;
        const contactColW = (headerWidth - contactColGap) / 2;
        for (let i = 0; i < contacts.length; i += 2) {
            const pair = contacts.slice(i, i + 2);
            let rowBottomY = headerY;
            pair.forEach(([key, label, linkType], colIdx) => {
                const colX = headerX + colIdx * (contactColW + contactColGap);
                const labelText = sanitize(`${label} `, fontBold);
                const labelW = measure(labelText, fontBold, contactSize);
                const valText = sanitize(campos[key], fontRegular);
                let linkUri = null;
                if (linkType === 'mailto' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valText.trim())) {
                    linkUri = `mailto:${valText.trim()}`;
                } else if (linkType === 'tel' && valText.replace(/\D/g, '').length >= 6) {
                    linkUri = `tel:${valText.replace(/[^\d+]/g, '')}`;
                }
                const firstLineAvail = Math.max(contactColW - labelW, 20);
                const valueLines = wrapText(valText, fontRegular, contactSize, firstLineAvail);
                let y = headerY;
                const baseline0 = y - contactSize * 0.85;
                page.drawText(labelText, { x: colX, y: baseline0, font: fontBold, size: contactSize, color: GRAY_700 });
                if (valueLines.length) {
                    const firstVal = valueLines[0];
                    page.drawText(firstVal, { x: colX + labelW, y: baseline0, font: fontRegular, size: contactSize, color: GRAY_700 });
                    if (linkUri) {
                        const vw = measure(firstVal, fontRegular, contactSize);
                        addLinkAnnotation(page, [colX + labelW, baseline0 - contactSize * 0.2, colX + labelW + vw, baseline0 + contactSize], linkUri);
                    } else {
                        annotateInlineLinks(page, firstVal, colX + labelW, baseline0, fontRegular, contactSize);
                    }
                    y -= contactSize * lineHeightRatio;
                    for (let l = 1; l < valueLines.length; l++) {
                        y = drawTextLine(page, valueLines[l], colX, y, fontRegular, contactSize, GRAY_700, { linkUri });
                    }
                } else {
                    y -= contactSize * lineHeightRatio;
                }
                if (y < rowBottomY) rowBottomY = y;
            });
            headerY = rowBottomY - 1;
        }
    }

    cursorY = Math.min(headerY, photoBottomY) - 6;
    page.drawLine({
        start: { x: margin, y: cursorY },
        end: { x: PAGE_WIDTH - margin, y: cursorY },
        thickness: 0.75,
        color: GRAY_200
    });
    cursorY -= 8;

    // --- Section Helper ---
    const sectionTitleSize = baseSize;
    const bodySize = baseSize;
    const itemTitleSize = baseSize * 1.05;
    const detailSize = baseSize * 0.95;
    const dateSize = baseSize * 0.9;

    function drawSectionHeaderOnCurrentPage(title, startY) {
        const upper = sanitize(title.toLocaleUpperCase(configuracao.idioma), fontBold);
        const titleLines = wrapText(upper, fontBold, sectionTitleSize, leftColWidth);
        let ty = startY - 1;
        for (const line of titleLines) {
            const lw = measure(line, fontBold, sectionTitleSize);
            const tx = margin + leftColWidth - lw;
            ty = drawTextLine(page, line, tx, ty, fontBold, sectionTitleSize, BLUE, { lineHeight: 1.25, detectLinks: false });
        }
        return ty;
    }

    function drawSectionBorder(targetPage, startY, endY) {
        const top = startY;
        const bottom = Math.min(endY, startY - sectionTitleSize * 1.25);
        targetPage.drawLine({
            start: { x: borderX, y: top },
            end: { x: borderX, y: bottom },
            thickness: 1.5,
            color: BLUE
        });
    }

    function renderSection(title, blocks) {
        if (!blocks.length) return;
        const minFirstHeight = Math.min(blocks[0].estimateHeight(), topY - bottomY);
        const titleHeight = wrapText(sanitize(title.toLocaleUpperCase(configuracao.idioma), fontBold), fontBold, sectionTitleSize, leftColWidth).length * sectionTitleSize * 1.25;
        ensureSpace(Math.max(minFirstHeight, titleHeight));

        let segmentStartPage = page;
        let segmentStartY = cursorY;
        let labelBottomY = drawSectionHeaderOnCurrentPage(title, segmentStartY);

        for (let i = 0; i < blocks.length; i++) {
            const block = blocks[i];
            const est = block.estimateHeight();
            if (i > 0 && cursorY - est < bottomY && cursorY < topY - 1) {
                const segEnd = Math.min(cursorY, segmentStartPage === page ? labelBottomY : cursorY);
                drawSectionBorder(segmentStartPage, segmentStartY, segEnd);
                newPage();
                segmentStartPage = page;
                segmentStartY = cursorY;
                labelBottomY = cursorY;
            }
            block.draw(() => {
                const segEnd = Math.min(cursorY, segmentStartPage === page ? labelBottomY : cursorY);
                drawSectionBorder(segmentStartPage, segmentStartY, segEnd);
                newPage();
                segmentStartPage = page;
                segmentStartY = cursorY;
                labelBottomY = cursorY;
            });
        }

        const finalEnd = Math.min(cursorY, labelBottomY);
        drawSectionBorder(segmentStartPage, segmentStartY, finalEnd);
        cursorY = finalEnd - 8;
    }

    // --- 1. Summary ---
    if (campos.resumo) {
        const summaryLines = wrapText(campos.resumo, fontRegular, bodySize, rightColWidth);
        const summaryBlocks = summaryLines.map(line => ({
            estimateHeight: () => bodySize * lineHeightRatio,
            draw(onPageBreak) {
                if (cursorY - bodySize * lineHeightRatio < bottomY && cursorY < topY - 1) onPageBreak();
                cursorY = drawTextLine(page, line, rightColX, cursorY, fontRegular, bodySize, GRAY_700);
            }
        }));
        renderSection(labels.summary, summaryBlocks);
    }

    // --- 2. Skills (Dynamic 1..N in 2 columns) ---
    const skillValues = [];
    for (let i = 1; Object.hasOwn(campos, `competencia${i}`); i++) {
        const val = campos[`competencia${i}`];
        if (val) skillValues.push(val);
    }
    if (skillValues.length) {
        const skillGap = 10;
        const skillColW = (rightColWidth - skillGap) / 2;
        const skillBlocks = [];
        for (let i = 0; i < skillValues.length; i += 2) {
            const leftLines = wrapText(skillValues[i], fontRegular, bodySize, skillColW);
            const rightLines = skillValues[i + 1] ? wrapText(skillValues[i + 1], fontRegular, bodySize, skillColW) : [];
            const rowLines = Math.max(leftLines.length, rightLines.length, 1);
            const rowH = rowLines * bodySize * 1.25 + 2;
            skillBlocks.push({
                estimateHeight: () => rowH,
                draw(onPageBreak) {
                    if (cursorY - rowH < bottomY && cursorY < topY - 1) onPageBreak();
                    const rowStart = cursorY;
                    let ly = rowStart;
                    for (const line of leftLines) {
                        ly = drawTextLine(page, line, rightColX, ly, fontRegular, bodySize, GRAY_700, { lineHeight: 1.25 });
                    }
                    let ry = rowStart;
                    for (const line of rightLines) {
                        ry = drawTextLine(page, line, rightColX + skillColW + skillGap, ry, fontRegular, bodySize, GRAY_700, { lineHeight: 1.25 });
                    }
                    cursorY = Math.min(ly, ry) - 2;
                }
            });
        }
        renderSection(labels.skills, skillBlocks);
    }

    // --- 3. Experience ---
    const expBlocks = [];
    for (let i = 1; Object.hasOwn(campos, `experiencia${i}Cargo`); i++) {
        const prefix = `experiencia${i}`;
        const cargo = campos[`${prefix}Cargo`];
        const data = campos[`${prefix}Data`];
        const empresa = campos[`${prefix}Empresa`];
        const detalhes = campos[`${prefix}Detalhes`];
        if (!cargo && !data && !empresa && !detalhes) continue;

        const cleanDate = sanitize(data, fontBold);
        const dateW = cleanDate ? measure(cleanDate, fontBold, dateSize) : 0;
        const cargoMaxW = dateW ? Math.max(rightColWidth - dateW - 8, rightColWidth * 0.5) : rightColWidth;
        const cargoLines = cargo ? wrapText(cargo, fontBold, itemTitleSize, cargoMaxW) : [];
        const empresaLines = empresa ? wrapText(empresa, fontBold, bodySize, rightColWidth) : [];
        const detalheLines = detalhes ? wrapText(detalhes, fontRegular, detailSize, rightColWidth) : [];

        const headerH = Math.max(cargoLines.length * itemTitleSize * 1.25, cleanDate ? dateSize * 1.25 : 0);
        const empresaH = empresaLines.length ? empresaLines.length * bodySize * 1.25 + 2 : 0;
        const detalhesH = detalheLines.length * detailSize * 1.3;
        const totalH = headerH + empresaH + detalhesH + 5;

        expBlocks.push({
            estimateHeight: () => totalH,
            draw(onPageBreak) {
                const maxPageUsable = topY - bottomY;
                if (totalH <= maxPageUsable && cursorY - totalH < bottomY && cursorY < topY - 1) {
                    onPageBreak();
                } else if (cursorY - (headerH + empresaH + detailSize * 1.3) < bottomY && cursorY < topY - 1) {
                    onPageBreak();
                }

                const titleTop = cursorY;
                let ty = titleTop;
                for (const line of cargoLines) {
                    ty = drawTextLine(page, line, rightColX, ty, fontBold, itemTitleSize, GRAY_800, { lineHeight: 1.25 });
                }
                if (cleanDate) {
                    const dx = PAGE_WIDTH - margin - dateW;
                    const dy = drawTextLine(page, cleanDate, dx, titleTop, fontBold, dateSize, BLUE, { lineHeight: 1.25, detectLinks: false });
                    if (!cargoLines.length) ty = dy;
                }
                cursorY = ty;

                if (empresaLines.length) {
                    for (const line of empresaLines) {
                        cursorY = drawTextLine(page, line, rightColX, cursorY, fontBold, bodySize, GRAY_600, { lineHeight: 1.25 });
                    }
                    page.drawLine({
                        start: { x: rightColX, y: cursorY + 1 },
                        end: { x: PAGE_WIDTH - margin, y: cursorY + 1 },
                        thickness: 0.5,
                        color: GRAY_100
                    });
                    cursorY -= 2;
                }

                for (const line of detalheLines) {
                    if (cursorY - detailSize * 1.3 < bottomY && cursorY < topY - 1) onPageBreak();
                    cursorY = drawTextLine(page, line, rightColX, cursorY, fontRegular, detailSize, GRAY_700, { lineHeight: 1.3 });
                }
                cursorY -= 5;
            }
        });
    }
    renderSection(labels.experience, expBlocks);

    // --- 4. Education ---
    const eduBlocks = [];
    for (let i = 1; Object.hasOwn(campos, `educacao${i}`); i++) {
        const val = campos[`educacao${i}`];
        if (!val) continue;
        const lines = wrapText(val, fontRegular, bodySize, rightColWidth);
        const itemH = lines.length * bodySize * 1.3 + 2;
        eduBlocks.push({
            estimateHeight: () => itemH,
            draw(onPageBreak) {
                if (cursorY - itemH < bottomY && cursorY < topY - 1) onPageBreak();
                for (const line of lines) {
                    cursorY = drawTextLine(page, line, rightColX, cursorY, fontRegular, bodySize, GRAY_700, { lineHeight: 1.3 });
                }
                cursorY -= 2;
            }
        });
    }
    renderSection(labels.education, eduBlocks);

    const bytes = await pdfDoc.save();
    const blob = new Blob([bytes], { type: 'application/pdf' });
    blob.pageCount = pdfDoc.getPageCount();
    return blob;
}
