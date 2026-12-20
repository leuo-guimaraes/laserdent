# Atendimento virtual Laserdent

## Site e campanhas — 19/12/2026

O visual, as fotografias e a Sol foram preservados. `assets/images` contém as versões otimizadas, incluindo WebP animado; originais em `Fotos` permanecem intactos. Fontes Outfit e Inter são servidas localmente, com licenças OFL em `assets/fonts`. `site-performance.css` complementa o estilo original e `service-pages.css` atende as três páginas de tratamento. O início da animação de fundo depende de interação; conteúdo principal não espera animações para aparecer.

Arquivos publicados compactados ficam em `assets/site`. Para reconstruir, instalar as ferramentas locais com `npm install --prefix .tmp/asset-tools --no-save --package-lock=false sharp@0.34.5 esbuild@0.25.12` e executar `node execution/build_site_assets.mjs`. A base de estilos usa `HEAD:styles.css` para não publicar acidentalmente alterações locais preexistentes. `node execution/optimize_site_assets.mjs` regenera imagens pelo manifesto, preservando os originais. As páginas específicas podem ser reconstruídas com `node execution/create_service_pages.mjs` e depois o build.

`site-tracking.js` registra `contact_click` (WhatsApp ou telefone) e `generate_lead` somente após o consentimento de análise e, no segundo caso, a persistência bem-sucedida do formulário. Os eventos não incluem nome, telefone, texto da mensagem ou URL personalizada do WhatsApp. Abrir WhatsApp é intenção de contato, não consulta confirmada. O botão de retomada do formulário é um botão em vez de um link com dados pessoais para evitar captura automática da URL por medição de cliques.

Os anúncios ainda exigem configuração na conta Google Ads: vincular o GA4, selecionar/importar os eventos apropriados e validar atribuição e conversões reais. Não há identificador de conversão Google Ads inventado ou verba/campanha ativada pelo site. Consentimento de análise não concede consentimento de publicidade. UTMs de campanha são preservadas para atribuição quando a análise é autorizada; consultas de URL arbitrárias ficam excluídas dos eventos.

`execution/check_ads_site.mjs` valida as seis páginas em celular/computador com serviços externos e leads fictícios interceptados. A prévia deve estar acessível em `AUDIT_BASE` (padrão `http://127.0.0.1:4175`). Não usar formulários reais como teste. Os relatórios Lighthouse ficam em `.tmp/ads-audit` e não são publicados. Avaliação de CRO/responsável e qualquer informação profissional adicional depende de confirmação da clínica; nenhum número ou credencial foi inventado.

O balão público carrega `clinic-assistant.js` pelo script compartilhado do site e substitui o botão flutuante de WhatsApp. O WhatsApp continua disponível dentro da janela. A autorização para iniciar a conversa é específica do assistente e não depende da escolha de cookies de análise.

O endpoint `api/clinic-assistant.js` usa somente a base pública em `server/clinic-assistant.js`. A IA classifica o assunto e o servidor devolve uma resposta dessa base, sem exibir texto livre gerado pelo modelo. Informações da equipe devem ser atualizadas na base quando mudarem. Não há consulta a pacientes, prontuários ou agenda, nem confirmação automática de consulta.

Configure no projeto Vercel do site `laserdent`, em Production, `OPENROUTER_API_KEY` e `OPENROUTER_SITE_MODEL`. O modelo deve ser informado pelo identificador exato disponível na conta OpenRouter. Guarde a chave exclusivamente no servidor, sem prefixo VITE_. Faça redeploy após cadastrar. Prefira uma chave dedicada com limite de gastos no provedor. A configuração do CRM não configura automaticamente o projeto do site.

As chamadas usam `provider.zdr=true` e `data_collection=deny`. Confira as opções de privacidade e retenção do provedor no OpenRouter. Se o modelo estiver indisponível ou as variáveis faltarem, o serviço usa a mesma base por identificação local de palavras e informa essa condição na conversa.

Não há banco ou localStorage de conversas. O visitante pode limpar as mensagens da página. Algumas informações pessoais, sintomas, exames e solicitações de medicação são interceptados antes da chamada externa. Esses filtros têm limites e a interface orienta a enviar somente perguntas gerais. A política pública descreve processamento por terceiros e transferências internacionais.

Há limite de tamanho e de frequência por IP em memória por instância. A memória não é compartilhada entre instâncias serverless; para maior escala use também as regras do firewall da hospedagem e o limite financeiro da chave. IPs são representados por hash em memória e não são enviados ao provedor pelo código da aplicação.

`node execution/check_clinic_assistant.mjs` valida o contrato e as proteções com respostas fictícias, sem chamadas pagas. O funcionamento real do modelo exige configuração e confirmação posterior. Nenhum teste publica mensagens nem cria consultas.
