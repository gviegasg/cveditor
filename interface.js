// Each entry contains the Portuguese (Portugal), Portuguese (Brazil), Spanish and English versions.
const INTERFACE_TEXTS = [
    ['Descarregar DOCX', 'Baixar DOCX', 'Descargar DOCX', 'Download DOCX'],
    ['Ficheiro editável no Word e no Google Docs. Revê o formato após abrir: a paginação pode variar.', 'Arquivo editável no Word e no Google Docs. Revise o formato após abrir: a paginação pode variar.', 'Archivo editable en Word y Google Docs. Revisa el formato al abrirlo: la paginación puede variar.', 'Editable in Word and Google Docs. Check the layout after opening: pagination can vary.'],
    ['Guarda o teu currículo', 'Salve seu currículo', 'Guarda tu currículum', 'Save your résumé'],
    ['Usa Descarregar PDF no canto superior direito (PDF vetorial selecionável e compatível com ATS) ou Descarregar DOCX nos ajustes do editor. Podes guardar múltiplos perfis localmente e exportar ou importar um backup .json para retomar a edição a qualquer momento.', 'Use Baixar PDF no canto superior direito (PDF vetorial selecionável e compatível com ATS) ou Baixar DOCX nos ajustes do editor. Você pode salvar múltiplos perfis localmente e exportar ou importar um backup .json para retomar a edição a qualquer momento.', 'Usa Descargar PDF en la esquina superior derecha (PDF vectorial seleccionable y compatible con ATS) o Descargar DOCX en los ajustes del editor. Puedes guardar varios perfiles localmente y exportar o importar una copia .json para retomar la edición en cualquier momento.', 'Use Download PDF in the upper-right corner (selectable, ATS-friendly vector PDF) or Download DOCX in the editor settings. You can save multiple local profiles and export or import a .json backup to resume editing anytime.'],
    ['Guarda primeiro o texto num bloco de notas ou num rascunho de e-mail. Depois, preenche os campos abaixo e adiciona uma foto se quiseres.', 'Salve primeiro o texto em um bloco de notas ou em um rascunho de e-mail. Depois, preencha os campos abaixo e adicione uma foto se quiser.', 'Guarda primero el texto en un bloc de notas o en un borrador de correo. Después, completa los campos de abajo y añade una foto si quieres.', 'First save your text in a notes app or an email draft. Then fill in the fields below and add a photo if you wish.'],
    ['O editor funciona 100% no teu navegador, sem servidores nem bibliotecas externas via CDN. Por padrão, os dados são descartados após 2 horas de inatividade ou ao usar Limpar CV; podes ativar a gravação local em IndexedDB, guardar múltiplos perfis ou exportar um backup .json portátil. Se enviares um prompt a um serviço de IA, partilharás com ele apenas os dados incluídos nesse prompt.', 'O editor funciona 100% no seu navegador, sem servidores nem bibliotecas externas via CDN. Por padrão, os dados são descartados após 2 horas de inatividade ou ao usar Limpar currículo; você pode ativar a gravação local em IndexedDB, salvar múltiplos perfis ou exportar um backup .json portátil. Se enviar um prompt a um serviço de IA, você compartilhará com ele apenas os dados incluídos nesse prompt.', 'El editor funciona 100% en tu navegador, sin servidores ni bibliotecas externas vía CDN. Por defecto, los datos se descartan tras 2 horas de inactividad o al usar Borrar currículum; puedes activar el guardado local en IndexedDB, guardar varios perfiles o exportar una copia .json portátil. Si envías un prompt a un servicio de IA, compartirás con él solo los datos incluidos en ese prompt.', 'The editor runs 100% in your browser, with no backend servers or external CDN libraries. By default, active session data is cleared after 2 hours of inactivity or when clicking Clear résumé; you can enable local IndexedDB saving, store multiple profiles, or export a portable .json backup. If you send a prompt to an AI service, you share only the data included in that prompt.'],
    ['Guardar automaticamente no navegador (IndexedDB)', 'Salvar automaticamente no navegador (IndexedDB)', 'Guardar automáticamente en el navegador (IndexedDB)', 'Save automatically in browser (IndexedDB)'],
    ['Guarda o CV, a fotografia (sem limite curto de quota), os ajustes e os textos do assistente localmente. Ao desmarcar, o rascunho automático é apagado. A sessão ativa expira após 2 horas de inatividade para segurança em dispositivos partilhados.', 'Salva o currículo, a foto (sem limite curto de cota), os ajustes e os textos do assistente localmente. Ao desmarcar, o rascunho automático é apagado. A sessão ativa expira após 2 horas de inatividade para segurança em dispositivos compartilhados.', 'Guarda el currículum, la foto (sin límite corto de cuota), los ajustes y los textos del asistente localmente. Al desmarcar, el borrador automático se elimina. La sesión activa caduca tras 2 horas de inactividad por seguridad en equipos compartidos.', 'Saves the résumé, photo (without low quota limits), settings and assistant texts locally. Unchecking removes the automatic draft. The active session expires after 2 hours of inactivity for safety on shared devices.'],
    ['DOCX editável no Word e no Google Docs. O backup .json guarda o estado completo (textos, foto e ajustes) para continuares depois.', 'DOCX editável no Word e no Google Docs. O backup .json salva o estado completo (textos, foto e ajustes) para continuar depois.', 'DOCX editable en Word y Google Docs. La copia .json guarda el estado completo (textos, foto y ajustes) para continuar después.', 'DOCX editable in Word and Google Docs. The .json backup saves the full state (text, photo and settings) so you can resume later.'],
    ['Adicionar competência', 'Adicionar competência', 'Añadir competencia', 'Add skill'],
    ['Remover última competência', 'Remover última competência', 'Eliminar última competencia', 'Remove last skill'],
    ['Exportar Backup (.json)', 'Exportar Backup (.json)', 'Exportar Copia (.json)', 'Export Backup (.json)'],
    ['Importar Backup (.json)', 'Importar Backup (.json)', 'Importar Copia (.json)', 'Import Backup (.json)'],
    ['Importar CV para o Editor (.docx/.txt)', 'Importar currículo para o Editor (.docx/.txt)', 'Importar CV al Editor (.docx/.txt)', 'Import Résumé to Editor (.docx/.txt)'],
    ['↩ Desfazer', '↩ Desfazer', '↩ Deshacer', '↩ Undo'],
    ['↪ Refazer', '↪ Refazer', '↪ Rehacer', '↪ Redo'],
    ['Mover para cima', 'Mover para cima', 'Subir', 'Move up'],
    ['Mover para baixo', 'Mover para baixo', 'Bajar', 'Move down'],
    ['Remover entrada', 'Remover entrada', 'Eliminar entrada', 'Remove entry'],
    ['Perfis locais:', 'Perfis locais:', 'Perfiles locales:', 'Local profiles:'],
    ['Rascunho atual', 'Rascunho atual', 'Borrador actual', 'Current draft'],
    ['Nome do perfil (ex: CV Engenharia)', 'Nome do perfil (ex: CV Engenharia)', 'Nombre del perfil (ej.: CV Ingeniería)', 'Profile name (e.g. Engineering CV)'],
    ['Guardar perfil', 'Salvar perfil', 'Guardar perfil', 'Save profile'],
    ['Novo perfil', 'Novo perfil', 'Nuevo perfil', 'New profile'],
    ['Apagar perfil', 'Apagar perfil', 'Eliminar perfil', 'Delete profile'],
    ['Pré-visualização da importação do CV', 'Pré-visualização da importação do currículo', 'Vista previa de importación del currículum', 'Résumé import preview'],
    ['Confirma os campos detetados abaixo antes de substituir o conteúdo atual do editor. Poderás reverter com «Desfazer».', 'Confirme os campos detectados abaixo antes de substituir o conteúdo atual do editor. Você poderá reverter com «Desfazer».', 'Confirma los campos detectados abajo antes de reemplazar el contenido actual del editor. Podrás revertirlo con «Deshacer».', 'Review the detected fields below before replacing the current editor content. You can revert with “Undo”.'],
    ['Cancelar', 'Cancelar', 'Cancelar', 'Cancel'],
    ['Confirmar e preencher editor', 'Confirmar e preencher editor', 'Confirmar y rellenar editor', 'Confirm and fill editor'],
    ['Rever alterações antes de aplicar', 'Revisar alterações antes de aplicar', 'Revisar cambios antes de aplicar', 'Review changes before applying'],
    ['Compara os campos antes e depois de aplicar a resposta da IA. Poderás reverter com «Desfazer» após confirmar.', 'Compare os campos antes e depois de aplicar a resposta da IA. Você poderá reverter com «Desfazer» após confirmar.', 'Compara los campos antes y después de aplicar la respuesta de la IA. Podrás revertirlo con «Deshacer» después de confirmar.', 'Compare fields before and after applying the AI response. You can revert with “Undo” after confirming.'],
    ['Confirmar e aplicar', 'Confirmar e aplicar', 'Confirmar y aplicar', 'Confirm and apply'],
    ['Antes', 'Antes', 'Antes', 'Before'],
    ['Depois', 'Depois', 'Después', 'After'],
    ['Cabeçalho', 'Cabeçalho', 'Encabezado', 'Header'],
    ['Nome', 'Nome', 'Nombre', 'Name'],
    ['Cargo', 'Cargo', 'Puesto', 'Role'],
    ['Morada', 'Endereço', 'Dirección', 'Address'],
    ['Email', 'E-mail', 'Correo', 'Email'],
    ['Telefone', 'Telefone', 'Teléfono', 'Phone'],
    ['Resumo Profissional', 'Resumo Profissional', 'Perfil Profesional', 'Professional Summary'],
    ['Competências', 'Competências', 'Competencias', 'Skills'],
    ['Experiência', 'Experiência', 'Experiencia', 'Experience'],
    ['Formação', 'Formação', 'Formación', 'Education'],
    ['Página', 'Página', 'Página', 'Page'],
    ['página', 'página', 'página', 'page'],
    ['páginas', 'páginas', 'páginas', 'pages'],
    ['O conteúdo excede uma página A4. A pré-visualização mostra a quebra de página; reduz o texto, a fonte ou a margem se preferires 1 página.', 'O conteúdo ultrapassa uma página A4. A pré-visualização mostra a quebra de página; reduza o texto, a fonte ou a margem se preferir 1 página.', 'El contenido supera una página A4. La vista previa muestra el salto de página; reduce el texto, la fuente o el margen si prefieres 1 página.', 'Content exceeds one A4 page. The preview shows page breaks; shorten text, reduce font size or narrow margins if you prefer 1 page.'],
    ['O idioma altera títulos e orientações, não o texto escrito. Para traduzi-lo, usa o prompt de tradução no assistente ✨.', 'O idioma altera títulos e orientações, não o texto escrito. Para traduzi-lo, use o prompt de tradução no assistente ✨.', 'El idioma cambia los títulos y las indicaciones, no el texto escrito. Para traducirlo, usa el prompt de traducción en el asistente ✨.', 'The language changes headings and guidance, not your text. To translate it, use the translation prompt in the ✨ assistant.'],
    ['Downloads de PDF iniciados nesta sessão:', 'Downloads de PDF iniciados nesta sessão:', 'Descargas de PDF iniciadas en esta sesión:', 'PDF downloads started this session:'],
    ['Prompt: Traduzir texto do CV', 'Prompt: Traduzir texto do currículo', 'Prompt: Traducir texto del currículum', 'Prompt: Translate résumé text'],
    ['Seleciona o idioma do CV, gera o prompt e envia-o à IA que escolheres. O prompt inclui a morada e os campos profissionais preenchidos, mas não os campos de nome, email, telefone ou foto. Revê o conteúdo: outros campos podem conter dados pessoais.', 'Selecione o idioma do currículo, gere o prompt e envie-o à IA que escolher. O prompt inclui o endereço e os campos profissionais preenchidos, mas não os campos de nome, e-mail, telefone ou foto. Revise o conteúdo: outros campos podem conter dados pessoais.', 'Selecciona el idioma del currículum, genera el prompt y envíalo a la IA que elijas. El prompt incluye la dirección y los campos profesionales completados, pero no los campos de nombre, correo, teléfono ni foto. Revisa el contenido: otros campos pueden contener datos personales.', 'Select the résumé language, generate the prompt and send it to your chosen AI. The prompt includes the address and filled professional fields, but not the name, email, phone or photo fields. Review the content: other fields may contain personal data.'],
    ['Se usaste IA, cola a resposta JSON no painel e escolhe o botão correspondente à adaptação ou tradução. Revê a escrita e confirma os factos.', 'Se usou IA, cole a resposta JSON no painel e escolha o botão correspondente à adaptação ou tradução. Revise a escrita e confira os fatos.', 'Si usaste IA, pega la respuesta JSON en el panel y elige el botón correspondiente a la adaptación o traducción. Revisa la redacción y comprueba los datos.', 'If you used AI, paste the JSON response into the panel and select the button for adaptation or translation. Review the writing and check the facts.'],
    ['4 · Cola a resposta da IA (adaptação ou tradução)', '4 · Cole a resposta da IA (adaptação ou tradução)', '4 · Pega la respuesta de la IA (adaptación o traducción)', '4 · Paste the AI response (adaptation or translation)'],
    ['Aplicar tradução ao CV', 'Aplicar tradução ao currículo', 'Aplicar traducción al currículum', 'Apply translation to résumé'],
    ['Cola aqui o JSON da resposta da IA', 'Cole aqui o JSON da resposta da IA', 'Pega aquí el JSON de la respuesta de la IA', 'Paste the JSON AI response here'],
    ['CV Editor — Criar currículo', 'CV Editor — Criar currículo', 'CV Editor — Crear currículum', 'CV Editor — Create a résumé'],
    ['Idioma da página', 'Idioma da página', 'Idioma de la página', 'Page language'],
    ['Navegação principal', 'Navegação principal', 'Navegación principal', 'Main navigation'],
    ['Como funciona', 'Como funciona', 'Cómo funciona', 'How it works'],
    ['Abrir editor', 'Abrir editor', 'Abrir editor', 'Open editor'],
    ['Versão beta · Gratuita', 'Versão beta · Gratuita', 'Versión beta · Gratis', 'Beta version · Free'],
    ['Um currículo claro,', 'Um currículo claro,', 'Un currículum claro,', 'A clear résumé,'],
    ['direcionado à vaga.', 'direcionado à vaga.', 'adaptado a la oferta.', 'tailored to the job.'],
    ['Uma escrita clara e experiências relevantes para a vaga podem chamar a atenção dos recrutadores e aumentar as tuas hipóteses de entrevista.', 'Uma escrita clara e experiências relevantes para a vaga podem chamar a atenção dos recrutadores e aumentar suas chances de entrevista.', 'Una redacción clara y experiencias relevantes para la oferta pueden llamar la atención de los reclutadores y aumentar tus posibilidades de entrevista.', 'Clear writing and experience relevant to the job can catch recruiters’ attention and improve your chances of an interview.'],
    ['Começar a editar', 'Começar a editar', 'Empezar a editar', 'Start editing'],
    ['Gratuito e sem conta · Edita no navegador · Usa a IA que preferires, sem chave API', 'Gratuito e sem conta · Edite no navegador · Use a IA que preferir, sem chave de API', 'Gratis y sin cuenta · Edita en el navegador · Usa la IA que prefieras, sin clave API', 'Free, no account · Edit in your browser · Use your preferred AI without an API key'],
    ['Preparação de candidatura', 'Preparação para a candidatura', 'Preparación de la candidatura', 'Application preparation'],
    ['Um processo simples', 'Um processo simples', 'Un proceso sencillo', 'A simple process'],
    ['Personaliza o teu currículo', 'Personalize seu currículo', 'Personaliza tu currículum', 'Personalize your résumé'],
    ['Adapta-o à vaga com o teu chat de IA', 'Adapte-o à vaga com seu chat de IA', 'Adáptalo a la oferta con tu chat de IA', 'Adapt it to the job with your AI chat'],
    ['Revê e descarrega o PDF', 'Revise e baixe o PDF', 'Revisa y descarga el PDF', 'Review and download the PDF'],
    ['Usar IA é opcional. Escolhe o serviço que preferires e revê sempre a resposta.', 'Usar IA é opcional. Escolha o serviço que preferir e sempre revise a resposta.', 'Usar IA es opcional. Elige el servicio que prefieras y revisa siempre la respuesta.', 'AI is optional. Choose the service you prefer and always review its response.'],
    ['Cria, adapta e guarda o teu currículo', 'Crie, adapte e salve seu currículo', 'Crea, adapta y guarda tu currículum', 'Create, adapt and save your résumé'],
    ['01 · Edita', '01 · Edite', '01 · Edita', '01 · Edit'],
    ['Preenche o currículo', 'Preencha o currículo', 'Completa el currículum', 'Fill in your résumé'],
    ['Como o site não guarda as tuas informações, escreve e guarda primeiro o texto num bloco de notas ou num rascunho de e-mail. Depois, preenche os campos abaixo e adiciona uma foto se quiseres.', 'Como o site não salva suas informações, escreva e salve primeiro o texto em um bloco de notas ou em um rascunho de e-mail. Depois, preencha os campos abaixo e adicione uma foto se quiser.', 'Como el sitio no guarda tu información, escribe y guarda primero el texto en un bloc de notas o en un borrador de correo. Después, completa los campos de abajo y añade una foto si quieres.', 'Because the site does not save your information, first write and save your text in a notes app or an email draft. Then fill in the fields below and add a photo if you wish.'],
    ['No telemóvel, a edição é adaptada ao ecrã; usa-o na horizontal se preferires. Confirma o formato no PDF.', 'No celular, a edição é adaptada à tela; use-o na horizontal se preferir. Confira o formato no PDF.', 'En el móvil, la edición se adapta a la pantalla; úsalo en horizontal si lo prefieres. Comprueba el formato en el PDF.', 'On a phone, editing adapts to the screen; turn it sideways if you prefer. Check the layout in the PDF.'],
    ['02 · Adapta', '02 · Adapte', '02 · Adapta', '02 · Adapt'],
    ['Prepara com IA (opcional)', 'Prepare com IA (opcional)', 'Prepara con IA (opcional)', 'Prepare with AI (optional)'],
    ['No assistente ✨, usa «Usar texto do editor» para copiar as secções profissionais. Também podes colar ou carregar a vaga e o CV em .txt ou .docx. Revê o texto e gera o prompt para o chat de IA que escolheres.', 'No assistente ✨, use «Usar texto do editor» para copiar as seções profissionais. Você também pode colar ou carregar a vaga e o currículo em .txt ou .docx. Revise o texto e gere o prompt para o chat de IA que escolher.', 'En el asistente ✨, elige «Usar texto del editor» para copiar las secciones profesionales. También puedes pegar o cargar la oferta y el currículum en .txt o .docx. Revisa el texto y genera el prompt para el chat de IA que elijas.', 'In the ✨ assistant, choose “Use editor text” to copy the professional sections. You can also paste or upload the job description and résumé as .txt or .docx. Review the text and generate a prompt for your chosen AI chat.'],
    ['03 · Revê', '03 · Revise', '03 · Revisa', '03 · Review'],
    ['Aplica e confirma', 'Aplique e confira', 'Aplica y comprueba', 'Apply and check'],
    ['Se usaste IA, cola a resposta JSON no painel e clica em Aplicar resposta ao CV. Apenas o cargo, o resumo e seis competências mudam. Revê a escrita e confirma os factos.', 'Se usou IA, cole a resposta JSON no painel e clique em Aplicar resposta ao currículo. Apenas cargo, resumo e seis competências mudam. Revise a escrita e confira os fatos.', 'Si usaste IA, pega la respuesta JSON en el panel y haz clic en Aplicar respuesta al currículum. Solo cambian el puesto, el perfil y seis competencias. Revisa la redacción y comprueba los datos.', 'If you used AI, paste the JSON response into the panel and select Apply response to résumé. Only the role, summary and six skills change. Review the writing and check the facts.'],
    ['04 · Guarda', '04 · Salve', '04 · Guarda', '04 · Save'],
    ['Guarda e gera o PDF', 'Salve e gere o PDF', 'Guarda y genera el PDF', 'Save and create your PDF'],
    ['Usa Descarregar PDF no canto superior direito. Podes continuar a editar na mesma aba. Guarda também o texto noutro lugar: não é possível retomar a edição pelo PDF.', 'Use Baixar PDF no canto superior direito. Você pode continuar editando na mesma aba. Salve também o texto em outro lugar: não é possível retomar a edição pelo PDF.', 'Usa Descargar PDF en la esquina superior derecha. Puedes seguir editando en la misma pestaña. Guarda también el texto en otro lugar: no se puede retomar la edición desde el PDF.', 'Use Download PDF in the upper-right corner. You can keep editing in the same tab. Save the text elsewhere too: you cannot resume editing from the PDF.'],
    ['O editor não guarda o CV automaticamente nem o envia para um servidor. Os dados desta sessão são descartados ao atualizar ou fechar a página, ou após 2 horas de inatividade. O PDF fica no teu dispositivo. Se enviares o prompt a um serviço de IA, estarás a partilhar com ele os dados incluídos. O site carrega a biblioteca de PDF de um fornecedor externo, que pode receber dados de ligação como o endereço IP.', 'O editor não salva o currículo automaticamente nem o envia para um servidor. Os dados desta sessão são descartados ao atualizar ou fechar a página, ou após 2 horas de inatividade. O PDF fica no seu dispositivo. Se enviar o prompt a um serviço de IA, você compartilhará com ele os dados incluídos. O site carrega a biblioteca de PDF de um fornecedor externo, que pode receber dados de conexão, como o endereço IP.', 'El editor no guarda el currículum automáticamente ni lo envía a un servidor. Los datos de esta sesión se descartan al actualizar o cerrar la página, o tras 2 horas de inactividad. El PDF permanece en tu dispositivo. Si envías el prompt a un servicio de IA, compartirás con él los datos incluidos. El sitio carga la biblioteca de PDF de un proveedor externo, que puede recibir datos de conexión como la dirección IP.', 'The editor does not automatically save your résumé or send it to a server. Session data is discarded when you reload or close the page, or after 2 hours of inactivity. The PDF remains on your device. If you send the prompt to an AI service, you share the included data with that service. The site loads the PDF library from an external provider, which may receive connection data such as your IP address.'],
    ['O teu espaço', 'Seu espaço', 'Tu espacio', 'Your workspace'],
    ['Editor de currículo', 'Editor de currículo', 'Editor de currículum', 'Résumé editor'],
    ['Clica nos campos da folha para os preencher.', 'Clique nos campos da folha para preenchê-los.', 'Haz clic en los campos de la hoja para completarlos.', 'Click the fields on the page to fill them in.'],
    ['Descarregar PDF', 'Baixar PDF', 'Descargar PDF', 'Download PDF'],
    ['Limpar CV', 'Limpar currículo', 'Borrar currículum', 'Clear résumé'],
    ['Idioma do CV', 'Idioma do currículo', 'Idioma del currículum', 'Résumé language'],
    ['Margem (mm)', 'Margem (mm)', 'Margen (mm)', 'Margin (mm)'],
    ['Fonte', 'Fonte', 'Fuente', 'Font'],
    ['Tamanho (px)', 'Tamanho (px)', 'Tamaño (px)', 'Size (px)'],
    ['Incluir foto no CV', 'Incluir foto no currículo', 'Incluir foto en el currículum', 'Include photo in résumé'],
    ['Escolher foto', 'Escolher foto', 'Elegir foto', 'Choose photo'],
    ['Remover foto', 'Remover foto', 'Eliminar foto', 'Remove photo'],
    ['JPEG/PNG · mínimo 300 × 400 px · máximo 5 MB · recorte vertical', 'JPEG/PNG · mínimo 300 × 400 px · máximo 5 MB · recorte vertical', 'JPEG/PNG · mínimo 300 × 400 px · máximo 5 MB · recorte vertical', 'JPEG/PNG · minimum 300 × 400 px · maximum 5 MB · portrait crop'],
    ['Adicionar experiência', 'Adicionar experiência', 'Añadir experiencia', 'Add experience'],
    ['Remover última experiência', 'Remover última experiência', 'Eliminar última experiencia', 'Remove last experience'],
    ['Adicionar formação', 'Adicionar formação', 'Añadir formación', 'Add education'],
    ['Remover última formação', 'Remover última formação', 'Eliminar última formación', 'Remove last education'],
    ['O idioma altera os títulos e as orientações; escreve os teus dados no idioma escolhido.', 'O idioma altera os títulos e as orientações; escreva seus dados no idioma escolhido.', 'El idioma cambia los títulos y las indicaciones; escribe tus datos en el idioma elegido.', 'The language changes headings and guidance; write your details in your chosen language.'],
    ['Sugestões e reclamações', 'Sugestões e reclamações', 'Sugerencias y reclamaciones', 'Suggestions and complaints'],
    ['Fechar', 'Fechar', 'Cerrar', 'Close'],
    ['Se o editor te ajudou, podes apoiar o projeto com uma contribuição voluntária.', 'Se o editor ajudou você, apoie o projeto com uma contribuição voluntária.', 'Si el editor te ayudó, puedes apoyar el proyecto con una contribución voluntaria.', 'If the editor helped you, you can support the project with a voluntary contribution.'],
    ['Apoiar o projeto', 'Apoiar o projeto', 'Apoyar el proyecto', 'Support the project'],
    ['Sugestão ou comentário (até 1500 caracteres)', 'Sugestão ou comentário (até 1500 caracteres)', 'Sugerencia o comentario (hasta 1500 caracteres)', 'Suggestion or comment (up to 1500 characters)'],
    ['Abre o teu aplicativo de e-mail para confirmares o envio a', 'Abra seu aplicativo de e-mail para confirmar o envio para', 'Abre tu aplicación de correo para confirmar el envío a', 'Open your email app to confirm sending to'],
    ['. Não incluas dados pessoais ou o teu CV.', '. Não inclua dados pessoais ou seu currículo.', '. No incluyas datos personales ni tu currículum.', '. Do not include personal data or your résumé.'],
    ['Preparar e-mail', 'Preparar e-mail', 'Preparar correo', 'Prepare email'],
    ['Sugestão para o CV Editor', 'Sugestão para o CV Editor', 'Sugerencia para CV Editor', 'Feedback for CV Editor'],
    ['O conteúdo excede uma página A4. Reduz o texto, a fonte ou a margem antes de descarregar o PDF.', 'O conteúdo ultrapassa uma página A4. Reduza o texto, a fonte ou a margem antes de baixar o PDF.', 'El contenido supera una página A4. Reduce el texto, el tamaño de letra o el margen antes de descargar el PDF.', 'The content exceeds one A4 page. Shorten the text, reduce the font size or narrow the margin before downloading the PDF.'],
    ['Há um rascunho guardado pela versão anterior. Ele continua no navegador até ser apagado. Recupera-o antes de o apagares.', 'Há um rascunho salvo pela versão anterior. Ele permanece no navegador até ser apagado. Recupere-o antes de excluí-lo.', 'Hay un borrador guardado por la versión anterior. Permanece en el navegador hasta eliminarlo. Recupéralo antes de eliminarlo.', 'A draft saved by the previous version remains in the browser until deleted. Recover it before deleting it.'],
    ['Recuperar rascunho antigo', 'Recuperar rascunho antigo', 'Recuperar borrador anterior', 'Recover old draft'],
    ['Apagar dados antigos', 'Apagar dados antigos', 'Eliminar datos anteriores', 'Delete old data'],
    ['Partilha a tua opinião', 'Compartilhe sua opinião', 'Comparte tu opinión', 'Share your feedback'],
    ['Encontraste algum problema ou tens uma sugestão para melhorar o editor?', 'Encontrou algum problema ou tem uma sugestão para melhorar o editor?', '¿Encontraste algún problema o tienes una sugerencia para mejorar el editor?', 'Found a problem or have a suggestion to improve the editor?'],
    ['Coach de Carreira', 'Assistente de carreira', 'Asistente de carrera', 'Career assistant'],
    ['Fechar assistente', 'Fechar assistente', 'Cerrar asistente', 'Close assistant'],
    ['Sem chave API: gera um prompt, envia-o no teu chat de IA preferido (ChatGPT, Gemini, Copilot…) e, no caso da adaptação do CV, cola aqui a resposta para aplicar ao documento.', 'Sem chave de API: gere um prompt, envie-o ao seu chat de IA preferido (ChatGPT, Gemini, Copilot…) e, para adaptar o currículo, cole aqui a resposta para aplicá-la ao documento.', 'Sin clave API: genera un prompt, envíalo a tu chat de IA preferido (ChatGPT, Gemini, Copilot…) y, para adaptar el currículum, pega aquí la respuesta para aplicarla al documento.', 'No API key: generate a prompt and send it to your preferred AI chat (ChatGPT, Gemini, Copilot…). To adapt the résumé, paste the response here to apply it.'],
    ['Aceita apenas ficheiros .txt ou .docx até 5 MB. O texto carregado aqui fica apenas no assistente; para preencher os campos do CV automaticamente, usa «Importar CV para o Editor».', 'Aceita apenas arquivos .txt ou .docx de até 5 MB. O texto carregado aqui fica apenas no assistente; para preencher os campos do currículo automaticamente, use «Importar currículo para o Editor».', 'Solo acepta archivos .txt o .docx de hasta 5 MB. El texto cargado aquí queda solo en el asistente; para rellenar los campos del currículum automáticamente, usa «Importar CV al Editor».', 'Only .txt or .docx files up to 5 MB are accepted. Text uploaded here stays in the assistant only; to fill the résumé fields automatically, use “Import Résumé to Editor”.'],
    ['1 · O teu CV atual (opcional)', '1 · Seu currículo atual (opcional)', '1 · Tu currículum actual (opcional)', '1 · Your current résumé (optional)'],
    ['Usar texto do editor', 'Usar texto do editor', 'Usar texto del editor', 'Use editor text'],
    ['Do resumo à formação, sem os dados do cabeçalho do CV.', 'Do resumo à formação, sem os dados do cabeçalho do currículo.', 'Del perfil a la formación, sin los datos del encabezado del currículum.', 'From the summary through education, without the résumé header.'],
    ['📎 Carregar CV .txt ou .docx', '📎 Carregar currículo .txt ou .docx', '📎 Cargar currículum .txt o .docx', '📎 Upload résumé .txt or .docx'],
    ['2 · Anúncio da vaga', '2 · Anúncio da vaga', '2 · Oferta de empleo', '2 · Job description'],
    ['📎 Carregar vaga .txt ou .docx', '📎 Carregar vaga .txt ou .docx', '📎 Cargar oferta .txt o .docx', '📎 Upload job .txt or .docx'],
    ['🎯 Gerar prompt: Adaptar CV à vaga', '🎯 Gerar prompt: Adaptar currículo à vaga', '🎯 Generar prompt: Adaptar currículum a la oferta', '🎯 Generate prompt: Adapt résumé to job'],
    ['Prompt: Entrevista', 'Prompt: Entrevista', 'Prompt: Entrevista', 'Prompt: Interview'],
    ['Prompt: Carta', 'Prompt: Carta', 'Prompt: Carta', 'Prompt: Cover letter'],
    ['3 · Prompt gerado — copia e envia na tua IA', '3 · Prompt gerado — copie e envie para sua IA', '3 · Prompt generado — cópialo y envíalo a tu IA', '3 · Generated prompt — copy and send to your AI'],
    ['📋 Copiar prompt', '📋 Copiar prompt', '📋 Copiar prompt', '📋 Copy prompt'],
    ['4 · Cola a resposta da IA (só para "Adaptar CV")', '4 · Cole a resposta da IA (somente para "Adaptar currículo")', '4 · Pega la respuesta de la IA (solo para "Adaptar currículum")', '4 · Paste the AI response (only for "Adapt résumé")'],
    ['✅ Aplicar resposta ao CV', '✅ Aplicar resposta ao currículo', '✅ Aplicar respuesta al currículum', '✅ Apply response to résumé'],
    ['Gera PDF vetorial pelo navegador (recomendado)', 'Gera PDF vetorial pelo navegador (recomendado)', 'Genera un PDF vectorial desde el navegador (recomendado)', 'Generate a vector PDF using the browser (recommended)'],
    ['Descarta as edições desta sessão', 'Descarta as edições desta sessão', 'Descarta los cambios de esta sesión', 'Discard this session’s edits'],
    ['O que podemos melhorar?', 'O que podemos melhorar?', '¿Qué podemos mejorar?', 'What can we improve?'],
    ['Escreve aqui a tua mensagem', 'Escreva sua mensagem aqui', 'Escribe aquí tu mensaje', 'Write your message here'],
    ['Cola aqui o teu CV atual ou usa o botão abaixo. Se deixares vazio, usamos as secções profissionais do editor.', 'Cole seu currículo atual aqui ou use o botão abaixo. Se deixar vazio, usaremos as seções profissionais do editor.', 'Pega aquí tu currículum actual o usa el botón de abajo. Si lo dejas vacío, usaremos las secciones profesionales del editor.', 'Paste your current résumé here or use the button below. If left blank, the editor’s professional sections will be used.'],
    ['Cola aqui o anúncio da vaga a que te candidatas', 'Cole aqui o anúncio da vaga para a qual você está se candidatando', 'Pega aquí la oferta de empleo a la que te postulas', 'Paste the job description here'],
    ['Cola aqui a resposta da IA (o JSON com cargo, resumo e competências)', 'Cole aqui a resposta da IA (o JSON com cargo, resumo e competências)', 'Pega aquí la respuesta de la IA (el JSON con puesto, perfil y competencias)', 'Paste the AI response here (the JSON with role, summary and skills)'],
    ['Assistente de carreira', 'Assistente de carreira', 'Asistente de carrera', 'Career assistant'],
    ['Abrir ou fechar assistente de carreira', 'Abrir ou fechar assistente de carreira', 'Abrir o cerrar el asistente de carrera', 'Open or close career assistant']
];

const INTERFACE_MESSAGES = [
    ['A biblioteca de DOCX não está disponível. Guarda o texto antes de atualizar a página.', 'A biblioteca de DOCX não está disponível. Salve o texto antes de atualizar a página.', 'La biblioteca DOCX no está disponible. Guarda el texto antes de actualizar la página.', 'The DOCX library is unavailable. Save your text before reloading the page.'],
    ['O download de DOCX não está disponível neste navegador.', 'O download de DOCX não está disponível neste navegador.', 'La descarga de DOCX no está disponible en este navegador.', 'DOCX download is unavailable in this browser.'],
    ['Download de DOCX iniciado. Confirma o ficheiro no teu dispositivo.', 'Download de DOCX iniciado. Confira o arquivo no seu dispositivo.', 'Descarga de DOCX iniciada. Comprueba el archivo en tu dispositivo.', 'DOCX download started. Check the file on your device.'],
    ['Não foi possível gerar o DOCX. Verifica os dados e tenta novamente.', 'Não foi possível gerar o DOCX. Verifique os dados e tente novamente.', 'No se pudo generar el DOCX. Comprueba los datos e inténtalo de nuevo.', 'Could not generate the DOCX. Check the data and try again.'],
    ['O texto contém caracteres não suportados pelo DOCX. Remove-os e tenta novamente.', 'O texto contém caracteres não suportados pelo DOCX. Remova-os e tente novamente.', 'El texto contiene caracteres no admitidos en DOCX. Elimínalos e inténtalo de nuevo.', 'The text contains characters unsupported by DOCX. Remove them and try again.'],
    ['Dados guardados nesta aba.', 'Dados salvos nesta aba.', 'Datos guardados en esta pestaña.', 'Data saved in this tab.'],
    ['Dados guardados removidos desta aba.', 'Dados salvos removidos desta aba.', 'Datos guardados eliminados de esta pestaña.', 'Saved data removed from this tab.'],
    ['Não foi possível guardar os dados nesta aba. Mantém a página aberta e guarda o texto noutro lugar.', 'Não foi possível salvar os dados nesta aba. Mantenha a página aberta e salve o texto em outro lugar.', 'No se pudieron guardar los datos en esta pestaña. Mantén la página abierta y guarda el texto en otro lugar.', 'Could not save data in this tab. Keep the page open and save the text elsewhere.'],
    ['Não foi possível remover os dados guardados nesta aba. Verifica as definições do navegador.', 'Não foi possível remover os dados salvos nesta aba. Verifique as configurações do navegador.', 'No se pudieron eliminar los datos guardados en esta pestaña. Comprueba los ajustes del navegador.', 'Could not remove saved data from this tab. Check your browser settings.'],
    ['Dados da sessão recuperados nesta aba.', 'Dados da sessão recuperados nesta aba.', 'Datos de la sesión recuperados en esta pestaña.', 'Session data recovered in this tab.'],
    ['Não foi possível recuperar os dados desta aba. O conteúdo atual não foi substituído.', 'Não foi possível recuperar os dados desta aba. O conteúdo atual não foi substituído.', 'No se pudieron recuperar los datos de esta pestaña. El contenido actual no se sustituyó.', 'Could not recover data from this tab. The current content was not replaced.'],
    ['Não foi possível guardar o contador nesta aba; ele pode ser perdido ao atualizar.', 'Não foi possível salvar o contador nesta aba; ele pode ser perdido ao atualizar.', 'No se pudo guardar el contador en esta pestaña; puede perderse al actualizar.', 'Could not save the counter in this tab; it may be lost on reload.'],
    ['Preenche algum texto no CV antes de gerar o prompt de tradução.', 'Preencha algum texto no currículo antes de gerar o prompt de tradução.', 'Completa algún texto en el currículum antes de generar el prompt de traducción.', 'Fill in some résumé text before generating the translation prompt.'],
    ['Prompt de tradução gerado. Copia-o para a IA escolhida e cola a resposta no passo 4; depois seleciona Aplicar tradução ao CV.', 'Prompt de tradução gerado. Copie-o para a IA escolhida e cole a resposta na etapa 4; depois selecione Aplicar tradução ao currículo.', 'Prompt de traducción generado. Cópialo a la IA elegida y pega la respuesta en el paso 4; después selecciona Aplicar traducción al currículum.', 'Translation prompt generated. Copy it to your chosen AI and paste its response in step 4; then select Apply translation to résumé.'],
    ['Gera novamente o prompt de tradução antes de aplicar a resposta.', 'Gere novamente o prompt de tradução antes de aplicar a resposta.', 'Vuelve a generar el prompt de traducción antes de aplicar la respuesta.', 'Generate the translation prompt again before applying the response.'],
    ['O CV ou o idioma mudou desde que o prompt foi gerado. Gera um novo prompt para evitar substituir edições.', 'O currículo ou o idioma mudou desde que o prompt foi gerado. Gere um novo prompt para evitar substituir edições.', 'El currículum o el idioma cambió desde que se generó el prompt. Genera uno nuevo para evitar sobrescribir cambios.', 'The résumé or language changed since the prompt was generated. Generate a new prompt to avoid overwriting edits.'],
    ['A tradução deve conter JSON válido com exatamente os campos solicitados e textos não vazios.', 'A tradução deve conter JSON válido com exatamente os campos solicitados e textos não vazios.', 'La traducción debe contener JSON válido con exactamente los campos solicitados y textos no vacíos.', 'The translation must contain valid JSON with exactly the requested fields and nonempty text.'],
    ['Tradução aplicada. Revê o texto e confirma os factos antes de gerar o PDF.', 'Tradução aplicada. Revise o texto e confira os fatos antes de gerar o PDF.', 'Traducción aplicada. Revisa el texto y comprueba los datos antes de generar el PDF.', 'Translation applied. Review the text and verify the facts before generating the PDF.'],
    ['Aplicar a tradução substituirá os campos selecionados. Continua?', 'Aplicar a tradução substituirá os campos selecionados. Continuar?', 'Aplicar la traducción sustituirá los campos seleccionados. ¿Continuar?', 'Applying the translation will replace the selected fields. Continue?'],
    ['A sessão terminou durante a operação. Tenta novamente.', 'A sessão terminou durante a operação. Tente novamente.', 'La sesión terminó durante la operación. Inténtalo de nuevo.', 'The session ended during the operation. Please try again.'],
    ['Os dados devem ter entre 1 e 20 competências, experiências e formações.', 'Os dados devem ter entre 1 e 20 competências, experiências e formações.', 'Los datos deben tener entre 1 y 20 competencias, experiencias y estudios.', 'The data must contain between 1 and 20 skills, experience and education entries.'],
    ['Os dados não contêm todos os campos esperados.', 'Os dados não contêm todos os campos esperados.', 'Los datos no contienen todos los campos esperados.', 'The data does not contain all expected fields.'],
    ['O limite é de 20 entradas por secção.', 'O limite é de 20 entradas por seção.', 'El límite es de 20 entradas por sección.', 'The limit is 20 entries per section.'],
    ['Competência adicionada ao CV.', 'Competência adicionada ao currículo.', 'Competencia añadida al currículum.', 'Skill added to the résumé.'],
    ['Experiência adicionada ao CV.', 'Experiência adicionada ao currículo.', 'Experiencia añadida al currículum.', 'Experience added to the résumé.'],
    ['Formação adicionada ao CV.', 'Formação adicionada ao currículo.', 'Formación añadida al currículum.', 'Education added to the résumé.'],
    ['Mantém pelo menos uma entrada nesta secção.', 'Mantenha pelo menos uma entrada nesta seção.', 'Mantén al menos una entrada en esta sección.', 'Keep at least one entry in this section.'],
    ['Remover a última entrada e os seus dados?', 'Remover a última entrada e seus dados?', '¿Eliminar la última entrada y sus datos?', 'Remove the last entry and its data?'],
    ['Última entrada removida.', 'Última entrada removida.', 'Última entrada eliminada.', 'Last entry removed.'],
    ['As configurações de idioma, margem ou fonte são inválidas.', 'As configurações de idioma, margem ou fonte são inválidas.', 'Los ajustes de idioma, margen o fuente no son válidos.', 'The language, margin or font settings are invalid.'],
    ['Ajustes aplicados ao CV.', 'Ajustes aplicados ao currículo.', 'Ajustes aplicados al currículum.', 'Settings applied to the résumé.'],
    ['Não foi possível aplicar os ajustes:', 'Não foi possível aplicar os ajustes:', 'No se pudieron aplicar los ajustes:', 'Could not apply the settings:'],
    ['Não foi possível ler o ficheiro.', 'Não foi possível ler o arquivo.', 'No se pudo leer el archivo.', 'Could not read the file.'],
    ['A foto deve ser JPEG ou PNG e ter no máximo 5 MB.', 'A foto deve ser JPEG ou PNG e ter no máximo 5 MB.', 'La foto debe ser JPEG o PNG y tener como máximo 5 MB.', 'The photo must be JPEG or PNG and no larger than 5 MB.'],
    ['O conteúdo da foto não é um JPEG ou PNG válido.', 'O conteúdo da foto não é um JPEG ou PNG válido.', 'El contenido de la foto no es un JPEG o PNG válido.', 'The photo content is not a valid JPEG or PNG.'],
    ['A foto deve ter pelo menos 300 × 400 pixels.', 'A foto deve ter pelo menos 300 × 400 pixels.', 'La foto debe tener al menos 300 × 400 píxeles.', 'The photo must be at least 300 × 400 pixels.'],
    ['Não foi possível abrir esta imagem.', 'Não foi possível abrir esta imagem.', 'No se pudo abrir esta imagen.', 'Could not open this image.'],
    ['Escolhe primeiro uma foto JPEG ou PNG com pelo menos 300 × 400 pixels.', 'Escolha primeiro uma foto JPEG ou PNG com pelo menos 300 × 400 pixels.', 'Primero elige una foto JPEG o PNG de al menos 300 × 400 píxeles.', 'First choose a JPEG or PNG photo of at least 300 × 400 pixels.'],
    ['Foto adicionada. Podes desmarcar «Incluir foto» antes de descarregar o PDF.', 'Foto adicionada. Você pode desmarcar «Incluir foto» antes de baixar o PDF.', 'Foto añadida. Puedes desmarcar «Incluir foto» antes de descargar el PDF.', 'Photo added. You can uncheck “Include photo” before downloading the PDF.'],
    ['Foto removida.', 'Foto removida.', 'Foto eliminada.', 'Photo removed.'],
    ['Os dados antigos não são válidos.', 'Os dados antigos não são válidos.', 'Los datos anteriores no son válidos.', 'The old data is invalid.'],
    ['Os dados da fotografia são inválidos.', 'Os dados da foto são inválidos.', 'Los datos de la foto no son válidos.', 'The photo data is invalid.'],
    ['Não foi possível verificar se existem dados antigos neste navegador.', 'Não foi possível verificar se existem dados antigos neste navegador.', 'No se pudo comprobar si hay datos anteriores en este navegador.', 'Could not check for old data in this browser.'],
    ['Apagar definitivamente os dados guardados pela versão anterior? Recupera-os primeiro se precisares deles.', 'Apagar definitivamente os dados salvos pela versão anterior? Recupere-os antes se precisar deles.', '¿Eliminar definitivamente los datos guardados por la versión anterior? Recupéralos primero si los necesitas.', 'Permanently delete data saved by the previous version? Recover it first if you need it.'],
    ['Dados antigos apagados deste navegador.', 'Dados antigos apagados deste navegador.', 'Datos anteriores eliminados de este navegador.', 'Old data deleted from this browser.'],
    ['Não foi possível apagar os dados antigos neste navegador.', 'Não foi possível apagar os dados antigos neste navegador.', 'No se pudieron eliminar los datos anteriores de este navegador.', 'Could not delete old data from this browser.'],
    ['O rascunho antigo não contém um CV reconhecível.', 'O rascunho antigo não contém um currículo reconhecível.', 'El borrador anterior no contiene un currículum reconocible.', 'The old draft does not contain a recognizable résumé.'],
    ['O formato antigo não pôde ser convertido sem perda.', 'O formato antigo não pôde ser convertido sem perda.', 'El formato anterior no se pudo convertir sin pérdida.', 'The old format could not be converted without loss.'],
    ['A fotografia antiga não cumpre os requisitos atuais. Recuperar os textos sem a fotografia? Os dados antigos não serão apagados.', 'A foto antiga não atende aos requisitos atuais. Recuperar os textos sem a foto? Os dados antigos não serão apagados.', 'La foto anterior no cumple los requisitos actuales. ¿Recuperar los textos sin la foto? Los datos anteriores no se eliminarán.', 'The old photo does not meet the current requirements. Recover the text without the photo? Old data will not be deleted.'],
    ['Recuperação cancelada.', 'Recuperação cancelada.', 'Recuperación cancelada.', 'Recovery cancelled.'],
    ['Recuperar o rascunho substituirá o CV atual. Continua?', 'Recuperar o rascunho substituirá o currículo atual. Continuar?', 'Recuperar el borrador reemplazará el currículum actual. ¿Continuar?', 'Recovering the draft will replace the current résumé. Continue?'],
    ['Rascunho recuperado. Copia e guarda o texto noutro lugar antes de apagares os dados antigos.', 'Rascunho recuperado. Copie e salve o texto em outro lugar antes de apagar os dados antigos.', 'Borrador recuperado. Copia y guarda el texto en otro lugar antes de eliminar los datos anteriores.', 'Draft recovered. Copy and save the text elsewhere before deleting the old data.'],
    ['Os dados antigos não foram apagados.', 'Os dados antigos não foram apagados.', 'Los datos anteriores no se eliminaron.', 'The old data was not deleted.'],
    ['Apagar o CV e os dados desta sessão? Esta ação não pode ser desfeita.', 'Apagar o currículo e os dados desta sessão? Esta ação não pode ser desfeita.', '¿Eliminar el currículum y los datos de esta sesión? Esta acción no se puede deshacer.', 'Delete the résumé and this session’s data? This cannot be undone.'],
    ['Dados desta sessão apagados.', 'Dados desta sessão apagados.', 'Datos de esta sesión eliminados.', 'Session data deleted.'],
    ['Sessão apagada após 2 horas de inatividade.', 'Sessão apagada após 2 horas de inatividade.', 'Sesión eliminada tras 2 horas de inactividad.', 'Session cleared after 2 hours of inactivity.'],
    ['A sessão será apagada após 2 horas de inatividade. Interage com a página para continuar.', 'A sessão será apagada após 2 horas de inatividade. Interaja com a página para continuar.', 'La sesión se eliminará tras 2 horas de inactividad. Interactúa con la página para continuar.', 'The session will be cleared after 2 hours of inactivity. Interact with the page to continue.'],
    ['A biblioteca de PDF não está disponível. Verifica a ligação ou usa a impressão do navegador.', 'A biblioteca de PDF não está disponível. Verifique a conexão ou use a impressão do navegador.', 'La biblioteca de PDF no está disponible. Comprueba la conexión o usa la opción de impresión del navegador.', 'The PDF library is unavailable. Check your connection or use your browser’s print feature.'],
    ['A gerar...', 'Gerando...', 'Generando...', 'Generating...'],
    ['O download direto não está disponível neste navegador. Usa a impressão do navegador.', 'O download direto não está disponível neste navegador. Use a impressão do navegador.', 'La descarga directa no está disponible en este navegador. Usa la opción de impresión del navegador.', 'Direct download is unavailable in this browser. Use your browser’s print feature.'],
    ['Não foi possível gerar o PDF. Tenta novamente ou usa a impressão do navegador.', 'Não foi possível gerar o PDF. Tente novamente ou use a impressão do navegador.', 'No se pudo generar el PDF. Inténtalo de nuevo o usa la opción de impresión del navegador.', 'Could not generate the PDF. Try again or use your browser’s print feature.'],
    ['O formulário de opinião está disponível no final da página.', 'O formulário de feedback está disponível no final da página.', 'El formulario de comentarios está disponible al final de la página.', 'The feedback form is available at the bottom of the page.'],
    ['A opção de apoio está indisponível: o link de doação não está configurado corretamente.', 'A opção de apoio está indisponível: o link de doação não está configurado corretamente.', 'La opción de apoyo no está disponible: el enlace de donación no está configurado correctamente.', 'The support option is unavailable: the donation link is not configured correctly.'],
    ['Escreve uma mensagem com até 1500 caracteres.', 'Escreva uma mensagem com até 1500 caracteres.', 'Escribe un mensaje de hasta 1500 caracteres.', 'Write a message of up to 1500 characters.'],
    ['Revê e confirma o envio no teu aplicativo de e-mail. Se não abrir, envia a mensagem para', 'Revise e confirme o envio no seu aplicativo de e-mail. Se não abrir, envie a mensagem para', 'Revisa y confirma el envío en tu aplicación de correo. Si no se abre, envía el mensaje a', 'Review and confirm sending in your email app. If it does not open, send the message to'],
    ['Não foi possível preparar o e-mail. Envia a mensagem para', 'Não foi possível preparar o e-mail. Envie a mensagem para', 'No se pudo preparar el correo. Envía el mensaje a', 'Could not prepare the email. Send the message to'],
    ['Não foi possível ler o ficheiro de', 'Não foi possível ler o arquivo de', 'No se pudo leer el archivo de', 'Could not read the file for'],
    ['Escolhe um ficheiro .txt ou .docx.', 'Escolha um arquivo .txt ou .docx.', 'Elige un archivo .txt o .docx.', 'Choose a .txt or .docx file.'],
    ['O ficheiro deve ter conteúdo e no máximo 5 MB.', 'O arquivo deve ter conteúdo e no máximo 5 MB.', 'El archivo debe tener contenido y un máximo de 5 MB.', 'The file must contain data and be no larger than 5 MB.'],
    ['A leitura de DOCX está indisponível.', 'A leitura de DOCX está indisponível.', 'La lectura de DOCX no está disponible.', 'DOCX reading is unavailable.'],
    ['O texto mudou durante a leitura. Escolhe novamente o ficheiro.', 'O texto mudou durante a leitura. Escolha o arquivo novamente.', 'El texto cambió durante la lectura. Vuelve a elegir el archivo.', 'The text changed during reading. Choose the file again.'],
    ['O ficheiro não contém texto legível.', 'O arquivo não contém texto legível.', 'El archivo no contiene texto legible.', 'The file contains no readable text.'],
    ['Verifica se o ficheiro é válido.', 'Verifique se o arquivo é válido.', 'Comprueba que el archivo sea válido.', 'Check whether the file is valid.'],
    ['anúncio da vaga', 'anúncio da vaga', 'oferta de empleo', 'job description'],
    ['Não há texto nas secções profissionais do currículo.', 'Não há texto nas seções profissionais do currículo.', 'No hay texto en las secciones profesionales del currículum.', 'The professional sections of the résumé are empty.'],
    ['Substituir o texto atual do assistente pelo texto do editor?', 'Substituir o texto atual do assistente pelo texto do editor?', '¿Sustituir el texto actual del asistente por el texto del editor?', 'Replace the assistant’s current text with the editor text?'],
    ['Texto do editor copiado. Revê o conteúdo antes de gerar o prompt.', 'Texto do editor copiado. Revise o conteúdo antes de gerar o prompt.', 'Se copió el texto del editor. Revisa el contenido antes de generar el prompt.', 'Editor text copied. Review it before generating the prompt.'],
    ['Preenche as secções profissionais no editor ou cola o teu CV atual antes de gerar o prompt.', 'Preencha as seções profissionais no editor ou cole seu currículo atual antes de gerar o prompt.', 'Completa las secciones profesionales en el editor o pega tu currículum actual antes de generar el prompt.', 'Fill in the professional sections in the editor or paste your current résumé before generating the prompt.'],
    ['Cola primeiro o anúncio da vaga.', 'Cole primeiro o anúncio da vaga.', 'Pega primero la oferta de empleo.', 'First paste the job description.'],
    ['Tipo de prompt desconhecido.', 'Tipo de prompt desconhecido.', 'Tipo de prompt desconocido.', 'Unknown prompt type.'],
    ['Prompt gerado. Copia-o e envia-o no teu chat de IA.', 'Prompt gerado. Copie-o e envie-o ao seu chat de IA.', 'Prompt generado. Cópialo y envíalo a tu chat de IA.', 'Prompt generated. Copy and send it to your AI chat.'],
    ['Depois cola a resposta JSON no passo 4.', 'Depois cole a resposta JSON na etapa 4.', 'Después pega la respuesta JSON en el paso 4.', 'Then paste the JSON response in step 4.'],
    ['Lê a resposta diretamente no chat.', 'Leia a resposta diretamente no chat.', 'Lee la respuesta directamente en el chat.', 'Read the response directly in the chat.'],
    ['Prompt copiado. Os dados permanecem na área de transferência até serem substituídos.', 'Prompt copiado. Os dados permanecem na área de transferência até serem substituídos.', 'Prompt copiado. Los datos permanecen en el portapapeles hasta que se sustituyan.', 'Prompt copied. The data remains on the clipboard until replaced.'],
    ['Não foi possível copiar automaticamente. Copia o texto selecionado manualmente.', 'Não foi possível copiar automaticamente. Copie o texto selecionado manualmente.', 'No se pudo copiar automáticamente. Copia el texto seleccionado manualmente.', 'Could not copy automatically. Copy the selected text manually.'],
    ['Cola primeiro a resposta da IA no passo 4.', 'Cole primeiro a resposta da IA na etapa 4.', 'Primero pega la respuesta de la IA en el paso 4.', 'First paste the AI response in step 4.'],
    ['A resposta deve conter o JSON completo devolvido pelo prompt «Adaptar CV».', 'A resposta deve conter o JSON completo retornado pelo prompt «Adaptar currículo».', 'La respuesta debe contener el JSON completo devuelto por el prompt «Adaptar currículum».', 'The response must contain the complete JSON returned by the “Adapt résumé” prompt.'],
    ['O JSON deve incluir cargo, resumo e entre 1 e 20 competencias, cada uma com titulo e descricao não vazios.', 'O JSON deve incluir cargo, resumo e entre 1 e 20 competencias, cada uma com titulo e descricao não vazios.', 'El JSON debe incluir cargo, resumo y entre 1 y 20 competencias, cada una con titulo y descricao no vacíos.', 'The JSON must include cargo, resumo and between 1 and 20 competencias, each with nonempty titulo and descricao.'],
    ['Faltam campos necessários no CV. Nenhuma alteração foi aplicada.', 'Faltam campos necessários no currículo. Nenhuma alteração foi aplicada.', 'Faltan campos necesarios en el currículum. No se aplicaron cambios.', 'Required résumé fields are missing. No changes were applied.'],
    ['Cargo, resumo e competências atualizados nesta sessão. Revê o CV antes de gerar o PDF.', 'Cargo, resumo e competências atualizados nesta sessão. Revise o currículo antes de gerar o PDF.', 'Puesto, perfil y competencias actualizados en esta sesión. Revisa el currículum antes de generar el PDF.', 'Role, summary and skills updated in this session. Review the résumé before generating the PDF.'],
    ['A página foi reaberta. Os dados da sessão anterior foram descartados.', 'A página foi reaberta. Os dados da sessão anterior foram descartados.', 'La página se volvió a abrir. Los datos de la sesión anterior se descartaron.', 'The page was reopened. The previous session’s data was discarded.'],
    ['Backup JSON exportado. Guarda o ficheiro para retomar a edição mais tarde.', 'Backup JSON exportado. Salve o arquivo para retomar a edição mais tarde.', 'Copia JSON exportada. Guarda el archivo para retomar la edición más tarde.', 'JSON backup exported. Save the file to resume editing later.'],
    ['Não foi possível exportar o backup JSON.', 'Não foi possível exportar o backup JSON.', 'No se pudo exportar la copia JSON.', 'Could not export the JSON backup.'],
    ['Escolhe um ficheiro .json válido (até 15 MB).', 'Escolha um arquivo .json válido (até 15 MB).', 'Elige un archivo .json válido (hasta 15 MB).', 'Choose a valid .json file (up to 15 MB).'],
    ['Importar o backup substituirá o CV atual. Continua?', 'Importar o backup substituirá o currículo atual. Continuar?', 'Importar la copia reemplazará el currículum actual. ¿Continuar?', 'Importing the backup will replace the current résumé. Continue?'],
    ['Backup JSON importado com sucesso. Podes usar Desfazer se precisares reverter.', 'Backup JSON importado com sucesso. Você pode usar Desfazer se precisar reverter.', 'Copia JSON importada correctamente. Puedes usar Deshacer si necesitas revertirla.', 'JSON backup imported successfully. You can use Undo if you need to revert.'],
    ['Não foi possível importar o backup JSON:', 'Não foi possível importar o backup JSON:', 'No se pudo importar la copia JSON:', 'Could not import the JSON backup:'],
    ['CV importado para o editor. Revê os campos antes de gerar o PDF.', 'Currículo importado para o editor. Revise os campos antes de gerar o PDF.', 'Currículum importado al editor. Revisa los campos antes de generar el PDF.', 'Résumé imported to the editor. Review the fields before generating the PDF.'],
    ['Não foi possível importar o CV:', 'Não foi possível importar o currículo:', 'No se pudo importar el currículum:', 'Could not import the résumé:'],
    ['Não foi possível identificar secções de currículo neste ficheiro.', 'Não foi possível identificar seções de currículo neste arquivo.', 'No se pudieron identificar secciones de currículum en este archivo.', 'Could not identify résumé sections in this file.'],
    ['Alteração anterior restaurada.', 'Alteração anterior restaurada.', 'Cambio anterior restaurado.', 'Previous state restored.'],
    ['Não há alterações para desfazer.', 'Não há alterações para desfazer.', 'No hay cambios para deshacer.', 'Nothing to undo.'],
    ['Alteração refeita.', 'Alteração refeita.', 'Cambio rehecho.', 'Change redone.'],
    ['Não há alterações para refazer.', 'Não há alterações para refazer.', 'No hay cambios para rehacer.', 'Nothing to redo.'],
    ['Entrada movida.', 'Entrada movida.', 'Entrada movida.', 'Entry moved.'],
    ['Entrada removida.', 'Entrada removida.', 'Entrada eliminada.', 'Entry removed.'],
    ['PDF vetorial (CV.pdf) gerado com sucesso', 'PDF vetorial (CV.pdf) gerado com sucesso', 'PDF vectorial (CV.pdf) generado correctamente', 'Vector PDF (CV.pdf) generated successfully'],
    ['Revê o ficheiro antes de enviar.', 'Revise o arquivo antes de enviar.', 'Revisa el archivo antes de enviarlo.', 'Review the file before sending.'],
    ['Indica um nome para guardar o perfil.', 'Informe um nome para salvar o perfil.', 'Indica un nombre para guardar el perfil.', 'Enter a name to save the profile.'],
    ['Perfil guardado localmente.', 'Perfil salvo localmente.', 'Perfil guardado localmente.', 'Profile saved locally.'],
    ['Perfil carregado no editor.', 'Perfil carregado no editor.', 'Perfil cargado en el editor.', 'Profile loaded into the editor.'],
    ['Carregar outro perfil substituirá as edições atuais não guardadas. Continua?', 'Carregar outro perfil substituirá as edições atuais não salvas. Continuar?', 'Cargar otro perfil reemplazará los cambios actuales sin guardar. ¿Continuar?', 'Loading another profile will replace unsaved current edits. Continue?'],
    ['Seleciona primeiro um perfil guardado para apagar.', 'Selecione primeiro um perfil salvo para apagar.', 'Selecciona primero un perfil guardado para eliminar.', 'Select a saved profile to delete first.'],
    ['Apagar definitivamente o perfil selecionado?', 'Apagar definitivamente o perfil selecionado?', '¿Eliminar definitivamente el perfil seleccionado?', 'Permanently delete the selected profile?'],
    ['Perfil apagado deste navegador.', 'Perfil apagado deste navegador.', 'Perfil eliminado de este navegador.', 'Profile deleted from this browser.'],
    ['Novo rascunho selecionado. Guarda como perfil quando quiseres.', 'Novo rascunho selecionado. Salve como perfil quando quiser.', 'Nuevo borrador seleccionado. Guárdalo como perfil cuando quieras.', 'New draft selected. Save it as a profile whenever you want.'],
    ['O armazenamento IndexedDB está indisponível neste navegador.', 'O armazenamento IndexedDB está indisponível neste navegador.', 'El almacenamiento IndexedDB no está disponible en este navegador.', 'IndexedDB storage is unavailable in this browser.'],
    ['Dados guardados localmente neste navegador.', 'Dados salvos localmente neste navegador.', 'Datos guardados localmente en este navegador.', 'Data saved locally in this browser.'],
    ['Rascunho automático removido deste navegador.', 'Rascunho automático removido deste navegador.', 'Borrador automático eliminado de este navegador.', 'Automatic draft removed from this browser.'],
    ['Dados recuperados do armazenamento local.', 'Dados recuperados do armazenamento local.', 'Datos recuperados del almacenamiento local.', 'Data recovered from local storage.'],
    ['Nenhuma diferença encontrada para aplicar.', 'Nenhuma diferença encontrada para aplicar.', 'No se encontraron diferencias para aplicar.', 'No differences found to apply.'],
    ['A biblioteca de PDF local não está disponível. Recarrega a página ou usa a impressão do navegador.', 'A biblioteca de PDF local não está disponível. Recarregue a página ou use a impressão do navegador.', 'La biblioteca de PDF local no está disponible. Recarga la página o usa la impresión del navegador.', 'The local PDF library is unavailable. Reload the page or use browser printing.'],
    ['Entrada adicionada ao CV.', 'Entrada adicionada ao currículo.', 'Entrada añadida al currículum.', 'Entry added to the résumé.'],
    ['Aplicar a adaptação substituirá cargo, resumo e competências. Continua?', 'Aplicar a adaptação substituirá cargo, resumo e competências. Continuar?', 'Aplicar la adaptación sustituirá puesto, perfil y competencias. ¿Continuar?', 'Applying the adaptation will replace role, summary and skills. Continue?'],
    ['Importar o currículo substituirá os campos atuais do editor. Continua?', 'Importar o currículo substituirá os campos atuais do editor. Continuar?', 'Importar el currículum sustituirá los campos actuales del editor. ¿Continuar?', 'Importing the résumé will replace the current editor fields. Continue?']
];

const INTERFACE_LANGUAGES = ['pt-PT', 'pt-BR', 'es', 'en'];
const PROMPT_TEXTS = {
    'pt-PT': {
        languages: { 'pt-PT': 'português europeu', 'pt-BR': 'português brasileiro', es: 'espanhol', en: 'inglês' },
        adapt: language => `És um consultor de RH sénior. Adapta o meu CV à vaga abaixo, sem inventar experiências ou competências. Escreve em ${language}, de forma direta e profissional.`,
        interview: (language, job) => `És um recrutador experiente. Com base no meu CV${job ? ' e na vaga' : ''}, prevê as 5 perguntas de entrevista mais prováveis e sugere uma resposta para cada uma usando apenas factos do meu CV (método STAR quando aplicável). Responde em ${language}.`,
        letter: language => `És um consultor de RH. Escreve uma carta de apresentação persuasiva e concisa (máx. 250 palavras), em ${language}, dirigida à vaga e baseada apenas em factos do meu CV.`,
        json: 'Responde APENAS com JSON válido, sem comentários, texto adicional ou bloco de código. Usa exatamente as chaves abaixo e entre 1 e 20 itens em "competencias" (escolhe a quantidade mais relevante para a vaga):',
        example: ['título profissional alvo', 'resumo profissional', 'título curto', 'descrição de uma linha'],
        cv: 'MEU CV', job: 'ANÚNCIO DA VAGA'
    },
    'pt-BR': {
        languages: { 'pt-PT': 'português europeu', 'pt-BR': 'português brasileiro', es: 'espanhol', en: 'inglês' },
        adapt: language => `Você é um consultor de RH sênior. Adapte meu currículo à vaga abaixo, sem inventar experiências ou competências. Escreva em ${language}, de forma direta e profissional.`,
        interview: (language, job) => `Você é um recrutador experiente. Com base no meu currículo${job ? ' e na vaga' : ''}, preveja as 5 perguntas de entrevista mais prováveis e sugira uma resposta para cada uma usando apenas fatos do meu currículo (método STAR quando aplicável). Responda em ${language}.`,
        letter: language => `Você é um consultor de RH. Escreva uma carta de apresentação persuasiva e concisa (máx. 250 palavras), em ${language}, direcionada à vaga e baseada apenas em fatos do meu currículo.`,
        json: 'Responda APENAS com JSON válido, sem comentários, texto adicional ou bloco de código. Use exatamente as chaves abaixo e entre 1 e 20 itens em "competencias" (escolha a quantidade mais relevante para a vaga):',
        example: ['título profissional desejado', 'resumo profissional', 'título curto', 'descrição de uma linha'],
        cv: 'MEU CURRÍCULO', job: 'ANÚNCIO DA VAGA'
    },
    es: {
        languages: { 'pt-PT': 'portugués de Portugal', 'pt-BR': 'portugués de Brasil', es: 'español', en: 'inglés' },
        adapt: language => `Eres un consultor sénior de recursos humanos. Adapta mi currículum a la oferta, sin inventar experiencias ni competencias. Escribe en ${language} de manera directa y profesional.`,
        interview: (language, job) => `Eres un reclutador experimentado. Según mi currículum${job ? ' y la oferta' : ''}, prevé las 5 preguntas de entrevista más probables y sugiere una respuesta para cada una usando solo hechos de mi currículum (método STAR cuando corresponda). Responde en ${language}.`,
        letter: language => `Eres un consultor de recursos humanos. Escribe una carta de presentación persuasiva y concisa (máx. 250 palabras), en ${language}, dirigida a la oferta y basada solo en hechos de mi currículum.`,
        json: 'Responde SOLO con JSON válido, sin comentarios, texto adicional ni bloque de código. Usa exactamente las claves siguientes y entre 1 y 20 elementos en "competencias" (elige la cantidad más relevante para la oferta):',
        example: ['puesto deseado', 'perfil profesional', 'título breve', 'descripción de una línea'],
        cv: 'MI CURRÍCULUM', job: 'OFERTA DE EMPLEO'
    },
    en: {
        languages: { 'pt-PT': 'European Portuguese', 'pt-BR': 'Brazilian Portuguese', es: 'Spanish', en: 'English' },
        adapt: language => `You are a senior HR consultant. Adapt my résumé to the job below without inventing experience or skills. Write in ${language} in a direct, professional style.`,
        interview: (language, job) => `You are an experienced recruiter. Based on my résumé${job ? ' and the job description' : ''}, predict the 5 most likely interview questions and suggest an answer for each using only facts from my résumé (the STAR method where applicable). Respond in ${language}.`,
        letter: language => `You are an HR consultant. Write a persuasive, concise cover letter (max. 250 words) in ${language}, addressed to the job and based only on facts from my résumé.`,
        json: 'Reply ONLY with valid JSON, with no comments, additional text or code fence. Use exactly the keys below and between 1 and 20 items in "competencias" (choose the most relevant count for the job):',
        example: ['target job title', 'professional summary', 'short title', 'one-line description'],
        cv: 'MY RÉSUMÉ', job: 'JOB DESCRIPTION'
    }
};
const messageLookup = new Map(INTERFACE_MESSAGES.map(entry => [entry[0], entry]));
const messagePattern = new RegExp([...messageLookup.keys()].sort((a, b) => b.length - a.length)
    .map(text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
let interfaceLanguage = 'pt-BR';
const interfaceNodes = [];
const interfaceAttributes = [];
const interfaceMessages = new Map();
let interfaceTitle;

function traduzirTexto(texto) {
    const index = INTERFACE_LANGUAGES.indexOf(interfaceLanguage);
    const entry = INTERFACE_TEXTS.find(row => row[0] === texto);
    return entry ? entry[index] : texto;
}

function traduzirMensagem(texto) {
    const index = INTERFACE_LANGUAGES.indexOf(interfaceLanguage);
    return texto.replace(messagePattern, original => messageLookup.get(original)[index]);
}

function mostrarMensagem(elemento, texto) {
    interfaceMessages.set(elemento, texto);
    elemento.textContent = traduzirMensagem(texto);
}

function criarTextoPrompt(tipo, idiomaCV, cv, vaga) {
    const text = PROMPT_TEXTS[interfaceLanguage];
    const language = text.languages[idiomaCV];
    let instruction;
    if (tipo === 'adaptar') {
        const [cargo, resumo, titulo, descricao] = text.example;
        const schema = JSON.stringify({ cargo, resumo, competencias: [{ titulo, descricao }] }, null, 2);
        instruction = `${text.adapt(language)}\n\n${text.json}\n${schema}`;
    } else if (tipo === 'entrevista') {
        instruction = text.interview(language, Boolean(vaga));
    } else if (tipo === 'carta') {
        instruction = text.letter(language);
    } else {
        throw new Error('Tipo de prompt desconhecido.');
    }
    return `${instruction}\n\n=== ${text.cv} ===\n${cv}${vaga ? `\n\n=== ${text.job} ===\n${vaga}` : ''}`;
}

function inicializarIdiomaPagina() {
    interfaceTitle = INTERFACE_TEXTS.find(row => row[0] === document.title);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.parentElement.closest('#cv-sheet, script, style')) continue;
        const original = node.nodeValue.trim();
        const entry = INTERFACE_TEXTS.find(row => row[0] === original);
        if (entry) interfaceNodes.push([node, entry]);
    }
    for (const element of document.querySelectorAll('[placeholder], [title], [aria-label]')) {
        if (element.closest('#cv-sheet')) continue;
        for (const attr of ['placeholder', 'title', 'aria-label']) {
            const entry = INTERFACE_TEXTS.find(row => row[0] === element.getAttribute(attr));
            if (entry) interfaceAttributes.push([element, attr, entry]);
        }
    }
    document.getElementById('interfaceLanguage').addEventListener('change', atualizarIdiomaPagina);
    atualizarIdiomaPagina();
}

function atualizarIdiomaPagina() {
    interfaceLanguage = document.getElementById('interfaceLanguage').value;
    const index = INTERFACE_LANGUAGES.indexOf(interfaceLanguage);
    document.documentElement.lang = interfaceLanguage;
    if (interfaceTitle) document.title = interfaceTitle[index];
    for (const [node, entry] of interfaceNodes) {
        node.nodeValue = node.nodeValue.replace(node.nodeValue.trim(), entry[index]);
    }
    for (const [element, attr, entry] of interfaceAttributes) element.setAttribute(attr, entry[index]);
    for (const [element, text] of interfaceMessages) element.textContent = traduzirMensagem(text);
}
