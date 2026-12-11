# Melhorias e otimizações propostas

Este documento reúne as melhorias recomendadas a partir da análise do `README.md` e da estrutura descrita para o projeto CV Editor. Ele não substitui o README. O objetivo é servir como plano de revisão técnica, editorial e de produto.

## Prioridade alta

### 1. Adicionar demonstração visual

O README descreve muitas funcionalidades, mas não mostra o produto em funcionamento. Adicionar uma imagem ou GIF logo abaixo do título aumentaria a compreensão imediata do projeto.

Adicionar:

- screenshot do editor A4;
- screenshot da pré-visualização de múltiplas páginas;
- exemplo de PDF exportado;
- GIF curto com edição e exportação;
- link para a demonstração online.

Estrutura sugerida:

```md
![Editor de currículos CV Editor](./docs/images/editor-preview.png)

[Usar online](https://gviegasg.github.io/cveditor/)
```

Antes de publicar a imagem, criar o diretório `docs/images/` e confirmar que o arquivo está versionado no repositório.

### 2. Melhorar o fluxo de instalação

O README deve apresentar o caminho completo para quem acabou de clonar o projeto:

```bash
git clone https://github.com/gviegasg/cveditor.git
cd cveditor
python3 -m http.server 4173 --bind 127.0.0.1
```

Também deve explicar por que o servidor HTTP é recomendado. Alguns navegadores aplicam restrições especiais a IndexedDB, downloads e outras APIs quando o projeto é aberto diretamente com `file://`.

O fluxo de desenvolvimento deve ficar separado do uso imediato:

```bash
npm ci
npm test
```

### 3. Documentar limitações conhecidas

Criar uma seção específica para evitar expectativas incorretas sobre importação, exportação e compatibilidade com ATS.

Incluir pelo menos:

- a importação de DOCX é heurística;
- tabelas, colunas, cabeçalhos, rodapés e estilos complexos podem exigir revisão;
- PDF, DOCX e visualização do navegador podem apresentar pequenas diferenças de layout;
- a compatibilidade com ATS varia conforme o sistema da empresa;
- perfis locais não são sincronizados entre dispositivos;
- IndexedDB não é criptografado pelo aplicativo;
- a adaptação e a tradução por IA dependem do serviço escolhido pelo usuário.

### 4. Esclarecer as afirmações de privacidade

Substituir afirmações absolutas como “100% offline” por descrições verificáveis do comportamento da aplicação.

Preferir formulações como:

```md
A aplicação funciona localmente e não envia dados do currículo automaticamente.
```

Separar claramente:

- dados mantidos na memória;
- dados salvos no IndexedDB;
- arquivos exportados pelo usuário;
- prompts copiados para serviços externos de IA;
- feedback preparado via `mailto:`.

Adicionar um aviso de segurança:

```md
O IndexedDB é armazenamento local do navegador, mas não é criptografado pelo aplicativo. Em dispositivos compartilhados, não ative o salvamento automático sem necessidade e limpe os dados locais ao terminar.
```

### 5. Criar pipeline de CI

O projeto possui testes, builds e bundles versionados. A execução automática no GitHub Actions deve ser priorizada.

O pipeline deve:

- instalar dependências com `npm ci`;
- executar `npm test`;
- executar o build de CSS;
- executar o build dos bundles;
- verificar se os artefatos gerados estão consistentes;
- atualizar o badge de status no README.

Exemplo de etapas:

```yaml
- uses: actions/checkout@v4
- uses: actions/setup-node@v4
  with:
    node-version: 20
    cache: npm
- run: npm ci
- run: npm test
- run: npm run build:css
- run: npm run build:vendor
```

## Melhorias editoriais do README

### 6. Reduzir o parágrafo inicial

O primeiro parágrafo concentra proposta, arquitetura, funcionalidades, privacidade e exportações. Dividi-lo em duas ou três partes facilita a leitura.

O início deve responder rapidamente:

1. o que é o projeto;
2. quem pode utilizá-lo;
3. qual é o principal diferencial;
4. onde testar.

Os detalhes técnicos devem ficar nas seções seguintes.

### 7. Adicionar uma tabela de recursos

Uma tabela resumida permite que o leitor entenda o escopo sem percorrer todo o documento.

Campos recomendados:

| Recurso | Status |
|---|---|
| Editor A4 | Disponível |
| Exportação PDF | Disponível |
| Exportação DOCX | Disponível |
| Importação DOCX/TXT | Disponível |
| Múltiplos perfis locais | Disponível |
| Backend remoto | Não utilizado |
| Chamadas automáticas de IA | Não utilizadas |
| Analytics | Não utilizado |

### 8. Padronizar o português

O documento mistura português brasileiro e português europeu. Como `pt-BR` é o idioma padrão da aplicação, usar português brasileiro na documentação principal.

Substituições sugeridas:

| Termo atual | Termo recomendado |
|---|---|
| ecrãs | telas |
| ficheiros | arquivos |
| utilizador | usuário |
| secções | seções |
| descarregar | baixar |
| telemóvel | celular |
| rascunho automático | salvamento automático |

Os idiomas suportados pela aplicação continuam documentados separadamente na seção de internacionalização.

### 9. Explicar “ATS-friendly” sem prometer compatibilidade

Usar uma formulação técnica e precisa:

```md
O PDF usa texto selecionável e um layout simples, o que favorece a leitura por sistemas ATS. A compatibilidade depende do sistema utilizado pela empresa.
```

Evitar qualquer frase que pareça garantir aprovação automática ou leitura correta em todos os sistemas.

### 10. Explicar o comportamento da sessão

Documentar exatamente o que ocorre após duas horas de inatividade:

- a sessão é bloqueada ou encerrada;
- o conteúdo em memória é apagado ou preservado;
- dados já salvos no IndexedDB permanecem ou não;
- o usuário pode retomar a sessão;
- é necessário exportar um backup antes da expiração.

A documentação deve refletir o comportamento real implementado em `editor.js`.

### 11. Melhorar a seção de testes

Informar o escopo atual dos testes e o que ainda não é coberto.

Documentar se os testes cobrem:

- validação do estado;
- serialização e restauração de backups;
- migrações de versões;
- limites de entradas;
- geração de prompts;
- importação;
- exportação;
- IndexedDB;
- impressão;
- layout responsivo.

Não apresentar somente a quantidade de testes. A cobertura funcional é mais útil para quem avalia o projeto.

## Otimizações técnicas

### 12. Aplicar debounce na verificação de paginação

A função `verificarPagina()` pode ser executada muitas vezes durante digitação e redimensionamento.

Aplicar `debounce` para reduzir:

- recalculações de layout;
- leituras repetidas de dimensões;
- repinturas desnecessárias;
- consumo de CPU durante edição contínua.

Validar o comportamento com texto longo, redimensionamento da janela e dispositivos móveis.

### 13. Aplicar throttle ao registro de atividade

Eventos como `wheel`, `mousemove`, `pointermove` e `scroll` podem disparar em alta frequência.

Aplicar `throttle` em `registrarAtividade()` para manter o controle de expiração da sessão sem processar todos os eventos individualmente.

### 14. Carregar bundles sob demanda

Os bundles de `pdf-lib`, `docx` e `mammoth` podem ser carregados somente quando o usuário solicitar:

- exportação PDF;
- exportação DOCX;
- importação DOCX.

Benefícios esperados:

- carregamento inicial menor;
- menor uso de memória;
- inicialização mais rápida;
- melhor experiência em dispositivos móveis.

Antes de implementar, medir o tamanho atual dos bundles e o tempo de carregamento inicial.

### 15. Remover handlers inline

Migrar handlers como:

```html
onclick="..."
onchange="..."
onsubmit="..."
```

para listeners registrados em JavaScript:

```js
element.addEventListener('click', handler);
```

Depois da migração:

- remover `'unsafe-inline'` de `script-src`, se não houver outra dependência;
- revisar a CSP;
- testar todos os modais e formulários;
- confirmar que a inicialização funciona após carregamento do DOM.

### 16. Avaliar sanitização e validação de arquivos

Manter a validação atual de extensão, MIME type, tamanho e assinatura binária.

Adicionar testes para:

- arquivos renomeados;
- arquivos vazios;
- arquivos truncados;
- imagens com MIME incorreto;
- DOCX inválidos;
- arquivos ZIP malformados;
- backups JSON com campos extras;
- backups JSON com tipos incorretos;
- imagens muito grandes em dimensões ou tamanho.

### 17. Documentar o esquema de backup

O backup deve possuir uma versão de esquema claramente identificada.

Documentar:

- nome do campo de versão;
- campos obrigatórios;
- campos opcionais;
- representação da fotografia;
- regras de migração;
- comportamento para versões desconhecidas;
- validação antes da aplicação do backup.

Se o formato puder ser usado por terceiros, adicionar um exemplo mínimo de JSON ou um documento separado de schema.

## Melhorias de produto e UX

### 18. Adicionar atalhos de desfazer e refazer

O histórico de Undo já existe, mas o atalho de teclado deve ser priorizado para um editor visual.

Implementar e testar:

- `Ctrl+Z` ou `Cmd+Z` para desfazer;
- `Ctrl+Shift+Z` ou `Cmd+Shift+Z` para refazer;
- comportamento dentro de campos `contenteditable`;
- aplicação de Undo após importação;
- aplicação de Undo após troca de perfil;
- aplicação de Undo após alteração assistida por IA.

### 19. Permitir reordenação das entradas

Adicionar controles para:

- mover experiência para cima ou para baixo;
- mover formação para cima ou para baixo;
- reordenar competências;
- excluir uma entrada individual;
- restaurar uma entrada removida por Undo.

A reordenação deve ser preservada no estado, no backup, no PDF e no DOCX.

### 20. Melhorar a importação heurística

Registrar a confiança ou a origem de cada campo identificado pelo parser.

Quando a identificação for ambígua, permitir que o usuário escolha o destino antes de aplicar a importação.

Adicionar exemplos de documentos de teste para:

- currículo simples em TXT;
- DOCX com seções tradicionais;
- DOCX com tabela;
- documento em português brasileiro;
- documento em português europeu;
- documento em espanhol;
- documento em inglês.

### 21. Melhorar a experiência de exportação

Após exportar, mostrar uma mensagem clara com:

- formato gerado;
- nome do arquivo;
- quantidade de páginas, quando aplicável;
- alerta para revisar o arquivo final;
- acesso ao feedback, se configurado.

Evitar indicar que a exportação foi concluída antes de o Blob ou download ser criado com sucesso.

### 22. Adicionar confirmação antes de ações destrutivas

Além de **Limpar CV**, avaliar confirmações para:

- excluir perfil;
- substituir currículo após importação;
- restaurar backup;
- remover fotografia;
- apagar dados locais.

A confirmação deve identificar claramente o que será perdido.

## Testes recomendados

### Testes unitários e de integração

Adicionar cobertura para:

- limites de 1 a 20 entradas;
- validação de margens;
- validação de fonte e tamanho;
- migração de backups `v1` e `v2`;
- rejeição de backups inválidos;
- serialização de imagens;
- geração de links `mailto:`, `tel:` e HTTP/HTTPS;
- exclusão de dados pessoais em prompts, quando aplicável;
- histórico de Undo;
- expiração de sessão;
- recuperação de dados legados.

### Testes E2E

Usar Playwright ou ferramenta equivalente para validar:

- criação de um currículo;
- adição e remoção de entradas;
- importação de DOCX;
- importação de TXT;
- exportação PDF;
- exportação DOCX;
- impressão;
- múltiplas páginas;
- IndexedDB;
- troca de idioma;
- uso em viewport móvel;
- fluxo de limpeza local.

### Testes visuais

Criar snapshots ou comparações visuais para:

- currículo de uma página;
- currículo de duas páginas;
- fotografia visível;
- fotografia oculta;
- margens mínimas e máximas;
- cada idioma;
- textos longos;
- ausência de cortes em experiências e formações.

## Ordem recomendada de execução

### Fase 1 — Documentação e confiança

1. Adicionar demonstração visual.
2. Melhorar o Quick Start.
3. Padronizar o português.
4. Documentar limitações.
5. Esclarecer privacidade e expiração da sessão.
6. Adicionar badges e pipeline de CI.

### Fase 2 — Segurança e desempenho

1. Migrar handlers inline.
2. Revisar a CSP.
3. Aplicar debounce e throttle.
4. Testar validação de arquivos.
5. Avaliar carregamento sob demanda dos bundles.

### Fase 3 — Qualidade do produto

1. Adicionar atalhos de Undo e Redo.
2. Implementar reordenação de entradas.
3. Melhorar mensagens de exportação.
4. Melhorar a importação ambígua.
5. Expandir testes E2E e visuais.

### Fase 4 — Recursos futuros

1. Suporte a fontes TTF embutidas.
2. Melhor fidelidade tipográfica no PDF.
3. PWA offline.
4. Personalização de cores.
5. Sincronização entre dispositivos, caso o projeto abandone o modelo exclusivamente local.

## Critérios de conclusão

Uma melhoria pode ser considerada concluída quando:

- o comportamento foi implementado;
- os testes correspondentes foram adicionados ou atualizados;
- a documentação foi revisada;
- o impacto em privacidade foi avaliado;
- o comportamento foi validado no PDF, DOCX e backup quando aplicável;
- o CI passou sem falhas;
- não houve regressão nos fluxos de edição, importação e exportação.
