# CV Editor

[![CI](https://github.com/gviegasg/cveditor/actions/workflows/ci.yml/badge.svg)](https://github.com/gviegasg/cveditor/actions/workflows/ci.yml)

Editor gratuito de currículos em formato **A4** que roda diretamente no navegador, sem conta, sem backend e sem CDNs externos.

Voltado a pessoas que querem editar o currículo com controle visual, exportar em **PDF vetorial** ou **DOCX editável** e adaptar o conteúdo para vagas usando o chat de IA de sua preferência — sem chave de API e sem envio automático de dados para servidores.

**Acesso rápido:** [Usar online](https://gviegasg.github.io/cveditor/) · [Diário de desenvolvimento](./DIARIO.md) · [Licença MIT](./LICENSE) · [Avisos de terceiros](./vendor/THIRD-PARTY-NOTICES.txt)

---

## Resumo de Recursos

| Recurso | Status |
| :--- | :--- |
| Editor visual A4 (`210 × 297 mm`) | Disponível |
| Exportação em PDF vetorial (texto selecionável + links) | Disponível |
| Exportação em DOCX editável (Word / Google Docs / LibreOffice) | Disponível |
| Importação heurística de `.docx` e `.txt` com pré-visualização | Disponível |
| Múltiplos perfis locais em IndexedDB | Disponível |
| Backup portátil `.json` (`v1` / `v2`) | Disponível |
| Seções dinâmicas (`1` a `20`), reordenação (`↑`/`↓`) e Undo/Redo | Disponível |
| Prompts para IA (adaptação, entrevista, carta e tradução) + Diff | Disponível |
| Backend remoto / conta / analytics | Não utilizados |
| Chamadas automáticas de IA / CDNs externos | Não utilizados |

---

## Escopo e Funcionalidades

- **Editor A4 interativo:** campos `contenteditable` com colagem em texto simples (proteção contra HTML colado), margens (`5–25 mm`), fonte (`Arial`, `Calibri`, `Georgia`, `Times New Roman`) e tamanho base (`8–18 px`).
- **Seções dinâmicas (`1` a `20` itens):** adicione, remova individualmente (`×`) ou reordene (`↑`/`↓`) **Competências**, **Experiências** e **Formações**.
- **Fotografia opcional:** aceita JPEG ou PNG (mínimo `300 × 400 px`, máximo `5 MB`), com validação de assinatura binária, recorte vertical (`80:105`), opção de ocultar antes de exportar e suporte a **Desfazer** ao remover.
- **PDF vetorial (favorece leitura por ATS):** gerado localmente com `pdf-lib`, contendo texto selecionável, links clicáveis (`mailto:`, `tel:`, `http(s)://`), foto recortada, paginação multi-página automática e confirmação pós-exportação com quantidade de páginas. O PDF usa texto selecionável e um layout simples, o que favorece a leitura por sistemas ATS; a compatibilidade final depende do sistema utilizado por cada empresa.
- **DOCX editável:** gerado localmente com `docx`, mantendo títulos no idioma selecionado, competências dinâmicas, margens, fonte e foto opcional.
- **Importação de `.docx` / `.txt` para o editor:** parser heurístico multilíngue (`pt-BR`, `pt-PT`, `es`, `en`) usando `mammoth`, exibindo pré-visualização das seções detectadas antes de substituir o formulário.
- **Persistência local (IndexedDB) e perfis:** salvamento automático opcional sem os limites curtos de cota do `sessionStorage` para fotos, além de salvar, alternar e excluir múltiplos perfis locais.
- **Backup portátil (`.json`):** exporta e restaura o estado completo (campos, foto, idioma, ajustes visuais e textos do assistente).
- **Assistente de carreira + Diff + Undo/Redo:**
  - Gera prompts estruturados para adaptação (`1` a `20` competências), entrevista, carta de apresentação e tradução (excluindo nome, e-mail, telefone e foto).
  - Exibe comparação **Antes vs. Depois** antes de aplicar qualquer JSON da IA.
  - Histórico **↩ Desfazer** / **↪ Refazer** (até 20 estados) com atalhos `Ctrl+Z` / `Ctrl+Shift+Z` (`Cmd` no macOS) ativos fora de campos editáveis, preservando o desfazer nativo de texto.
- **Pré-visualização multi-página A4:** aviso de excesso de 1 página acompanhado de espaçadores e divisores visuais A4 que evitam cortar blocos de experiência ou formação ao meio, além de `@media print` dedicado.

---

## Stack Tecnológica

| Camada | Tecnologia | Versão | Papel |
| :--- | :--- | :--- | :--- |
| **Interface** | HTML5 + Vanilla JS (ES6+) | — | Aplicação estática *zero-framework* e *zero-backend* |
| **Estilos** | Tailwind CSS | `3.4.19` | CSS utilitário pré-compilado localmente em `styles.css` |
| **PDF Vetorial** | `pdf-lib` | `1.17.1` | Carregado sob demanda (`vendor/pdf-lib.browser.js`) |
| **Exportação DOCX** | `docx` | `9.16.2` | Carregado sob demanda (`vendor/docx.browser.js`) |
| **Leitura DOCX** | `mammoth` | `1.13.0` | Carregado sob demanda (`vendor/mammoth.browser.js`) |
| **Persistência** | IndexedDB API (nativa) | — | Wrapper leve em `storage.js` (`cv_editor_db`) |
| **Bundler (dev)** | `esbuild` | `0.28.2` | Empacotamento e minificação em `vendor/` |
| **Testes** | Node.js Test Runner (`node --test`) + `jszip` | Node `18.19+` / `3.10.2` | Testes automatizados unitários e de integração |

---

## Estrutura do Projeto

```text
.
├── index.html                  # Markup, estilos A4/@media print, CSP estrita e modais <dialog>
├── editor.js                   # Estado, validações, sessão, perfis, backup, Undo/Redo, diff, paginação e lazy loader
├── interface.js                # Internacionalização (pt-BR, pt-PT, es, en) e templates de prompts
├── pdf-export.js               # Gerador de PDF vetorial A4 (PDFLib)
├── docx-export.js              # Gerador de DOCX editável (docx)
├── storage.js                  # Wrapper JS puro sobre IndexedDB (CVStorage)
├── cv-import.js                # Parser heurístico de currículos .docx/.txt (CVImport)
├── tailwind.css                # Entrada do Tailwind CSS
├── styles.css                  # CSS compilado (pronto para uso sem build)
├── vendor/                     # Bundles locais minificados (carregados sob demanda) + THIRD-PARTY-NOTICES.txt
├── scripts/vendor-licenses.cjs # Gerador automático de avisos de licença
├── tests/editor.test.cjs       # Suíte automatizada de testes (Node.js)
├── .github/workflows/ci.yml    # Pipeline de CI (testes, builds e verificação de artefatos)
├── DIARIO.md                   # Histórico de decisões e entregas do projeto
└── LICENSE                     # Licença MIT
```

---

## Como Executar Localmente

### Uso imediato (sem instalar dependências)
Os estilos (`styles.css`) e os bundles locais (`vendor/`) já estão compilados no repositório:

```bash
git clone https://github.com/gviegasg/cveditor.git
cd cveditor
python3 -m http.server 4173 --bind 127.0.0.1
```

Abra `http://127.0.0.1:4173/` no navegador.

> **Por que usar um servidor HTTP local?** Embora `index.html` possa ser aberto diretamente via `file://`, vários navegadores aplicam restrições a **IndexedDB**, downloads e carregamento dinâmico de scripts quando executados sob origem `file://`.

### Desenvolvimento, build e testes
Requer **Node.js 18.19+** (recomendado **Node 20 LTS**) e **npm**:

```bash
npm ci
npm test
```

| Script | Descrição |
| :--- | :--- |
| `npm test` | Executa a suíte automatizada em `tests/editor.test.cjs` via `node --test`. |
| `npm run build:css` | Recompila e minifica `styles.css` a partir de `tailwind.css`. |
| `npm run build:vendor` | Recompila e minifica `mammoth`, `docx` e `pdf-lib` em `vendor/` e atualiza `vendor/THIRD-PARTY-NOTICES.txt`. |

---

## Privacidade, Segurança e Sessão

A aplicação funciona localmente no navegador e **não envia dados do currículo automaticamente** para nenhum servidor.

### Onde cada dado fica
- **Memória da aba:** estado ativo durante a edição (descartado ao fechar a página caso o salvamento automático esteja desativado).
- **IndexedDB local:** usado somente se você ativar **Salvar automaticamente no navegador** ou salvar **Perfis locais**.
- **Arquivos exportados (`.pdf`, `.docx`, `.json`):** gravados apenas no seu dispositivo; não são apagados pelo editor.
- **Prompts de IA:** copiados manualmente para a área de transferência; apenas o texto que você colar no serviço de IA escolhido é compartilhado com esse serviço.
- **Feedback:** o botão **Preparar e-mail** abre um link `mailto:` no seu cliente de e-mail para revisão manual antes do envio.

> **Aviso de segurança:** O IndexedDB é armazenamento local do navegador, mas **não é criptografado pelo aplicativo**. Em dispositivos compartilhados, não ative o salvamento automático sem necessidade e limpe os dados locais ao terminar.

### Comportamento da sessão de 2 horas de inatividade
- Aos **115 minutos** de inatividade, um aviso é exibido no editor.
- Ao atingir **2 horas (120 minutos)** sem interação:
  - o conteúdo em memória é limpo (campos, foto, assistente, pilhas de Undo/Redo e contador de PDF);
  - o **rascunho automático de sessão** (`__session__`) no IndexedDB e os registros temporários em `sessionStorage` são removidos;
  - **perfis nomeados** salvos explicitamente na barra de perfis permanecem no IndexedDB até serem excluídos manualmente pelo usuário;
  - para continuar em outro momento ou dispositivo com segurança, exporte um **Backup (.json)** antes de sair.

### Endurecimento técnico
- **Content-Security-Policy (CSP) estrita:** `default-src 'none'; script-src 'self'; connect-src 'none'; object-src 'none';` — **sem `'unsafe-inline'` em scripts** (zero handlers inline em `index.html`) e sem conexões de rede.
- **Anti-XSS:** colagem em texto simples nos campos editáveis, construção de modais apenas com `textContent` e migração legada analisada em `<template>` inerte.

---

## Esquema do Backup JSON

O arquivo exportado (`CV-backup.json`) segue um esquema versionado validado integralmente antes de substituir qualquer dado no editor:

```json
{
  "formato": "cv-editor",
  "versao": 2,
  "exportadoEm": "2026-12-11T15:00:00.000Z",
  "idiomaPagina": "pt-BR",
  "configuracao": {
    "margem": 10,
    "fonte": "Arial, Helvetica, sans-serif",
    "tamanho": 10,
    "idioma": "pt-BR"
  },
  "campos": {
    "nome": "",
    "cargo": "",
    "morada": "",
    "email": "",
    "telefone": "",
    "resumo": "",
    "competencia1": "",
    "experiencia1Cargo": "",
    "experiencia1Data": "",
    "experiencia1Empresa": "",
    "experiencia1Detalhes": "",
    "educacao1": ""
  },
  "fotografia": null,
  "textos": {
    "cvAtualInput": "",
    "jobDescriptionInput": "",
    "respostaInput": ""
  }
}
```

- **Regras de validação e migração:** aceita `versao: 1` (legado de 6 competências) e `versao: 2` (`1` a `20` competências, experiências e formações); versões desconhecidas, chaves extras/ausentes, margens/fontes fora dos limites ou fotos sem assinatura binária JPEG/PNG válida (mín. `300 × 400 px`, máx. `5 MB`) são rejeitadas sem alterar o currículo atual.

---

## Limitações Conhecidas

- **Importação heurística de `.docx`/`.txt`:** documentos com tabelas complexas, múltiplas colunas, cabeçalhos/rodapés ou formatação incomum podem exigir revisão manual após importar.
- **Diferenças entre formatos:** PDF vetorial, DOCX e visualização no navegador podem apresentar pequenas variações de quebra de linha ou espaçamento (no PDF, `Arial`/`Calibri` utilizam `Helvetica` e `Georgia`/`Times New Roman` utilizam `TimesRoman` em codificação WinAnsi, com sanitização automática de símbolos fora desse conjunto).
- **Compatibilidade com ATS:** depende do parser específico de cada empresa; revise sempre o PDF gerado.
- **Sem sincronização entre dispositivos:** perfis em IndexedDB ficam restritos ao navegador atual (use **Exportar/Importar Backup `.json`** para transferir).
- **IA externa opcional:** a qualidade de adaptação e tradução depende do serviço de IA escolhido pelo usuário.

---

## Internacionalização (i18n)

A interface e os títulos do currículo funcionam com **idiomas independentes**:
- Português (Brasil) — padrão (`pt-BR`)
- Português (Portugal) (`pt-PT`)
- Español (`es`)
- English (`en`)

Trocar o idioma do CV altera apenas títulos e orientações; para traduzir o conteúdo escrito, use o fluxo **Prompt: Traduzir texto do CV** no assistente ✨.

---

## Testes

A suíte automatizada (`npm test`) executa em Node.js (`tests/editor.test.cjs`) cobrindo:
- validação de campos dinâmicos (`1` a `20`), configurações visuais, idiomas e fotos (assinatura binária, MIME e dimensões);
- serialização, validação e restauração de backups `.json` (`v1` e `v2`) e migração legada (`localStorage`);
- persistência em IndexedDB (com mock de transações), múltiplos perfis e expiração de 2 horas de inatividade;
- geração de **PDF vetorial** (texto selecionável, links `mailto:`/`tel:`/`https://`, foto, multi-página, sanitização Unicode) e **DOCX editável**;
- parser heurístico de `.docx`/`.txt`, pré-visualização, rejeição de arquivos inválidos/corrompidos e lazy loading de bibliotecas;
- prompts de IA, exclusão de dados pessoais, modal de diff *Antes vs. Depois*, **Undo/Redo**, atalhos seguros de teclado e reordenação/remoção individual de entradas;
- cálculo de quebra visual multi-página A4, *throttle* de atividade, *debounce* de paginação, ausência de handlers inline e CSP estrita (`script-src 'self'`).

**Ainda fora da automação atual:** testes E2E em navegador real (Playwright/Chromium) para validação visual de `@media print`, IndexedDB nativo do browser e layouts responsivos em dispositivos móveis.

---

## Roadmap

- Captura de screenshots/GIFs demonstrativos em `docs/images/`.
- Modularização de `editor.js` em arquivos menores por responsabilidade.
- Suíte E2E em navegador real (Playwright) integrada ao CI.
- Suporte opcional a fontes TTF embutidas no PDF (Unicode completo), cor de destaque personalizável e PWA para uso offline após a primeira visita.

*(Sincronização em nuvem permanece fora do escopo para preservar a arquitetura zero-backend e a política `connect-src 'none'`.)*

---

## Licenças

Este projeto é distribuído sob a licença **MIT** ([LICENSE](./LICENSE)). As licenças das bibliotecas empacotadas em `vendor/` estão reunidas em [vendor/THIRD-PARTY-NOTICES.txt](./vendor/THIRD-PARTY-NOTICES.txt).
