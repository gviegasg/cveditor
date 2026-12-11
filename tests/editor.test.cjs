const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const zlib = require('node:zlib');
const JSZip = require('jszip');
const mammothContext = vm.createContext({ TextDecoder, Uint8Array, ArrayBuffer, setTimeout, clearTimeout, console });
mammothContext.self = mammothContext;
vm.runInContext(fs.readFileSync(path.join(__dirname, '../vendor/mammoth.browser.js'), 'utf8'), mammothContext);
const mammoth = mammothContext.mammoth;
const pdfLibBundle = fs.readFileSync(path.join(__dirname, '../vendor/pdf-lib.browser.js'), 'utf8');
const PDFLib = require('pdf-lib');

const script = fs.readFileSync(path.join(__dirname, '../editor.js'), 'utf8');
const interfaceScript = fs.readFileSync(path.join(__dirname, '../interface.js'), 'utf8');
const docxScript = fs.readFileSync(path.join(__dirname, '../docx-export.js'), 'utf8');
const pdfScript = fs.readFileSync(path.join(__dirname, '../pdf-export.js'), 'utf8');
const storageScript = fs.readFileSync(path.join(__dirname, '../storage.js'), 'utf8');
const cvImportScript = fs.readFileSync(path.join(__dirname, '../cv-import.js'), 'utf8');

function createMockIndexedDB(backing = new Map()) {
    function getDbMap(name) {
        if (!backing.has(name)) backing.set(name, new Map());
        return backing.get(name);
    }
    return {
        open(name) {
            const req = { result: null, error: null, onupgradeneeded: null, onsuccess: null, onerror: null, onblocked: null };
            queueMicrotask(() => {
                const stores = getDbMap(name);
                const db = {
                    objectStoreNames: {
                        contains: storeName => stores.has(storeName)
                    },
                    createObjectStore(storeName, { keyPath }) {
                        if (!stores.has(storeName)) stores.set(storeName, { keyPath, data: new Map() });
                    },
                    close() {},
                    transaction(storeNames) {
                        const tx = { oncomplete: null, onerror: null, onabort: null };
                        const finish = () => queueMicrotask(() => { if (tx.oncomplete) tx.oncomplete(); });
                        tx.objectStore = storeName => {
                            const entry = stores.get(storeName);
                            const makeReq = fn => {
                                const r = { result: undefined, error: null, onsuccess: null, onerror: null };
                                queueMicrotask(() => {
                                    try {
                                        r.result = fn();
                                        if (r.onsuccess) r.onsuccess({ target: r });
                                        finish();
                                    } catch (err) {
                                        r.error = err;
                                        if (r.onerror) r.onerror({ target: r });
                                        if (tx.onerror) tx.onerror({ target: tx });
                                    }
                                });
                                return r;
                            };
                            return {
                                get: key => makeReq(() => {
                                    const val = entry.data.get(key);
                                    return val === undefined ? undefined : structuredClone(val);
                                }),
                                put: obj => makeReq(() => {
                                    entry.data.set(obj[entry.keyPath], structuredClone(obj));
                                    return obj[entry.keyPath];
                                }),
                                delete: key => makeReq(() => {
                                    entry.data.delete(key);
                                }),
                                getAll: () => makeReq(() => [...entry.data.values()].map(v => structuredClone(v))),
                                clear: () => makeReq(() => { entry.data.clear(); })
                            };
                        };
                        return tx;
                    }
                };
                req.result = db;
                if (req.onupgradeneeded) req.onupgradeneeded({ target: req });
                if (req.onsuccess) req.onsuccess({ target: req });
            });
            return req;
        }
    };
}

function element() {
    let text = '';
    return {
        value: '', hidden: false, checked: false, disabled: false, dataset: {}, attributes: {}, children: [],
        get textContent() { return text; },
        set textContent(value) { text = value; },
        get innerText() { return text; },
        set innerText(value) { text = value; },
        classList: {
            values: new Set(['hidden']),
            add(value) { this.values.add(value); },
            remove(value) { this.values.delete(value); },
            contains(value) { return this.values.has(value); },
            toggle(value, force) {
                if (force) this.values.add(value);
                else this.values.delete(value);
            }
        },
        getAttribute(name) { return this.attributes[name] ?? null; },
        setAttribute(name, value) { this.attributes[name] = value; },
        removeAttribute(name) { delete this[name]; delete this.attributes[name]; },
        appendChild(child) { this.children.push(child); return child; },
        append(...nodes) { this.children.push(...nodes); },
        replaceChildren(...nodes) { this.children = nodes; },
        scrollIntoView() {},
        focus() {}
    };
}

function editor({ width = 300, height = 400, sessionData = new Map(), idb = null, withDialogs = false, realPagination = false } = {}) {
    let now = 0;
    const ids = ['respostaInput', 'cargoAlvo', 'resumoTexto', 'cv-sheet', 'editorStatus', 'aiPanel',
        'aiOutputText', 'aiResultBox', 'marginControl', 'fontControl', 'fontSizeControl', 'cvPhoto',
        'includePhoto', 'photoColumn', 'personalData', 'controlStatus', 'sessionWarning', 'pageWarning',
        'cvAtualInput', 'cvImportStatus', 'jobDescriptionInput', 'promptOutput', 'cvFileUpload', 'jobFileUpload', 'photoUpload',
        'promptBox', 'languageControl', 'feedbackDialog', 'donationOffer', 'donationLink', 'feedbackAfterPdf', 'feedbackFooter',
        'btnPdf', 'pdfStatus', 'btnDocx', 'docxStatus', 'saveSession', 'saveStatus', 'pdfCount', 'interfaceLanguage',
        'backupStatus', 'btnUndo', 'btnRedo', 'profileSelect', 'profileNameInput', 'jsonBackupUpload', 'editorCvImportUpload',
        'importPreviewDialog', 'importPreviewContent', 'aiDiffDialog', 'aiDiffContent'];
    const elements = Object.fromEntries(ids.map(id => [id, element()]));
    Object.assign(elements.feedbackDialog, {
        open: false,
        showModal() { this.open = true; },
        close() { this.open = false; }
    });
    if (withDialogs) {
        for (const dialogId of ['importPreviewDialog', 'aiDiffDialog']) {
            Object.assign(elements[dialogId], {
                open: false,
                showModal() { this.open = true; },
                close() { this.open = false; }
            });
        }
    }
    const labels = ['address', 'email', 'phone', 'summary', 'skills', 'experience', 'education']
        .map(key => Object.assign(element(), { dataset: { cvLabel: key } }));
    elements['cv-sheet'].querySelectorAll = selector => selector === '[data-cv-label]' ? labels : [];
    const fields = ['nome', 'cargo', 'resumo', 'morada', 'email', 'telefone',
        ...Array.from({ length: 6 }, (_, i) => `competencia${i + 1}`),
        ...Array.from({ length: 3 }, (_, i) => ['Cargo', 'Data', 'Empresa', 'Detalhes']
            .map(suffix => `experiencia${i + 1}${suffix}`)).flat(),
        ...Array.from({ length: 3 }, (_, i) => `educacao${i + 1}`)]
        .map(key => Object.assign(element(), { dataset: { field: key } }));
    elements.cargoAlvo = fields[1];
    elements.resumoTexto = fields[2];
    elements.marginControl.value = '10';
    elements.fontControl.value = 'Arial, Helvetica, sans-serif';
    elements.fontSizeControl.value = '10';
    elements.languageControl.value = 'pt-PT';
    elements.interfaceLanguage.value = 'pt-BR';
    elements.pdfCount.textContent = '0';
    const storage = new Map();
    const clickedLinks = [];
    const context = vm.createContext({
        document: {
            addEventListener() {},
            getElementById: id => elements[id] || null,
            querySelectorAll: selector => selector === '#cv-sheet [data-field]' ? fields : [],
            querySelector: selector => fields.find(field => selector === `[data-field="${field.dataset.field}"]`) || null,
            createElement(tag) {
                const node = element();
                node.tagName = tag;
                node.href = '';
                node.click = () => { clickedLinks.push(node.href); };
                node.remove = () => {};
                return node;
            },
            documentElement: { style: { setProperty() {} } }
        },
        localStorage: {
            getItem(key) { return storage.get(key) || null; },
            removeItem(key) { storage.delete(key); }
        },
        sessionStorage: {
            getItem(key) { return sessionData.get(key) ?? null; },
            setItem(key, value) { sessionData.set(key, String(value)); },
            removeItem(key) { sessionData.delete(key); }
        },
        indexedDB: idb,
        Image: class {
            constructor() { this.naturalWidth = width; this.naturalHeight = height; }
            set src(value) { this.onload(); }
        },
        Date: class extends Date { static now() { return now; } },
        Blob,
        Uint8Array,
        ArrayBuffer,
        DataView,
        Int8Array,
        Uint16Array,
        Int16Array,
        Uint32Array,
        Int32Array,
        Float32Array,
        Float64Array,
        TextEncoder,
        TextDecoder,
        URL,
        atob,
        btoa,
        setTimeout() { return 1; },
        clearTimeout() {},
        console: { error() {} },
        confirm: () => true
    });
    context.self = context;
    context.window = context;
    vm.runInContext(interfaceScript, context);
    vm.runInContext(storageScript, context);
    vm.runInContext(cvImportScript, context);
    vm.runInContext(docxScript, context);
    vm.runInContext(pdfScript, context);
    vm.runInContext(script, context);
    if (!realPagination) context.verificarPagina = () => false;
    context.ajustarEntradas = (skills, experiences, education) => {
        const keep = new Set([
            'nome', 'cargo', 'resumo', 'morada', 'email', 'telefone',
            ...Array.from({ length: skills }, (_, i) => `competencia${i + 1}`),
            ...Array.from({ length: experiences }, (_, i) => ['Cargo', 'Data', 'Empresa', 'Detalhes'].map(s => `experiencia${i + 1}${s}`)).flat(),
            ...Array.from({ length: education }, (_, i) => `educacao${i + 1}`)
        ]);
        const byKey = new Map(fields.map(f => [f.dataset.field, f]));
        fields.length = 0;
        for (const key of keep) {
            fields.push(byKey.get(key) || Object.assign(element(), { dataset: { field: key } }));
        }
        elements.cargoAlvo = fields.find(f => f.dataset.field === 'cargo');
        elements.resumoTexto = fields.find(f => f.dataset.field === 'resumo');
    };
    return { context, elements, fields, labels, storage, sessionData, clickedLinks, setTime(value) { now = value; } };
}

function resposta() {
    return {
        cargo: 'Cargo adaptado',
        resumo: 'Resumo adaptado',
        competencias: Array.from({ length: 6 }, (_, i) => ({ titulo: `Competência ${i + 1}`, descricao: 'Descrição' }))
    };
}

function draft(fields) {
    return {
        formato: 'cv-editor',
        versao: 1,
        campos: Object.fromEntries(fields.map(field => [field.dataset.field, ''])),
        configuracao: { margem: 10, fonte: 'Arial, Helvetica, sans-serif', tamanho: 10 },
        fotografia: null
    };
}

async function docxDeTeste() {
    const zip = new JSZip();
    zip.file('[Content_Types].xml', '<?xml version="1.0"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
    zip.file('_rels/.rels', '<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    zip.file('word/document.xml', '<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Currículo de teste</w:t></w:r></w:p><w:p><w:r><w:t>Segunda linha</w:t></w:r></w:p></w:body></w:document>');
    return zip.generateAsync({ type: 'arraybuffer' });
}

test('carrega TXT e DOCX como texto no assistente', async () => {
    const { context, elements } = editor();
    context.mammoth = mammoth;
    const docx = await docxDeTeste();
    for (const field of ['cvAtualInput', 'jobDescriptionInput']) {
        const target = { files: [{ name: 'entrada.TXT', size: 15, text: async () => 'Texto de teste' }], value: 'ficheiro' };
        await context.carregarTextoFicheiro({ target }, field, 'teste');
        assert.equal(elements[field].value, 'Texto de teste');
        assert.equal(target.value, '');
        target.files = [{ name: 'entrada.docx', size: docx.byteLength, arrayBuffer: async () => docx }];
        target.value = 'ficheiro';
        await context.carregarTextoFicheiro({ target }, field, 'teste');
        assert.match(elements[field].value, /Currículo de teste\n\nSegunda linha/);
        assert.equal(target.value, '');
    }
});

test('rejeita formatos não permitidos, ficheiros vazios, grandes ou DOCX inválidos sem substituir texto', async () => {
    const { context, elements } = editor();
    context.mammoth = mammoth;
    elements.cvAtualInput.value = 'Texto preservado';
    const invalid = [
        [{ name: 'cv.pdf', size: 5 }, /\.txt ou \.docx/],
        [{ name: 'cv.md', size: 5 }, /\.txt ou \.docx/],
        [{ name: 'cv.txt', size: 0 }, /5 MB/],
        [{ name: 'cv.txt', size: 5 * 1024 * 1024 + 1 }, /5 MB/],
        [{ name: 'cv.txt', size: 3, text: async () => '   ' }, /texto legível/],
        [{ name: 'cv.docx', size: 5, arrayBuffer: async () => new ArrayBuffer(5) }, /válido/]
    ];
    for (const [file, message] of invalid) {
        await context.carregarTextoFicheiro({ target: { files: [file], value: 'ficheiro' } }, 'cvAtualInput', 'CV');
        assert.equal(elements.cvAtualInput.value, 'Texto preservado');
        assert.match(elements.aiOutputText.textContent, message);
    }
});

test('leitura assíncrona não substitui edições recentes nem dados de uma sessão terminada', async () => {
    const { context, elements, setTime } = editor();
    let finish;
    const target = { files: [{ name: 'cv.txt', size: 5, text: () => new Promise(resolve => { finish = resolve; }) }], value: 'ficheiro' };
    const reading = context.carregarTextoFicheiro({ target }, 'cvAtualInput', 'CV');
    elements.cvAtualInput.value = 'Edição recente';
    finish('Texto antigo');
    await reading;
    assert.equal(elements.cvAtualInput.value, 'Edição recente');
    assert.match(elements.aiOutputText.textContent, /mudou durante a leitura/);

    const expiredReading = context.carregarTextoFicheiro({ target }, 'cvAtualInput', 'CV');
    setTime(120 * 60 * 1000);
    finish('Texto antigo');
    await expiredReading;
    assert.equal(elements.cvAtualInput.value, '');
    assert.match(elements.aiOutputText.textContent, /sessão terminou/);
});

test('aplica resposta válida como texto e mantém campos editáveis', () => {
    const { context, elements, fields } = editor();
    const data = resposta();
    data.cargo = '<strong>Cargo</strong>';
    elements.respostaInput.value = `\`\`\`json\n${JSON.stringify(data)}\n\`\`\``;
    context.aplicarResposta();
    assert.equal(elements.cargoAlvo.textContent, data.cargo);
    assert.equal(elements.resumoTexto.textContent, data.resumo);
    assert.match(fields.find(field => field.dataset.field === 'competencia1').textContent, /Competência 1/);
    assert.equal(elements.aiPanel.classList.contains('hidden'), true);
    assert.match(elements.editorStatus.textContent, /nesta sessão/);
});

for (const [label, raw] of [
    ['vazia', ''], ['texto livre', 'Resposta em texto'], ['JSON truncado', '{"cargo":'],
    ['campos ausentes', '{}'], ['resumo inválido', JSON.stringify({ ...resposta(), resumo: {} })],
    ['zero competências', JSON.stringify({ ...resposta(), competencias: [] })],
    ['mais de vinte competências', JSON.stringify({ ...resposta(), competencias: Array.from({ length: 21 }, (_, i) => ({ titulo: `C${i + 1}`, descricao: 'D' })) })],
    ['competência inválida', JSON.stringify({ ...resposta(), competencias: [...resposta().competencias.slice(0, 5), null] })]
]) {
    test(`rejeita resposta ${label} sem alteração parcial`, () => {
        const { context, elements } = editor();
        elements.cargoAlvo.textContent = 'Original';
        elements.respostaInput.value = raw;
        context.aplicarResposta();
        assert.equal(elements.cargoAlvo.textContent, 'Original');
        assert.match(elements.aiOutputText.textContent, /^⚠️/);
    });
}

test('valida dados antigos e impede campos, configurações e fotos inválidos', async () => {
    const { context, fields } = editor();
    const valid = draft(fields);
    assert.equal(await context.validateDraft(valid), valid);
    const invalidFields = { ...valid.campos };
    delete invalidFields.nome;
    await assert.rejects(context.validateDraft({ ...valid, campos: invalidFields }), /campos esperados/);
    await assert.rejects(context.validateDraft({ ...valid, configuracao: { ...valid.configuracao, margem: 0 } }), /inválidas/);
    await assert.rejects(context.validateDraft({ ...valid, fotografia: { dados: 'javascript:alert(1)', incluir: true } }), /JPEG ou PNG/);
});

test('recuperação repõe texto e configurações sem interpretar HTML', () => {
    const { context, fields, elements } = editor();
    const data = draft(fields);
    data.campos.nome = '<img src=x onerror=alert(1)>';
    data.configuracao.margem = 8;
    context.applyDraft(data);
    assert.equal(fields[0].textContent, data.campos.nome);
    assert.equal(elements.marginControl.value, 8);
    assert.equal(elements.languageControl.value, 'pt-PT');
});

test('idiomas alteram a apresentação sem modificar os textos recuperados', async () => {
    const { context, elements, fields, labels } = editor();
    const data = draft(fields);
    data.campos.nome = 'Nome preservado';
    data.configuracao.idioma = 'es';
    await context.validateDraft(data);
    context.applyDraft(data);
    assert.equal(elements['cv-sheet'].lang, 'es');
    assert.equal(labels[0].textContent, 'Dirección:');
    assert.equal(fields[0].textContent, 'Nome preservado');
    assert.equal(fields[0].dataset.placeholder, 'Escribe tu nombre completo');
    assert.equal(fields.find(field => field.dataset.field === 'experiencia2Cargo').attributes['aria-label'], 'Puesto de la experiencia 2');

    for (const [idioma, address] of [['pt-BR', 'Endereço:'], ['en', 'Address:'], ['pt-PT', 'Morada:']]) {
        context.applySettings({ ...data.configuracao, idioma });
        assert.equal(labels[0].textContent, address);
        assert.equal(fields[0].textContent, 'Nome preservado');
    }
    await assert.rejects(context.validateDraft({ ...data, configuracao: { ...data.configuracao, idioma: 'fr' } }), /inválidas/);
});

test('converte rascunho legado preservando os dados do currículo', async () => {
    const { context } = editor();
    const text = textContent => ({ textContent });
    const job = {
        querySelector: selector => ({
            h3: text('Cargo antigo'), span: text('2020'), p: text('Empresa antiga')
        })[selector],
        querySelectorAll: () => [text('Resultado')]
    };
    const root = {
        children: [null, null, null, null,
            { querySelectorAll: () => [job] },
            { querySelectorAll: () => [text('Curso antigo')] }],
        querySelector: selector => ({
            h1: text('Nome antigo'), '#cargoAlvo': text('Objetivo antigo'),
            '#resumoTexto': text('Resumo antigo')
        })[selector] || null,
        querySelectorAll: selector => selector === '#competenciasGrid > p'
            ? [text('Competência antiga')] : [text('Morada: Cidade')]
    };
    let markup;
    context.document.createElement = tag => {
        assert.equal(tag, 'template');
        return { content: root, set innerHTML(value) { markup = value; } };
    };

    const result = await context.converterLegado('<div>rascunho</div>', null);
    assert.equal(markup, '<div>rascunho</div>');
    assert.equal(result.campos.nome, 'Nome antigo');
    assert.equal(result.campos.morada, 'Cidade');
    assert.equal(result.campos.experiencia1Detalhes, '• Resultado');
    assert.equal(result.campos.educacao1, 'Curso antigo');
    assert.equal(result.fotografia, null);
});

test('copia somente as seções profissionais preenchidas e usa o mesmo texto no prompt', () => {
    const { context, elements, fields } = editor();
    const additional = ['experiencia4Detalhes', 'educacao4']
        .map(field => Object.assign(element(), { dataset: { field } }));
    fields.push(...additional);
    const content = {
        nome: 'Nome privado', cargo: 'Cargo do cabeçalho', email: 'privado@example.test',
        morada: 'Endereço privado', telefone: 'Telefone privado',
        resumo: 'Resumo de teste', competencia3: 'Gestão de projetos',
        experiencia1Cargo: 'Analista', experiencia1Data: '2021–2023', experiencia1Empresa: 'Empresa de teste',
        experiencia1Detalhes: 'Primeiro resultado\nSegundo resultado', experiencia4Detalhes: 'Resultado mais recente',
        educacao2: 'Formação técnica', educacao4: 'Curso de teste'
    };
    for (const field of fields) field.textContent = content[field.dataset.field] || '';
    elements.jobDescriptionInput.value = 'Vaga de teste';
    elements.languageControl.value = 'en';
    const professional = [
        'Professional Summary\nResumo de teste',
        'Skills\nGestão de projetos',
        'Experience\nAnalista\n2021–2023\nEmpresa de teste\nPrimeiro resultado\nSegundo resultado\n\nResultado mais recente',
        'Education\nFormação técnica\nCurso de teste'
    ].join('\n\n');

    context.gerarPrompt('adaptar');
    const originalPrompt = elements.promptOutput.value;
    assert.ok(originalPrompt.includes(`\n${professional}\n\n`));
    for (const key of ['nome', 'cargo', 'email', 'morada', 'telefone']) {
        assert.ok(!originalPrompt.includes(content[key]));
    }

    context.usarTextoDoEditor();
    assert.equal(elements.cvAtualInput.value, professional);
    assert.equal(elements.promptOutput.value, '');
    assert.equal(elements.promptBox.classList.contains('hidden'), true);
    assert.match(elements.cvImportStatus.textContent, /Texto do editor copiado/);
    context.gerarPrompt('adaptar');
    assert.equal(elements.promptOutput.value, originalPrompt);
    assert.equal(elements.jobDescriptionInput.value, 'Vaga de teste');
});

test('não substitui o texto no assistente se o editor estiver vazio ou o usuário cancelar', () => {
    const { context, elements, fields } = editor();
    fields[0].textContent = 'Somente o nome';
    elements.jobDescriptionInput.value = 'Vaga de teste';
    context.gerarPrompt('adaptar');
    assert.equal(elements.promptOutput.value, '');
    assert.match(elements.aiOutputText.textContent, /Preencha as seções profissionais/);

    elements.cvAtualInput.value = 'Texto importado de um arquivo';
    context.usarTextoDoEditor();
    assert.equal(elements.cvAtualInput.value, 'Texto importado de um arquivo');
    assert.match(elements.cvImportStatus.textContent, /Não há texto nas seções profissionais/);

    elements.resumoTexto.textContent = 'Resumo preenchido';
    context.confirm = () => false;
    context.usarTextoDoEditor();
    assert.equal(elements.cvAtualInput.value, 'Texto importado de um arquivo');
    context.confirm = () => true;
    context.usarTextoDoEditor();
    assert.equal(elements.cvAtualInput.value, 'Resumo Profissional\nResumo preenchido');
});

test('copiar o texto do editor invalida uma leitura de arquivo anterior', async () => {
    const { context, elements } = editor();
    elements.resumoTexto.textContent = 'Resumo do editor';
    let finish;
    const text = new Promise(resolve => { finish = resolve; });
    const file = { name: 'curriculo.txt', size: 12, text: () => text };
    const pending = context.carregarTextoFicheiro({ target: { files: [file] } }, 'cvAtualInput', 'CV');
    context.usarTextoDoEditor();
    finish('Texto do arquivo anterior');
    await pending;

    assert.equal(elements.cvAtualInput.value, 'Resumo Profissional\nResumo do editor');
});

test('o prompt pede a resposta no idioma selecionado', () => {
    const { context, elements } = editor();
    elements.cvAtualInput.value = 'CV de teste';
    elements.jobDescriptionInput.value = 'Vaga de teste';
    elements.languageControl.value = 'en';
    context.gerarPrompt('adaptar');
    assert.match(elements.promptOutput.value, /Escreva em inglês/);
});

test('idioma da interface traduz mensagens e prompt sem alterar idioma do currículo', () => {
    const { context, elements } = editor();
    vm.runInContext("interfaceLanguage = 'en'", context);
    elements.languageControl.value = 'pt-BR';
    elements.cvAtualInput.value = 'CV de teste';
    elements.jobDescriptionInput.value = 'Vaga de teste';
    context.gerarPrompt('adaptar');
    assert.match(elements.promptOutput.value, /Write in Brazilian Portuguese/);
    assert.match(elements.promptOutput.value, /"competencias"/);
    elements.jobDescriptionInput.value = '';
    context.gerarPrompt('adaptar');
    assert.match(elements.aiOutputText.textContent, /First paste the job description/);
    assert.equal(elements.languageControl.value, 'pt-BR');
});

test('sessão optativa recupera dados nesta aba e desmarcar remove a cópia', async () => {
    const saved = new Map();
    const first = editor({ sessionData: saved });
    first.setTime(1000);
    first.context.registrarAtividade();
    first.fields[0].textContent = 'Nome de teste';
    first.elements.resumoTexto.textContent = 'Resumo de teste';
    first.elements.cvAtualInput.value = 'Texto no assistente';
    first.elements.jobDescriptionInput.value = 'Vaga de teste';
    first.elements.marginControl.value = '8';
    first.elements.interfaceLanguage.value = 'es';
    vm.runInContext("photoData = 'data:image/png;base64,iVBORw0KGgo='", first.context);
    first.elements.includePhoto.checked = true;
    first.elements.saveSession.checked = true;
    first.context.alterarGravacaoSessao();
    assert.ok(saved.has('cveditor_session_v1'));

    const second = editor({ sessionData: saved });
    second.setTime(2000);
    await second.context.restaurarSessao();
    assert.equal(second.fields[0].textContent, 'Nome de teste');
    assert.equal(second.elements.resumoTexto.textContent, 'Resumo de teste');
    assert.equal(second.elements.cvAtualInput.value, 'Texto no assistente');
    assert.equal(second.elements.jobDescriptionInput.value, 'Vaga de teste');
    assert.equal(second.elements.marginControl.value, 8);
    assert.equal(second.elements.interfaceLanguage.value, 'es');
    assert.equal(second.elements.cvPhoto.src, 'data:image/png;base64,iVBORw0KGgo=');
    assert.equal(second.elements.saveSession.checked, true);

    second.elements.saveSession.checked = false;
    second.context.alterarGravacaoSessao();
    assert.equal(saved.has('cveditor_session_v1'), false);
    assert.equal(second.fields[0].textContent, 'Nome de teste');
});

test('sessão expirada não recupera dados e falha de armazenamento avisa sem manter cópia desatualizada', async () => {
    const current = editor();
    current.setTime(1000);
    current.context.registrarAtividade();
    current.elements.saveSession.checked = true;
    current.fields[0].textContent = 'Dados salvos';
    current.context.guardarDadosSessao();
    current.context.sessionStorage.setItem = () => { throw new Error('quota'); };
    current.fields[0].textContent = 'Edição recente';
    current.context.guardarDadosSessao();
    assert.equal(current.elements.saveSession.checked, false);
    assert.equal(current.sessionData.has('cveditor_session_v1'), false);
    assert.match(current.elements.saveStatus.textContent, /Não foi possível salvar/);
    assert.equal(current.fields[0].textContent, 'Edição recente');

    const expiredData = new Map([
        ['cveditor_session_v1', '{}'],
        ['cveditor_session_activity', '1000'],
        ['cveditor_session_pdf_count', '2']
    ]);
    const expired = editor({ sessionData: expiredData });
    expired.setTime(1000 + 2 * 60 * 60 * 1000);
    await expired.context.restaurarSessao();
    assert.equal(expiredData.size, 0);
    assert.equal(expired.elements.saveSession.checked, false);
});

test('recuperação pendente não substitui edições recentes', async () => {
    const saved = editor();
    saved.setTime(1000);
    saved.context.registrarAtividade();
    saved.elements.saveSession.checked = true;
    saved.context.guardarDadosSessao();
    const current = editor({ sessionData: saved.sessionData });
    current.setTime(2000);
    let finish;
    current.context.validateDraft = () => new Promise(resolve => { finish = resolve; });
    const restoring = current.context.restaurarSessao();
    current.fields[0].textContent = 'Edição recente';
    vm.runInContext('dirty = true', current.context);
    finish();
    await restoring;
    assert.equal(current.fields[0].textContent, 'Edição recente');
    assert.match(current.elements.saveStatus.textContent, /não foi substituído/);
});

test('tradução manual aplica todos os campos solicitados e preserva dados pessoais', () => {
    const { context, elements, fields } = editor();
    const field = key => fields.find(item => item.dataset.field === key);
    field('nome').textContent = 'Nome privado';
    field('email').textContent = 'privado@example.test';
    field('morada').textContent = 'Brasil';
    field('cargo').textContent = 'Analista';
    field('resumo').textContent = 'Resumo original';
    field('experiencia1Detalhes').textContent = 'Resultados';
    field('educacao2').textContent = 'Formação';
    elements.languageControl.value = 'en';
    context.gerarPromptTraducao();
    assert.match(elements.promptOutput.value, /inglês/);
    assert.ok(!elements.promptOutput.value.includes('Nome privado'));
    assert.ok(!elements.promptOutput.value.includes('privado@example.test'));
    const translated = { cargo: 'Analyst', morada: 'Brazil', resumo: 'Original summary', experiencia1Detalhes: 'Results', educacao2: 'Education' };
    elements.respostaInput.value = `\`\`\`json\n${JSON.stringify(translated)}\n\`\`\``;
    context.aplicarTraducao();
    for (const [key, value] of Object.entries(translated)) assert.equal(field(key).textContent, value);
    assert.equal(field('nome').textContent, 'Nome privado');
    assert.equal(field('email').textContent, 'privado@example.test');
});

test('tradução rejeita respostas incompletas, mudanças posteriores e cancelamento sem alterar o currículo', () => {
    const { context, elements } = editor();
    elements.cargoAlvo.textContent = 'Cargo original';
    elements.resumoTexto.textContent = 'Resumo original';
    context.gerarPromptTraducao();
    elements.respostaInput.value = JSON.stringify({ cargo: 'Novo cargo' });
    context.aplicarTraducao();
    assert.equal(elements.cargoAlvo.textContent, 'Cargo original');
    assert.match(elements.aiOutputText.textContent, /exatamente os campos/);
    elements.respostaInput.value = JSON.stringify({ cargo: 'Novo cargo', resumo: 'Novo resumo' });
    context.confirm = () => false;
    context.aplicarTraducao();
    assert.equal(elements.cargoAlvo.textContent, 'Cargo original');
    context.confirm = () => true;
    elements.resumoTexto.textContent = 'Edição recente';
    context.aplicarTraducao();
    assert.equal(elements.cargoAlvo.textContent, 'Cargo original');
    assert.match(elements.aiOutputText.textContent, /mudou desde/);
    context.gerarPromptTraducao();
    elements.languageControl.value = 'en';
    context.aplicarTraducao();
    assert.match(elements.aiOutputText.textContent, /mudou desde/);
});

test('baixar PDF vetorial mantém o currículo e usa um link que não substitui a aba do editor', async () => {
    const { context, elements, fields } = editor();
    vm.runInContext(pdfLibBundle, context);
    const original = {};
    elements.btnPdf.childNodes = [original];
    elements.btnPdf.replaceChildren = (...nodes) => { elements.btnPdf.childNodes = nodes; };
    fields[0].textContent = 'Nome de teste';
    fields[2].textContent = 'Resumo de teste';
    elements.cvAtualInput.value = 'Texto no assistente';
    let generatedBlob;
    let download;
    const link = {
        download: '',
        click() {
            assert.equal(elements.feedbackDialog.open, false);
            download = { url: this.href, name: this.download, target: this.target };
        },
        remove() {}
    };
    context.document.createElement = () => link;
    context.document.body = { append() {} };
    context.URL = { createObjectURL(blob) { generatedBlob = blob; return 'blob:cv-test'; } };

    await context.gerarPDF();

    assert.deepEqual(download, { url: 'blob:cv-test', name: 'CV.pdf', target: '_blank' });
    assert.ok(generatedBlob instanceof Blob);
    const pdfBytes = new Uint8Array(await generatedBlob.arrayBuffer());
    assert.equal(Buffer.from(pdfBytes.slice(0, 5)).toString('ascii'), '%PDF-');
    assert.equal(fields[0].textContent, 'Nome de teste');
    assert.equal(fields[2].textContent, 'Resumo de teste');
    assert.equal(elements.cvAtualInput.value, 'Texto no assistente');
    assert.equal(elements.btnPdf.disabled, false);
    assert.deepEqual(elements.btnPdf.childNodes, [original]);
    assert.equal(elements.feedbackDialog.open, true);
    assert.equal(elements.pdfCount.textContent, '1');
    assert.equal(context.sessionStorage.getItem('cveditor_session_pdf_count'), '1');
});

test('DOCX contém texto editável, campos adicionais, idioma, margens, fonte e foto opcional', async () => {
    const { context, elements, fields } = editor();
    context.docx = require('docx');
    const data = Object.fromEntries(fields.map(field => [field.dataset.field, '']));
    Object.assign(data, {
        nome: 'Pessoa <Teste>', cargo: 'Analyst', email: 'teste@example.test',
        resumo: 'Primeira linha\nSegunda & linha', competencia2: 'Gestão',
        experiencia1Cargo: 'Desenvolvedor', experiencia1Data: '2021–2023',
        experiencia1Empresa: 'Empresa', experiencia1Detalhes: 'Resultado',
        experiencia4Cargo: 'Especialista', experiencia4Data: '2024',
        experiencia4Empresa: 'Outra empresa', experiencia4Detalhes: 'Outro resultado',
        educacao4: 'Curso adicional'
    });
    const settings = { margem: 8, fonte: 'Georgia, serif', tamanho: 12, idioma: 'en' };
    const labels = vm.runInContext('({...CV_LANGUAGES.en.labels, photo: CV_LANGUAGES.en.photo})', context);
    const image = {
        data: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Z1awAAAAASUVORK5CYII=',
        width: 400, height: 400
    };
    const output = await context.criarDocumentoDocx(data, settings, labels, image);
    const bytes = await output.arrayBuffer();
    const zip = await JSZip.loadAsync(bytes);
    const xml = await zip.file('word/document.xml').async('string');
    const styles = await zip.file('word/styles.xml').async('string');
    const extracted = await mammoth.extractRawText({ arrayBuffer: bytes });
    for (const text of ['Pessoa <Teste>', 'teste@example.test', 'Primeira linha', 'Segunda & linha',
        'Gestão', 'Especialista', 'Outro resultado', 'Curso adicional', 'PROFESSIONAL SUMMARY', 'EDUCATION']) {
        assert.ok(extracted.value.includes(text), text);
    }
    assert.match(xml, /<w:br\/>/);
    assert.match(xml, /<w:pgSz w:w="11906" w:h="16838"/);
    assert.match(xml, /<w:pgMar w:top="454" w:right="454" w:bottom="454" w:left="454"/);
    assert.match(styles, /Georgia/);
    assert.ok(Object.keys(zip.files).some(name => /^word\/media\/.*\.png$/.test(name)));
    assert.equal(elements.pdfCount.textContent, '0');

    const withoutPhoto = await context.criarDocumentoDocx(data, settings, labels, null);
    const plainZip = await JSZip.loadAsync(await withoutPhoto.arrayBuffer());
    assert.equal(Object.keys(plainZip.files).some(name => /^word\/media\/.+\.(png|jpg)$/.test(name)), false);
});

test('DOCX indisponível ou com texto inválido informa erro sem substituir currículo nem contar PDF', async () => {
    const { context, elements, fields } = editor();
    fields[0].textContent = 'Nome preservado';
    await context.gerarDOCX();
    assert.match(elements.docxStatus.textContent, /biblioteca de DOCX não está disponível/);
    assert.equal(elements.pdfCount.textContent, '0');
    context.docx = require('docx');
    const link = { download: '', remove() {}, click() { throw new Error('não deveria baixar'); } };
    context.document.createElement = () => link;
    context.URL = { createObjectURL() { throw new Error('não deveria criar URL'); } };
    elements.btnDocx.childNodes = [];
    elements.btnDocx.replaceChildren = () => {};
    elements.resumoTexto.textContent = 'Texto\u0000inválido';
    await context.gerarDOCX();
    assert.match(elements.docxStatus.textContent, /caracteres não suportados/);
    assert.equal(fields[0].textContent, 'Nome preservado');
    assert.equal(elements.pdfCount.textContent, '0');
});

test('download DOCX preserva a sessão e é cancelado se a sessão terminar durante a geração', async () => {
    const { context, elements, fields } = editor();
    context.docx = {};
    elements.btnDocx.childNodes = [];
    elements.btnDocx.replaceChildren = () => {};
    fields[0].textContent = 'Nome preservado';
    const links = [];
    context.document.createElement = () => {
        const link = { download: '', remove() {}, click() { links.push({ name: this.download, target: this.target }); } };
        return link;
    };
    context.document.body = { append() {} };
    context.URL = { createObjectURL() { return 'blob:docx-test'; } };
    context.criarDocumentoDocx = async () => new Blob(['docx']);
    await context.gerarDOCX();
    assert.deepEqual(links, [{ name: 'CV.docx', target: '_blank' }]);
    assert.equal(fields[0].textContent, 'Nome preservado');
    assert.equal(elements.pdfCount.textContent, '0');
    assert.match(elements.docxStatus.textContent, /Download de DOCX iniciado/);

    let finish;
    context.criarDocumentoDocx = () => new Promise(resolve => { finish = resolve; });
    const pending = context.gerarDOCX();
    vm.runInContext('sessionRevision++', context);
    finish(new Blob(['docx']));
    await pending;
    assert.equal(links.length, 1);
    assert.match(elements.docxStatus.textContent, /sessão terminou/);
    assert.equal(elements.btnDocx.disabled, false);
});

test('sem download direto, mostra o aviso junto ao botão e não altera o currículo', async () => {
    const { context, elements, fields, clickedLinks } = editor();
    context.PDFLib = PDFLib;
    elements.btnPdf.childNodes = [];
    fields[0].textContent = 'Nome preservado';
    let started = false;
    context.criarDocumentoPdf = async () => { started = true; return new Blob(); };
    context.document.createElement = () => ({ href: '', click() { clickedLinks.push(this.href); } });

    await context.gerarPDF();

    assert.equal(started, false);
    assert.deepEqual(clickedLinks, []);
    assert.equal(fields[0].textContent, 'Nome preservado');
    assert.match(elements.pdfStatus.textContent, /download direto não está disponível.*impressão do navegador/);
    assert.equal(elements.feedbackDialog.open, false);
    assert.equal(elements.pdfCount.textContent, '0');
});

test('contador é local à sessão, recupera após atualização e expira após inatividade', async () => {
    const first = editor();
    first.setTime(1000);
    first.context.registrarAtividade();
    first.context.contarPDF();
    first.context.contarPDF();
    const second = editor({ sessionData: first.sessionData });
    second.setTime(2000);
    await second.context.restaurarSessao();
    assert.equal(second.elements.pdfCount.textContent, '2');
    assert.equal(second.elements.saveSession.checked, false);
    second.setTime(1000 + 2 * 60 * 60 * 1000);
    second.context.scheduleSession();
    assert.equal(second.elements.pdfCount.textContent, '0');
    assert.equal(second.sessionData.has('cveditor_session_pdf_count'), false);
});

test('feedback aparece após PDF e o convite de apoio exige link HTTPS', () => {
    const { context, elements } = editor();
    context.mostrarApoio();
    assert.equal(elements.feedbackDialog.open, true);
    assert.equal(elements.donationOffer.classList.contains('hidden'), true);
    context.mostrarApoio('http://example.test/doar');
    assert.equal(elements.donationOffer.classList.contains('hidden'), true);
    assert.match(elements.controlStatus.textContent, /indisponível/);
    context.mostrarApoio('https://example.test/doar');
    assert.equal(elements.donationOffer.classList.contains('hidden'), false);
    assert.equal(elements.donationLink.href, 'https://example.test/doar');
});

test('em navegador sem suporte à janela, indica o formulário de feedback no rodapé', () => {
    const { context, elements } = editor();
    delete elements.feedbackDialog.showModal;

    context.mostrarApoio();

    assert.equal(elements.feedbackDialog.open, false);
    assert.match(elements.pdfStatus.textContent, /formulário de feedback.*final da página/);
});

test('feedback prepara e-mail com texto codificado e não aceita mensagem vazia', () => {
    const { context, clickedLinks } = editor();
    vm.runInContext("interfaceLanguage = 'en'", context);
    const result = element();
    const message = { value: '  Sugestão & melhoria\nOutra linha?  ' };
    const form = { elements: { mensagem: message }, querySelector: () => result };
    let prevented = false;
    const event = { currentTarget: form, preventDefault() { prevented = true; } };
    context.enviarFeedback(event);
    const email = new URL(clickedLinks[0]);
    assert.equal(prevented, true);
    assert.equal(email.protocol, 'mailto:');
    assert.equal(email.pathname, 'cveditorweb@gmail.com');
    assert.equal(email.searchParams.get('subject'), 'Feedback for CV Editor');
    assert.equal(email.searchParams.get('body'), 'Sugestão & melhoria\r\nOutra linha?');
    assert.match(result.textContent, /confirm sending/);
    assert.match(result.textContent, /cveditorweb@gmail\.com/);
    message.value = '   ';
    context.enviarFeedback(event);
    assert.equal(clickedLinks.length, 1);
    assert.match(result.textContent, /Write a message/);
});

test('dados recuperados suportam várias experiências e rejeitam uma entrada incompleta', async () => {
    const { context, fields } = editor();
    const data = draft(fields);
    for (const suffix of ['Cargo', 'Data', 'Empresa', 'Detalhes']) {
        data.campos[`experiencia4${suffix}`] = suffix;
    }
    data.campos.educacao4 = 'Curso adicional';
    await context.validateDraft(data);
    assert.equal(context.entryCounts(data.campos).experiences, 4);
    assert.equal(context.entryCounts(data.campos).education, 4);
    delete data.campos.experiencia4Cargo;
    await assert.rejects(context.validateDraft(data), /campos esperados/);
});

test('fotografia exige JPEG/PNG e pelo menos 300 × 400 pixels', async () => {
    const valid = editor();
    await valid.context.validarFoto('data:image/png;base64,iVBORw0KGgo=');
    await assert.rejects(valid.context.validarFoto('data:image/svg+xml;base64,AAAA'), /JPEG ou PNG/);
    await assert.rejects(valid.context.validarFoto('data:image/png;base64,AAAA'), /conteúdo da foto/);
    const small = editor({ width: 299, height: 400 });
    await assert.rejects(small.context.validarFoto('data:image/png;base64,iVBORw0KGgo='), /300 × 400/);
});

test('inatividade avisa antes de duas horas e apaga CV, prompt e foto após o prazo', () => {
    const { context, elements, fields, setTime } = editor();
    fields[0].textContent = 'Dados temporários';
    elements.respostaInput.value = 'resposta';
    elements.feedbackAfterPdf.value = 'Sugestão temporária';
    context.mostrarApoio('https://example.test/doar');
    elements.feedbackFooter.value = 'Outra sugestão temporária';
    elements.languageControl.value = 'en';
    elements.cvPhoto.src = 'data:image/png;base64,AAAA';
    elements.includePhoto.checked = true;
    setTime(115 * 60 * 1000);
    context.scheduleSession();
    assert.equal(elements.sessionWarning.classList.contains('hidden'), false);
    assert.equal(fields[0].textContent, 'Dados temporários');
    setTime(120 * 60 * 1000);
    context.scheduleSession();
    assert.equal(fields[0].textContent, '');
    assert.equal(elements.respostaInput.value, '');
    assert.equal(elements.feedbackAfterPdf.value, '');
    assert.equal(elements.feedbackDialog.open, false);
    assert.equal(elements.donationOffer.classList.contains('hidden'), true);
    assert.equal(elements.feedbackFooter.value, '');
    assert.equal(elements.languageControl.value, 'pt-BR');
    assert.equal(elements.cvPhoto.src, undefined);
    assert.equal(elements.includePhoto.checked, false);
    assert.match(elements.controlStatus.textContent, /inatividade/);
});

test('atividade antes do prazo renova a sessão de inatividade', () => {
    const { context, fields, setTime } = editor();
    fields[0].textContent = 'Rascunho';
    setTime(119 * 60 * 1000);
    context.registrarAtividade();
    setTime(121 * 60 * 1000);
    context.scheduleSession();
    assert.equal(fields[0].textContent, 'Rascunho');
});

test('operação iniciada antes do fim da sessão não repõe dados depois do prazo', () => {
    const { context, fields, setTime } = editor();
    fields[0].textContent = 'Rascunho';
    setTime(120 * 60 * 1000);
    assert.throws(() => context.checkSession(0), /sessão terminou/);
    assert.equal(fields[0].textContent, '');
});

function extractPdfContentText(pdfDoc) {
    let raw = '';
    for (const page of pdfDoc.getPages()) {
        const contents = page.node.Contents();
        const streams = contents && typeof contents.asArray === 'function'
            ? contents.asArray().map(ref => pdfDoc.context.lookup(ref))
            : [contents];
        for (const stream of streams) {
            if (!stream || !stream.contents) continue;
            try {
                raw += zlib.inflateSync(Buffer.from(stream.contents)).toString('latin1') + '\n';
            } catch {
                raw += Buffer.from(stream.contents).toString('latin1') + '\n';
            }
        }
    }
    // Decodifica operadores PDF de texto hexadecimais (<...> Tj) usados por pdf-lib
    const decoded = [];
    for (const match of raw.matchAll(/<([0-9A-Fa-f]+)>\s*Tj/g)) {
        decoded.push(Buffer.from(match[1], 'hex').toString('latin1'));
    }
    return raw + '\n' + decoded.join('\n');
}

test('index.html não depende de CDNs, não possui handlers inline e carrega bibliotecas pesadas sob demanda', () => {
    const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
    assert.doesNotMatch(html, /<script[^>]+src=["']https?:\/\//i);
    assert.doesNotMatch(html, /\bon(click|change|submit|input|keydown)=/i);
    assert.doesNotMatch(html, /<script[^>]+src=["']vendor\/(pdf-lib|docx|mammoth)\.browser\.js["']/i);
    assert.match(html, /pdf-export\.js/);
    assert.match(html, /storage\.js/);
    assert.match(html, /cv-import\.js/);
});

test('PDF vetorial gera A4 com texto selecionável, links clicáveis, foto embutida, competências dinâmicas e multi-página', async () => {
    const { context, fields } = editor();
    vm.runInContext(pdfLibBundle, context);
    const data = Object.fromEntries(fields.map(field => [field.dataset.field, '']));
    Object.assign(data, {
        nome: 'Joao Silva',
        cargo: 'Engenheiro de Software',
        morada: 'Lisboa, Portugal',
        email: 'joao@example.test',
        telefone: '+351 912 345 678',
        resumo: 'Portfolio em https://github.com/joaosilva com experiencia relevante.',
        competencia1: 'JavaScript',
        competencia7: 'Arquitetura Cloud',
        competencia8: 'Docker e Kubernetes',
        experiencia1Cargo: 'Senior Engineer',
        experiencia1Data: '2021 - Atual',
        experiencia1Empresa: 'Tech Corp',
        experiencia1Detalhes: Array.from({ length: 45 }, (_, i) => `• Resultado concreto numero ${i + 1} com impacto mensuravel no projeto.`).join('\n'),
        experiencia2Cargo: 'Developer',
        experiencia2Data: '2018 - 2021',
        experiencia2Empresa: 'Startup XYZ',
        experiencia2Detalhes: Array.from({ length: 40 }, (_, i) => `• Entrega tecnica ${i + 1} mantendo alta disponibilidade.`).join('\n'),
        educacao1: 'Mestrado em Engenharia Informatica - IST (2018)'
    });
    const settings = { margem: 12, fonte: 'Arial, Helvetica, sans-serif', tamanho: 10, idioma: 'pt-PT' };
    const labels = vm.runInContext('({...CV_LANGUAGES["pt-PT"].labels, photo: CV_LANGUAGES["pt-PT"].photo})', context);
    const pngBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9Z1awAAAAASUVORK5CYII=';

    const blob = await context.criarDocumentoPdf(data, settings, labels, { data: pngBase64, width: 400, height: 500 });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    const loaded = await PDFLib.PDFDocument.load(bytes);

    assert.ok(loaded.getPageCount() >= 2, 'PDF longo deve paginar em 2+ páginas A4');
    const firstPage = loaded.getPage(0);
    assert.ok(Math.abs(firstPage.getWidth() - 595.28) < 0.5);
    assert.ok(Math.abs(firstPage.getHeight() - 841.89) < 0.5);
    assert.equal(loaded.getCreator(), 'CV Editor');

    const streamText = extractPdfContentText(loaded);
    for (const expected of ['Joao Silva', 'Engenheiro de Software', 'joao@example.test', 'Arquitetura Cloud', 'Docker e Kubernetes', 'Senior Engineer', 'Mestrado em Engenharia']) {
        assert.ok(streamText.includes(expected), `Texto vetorial ausente no PDF: ${expected}`);
    }

    const annots = firstPage.node.lookup(PDFLib.PDFName.of('Annots'));
    assert.ok(annots && annots.size() >= 3, 'Deve conter links clicáveis (email, telefone e URL)');
    const uris = [];
    for (let i = 0; i < annots.size(); i++) {
        const annot = loaded.context.lookup(annots.get(i));
        const action = annot.lookup(PDFLib.PDFName.of('A'));
        const uri = action.lookup(PDFLib.PDFName.of('URI'));
        if (uri) uris.push(uri.decodeText());
    }
    assert.ok(uris.includes('mailto:joao@example.test'));
    assert.ok(uris.includes('tel:+351912345678'));
    assert.ok(uris.includes('https://github.com/joaosilva'));
});

test('IndexedDB guarda rascunho com foto, recupera após recarga, gere múltiplos perfis e respeita expiração de 2h', async () => {
    const sharedBacking = new Map();
    const first = editor({ idb: createMockIndexedDB(sharedBacking) });
    first.setTime(1000);
    first.context.registrarAtividade();
    first.fields[0].textContent = 'Maria IndexedDB';
    first.elements.resumoTexto.textContent = 'Resumo persistido em IndexedDB';
    first.elements.cvAtualInput.value = 'Texto do assistente';
    vm.runInContext("photoData = 'data:image/png;base64,iVBORw0KGgo='", first.context);
    first.elements.includePhoto.checked = true;
    first.elements.saveSession.checked = true;
    await first.context.alterarGravacaoSessao();
    assert.match(first.elements.saveStatus.textContent, /localmente neste navegador/);

    // Guardar 2 perfis nomeados
    first.elements.profileNameInput.value = 'CV Engenharia';
    await first.context.guardarPerfil();
    assert.match(first.elements.saveStatus.textContent, /Perfil salvo/);

    first.context.novoPerfil();
    first.fields[0].textContent = 'Maria Gestao';
    first.elements.profileNameInput.value = 'CV Gestao';
    await first.context.guardarPerfil();

    // Nova instância recupera sessão e perfis do IndexedDB
    const second = editor({ idb: createMockIndexedDB(sharedBacking) });
    second.setTime(2000);
    await second.context.restaurarSessao();
    assert.equal(second.fields[0].textContent, 'Maria IndexedDB');
    assert.equal(second.elements.cvPhoto.src, 'data:image/png;base64,iVBORw0KGgo=');
    assert.equal(second.elements.saveSession.checked, true);

    const profiles = await second.context.CVStorage.listProfiles();
    assert.equal(profiles.length, 2);
    const gestao = profiles.find(p => p.name === 'CV Gestao');
    await second.context.selecionarPerfil(gestao.id);
    assert.equal(second.fields[0].textContent, 'Maria Gestao');

    // Undo restaura estado anterior à troca de perfil
    second.context.desfazerAlteracao();
    assert.equal(second.fields[0].textContent, 'Maria IndexedDB');

    // Apagar perfil
    await second.context.selecionarPerfil(gestao.id);
    await second.context.apagarPerfil();
    assert.equal((await second.context.CVStorage.listProfiles()).length, 1);

    // Expiração de 2h limpa rascunho automático de sessão
    const third = editor({ idb: createMockIndexedDB(sharedBacking) });
    third.setTime(2000 + 2 * 60 * 60 * 1000);
    await third.context.restaurarSessao();
    assert.equal(third.fields[0].textContent, '');
    assert.equal(third.elements.saveSession.checked, false);
    assert.equal(await third.context.CVStorage.getSessionDraft(), null);
});

test('exportar e importar Backup JSON preserva estado completo (v2 dinâmico + foto) e aceita legado v1', async () => {
    const { context, elements, fields } = editor();
    context.ajustarEntradas(8, 2, 2);
    fields.find(f => f.dataset.field === 'nome').textContent = 'Carlos Backup';
    fields.find(f => f.dataset.field === 'competencia8').textContent = 'Rust';
    elements.marginControl.value = '14';
    elements.languageControl.value = 'en';
    vm.runInContext("photoData = 'data:image/png;base64,iVBORw0KGgo='", context);
    elements.includePhoto.checked = true;

    let exportedBlob;
    const links = [];
    context.document.createElement = () => ({
        download: '', href: '',
        click() { links.push(this.download); },
        remove() {}
    });
    context.document.body = { append() {} };
    context.URL = { createObjectURL(blob) { exportedBlob = blob; return 'blob:json'; } };

    context.exportarBackupJson();
    assert.deepEqual(links, ['CV-backup.json']);
    const jsonText = await exportedBlob.text();
    const parsed = JSON.parse(jsonText);
    assert.equal(parsed.formato, 'cv-editor');
    assert.equal(parsed.versao, 2);
    assert.equal(parsed.campos.competencia8, 'Rust');
    assert.equal(parsed.fotografia.incluir, true);

    // Importar noutra instância
    const target = editor();
    target.fields[0].textContent = 'Antes do import';
    await target.context.importarBackupJson({
        target: {
            files: [{ name: 'CV-backup.json', size: jsonText.length, text: async () => jsonText }],
            value: 'CV-backup.json'
        }
    });
    assert.equal(target.fields.find(f => f.dataset.field === 'nome').textContent, 'Carlos Backup');
    assert.equal(target.fields.find(f => f.dataset.field === 'competencia8').textContent, 'Rust');
    assert.equal(target.elements.marginControl.value, 14);
    assert.equal(target.elements.languageControl.value, 'en');
    assert.equal(target.elements.cvPhoto.src, 'data:image/png;base64,iVBORw0KGgo=');
    assert.equal(target.elements.btnUndo.disabled, false);

    // Desfazer reverte importação JSON
    target.context.desfazerAlteracao();
    assert.equal(target.fields.find(f => f.dataset.field === 'nome').textContent, 'Antes do import');

    // Rejeita backup inválido sem alterar o CV
    await target.context.importarBackupJson({
        target: { files: [{ name: 'bad.txt', size: 10, text: async () => '{}' }], value: 'bad.txt' }
    });
    assert.match(target.elements.backupStatus.textContent, /válido/);
    assert.equal(target.fields.find(f => f.dataset.field === 'nome').textContent, 'Antes do import');
});

test('parser heurístico de DOCX/TXT extrai secções, mostra pré-visualização e preenche o formulário com Undo', async () => {
    const source = editor();
    source.context.docx = require('docx');
    const sourceData = Object.fromEntries(source.fields.map(field => [field.dataset.field, '']));
    Object.assign(sourceData, {
        nome: 'Ana Pereira',
        cargo: 'Product Manager',
        morada: 'Porto, Portugal',
        email: 'ana@example.test',
        telefone: '+351 933 222 111',
        resumo: 'Gestora de produto focada em crescimento B2B.',
        competencia1: 'Product Discovery',
        competencia2: 'SQL & Analytics',
        competencia3: 'Scrum',
        competencia4: 'Roadmap',
        experiencia1Cargo: 'Senior PM',
        experiencia1Data: '2021 - Atual',
        experiencia1Empresa: 'CloudCo',
        experiencia1Detalhes: '• Aumentou retenção em 18%\n• Lançou 3 módulos enterprise',
        educacao1: 'Licenciatura em Gestão, Universidade do Porto (2017)'
    });
    const labels = vm.runInContext('({...CV_LANGUAGES["pt-PT"].labels, photo: CV_LANGUAGES["pt-PT"].photo})', source.context);
    const docxBlob = await source.context.criarDocumentoDocx(sourceData, { margem: 10, fonte: 'Arial, Helvetica, sans-serif', tamanho: 10, idioma: 'pt-PT' }, labels, null);
    const docxBuffer = await docxBlob.arrayBuffer();

    const target = editor({ withDialogs: true });
    target.context.mammoth = mammoth;
    target.fields[0].textContent = 'Nome anterior';

    await target.context.importarCVParaEditor({
        target: {
            files: [{ name: 'meu-cv.docx', size: docxBuffer.byteLength, arrayBuffer: async () => docxBuffer }],
            value: 'meu-cv.docx'
        }
    });

    // Pré-visualização abre sem substituir ainda o editor
    assert.equal(target.elements.importPreviewDialog.open, true);
    assert.equal(target.fields[0].textContent, 'Nome anterior');

    // Confirmar aplica todos os campos detetados
    target.context.confirmarImportacaoEditor();
    assert.equal(target.elements.importPreviewDialog.open, false);
    assert.equal(target.fields.find(f => f.dataset.field === 'nome').textContent, 'Ana Pereira');
    assert.equal(target.fields.find(f => f.dataset.field === 'cargo').textContent, 'Product Manager');
    assert.equal(target.fields.find(f => f.dataset.field === 'email').textContent, 'ana@example.test');
    assert.equal(target.fields.find(f => f.dataset.field === 'resumo').textContent, 'Gestora de produto focada em crescimento B2B.');
    assert.equal(target.fields.find(f => f.dataset.field === 'competencia1').textContent, 'Product Discovery');
    assert.equal(target.fields.find(f => f.dataset.field === 'experiencia1Cargo').textContent, 'Senior PM');
    assert.equal(target.fields.find(f => f.dataset.field === 'experiencia1Data').textContent, '2021 - Atual');
    assert.match(target.fields.find(f => f.dataset.field === 'educacao1').textContent, /Universidade do Porto/);

    // Undo reverte a importação
    target.context.desfazerAlteracao();
    assert.equal(target.fields[0].textContent, 'Nome anterior');

    // Parser TXT em inglês com competências separadas por vírgula e contactos com pipe
    const txtEn = [
        'John Doe',
        'Backend Developer',
        'john@doe.test | +1 555-234-5678 | Austin, TX',
        '',
        'Professional Summary',
        'Distributed systems engineer.',
        '',
        'Skills',
        'Go, PostgreSQL, Redis, Kubernetes, gRPC',
        '',
        'Experience',
        'Staff Engineer | Jan 2022 - Present',
        'Acme Inc',
        '- Built event pipeline',
        '',
        'Education',
        'BSc Computer Science, UT Austin (2018)'
    ].join('\n');
    const parsedEn = target.context.CVImport.analisarTextoCV(txtEn);
    assert.equal(parsedEn.nome, 'John Doe');
    assert.equal(parsedEn.email, 'john@doe.test');
    assert.equal(parsedEn.telefone, '+1 555-234-5678');
    assert.equal(parsedEn.morada, 'Austin, TX');
    assert.deepEqual([...parsedEn.competencias], ['Go', 'PostgreSQL', 'Redis', 'Kubernetes', 'gRPC']);
    assert.equal(parsedEn.experiencias[0].cargo, 'Staff Engineer');
    assert.equal(parsedEn.experiencias[0].data, 'Jan 2022 - Present');
    assert.equal(parsedEn.experiencias[0].empresa, 'Acme Inc');
    assert.equal(parsedEn.educacao[0], 'BSc Computer Science, UT Austin (2018)');
});

test('competências dinâmicas (1 a 20), diff antes vs depois e Undo funcionam na adaptação e tradução da IA', () => {
    const { context, elements, fields } = editor({ withDialogs: true });
    elements.cargoAlvo.textContent = 'Cargo inicial';
    elements.resumoTexto.textContent = 'Resumo inicial';
    fields.find(f => f.dataset.field === 'competencia1').textContent = 'Antiga 1';

    // Prompt gerado aceita lista dinâmica (1 a 20)
    elements.cvAtualInput.value = 'CV base';
    elements.jobDescriptionInput.value = 'Vaga';
    context.gerarPrompt('adaptar');
    assert.match(elements.promptOutput.value, /entre 1 e 20/);

    // Adaptação com 10 competências abre diff antes vs depois sem alterar o CV
    const dynamicResponse = {
        cargo: 'Tech Lead',
        resumo: 'Resumo adaptado',
        competencias: Array.from({ length: 10 }, (_, i) => ({ titulo: `Skill ${i + 1}`, descricao: `Detalhe ${i + 1}` }))
    };
    elements.respostaInput.value = JSON.stringify(dynamicResponse);
    context.aplicarResposta();
    assert.equal(elements.aiDiffDialog.open, true);
    assert.ok(elements.aiDiffContent.children.length >= 10);
    assert.equal(elements.cargoAlvo.textContent, 'Cargo inicial');

    // Cancelar não altera o CV
    context.cancelarAplicacaoIA();
    assert.equal(elements.aiDiffDialog.open, false);
    assert.equal(elements.cargoAlvo.textContent, 'Cargo inicial');
    assert.equal(fields.filter(f => /^competencia\d+$/.test(f.dataset.field)).length, 6);

    // Aplicar e confirmar ajusta para 10 competências e habilita Undo
    context.aplicarResposta();
    context.confirmarAplicacaoIA();
    assert.equal(elements.cargoAlvo.textContent, 'Tech Lead');
    assert.equal(fields.filter(f => /^competencia\d+$/.test(f.dataset.field)).length, 10);
    assert.equal(fields.find(f => f.dataset.field === 'competencia10').textContent, '• Skill 10: Detalhe 10');
    assert.equal(elements.btnUndo.disabled, false);

    // Undo restaura exatamente as 6 competências e os valores anteriores
    context.desfazerAlteracao();
    assert.equal(elements.cargoAlvo.textContent, 'Cargo inicial');
    assert.equal(fields.filter(f => /^competencia\d+$/.test(f.dataset.field)).length, 6);
    assert.equal(fields.find(f => f.dataset.field === 'competencia1').textContent, 'Antiga 1');

    // Tradução também abre diff e suporta Undo
    elements.languageControl.value = 'en';
    context.gerarPromptTraducao();
    elements.respostaInput.value = JSON.stringify({ cargo: 'Initial Role', resumo: 'Initial Summary', competencia1: 'Old 1' });
    context.aplicarTraducao();
    assert.equal(elements.aiDiffDialog.open, true);
    assert.equal(elements.cargoAlvo.textContent, 'Cargo inicial');
    context.confirmarAplicacaoIA();
    assert.equal(elements.cargoAlvo.textContent, 'Initial Role');
    context.desfazerAlteracao();
    assert.equal(elements.cargoAlvo.textContent, 'Cargo inicial');
});

test('DOCX e PDF suportam competências dinâmicas até 20 e caracteres acentuados PT/ES', async () => {
    const { context, fields } = editor();
    vm.runInContext(pdfLibBundle, context);
    context.docx = require('docx');
    context.ajustarEntradas(10, 1, 1);
    const data = Object.fromEntries(fields.map(field => [field.dataset.field, '']));
    Object.assign(data, {
        nome: 'José Conceição',
        cargo: 'Líder Técnico',
        morada: 'São Paulo, Brasil',
        resumo: 'Formação sólida em gestão, inovação & arquitetura.',
        competencia1: '• Liderança: Equipas ágeis',
        competencia9: 'Observabilidade',
        competencia10: 'Segurança Aplicacional',
        experiencia1Cargo: 'Arquiteto',
        experiencia1Data: '2020 – Atual',
        experiencia1Empresa: 'Empresa S.A.',
        experiencia1Detalhes: '• Redução de custos em 25%',
        educacao1: 'Pós-graduação em Computação'
    });
    assert.equal(context.entryCounts(data).skills, 10);

    const labels = vm.runInContext('({...CV_LANGUAGES["pt-BR"].labels, photo: CV_LANGUAGES["pt-BR"].photo})', context);
    const settings = { margem: 10, fonte: 'Georgia, serif', tamanho: 10, idioma: 'pt-BR' };

    const docxBlob = await context.criarDocumentoDocx(data, settings, labels, null);
    const extracted = await mammoth.extractRawText({ arrayBuffer: await docxBlob.arrayBuffer() });
    assert.ok(extracted.value.includes('Observabilidade'));
    assert.ok(extracted.value.includes('Segurança Aplicacional'));

    const pdfBlob = await context.criarDocumentoPdf(data, settings, labels, null);
    const loaded = await PDFLib.PDFDocument.load(new Uint8Array(await pdfBlob.arrayBuffer()));
    const text = extractPdfContentText(loaded);
    assert.ok(text.includes('Observabilidade'));
    assert.ok(text.includes('Seguran'));
    assert.ok(text.includes('Jos'));
});

test('index.html inclui Content-Security-Policy estrita sem unsafe-inline em scripts', () => {
    const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
    const match = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
    assert.ok(match, 'Meta tag CSP ausente');
    const csp = match[1];
    assert.match(csp, /default-src 'none'/);
    assert.match(csp, /connect-src 'none'/);
    assert.match(csp, /object-src 'none'/);
    assert.match(csp, /script-src 'self';/);
    assert.doesNotMatch(csp, /script-src[^;]*'unsafe-inline'/);
    assert.doesNotMatch(csp, /https?:\/\//i);
});

test('modais dinâmicos (diff IA e pré-visualização de importação) e confirmações de fallback respeitam o idioma da interface', async () => {
    const collectText = node => [node.textContent, ...(node.children || []).map(collectText)].filter(Boolean).join('\n');

    const { context, elements } = editor({ withDialogs: true });
    vm.runInContext("interfaceLanguage = 'en'", context);
    elements.cargoAlvo.textContent = 'Old Role';
    elements.respostaInput.value = JSON.stringify({
        cargo: 'New Role',
        resumo: 'New Summary',
        competencias: [{ titulo: 'Go', descricao: 'Backend' }]
    });
    context.aplicarResposta();
    const diffTextEn = collectText(elements.aiDiffContent);
    assert.match(diffTextEn, /\bBefore\b/);
    assert.match(diffTextEn, /\bAfter\b/);
    context.cancelarAplicacaoIA();

    vm.runInContext("interfaceLanguage = 'es'", context);
    context.aplicarResposta();
    const diffTextEs = collectText(elements.aiDiffContent);
    assert.match(diffTextEs, /\bAntes\b/);
    assert.match(diffTextEs, /Después/);
    context.cancelarAplicacaoIA();

    vm.runInContext("interfaceLanguage = 'en'", context);
    const txt = 'Jane Smith\nDesigner\njane@example.test\n\nSummary\nUX Lead\n\nSkills\nFigma\n\nExperience\nLead Designer 2021 - Present\nStudio\n- Design system\n\nEducation\nBA Design';
    await context.importarCVParaEditor({
        target: { files: [{ name: 'cv.txt', size: txt.length, text: async () => txt }], value: 'cv.txt' }
    });
    const previewEn = collectText(elements.importPreviewContent);
    assert.match(previewEn, /\bHeader\b/);
    assert.match(previewEn, /Name: Jane Smith/);
    assert.match(previewEn, /Professional Summary/);
    assert.match(previewEn, /Skills \(1\)/);
    assert.match(previewEn, /Experience \(1\)/);
    assert.match(previewEn, /Education \(1\)/);
    context.cancelarImportacaoEditor();

    // Fallbacks sem showModal usam mensagens específicas para adaptação e importação
    const fallback = editor({ withDialogs: false });
    vm.runInContext("interfaceLanguage = 'en'", fallback.context);
    const prompts = [];
    fallback.context.confirm = msg => { prompts.push(msg); return false; };
    fallback.elements.respostaInput.value = JSON.stringify({
        cargo: 'Lead', resumo: 'Summary', competencias: [{ titulo: 'JS', descricao: 'ES6' }]
    });
    fallback.context.aplicarResposta();
    await fallback.context.importarCVParaEditor({
        target: { files: [{ name: 'cv.txt', size: txt.length, text: async () => txt }], value: 'cv.txt' }
    });
    assert.match(prompts[0], /adaptation will replace role, summary and skills/);
    assert.match(prompts[1], /Importing the résumé will replace the current editor fields/);
});

test('PDF vetorial sanitiza símbolos Unicode fora de WinAnsi (setas, estrelas, emojis) sem falhar', async () => {
    const { context, fields } = editor();
    vm.runInContext(pdfLibBundle, context);
    const data = Object.fromEntries(fields.map(field => [field.dataset.field, '']));
    Object.assign(data, {
        nome: 'Alex 🚀 Silva',
        cargo: 'Tech Lead ★',
        resumo: 'Fluxo A → B com ganho ≈ 30% ✔',
        competencia1: '▸ Arquitetura'
    });
    const labels = vm.runInContext('({...CV_LANGUAGES["pt-BR"].labels, photo: CV_LANGUAGES["pt-BR"].photo})', context);
    const blob = await context.criarDocumentoPdf(data, { margem: 10, fonte: 'Arial, Helvetica, sans-serif', tamanho: 10, idioma: 'pt-BR' }, labels, null);
    const loaded = await PDFLib.PDFDocument.load(new Uint8Array(await blob.arrayBuffer()));
    const text = extractPdfContentText(loaded);
    assert.ok(text.includes('Alex  Silva') || text.includes('Alex Silva'));
    assert.ok(text.includes('A -> B'));
    assert.ok(text.includes('~= 30%'));
});

test('verificarPagina insere espaçadores e divisores A4 traduzidos sem cortar blocos e limpa ao recalcular', () => {
    const { context, elements } = editor({ realPagination: true });
    vm.runInContext("interfaceLanguage = 'en'", context);

    const sheet = elements['cv-sheet'];
    const insertedSpacers = [];
    const appendedDividers = [];
    const pageBreakNodes = [];

    const expParent = {
        id: 'experienceList',
        insertBefore(spacer) {
            insertedSpacers.push(spacer);
            pageBreakNodes.push(spacer);
        }
    };
    const straddlingBlock = {
        previousElementSibling: {},
        parentNode: expParent,
        getBoundingClientRect: () => ({ top: 1000, bottom: 1120, height: 120 })
    };

    sheet.style = {};
    sheet.scrollWidth = 794;
    sheet.clientWidth = 794;
    sheet.scrollHeight = 1400;
    sheet.getBoundingClientRect = () => ({ top: 0, width: 794, height: 1400 });
    sheet.cloneNode = () => ({
        classList: { add() {} },
        style: {},
        scrollWidth: 794,
        clientWidth: 794,
        getBoundingClientRect: () => ({ height: 1400 }),
        remove() {}
    });
    sheet.querySelectorAll = selector => {
        if (selector === '[data-page-break]') return pageBreakNodes;
        if (selector.includes('#experienceList > div')) return [straddlingBlock];
        return [];
    };
    sheet.appendChild = node => {
        appendedDividers.push(node);
        pageBreakNodes.push(node);
        return node;
    };

    context.document.body = { append() {} };
    context.document.createElement = tag => {
        const node = element();
        node.tagName = tag;
        node.style = {};
        node.getBoundingClientRect = () => ({ height: 1122 });
        node.remove = () => {
            const idx = pageBreakNodes.indexOf(node);
            if (idx >= 0) pageBreakNodes.splice(idx, 1);
        };
        return node;
    };
    context.window.getComputedStyle = () => ({ paddingTop: '38px' });

    const overflow = context.verificarPagina();
    assert.equal(overflow, true);
    assert.equal(elements.pageWarning.classList.contains('hidden'), false);
    assert.equal(insertedSpacers.length, 1);
    assert.equal(insertedSpacers[0].style.height, '160px'); // (1122 + 38) - 1000
    assert.equal(appendedDividers.length, 1);
    assert.equal(appendedDividers[0].style.top, '1122px');
    assert.equal(appendedDividers[0].children[0].textContent, 'Page 2');
    assert.equal(sheet.style.minHeight, '594mm');

    context.limparQuebrasPreview();
    assert.equal(pageBreakNodes.length, 0);
    assert.equal(sheet.style.minHeight, '');
});

test('carregarBiblioteca faz lazy loading local sem duplicar scripts e recupera após erro', async () => {
    const { context } = editor();
    const appended = [];
    context.document.head = {
        appendChild(el) { appended.push(el); }
    };
    context.document.createElement = tag => ({ tagName: tag, src: '', async: false, onload: null, onerror: null });

    const p1 = context.carregarBiblioteca('PDFLib');
    const p2 = context.carregarBiblioteca('PDFLib');
    assert.equal(appended.length, 1);
    assert.equal(appended[0].src, 'vendor/pdf-lib.browser.js');
    const fakePdfLib = { loaded: true };
    context.PDFLib = fakePdfLib;
    appended[0].onload();
    assert.equal(await p1, fakePdfLib);
    assert.equal(await p2, fakePdfLib);

    // Erro de carregamento limpa cache para permitir nova tentativa
    const pErr = context.carregarBiblioteca('docx');
    assert.equal(appended.length, 2);
    appended[1].onerror();
    assert.equal(await pErr, null);
    const pRetry = context.carregarBiblioteca('docx');
    assert.equal(appended.length, 3);
    context.docx = { ok: true };
    appended[2].onload();
    assert.deepEqual(await pRetry, { ok: true });
});

test('registrarAtividade aplica throttle de gravação e agendarVerificacaoPagina aplica debounce', () => {
    const { context, elements, setTime } = editor();
    let writes = 0;
    const origSet = context.sessionStorage.setItem;
    context.sessionStorage.setItem = (k, v) => {
        if (k === 'cveditor_session_activity') writes++;
        origSet(k, v);
    };
    elements.saveSession.checked = true;
    setTime(1000);
    context.registrarAtividade();
    assert.equal(writes, 1);
    setTime(5000);
    context.registrarAtividade();
    setTime(10000);
    context.registrarAtividade();
    assert.equal(writes, 1, 'Eventos rápidos dentro de 15s não devem regravar atividade');
    setTime(16000);
    context.registrarAtividade();
    assert.equal(writes, 2, 'Após 15s deve persistir nova atividade');

    let calls = 0;
    let scheduledFn = null;
    let cleared = 0;
    context.verificarPagina = () => { calls++; return false; };
    context.setTimeout = fn => { scheduledFn = fn; return 42; };
    context.clearTimeout = () => { cleared++; };
    context.agendarVerificacaoPagina();
    context.agendarVerificacaoPagina();
    assert.equal(calls, 0);
    assert.ok(cleared >= 2);
    scheduledFn();
    assert.equal(calls, 1);
});

test('Undo/Redo, atalhos seguros de teclado, Undo ao remover foto e reordenação/remoção individual de entradas', () => {
    const { context, elements, fields } = editor();
    const field = key => fields.find(f => f.dataset.field === key);

    field('experiencia1Cargo').textContent = 'Cargo A';
    field('experiencia1Empresa').textContent = 'Empresa A';
    field('experiencia2Cargo').textContent = 'Cargo B';
    field('experiencia2Empresa').textContent = 'Empresa B';

    // Reordenar experiência 2 para cima (índice 1 -> 0)
    assert.equal(context.moverEntrada('experiencia', 1, -1), true);
    assert.equal(field('experiencia1Cargo').textContent, 'Cargo B');
    assert.equal(field('experiencia1Empresa').textContent, 'Empresa B');
    assert.equal(field('experiencia2Cargo').textContent, 'Cargo A');
    assert.equal(elements.btnUndo.disabled, false);
    assert.equal(elements.btnRedo.disabled, true);

    // Atalho Ctrl+Z dentro de campo contenteditable é ignorado (preserva Undo nativo)
    let prevented = false;
    context.tratarAtalhosTeclado({
        ctrlKey: true, key: 'z', target: { tagName: 'P', isContentEditable: true },
        preventDefault() { prevented = true; }
    });
    assert.equal(prevented, false);
    assert.equal(field('experiencia1Cargo').textContent, 'Cargo B');

    // Atalho Ctrl+Z fora de campo editável desfaz e ativa Redo
    context.tratarAtalhosTeclado({
        ctrlKey: true, key: 'z', target: { tagName: 'BODY', isContentEditable: false },
        preventDefault() { prevented = true; }
    });
    assert.equal(prevented, true);
    assert.equal(field('experiencia1Cargo').textContent, 'Cargo A');
    assert.equal(elements.btnRedo.disabled, false);

    // Atalho Ctrl+Shift+Z refaz a alteração
    let redone = false;
    context.tratarAtalhosTeclado({
        ctrlKey: true, shiftKey: true, key: 'Z', target: { tagName: 'BODY', isContentEditable: false },
        preventDefault() { redone = true; }
    });
    assert.equal(redone, true);
    assert.equal(field('experiencia1Cargo').textContent, 'Cargo B');

    // Remover competência individual (índice 1 -> competencia2) desloca as demais e permite Undo
    field('competencia1').textContent = 'Skill 1';
    field('competencia2').textContent = 'Skill 2';
    field('competencia3').textContent = 'Skill 3';
    assert.equal(context.removerEntradaPorIndice('competencia', 1), true);
    assert.equal(fields.filter(f => /^competencia\d+$/.test(f.dataset.field)).length, 5);
    assert.equal(field('competencia2').textContent, 'Skill 3');
    context.desfazerAlteracao();
    assert.equal(fields.filter(f => /^competencia\d+$/.test(f.dataset.field)).length, 6);
    assert.equal(field('competencia2').textContent, 'Skill 2');

    // Remover foto grava snapshot Undo para reversão em 1 clique
    vm.runInContext("photoData = 'data:image/png;base64,iVBORw0KGgo='", context);
    elements.cvPhoto.src = 'data:image/png;base64,iVBORw0KGgo=';
    elements.includePhoto.checked = true;
    context.removerFoto();
    assert.equal(elements.includePhoto.checked, false);
    context.desfazerAlteracao();
    assert.equal(elements.includePhoto.checked, true);
    assert.equal(elements.cvPhoto.src, 'data:image/png;base64,iVBORw0KGgo=');
});

test('exportação PDF informa sucesso com nome do arquivo e contagem de páginas e validação rejeita arquivos malformados', async () => {
    const { context, elements, fields } = editor();
    vm.runInContext(pdfLibBundle, context);
    elements.btnPdf.childNodes = [];
    elements.btnPdf.replaceChildren = () => {};
    fields[0].textContent = 'Candidato Teste';
    context.document.createElement = () => ({ download: '', href: '', click() {}, remove() {} });
    context.document.body = { append() {} };
    context.URL = { createObjectURL() { return 'blob:pdf-ok'; } };

    await context.gerarPDF();
    assert.match(elements.pdfStatus.textContent, /CV\.pdf.*1 página/);

    // Rejeita backup JSON truncado, com campo extra e com tipo incorreto sem alterar o CV
    const invalidBackups = [
        '{"formato":"cv-editor","versao":2',
        JSON.stringify({ formato: 'cv-editor', versao: 2, campos: { ...Object.fromEntries(fields.map(f => [f.dataset.field, ''])), extra: 'x' }, configuracao: { margem: 10, fonte: 'Arial, Helvetica, sans-serif', tamanho: 10 }, fotografia: null }),
        JSON.stringify({ formato: 'cv-editor', versao: 2, campos: { ...Object.fromEntries(fields.map(f => [f.dataset.field, ''])), nome: 12345 }, configuracao: { margem: 10, fonte: 'Arial, Helvetica, sans-serif', tamanho: 10 }, fotografia: null })
    ];
    for (const badJson of invalidBackups) {
        await context.importarBackupJson({
            target: { files: [{ name: 'bad.json', size: badJson.length, text: async () => badJson }], value: 'bad.json' }
        });
        assert.match(elements.backupStatus.textContent, /^⚠️/);
        assert.equal(fields[0].textContent, 'Candidato Teste');
    }

    // Rejeita imagem JPEG falsificada (MIME image/jpeg mas bytes de texto)
    await assert.rejects(
        context.validarFoto('data:image/jpeg;base64,' + Buffer.from('not-a-jpeg-file').toString('base64')),
        /JPEG ou PNG válido/
    );
});
