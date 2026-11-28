const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const JSZip = require('jszip');
const mammothContext = vm.createContext({ TextDecoder, Uint8Array, ArrayBuffer, setTimeout, clearTimeout, console });
mammothContext.self = mammothContext;
vm.runInContext(fs.readFileSync(path.join(__dirname, '../vendor/mammoth.browser.js'), 'utf8'), mammothContext);
const mammoth = mammothContext.mammoth;

const script = fs.readFileSync(path.join(__dirname, '../editor.js'), 'utf8');
const interfaceScript = fs.readFileSync(path.join(__dirname, '../interface.js'), 'utf8');
const docxScript = fs.readFileSync(path.join(__dirname, '../docx-export.js'), 'utf8');

function element() {
    let text = '';
    return {
        value: '', hidden: false, checked: false, dataset: {}, attributes: {},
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
        setAttribute(name, value) { this.attributes[name] = value; },
        removeAttribute(name) { delete this[name]; },
        scrollIntoView() {},
        focus() {}
    };
}

function editor({ width = 300, height = 400, sessionData = new Map() } = {}) {
    let now = 0;
    const ids = ['respostaInput', 'cargoAlvo', 'resumoTexto', 'cv-sheet', 'editorStatus', 'aiPanel',
        'aiOutputText', 'aiResultBox', 'marginControl', 'fontControl', 'fontSizeControl', 'cvPhoto',
        'includePhoto', 'photoColumn', 'personalData', 'controlStatus', 'sessionWarning', 'pageWarning',
        'cvAtualInput', 'cvImportStatus', 'jobDescriptionInput', 'promptOutput', 'cvFileUpload', 'jobFileUpload', 'photoUpload',
        'promptBox', 'languageControl', 'feedbackDialog', 'donationOffer', 'donationLink', 'feedbackAfterPdf', 'feedbackFooter',
        'btnPdf', 'pdfStatus', 'btnDocx', 'docxStatus', 'saveSession', 'saveStatus', 'pdfCount', 'interfaceLanguage'];
    const elements = Object.fromEntries(ids.map(id => [id, element()]));
    Object.assign(elements.feedbackDialog, {
        open: false,
        showModal() { this.open = true; },
        close() { this.open = false; }
    });
    const labels = ['address', 'email', 'phone', 'summary', 'skills', 'experience', 'education']
        .map(key => Object.assign(element(), { dataset: { cvLabel: key } }));
    elements['cv-sheet'].querySelectorAll = () => labels;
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
            createElement() {
                return { href: '', click() { clickedLinks.push(this.href); } };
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
        Image: class {
            constructor() { this.naturalWidth = width; this.naturalHeight = height; }
            set src(value) { this.onload(); }
        },
        Date: class extends Date { static now() { return now; } },
        URL,
        atob,
        setTimeout() { return 1; },
        clearTimeout() {},
        console: { error() {} },
        confirm: () => true
    });
    vm.runInContext(interfaceScript, context);
    vm.runInContext(docxScript, context);
    vm.runInContext(script, context);
    context.verificarPagina = () => false;
    context.ajustarEntradas = () => {};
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
    ['menos de seis competências', JSON.stringify({ ...resposta(), competencias: resposta().competencias.slice(0, 5) })],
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

test('baixar PDF mantém o currículo e usa um link que não substitui a aba do editor', async () => {
    const { context, elements, fields } = editor();
    const sheet = elements['cv-sheet'];
    const original = {};
    elements.btnPdf.childNodes = [original];
    elements.btnPdf.replaceChildren = (...nodes) => { elements.btnPdf.childNodes = nodes; };
    fields[0].textContent = 'Nome de teste';
    fields[2].textContent = 'Resumo de teste';
    elements.cvAtualInput.value = 'Texto no assistente';
    const pdf = new Blob(['%PDF-1.4'], { type: 'application/pdf' });
    const worker = {
        set() { return this; },
        from() { return this; },
        toCanvas() { return this; },
        async get(key) {
            return key === 'canvas' ? { width: 210, height: 297 } : { inner: { ratio: 297 / 210 } };
        },
        toPdf() { return this; },
        async outputPdf(type) { assert.equal(type, 'blob'); return pdf; }
    };
    context.html2pdf = () => worker;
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
    context.URL = { createObjectURL(blob) { assert.equal(blob, pdf); return 'blob:cv-test'; } };

    await context.gerarPDF();

    assert.deepEqual(download, { url: 'blob:cv-test', name: 'CV.pdf', target: '_blank' });
    assert.equal(fields[0].textContent, 'Nome de teste');
    assert.equal(fields[2].textContent, 'Resumo de teste');
    assert.equal(elements.cvAtualInput.value, 'Texto no assistente');
    assert.equal(sheet.classList.contains('exporting'), false);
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
    elements.btnPdf.childNodes = [];
    fields[0].textContent = 'Nome preservado';
    let started = false;
    context.html2pdf = () => { started = true; };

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
