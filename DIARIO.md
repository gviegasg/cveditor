# Diário de desenvolvimento — CV Editor

Este diário reúne os onze commits da branch `main` desde o primeiro até `10eb63f`, além de marcos e alterações posteriores documentados durante o desenvolvimento. As datas e horas abaixo estão em **UTC**. O histórico disponível não permite reconstruir trabalhos anteriores ao primeiro commit ou versões que não tenham sido preservadas.

## 16 de novembro de 2026

### 02:10 — Primeira versão do editor

**Commit:** `e5558ef`

- Foi criada uma página HTML de currículo editável, inicialmente baseada no modelo então escolhido para o projeto. O conteúdo de exemplo era fictício.
- A folha A4 recebeu margens iguais nos quatro lados e variáveis no próprio arquivo para margem, família e tamanho da fonte e entrelinha. Foram oferecidas impressão pelo navegador e exportação direta em PDF.
- A foto podia ser inserida no currículo; nessa versão, as alterações eram guardadas automaticamente no navegador.
- Em vez de integrar uma API de IA, o assistente passou a gerar prompts para o usuário copiar em seu chat preferido. Havia opções para adaptar o currículo à vaga, preparar perguntas de entrevista e criar carta de apresentação.
- A resposta JSON de adaptação podia atualizar cargo, resumo e competências. O README inicial documentava o uso e a impressão.

### 03:16 — Correção do fluxo de adaptação e primeiros testes

**Commit:** `0920094`

- Foi corrigido o fluxo que fazia parecer que **Aplicar resposta ao CV** não funcionava: após aplicar uma resposta válida, o painel passou a fechar e uma confirmação a aparecer junto ao currículo.
- A resposta passou a ser validada antes de qualquer alteração: cargo e resumo não vazios e exatamente seis competências com título e descrição. Foram aceitos blocos de código ao redor do JSON.
- Respostas inválidas e ausência de campos passaram a mostrar erros sem atualização parcial. Foi acrescentado aviso caso a gravação no navegador falhasse.
- Foi criada a suíte de testes automatizados para respostas válidas e inválidas, campos ausentes e falha de armazenamento. A documentação explicou quais campos eram alterados.

## 17 de novembro de 2026

### 01:41 — Página inicial

**Commit:** `7ad6816`

- Foi adicionada uma página inicial com apresentação do serviço, explicação do fluxo e atalhos para o editor, mantido logo abaixo.
- A apresentação foi excluída da impressão. Na ocasião, foram relatadas verificações de navegação, layout móvel e impressão, com dez testes passando.

### 02:50 — Melhorias do MVP, privacidade e idiomas do currículo

**Commit:** `a8d9223`

- O JavaScript do editor foi separado em `editor.js`, e os campos de exemplo foram substituídos por orientações para preenchimento, ocultas na impressão e no PDF.
- A foto tornou-se opcional no documento. Foram exigidos JPEG ou PNG, resolução mínima de 300 × 400 pixels, tamanho máximo de 5 MB e recorte vertical.
- Foram adicionados controles visuais para margem, fonte e tamanho, além de inclusão e remoção de experiências e formações, com até 20 entradas por seção.
- Foi criado um aviso quando o conteúdo ultrapassa a área de uma folha A4. A exportação direta recebeu tratamento para evitar uma página extra causada por arredondamento quando o conteúdo cabe na folha.
- A gravação automática do currículo foi retirada: a sessão passou a ser descartada ao atualizar ou fechar a página, ou após duas horas de **inatividade**, com aviso prévio.
- Foram implementadas exportação e importação de backup JSON, validação antes de substituir dados e opções para recuperar, exportar ou apagar rascunhos guardados por versões anteriores.
- Foram adicionados idiomas do currículo: PT-BR, PT-PT, espanhol e inglês. Os títulos e orientações mudam, mas o texto escrito pelo usuário não é traduzido.
- Houve uma opção temporária entre dois modelos. Também foi preparada uma contribuição voluntária por link HTTPS, desativada enquanto não houver link configurado; downloads não foram limitados.
- As instruções de uso, privacidade e recuperação foram atualizadas. O commit registrou 19 testes passando.

### 02:55 — Retorno a um único modelo

**Commit:** `9e1ccc5`

- A escolha entre modelos foi removida a pedido do usuário, que não percebeu diferença suficiente entre eles. O formato original foi mantido.
- Backups com a antiga escolha de modelo continuaram aceitos, ignorando essa escolha. Os idiomas do currículo foram preservados.
- A documentação e os testes foram ajustados; o commit registrou 20 testes passando.

### 03:06 — Feedback e primeira publicação

**Commit:** `287bed1`

- Foi incluído um campo de feedback no fim da página e outro após o download direto do PDF, junto ao convite de apoio quando configurado.
- O botão prepara uma mensagem no aplicativo de e-mail do usuário; ele precisa revisá-la e confirmar o envio. O feedback não entra no backup.
- O projeto foi disponibilizado como beta no GitHub Pages, usando a branch `main` e HTTPS. A primeira implantação registrada do Pages corresponde a este commit.

### 03:21 — Idiomas independentes para página e currículo

**Commit:** `2ac3b44`

- PT-BR tornou-se o padrão de novas sessões. Foi criado um seletor da página com PT-BR, PT-PT, espanhol e inglês, independente do seletor de idioma do currículo.
- Foram traduzidos textos da interface, atributos acessíveis, mensagens e prompts; o idioma escolhido para o currículo passou a orientar a resposta solicitada à IA.
- Mudanças no idioma da página não substituem o conteúdo do usuário. Backups antigos sem idioma continuam interpretados como PT-PT.
- A implementação foi organizada em `interface.js`. Foram relatados testes dos quatro idiomas, preservação do conteúdo, prompt, aplicação de resposta, PDF e tela pequena; 22 testes automatizados passaram.

### 03:26 — Novo endereço de feedback

**Commit:** `69eeb4c`

- O destinatário do feedback foi alterado para o endereço atualmente exibido na página. O teste de preparação do e-mail foi atualizado e a mudança publicada.

### 04:19 — Revisão e reforço de segurança

**Commit:** `f5f4b98`

- A revisão identificou risco de dependência de scripts externos sem verificação de integridade e um possível carregamento remoto ao analisar HTML de backup legado.
- O CSS do Tailwind passou a ser gerado localmente; foram adicionados os arquivos e comandos necessários para reconstruí-lo. A biblioteca externa de PDF recebeu versão fixa e verificação de integridade.
- A conversão de rascunhos legados passou a analisar o conteúdo em um `template` inerte, sem inseri-lo na página. Foi adicionado um teste de conversão.
- Em teste sintético no Chromium, a importação preservou dados sem executar scripts nem registrar requisições para os endereços de teste. Uma biblioteca de PDF adulterada foi bloqueada pela verificação de integridade. Isso não substitui testes em outros navegadores ou uma auditoria completa.
- A documentação de privacidade foi atualizada; 23 testes automatizados passaram e a alteração foi publicada. Uma política de segurança de conteúdo restritiva ficou como melhoria futura.

### 04:32 — Benefícios e instruções mais claros

**Commit:** `0a4cbe3`

- A página inicial passou a explicar que escrita clara e experiência relevante para a vaga podem ajudar a chamar a atenção dos recrutadores, sem garantir entrevista ou seleção.
- Foram destacados o uso gratuito, a ausência de conta e a possibilidade de usar o chat de IA escolhido sem chave API.
- O passo a passo foi organizado em quatro etapas: preencher ou recuperar, preparar com IA opcional, aplicar e conferir, e salvar backup e PDF.
- Os textos foram atualizados nos quatro idiomas e os estilos regenerados. Foram verificados os idiomas, a preservação de conteúdo e tamanhos de tela diferentes; 23 testes passaram e a atualização foi publicada.

### 17:34 — Diário e revisão do README

**Commit:** `10eb63f`

- Foi elaborado este diário a partir do histórico acessível, dos registros de implantação e das decisões documentadas durante o projeto.
- O README foi revisto e complementado com o link da versão online, o acesso a este diário e esclarecimentos sobre segurança do backup e as duas formas de gerar PDF.

### 17:45 — Alinhamento das seções da página

**Commit:** `db26810`

- O cabeçalho, a apresentação, os controles do editor e o rodapé passaram a compartilhar as mesmas bordas laterais da folha do currículo, com espaço nas laterais em telas pequenas.
- A folha mantém o formato A4 na impressão e no PDF; os cartões de instruções se adaptam à largura da página.
- O alinhamento foi medido no navegador em larguras de tela diferentes, e o PDF e a impressão foram verificados com dados de teste. Os 23 testes automatizados passaram.

### 17:56 — Novo endereço e formulário de opinião

**Commit:** `84427d9`

- O repositório e o endereço do GitHub Pages foram alterados para `cveditor`, e o link da versão online foi atualizado.
- O formulário de opinião no rodapé teve a altura e o campo de texto reduzidos, mantendo a largura alinhada às demais seções.
- Foram verificados o alinhamento e os quatro idiomas em tela pequena; os 23 testes automatizados passaram.

### 18:13 — Orientações de preenchimento

**Commit:** `f89ec40`

- O título principal ficou 25% menor em telas pequenas e grandes.
- O primeiro cartão passou a sugerir que o texto seja preparado e salvo em um bloco de notas ou rascunho de e-mail, pois o site não guarda os dados, e orienta usar o celular na horizontal.
- As orientações foram traduzidas para os quatro idiomas; a opção de backup continua disponível para salvar e restaurar o currículo editável.
- A redução do título, os idiomas e os tamanhos de tela foram verificados no navegador; os 23 testes automatizados passaram.

### 21:06 — Ficheiros de texto e revisão responsiva

- O assistente passou a aceitar ficheiros `.txt` e `.docx` até 5 MB para o currículo e a vaga, com leitura no navegador. O texto carregado fica no assistente, não preenche automaticamente os campos.
- Os controles e avisos para salvar ou recuperar arquivos de sessão foram removidos; os rascunhos antigos guardados no navegador ainda podem ser recuperados ou apagados.
- O painel do assistente passou a caber em telas estreitas; a edição do currículo em telas pequenas foi adaptada para leitura, sem alterar a impressão e o PDF A4.
- Foram verificados, no Chromium, carregamento de TXT e DOCX, rejeição de PDF, idiomas, telas de celular, tablet e desktop, foto, aviso de excesso e PDF A4 de uma página. Os 24 testes automatizados passaram.

### 21:08 — Ajuste do texto inicial

- Foi retirada a expressão sobre não garantir a seleção do texto inicial, nos quatro idiomas da página.

## 18 de novembro de 2026

### Edição preservada ao baixar PDF

- O PDF passou a ser baixado sem navegar para fora da aba do editor. O currículo continua editável na mesma sessão, sem armazenamento automático. Quando o download direto não está disponível, o editor orienta a usar **Imprimir**.
- Os 26 testes automatizados passaram. No Chrome com tela móvel emulada, o download gerou um PDF A4 de uma página e deixou a aba, os campos e a margem intactos; foi possível editar o currículo novamente.

### Botões do editor reorganizados

- **Baixar PDF** ficou fixo no canto superior direito. **Limpar currículo** passou para abaixo da folha e manteve a confirmação antes de apagar dados.
- O botão **Imprimir** foi removido e os textos de orientação nos quatro idiomas passaram a indicar o download como ação principal. A opção nativa de impressão do navegador continua disponível.
- No Chromium, foram verificados o botão fixo em telas de celular, tablet e desktop, a confirmação de limpeza e a geração de um PDF A4 sem apagar o currículo. Os 26 testes automatizados passaram.
- A reversão `00ff3bb` desfez essas mudanças e a correção do download. Ambas foram reaplicadas a pedido do usuário, sem reescrever o histórico.

### Novo contato e janela de feedback

- O e-mail de contato foi atualizado nos dois formulários. Após o download do PDF, as sugestões e reclamações passaram a ficar em uma janela opcional, separada dos ajustes de fonte. O formulário do rodapé e o convite de apoio, quando configurado, foram mantidos.
- No Chromium, a janela foi verificada em tela pequena, nas orientações retrato e paisagem. Fechar preservou o currículo, e os dois formulários prepararam mensagens para o novo endereço sem enviá-las. Os 27 testes automatizados passaram.

### Popup de feedback simplificado

- O popup de sugestões e reclamações ficou compacto, sem escurecer a página. O conteúdo inicial inclui apenas o título, a caixa de texto e os botões para fechar e preparar o e-mail. As orientações e o convite de apoio ficaram no rodapé.

### Texto do editor no assistente de carreira

- O botão **Usar texto do editor** copia os campos preenchidos do resumo à formação para o assistente, sem os dados do cabeçalho. O mesmo recorte é usado quando o campo do currículo no assistente fica vazio. Nenhum dado é enviado à IA automaticamente.
- No Chromium com tela de celular emulada, a cópia e o prompt incluíram experiências e formações adicionadas sem incluir o cabeçalho. Os 30 testes automatizados passaram.

## 28 de novembro de 2026

### Recuperação da sessão, tradução e contador

- Foi adicionada uma opção desmarcada por padrão para recuperar nesta aba o currículo, a foto, os ajustes e os textos do assistente após atualizar. A cópia é removida ao desmarcar, ao limpar o currículo ou após duas horas de inatividade. O navegador pode restaurar ou duplicar abas, e falhas de armazenamento são informadas.
- O assistente passou a gerar um prompt para traduzir o endereço e os campos profissionais no idioma escolhido. O usuário envia o texto à IA de sua escolha e aplica a resposta manualmente após validação e confirmação; nome, e-mail, telefone e foto não são incluídos. Alterações posteriores no currículo ou idioma exigem novo prompt.
- Foi acrescentado um contador local à aba de downloads de PDF iniciados, que não representa um total global nem confirma se o arquivo foi gravado.
- Os 36 testes automatizados passaram. No Chromium com tela de celular emulada, foram conferidos recuperação após atualizar, preservação de quebras de linha, tradução manual, remoção da cópia ao desmarcar e manutenção do contador após atualizar. A geração iniciou o download; o navegador de teste não confirmou a gravação do arquivo.

### Download de DOCX editável

- Foi adicionada a opção **Baixar DOCX** nos ajustes do editor, gerada localmente com texto editável, títulos no idioma selecionado, campos adicionais, margens, fonte e foto opcional. O botão de PDF e seu contador foram mantidos; baixar o DOCX não altera o currículo na aba.
- O README explica como abrir o arquivo no Google Docs e avisa que a formatação pode variar. A biblioteca de geração e suas licenças foram incluídas no projeto; não há envio automático do documento.
- Os 39 testes automatizados passaram. No Chromium, a geração com e sem foto e a interface em telas de 320, 768 e 1280 pixels foram verificadas com dados fictícios. No LibreOffice, um exemplo abriu em uma página A4 e outro com vinte experiências e formações preservou as últimas entradas em três páginas. O Google Docs não foi testado diretamente.

## 10–11 de dezembro de 2026

### Refatoração técnica: PDF vetorial local, IndexedDB, perfis, backup JSON, importação DOCX/TXT, competências dinâmicas, diff IA, Undo e CSP

- **PDF vetorial nativo (zero CDN):** a dependência externa `html2pdf.js` (cdnjs) foi removida e substituída por `pdf-lib` (`1.17.1`, MIT), compilada localmente em `vendor/pdf-lib.browser.js` via `npm run build:vendor` (com licenças em `vendor/THIRD-PARTY-NOTICES.txt`). Foi criado `pdf-export.js` gerando PDFs A4 com texto selecionável e compatível com ATS, links clicáveis (`mailto:`, `tel:` e URLs), fotografia opcional com recorte proporcional (`80:105`), sanitização de símbolos Unicode fora de WinAnsi e paginação multi-página automática. A folha `@media print` foi ajustada com `@page { size: A4 portrait; margin: var(--margem); }` e `break-inside: avoid`.
- **Persistência em IndexedDB, múltiplos perfis e backup `.json`:** foi criado `storage.js` (wrapper em JS puro sobre IndexedDB) para eliminar limitações de quota de `sessionStorage` com fotografias e permitir guardar, alternar e apagar múltiplos perfis locais, preservando o temporizador de 2 horas de inatividade, o botão **Limpar CV** com confirmação e a migração de rascunhos legados (`localStorage` e `sessionStorage`). Foram adicionados os botões **Exportar Backup (.json)** e **Importar Backup (.json)** (v2 com retrocompatibilidade v1).
- **Importação heurística de `.docx`/`.txt` para o formulário:** foi criado `cv-import.js` reutilizando `vendor/mammoth.browser.js` para extrair cabeçalho, resumo, competências, experiências e formação em PT-PT, PT-BR, ES e EN, com pré-visualização em modal (`#importPreviewDialog`) antes de preencher o editor.
- **Competências dinâmicas (1–20), diff *Antes vs. Depois* e Undo:** competências passaram a ser dinâmicas (1 a 20) no editor, no prompt/validação da IA, no DOCX e no PDF. Antes de aplicar qualquer adaptação ou tradução JSON da IA, o editor mostra a comparação **Antes vs. Depois** (`#aiDiffDialog`) e grava automaticamente um ponto de restauro para **↩ Desfazer** (`undoStack`).
- **Pré-visualização multi-página A4 e reforço de segurança (CSP):** `verificarPagina()` passou a renderizar espaçadores e divisores visuais de página A4 (sem cortar blocos de experiência ou formação a meio), mantendo o aviso `#pageWarning`. Foi adicionada uma `<meta http-equiv="Content-Security-Policy">` restritiva em `index.html` (`default-src 'none'`, `script-src 'self'`, `connect-src 'none'`, `object-src 'none'`), removendo todos os handlers inline (`onclick`/`onchange`/`onsubmit`) em favor de delegação via `addEventListener`, e todas as labels dinâmicas dos novos modais e confirmações foram traduzidas nos 4 idiomas em `interface.js`.
- **Otimização de performance, carregamento sob demanda, UX e CI:** aplicados *throttle* (`15 s`) em `registrarAtividade()` e *debounce* (`150 ms`) em `verificarPagina()`; removido listener global de `click` do salvamento automático; minificado `vendor/mammoth.browser.js` (`696 KB → 315 KB`) e implementado *lazy loading* sob demanda para `pdf-lib`, `docx` e `mammoth`; adicionados **Redo** (`↪ Refazer`), atalhos seguros `Ctrl+Z`/`Ctrl+Shift+Z` (fora de campos editáveis), reordenação (`↑`/`↓`) e remoção individual (`×`) de entradas, Undo na remoção de foto, mensagem pós-PDF com número de páginas, `LICENSE` MIT, workflow de CI (`.github/workflows/ci.yml`) e revisão editorial completa do `README.md` em `pt-BR`.
- **Verificações:** `npm run build:vendor`, `npm run build:css` e suíte automatizada ampliada passando em `tests/editor.test.cjs` (alterações no *working tree*, prontas para commit).

## Situação e decisões registradas

- O editor atual é uma aplicação estática no navegador, 100% offline (sem CDNs, API de IA, conta ou backend próprio), protegida por CSP restritiva (`connect-src 'none'`). O armazenamento automático em IndexedDB é opcional e desativado por padrão; a sessão ativa expira após 2 horas de inatividade.
- A IA é opcional e recebe os dados somente quando o usuário envia o prompt ao serviço escolhido. O PDF fica no dispositivo e pode conter dados pessoais.
- Doações foram consideradas como contribuição voluntária; não há cobrança obrigatória nem limite diário de downloads. Publicidade e venda de banners foram discutidas, mas não foram implementadas.
- Na avaliação de produto e usabilidade, ficaram como oportunidades melhorias adicionais de acessibilidade e da qualidade textual do PDF direto. São itens de melhoria, não alterações concluídas neste diário.

Para registrar mudanças futuras, acrescenta uma entrada com data, commit, alterações, decisões e verificações realizadas, distinguindo o que foi planejado do que foi efetivamente publicado.
