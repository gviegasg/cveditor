function criarDocumentoDocx(campos, configuracao, labels, fotografia) {
    const {
        AlignmentType, BorderStyle, Document, ImageRun, Packer, Paragraph,
        Table, TableCell, TableLayoutType, TableRow, Tab, TabStopType, TextRun, WidthType
    } = docx;
    const pageWidth = Math.round(210 * 1440 / 25.4);
    const pageHeight = Math.round(297 * 1440 / 25.4);
    const margin = Math.round(configuracao.margem * 1440 / 25.4);
    const width = pageWidth - 2 * margin;
    const leftWidth = Math.round(width / 6);
    const rightWidth = width - leftWidth;
    const font = configuracao.fonte.split(',')[0].replace(/^'|'$/g, '');
    const size = Math.round(configuracao.tamanho * 1.5);
    const blue = '004494';
    const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
    const borders = {
        top: none, bottom: none, left: none, right: none,
        insideHorizontal: none, insideVertical: none
    };
    const cellWidth = value => ({ size: value, type: WidthType.DXA });
    const runs = (text, options = {}) => text.split('\n').map((line, index) =>
        new TextRun({ ...options, text: line, ...(index ? { break: 1 } : {}) }));
    const paragraph = (text, options = {}, properties = {}) => new Paragraph({
        children: runs(text, options),
        spacing: { before: 0, after: 40, line: 324 },
        ...properties
    });
    const table = (rows, widths) => new Table({
        rows,
        width: cellWidth(widths.reduce((sum, part) => sum + part, 0)),
        columnWidths: widths,
        layout: TableLayoutType.FIXED,
        borders,
        margins: { top: 0, bottom: 0, left: 0, right: 0 }
    });
    const cell = (children, cellSize, options = {}) => new TableCell({
        children, width: cellWidth(cellSize),
        margins: { top: 0, bottom: 0, left: 0, right: 0 },
        ...options
    });

    const header = [];
    if (campos.nome) header.push(paragraph(campos.nome, { bold: true, color: blue, size: size * 2 }));
    if (campos.cargo) header.push(paragraph(campos.cargo, { bold: true, size: Math.round(size * 1.2) }));
    for (const [key, label] of [['morada', labels.address], ['email', labels.email], ['telefone', labels.phone]]) {
        if (campos[key]) {
            header.push(new Paragraph({
                children: [new TextRun({ text: `${label} `, bold: true }), ...runs(campos[key])],
                spacing: { before: 0, after: 20, line: 324 }
            }));
        }
    }
    if (!header.length) header.push(paragraph(''));

    const children = [];
    if (fotografia) {
        const ratio = fotografia.width / fotografia.height;
        const target = 80 / 105;
        const crop = ratio > target
            ? { left: (1 - target / ratio) * 50, right: (1 - target / ratio) * 50 }
            : { top: (1 - ratio / target) * 50, bottom: (1 - ratio / target) * 50 };
        const image = new ImageRun({
            type: fotografia.data.startsWith('data:image/png;') ? 'png' : 'jpg',
            data: fotografia.data,
            transformation: { width: 80, height: 105 },
            crop,
            altText: { name: 'CV photo', description: labels.photo, title: labels.photo }
        });
        children.push(table([new TableRow({ children: [
            cell([new Paragraph({ children: [image] })], leftWidth),
            cell(header, rightWidth, { margins: { left: 120, right: 0, top: 0, bottom: 0 } })
        ] })], [leftWidth, rightWidth]));
    } else {
        children.push(...header);
    }
    children.push(new Paragraph({
        spacing: { before: 0, after: 80, line: 100 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: 'E5E7EB' } }
    }));

    const section = (title, content) => {
        const label = paragraph(title.toLocaleUpperCase(configuracao.idioma), { bold: true, color: blue }, {
            alignment: AlignmentType.RIGHT
        });
        children.push(table([new TableRow({ children: [
            cell([label], leftWidth, {
                margins: { top: 0, bottom: 60, left: 0, right: 80 },
                borders: { right: { style: BorderStyle.SINGLE, size: 12, color: blue } }
            }),
            cell(content.length ? content : [paragraph('')], rightWidth, {
                margins: { top: 0, bottom: 60, left: 100, right: 0 }
            })
        ] })], [leftWidth, rightWidth]));
    };

    section(labels.summary, campos.resumo ? [paragraph(campos.resumo)] : []);

    const skillWidths = [Math.floor((rightWidth - 100) / 2), Math.ceil((rightWidth - 100) / 2)];
    const skillValues = [];
    for (let index = 1; Object.hasOwn(campos, `competencia${index}`); index++) {
        if (campos[`competencia${index}`]) skillValues.push(campos[`competencia${index}`]);
    }
    const skills = [];
    for (let index = 0; index < skillValues.length; index += 2) {
        const left = skillValues[index] || '';
        const right = skillValues[index + 1] || '';
        skills.push(new TableRow({ children: [
            cell([paragraph(left)], skillWidths[0]),
            cell([paragraph(right)], skillWidths[1])
        ] }));
    }
    section(labels.skills, skills.length ? [table(skills, skillWidths)] : []);

    const experiences = [];
    for (let index = 1; Object.hasOwn(campos, `experiencia${index}Cargo`); index++) {
        const prefix = `experiencia${index}`;
        const title = campos[`${prefix}Cargo`];
        const dates = campos[`${prefix}Data`];
        const company = campos[`${prefix}Empresa`];
        const details = campos[`${prefix}Detalhes`];
        if (!title && !dates && !company && !details) continue;
        if (title || dates) {
            const titleRuns = runs(title, { bold: true });
            if (dates) {
                if (title) titleRuns.push(new TextRun({ children: [new Tab()] }));
                titleRuns.push(...runs(dates, { bold: true, color: blue }));
            }
            experiences.push(new Paragraph({
                children: titleRuns,
                tabStops: [{ type: TabStopType.RIGHT, position: rightWidth - 160 }],
                spacing: { before: 0, after: 20, line: 324 }
            }));
        }
        if (company) experiences.push(paragraph(company, { bold: true, color: '4B5563' }));
        if (details) experiences.push(paragraph(details));
    }
    section(labels.experience, experiences);
    const education = [];
    for (let index = 1; Object.hasOwn(campos, `educacao${index}`); index++) {
        if (campos[`educacao${index}`]) education.push(paragraph(campos[`educacao${index}`]));
    }
    section(labels.education, education);

    const document = new Document({
        creator: 'CV Editor',
        styles: { default: { document: { run: { font, size } } } },
        sections: [{
            properties: { page: {
                size: { width: pageWidth, height: pageHeight },
                margin: { top: margin, right: margin, bottom: margin, left: margin }
            } },
            children
        }]
    });
    return Packer.toBlob(document);
}
