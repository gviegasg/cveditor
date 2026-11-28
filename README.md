# CV Editor

Editor gratuito de currículo no navegador, com fotografia opcional, PDF em A4, DOCX editável e prompts para o chat de IA escolhido pelo utilizador.
Uma escrita clara e experiências relevantes para a vaga podem ajudar a chamar a atenção dos recrutadores, sem garantir uma entrevista ou seleção.

[Usar o CV Editor online](https://gviegasg.github.io/cveditor/) · [Diário de desenvolvimento](./DIARIO.md)

## Utilização

Acede à versão online ou abre `index.html` num navegador moderno. A página inicial explica o processo e o editor está logo abaixo. Os textos em cinzento nos campos são orientações: não fazem parte do CV impresso. Guarda também o texto num bloco de notas ou rascunho de e-mail, pois a recuperação opcional só dura a sessão. Em telas pequenas, a edição é adaptada ao ecrã; o PDF e a impressão mantêm o formato A4. A orientação horizontal pode facilitar o preenchimento.

1. Preenche os campos do currículo. O editor começa com seis competências, três experiências e três formações; os controlos permitem adicionar ou remover experiências e formações (até 20 por secção).
2. Opcionalmente, escolhe uma fotografia JPEG ou PNG de **pelo menos 300 × 400 pixels**, com **até 5 MB**. A imagem é recortada verticalmente. Podes desmarcar **Incluir foto no CV** antes de descarregar o PDF.
3. Ajusta a margem, a fonte e o tamanho diretamente nos controlos do editor. Se o conteúdo exceder uma página A4, surge um aviso; revê também a pré-visualização do navegador.
4. Opcionalmente, marca **Guardar os dados nesta aba durante a sessão** para recuperá-los após atualizar a página. O aviso junto à opção indica se a gravação falhou.
5. Usa **Descarregar PDF** (no canto superior direito) para gerar o documento A4. O botão fica acessível enquanto percorres a página e o currículo continua editável na mesma aba após o download. O contador mostra downloads iniciados nesta sessão, não um total global nem arquivos cuja gravação no dispositivo foi confirmada. A impressão do navegador não é contada. O PDF é gerado a partir de uma imagem e depende da biblioteca carregada pela internet. Se precisares de um PDF com texto selecionável, usa a opção de impressão do próprio navegador. O PDF não pode ser usado para retomar a edição depois de terminar a sessão.
6. Para um documento editável, usa **Descarregar DOCX** nos ajustes do editor. O ficheiro inclui os campos preenchidos, os títulos no idioma escolhido e a foto se estiver marcada. Mantém margem, fonte e tamanho aproximados, mas o aspeto e a paginação podem variar entre programas. Revê o documento depois de o abrir.
7. Se precisares de recomeçar, usa **Limpar CV**, abaixo da folha. O editor só apaga os dados da sessão após a tua confirmação.

Para editar no Google Docs, envia o DOCX para o Google Drive e abre-o com o Documentos Google; podes optar por guardá-lo como documento Google. O envio é feito pelo utilizador e partilha o ficheiro com o Google. O DOCX pode ser editado fora do site, mas carregá-lo no assistente apenas lê o texto e **não preenche os campos do editor**.

A página começa em português do Brasil e oferece português de Portugal, espanhol e inglês no seletor do cabeçalho. O idioma da página e o do CV são independentes; ambos começam em português do Brasil numa sessão nova. O idioma do CV altera os títulos e as orientações, mas **não traduz automaticamente o texto escrito**. Podes usar o fluxo manual de tradução no assistente, descrito abaixo.

## Privacidade e duração da sessão

O editor não envia o CV para um servidor. Por padrão, os dados ficam na memória e são descartados ao atualizar ou fechar a página, ou após **duas horas de inatividade**. Com a opção de recuperação marcada, o CV, a fotografia, os ajustes, os textos de currículo e vaga e a resposta no assistente são guardados no armazenamento de sessão do navegador, para recuperar após atualização na mesma aba. O prompt gerado deve ser criado novamente após atualizar. Ao desmarcar, a cópia guardada é removida sem apagar o conteúdo atualmente na página; **Limpar CV** apaga também a cópia.

Esse armazenamento normalmente termina ao fechar a aba e também expira após duas horas de inatividade, mas alguns navegadores podem restaurar abas e os seus dados após o fecho ou duplicá-los numa nova aba. Em dispositivos partilhados, desmarca a opção antes de sair. O armazenamento pode falhar ou exceder a quota do navegador, especialmente com fotografias; nesse caso aparece um aviso e a opção é desativada. Guarda o texto noutro lugar antes de sair. O contador de downloads e a hora da última atividade são guardados separadamente na sessão da aba, mesmo sem marcar a opção. Ao regressar a uma página suspensa, o prazo de inatividade é verificado.

O PDF e o DOCX são ficheiros no dispositivo do utilizador: não são apagados pelo editor e podem conter dados pessoais. Guarda-os num local seguro. O DOCX é criado no navegador com uma biblioteca distribuída com o site; o editor não o envia a um servidor. Ao copiar o prompt ou enviá-lo a um serviço de IA, os dados incluídos ficam na área de transferência ou são partilhados com esse serviço. A biblioteca de PDF é carregada de um CDN, que pode receber dados de ligação, como o endereço IP; o navegador verifica a integridade da versão utilizada.

Uma versão anterior guardava rascunhos no navegador. Se existirem, o editor mostra opções para os recuperar ou apagar. Esses dados antigos permanecem no navegador até serem apagados pelo utilizador. A recuperação converte até seis competências e 20 experiências ou formações por secção. Se a fotografia antiga não cumprir os requisitos, podes recuperar apenas o texto. Se a estrutura não puder ser convertida, os dados antigos não são apagados.

## Assistente de carreira

O painel ✨ gera prompts sem chave API:

1. Em **O teu CV atual**, clica em **Usar texto do editor** para rever uma cópia do resumo profissional, competências, experiência e formação antes de gerar o prompt. Só são incluídos os campos preenchidos dessas secções, sem nome, cargo do cabeçalho, contactos ou fotografia. Se deixares o campo vazio, o prompt usa as mesmas secções. Também podes colar ou carregar o texto do CV atual (`.txt` ou `.docx`, até 5 MB).
2. Cola ou carrega o anúncio da vaga (`.txt` ou `.docx`, até 5 MB) e gera um prompt de adaptação, entrevista ou carta. Os ficheiros são lidos no navegador e o texto aparece no assistente; não preenchem automaticamente os campos do currículo.
3. Copia o prompt para o chat de IA escolhido. Para adaptação, cola a resposta JSON no painel e aplica-a.
4. Revê os resultados: apenas o cargo, o resumo e as seis competências são substituídos. Nome, contactos, experiência, formação e fotografia mantêm-se.

A resposta de adaptação precisa de `cargo`, `resumo` e exatamente seis `competencias`, cada uma com `titulo` e `descricao`. Um bloco de código à volta do JSON é aceite. O utilizador deve confirmar a veracidade de qualquer conteúdo gerado por IA.

### Tradução do texto

1. Seleciona o idioma de destino em **Idioma do CV** e, no assistente ✨, escolhe **Prompt: Traduzir texto do CV**.
2. Revê e copia o prompt para o chat de IA que escolheres. Ele inclui o endereço, o cargo e os campos profissionais preenchidos, inclusive experiências e formações adicionais. Os campos de nome, e-mail, telefone e fotografia não são incluídos, mas outros campos podem conter dados pessoais. O serviço de IA recebe o conteúdo que escolheres enviar.
3. Cola a resposta JSON no passo 4 e escolhe **Aplicar tradução ao CV**. A aplicação pede confirmação e valida todos os campos antes de alterar o documento. Se mudares o CV ou o idioma depois de gerar o prompt, gera um novo para evitar substituir edições. Após uma atualização, também é necessário gerar o prompt novamente.
4. Revê a tradução e os factos: a qualidade depende do serviço de IA escolhido. A alteração de idioma, por si só, não traduz nem envia os dados automaticamente.

## Feedback e contribuições voluntárias

Após **Descarregar PDF**, abre-se uma janela compacta com uma caixa de texto para sugestões e reclamações. Fecha-a para continuar a editar o mesmo CV. O formulário também está disponível no fim da página. **Preparar e-mail** abre uma mensagem para `cveditorweb@gmail.com` no aplicativo de e-mail do utilizador, que deve revê-la e confirmar o envio. Se o aplicativo não abrir, podes usar o endereço mostrado no rodapé. Não incluas dados pessoais ou o CV na mensagem. O editor não envia nem guarda o feedback automaticamente.

Não há limite de downloads nem pagamento obrigatório. Para ativar o convite opcional de apoio no rodapé após o download, define `DONATION_URL` em `editor.js` com um link público HTTPS de uma página de doação. Enquanto estiver vazio, o convite não aparece. O link abre o serviço escolhido noutro separador; consulta as condições e a política de privacidade desse serviço antes de o configurar.

## Testes

Executa `npm test` para os testes automatizados. Os fluxos de foto, ficheiros de texto, impressão e sessão devem também ser verificados no navegador.

O CSS gerado está incluído no projeto, pelo que não é necessário instalar dependências para utilizar o editor. Após alterar classes no HTML ou JavaScript, executa `npm ci` e `npm run build:css` para atualizar `styles.css`.

As bibliotecas locais para ler e gerar DOCX e os seus avisos de licença estão em `vendor/`. Após alterar a versão das dependências, executa `npm run build:vendor` para regenerá-los.
