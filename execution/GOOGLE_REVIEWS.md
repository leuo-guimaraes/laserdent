# Avaliações do Google e depoimentos do site

A home usa `reviews.js` (publicado em `assets/site/reviews.js`) e `api/google-reviews.js`.
Não exige acesso à Business Profile API, OAuth ou conta de serviço do Analytics.

## Conexão na conta do responsável

1. No projeto Google Cloud `laserdent-515123`, vincular faturamento e ativar **Places API (New)**.
2. Criar uma chave exclusiva de servidor em APIs e serviços → Credenciais. Restringir suas APIs à Places API (New). Não usar restrição por referenciador de site numa chave de servidor; restrição por IP exige uma saída estática da hospedagem. Não reutilizar chave do frontend ou do Analytics.
3. Obter o **Place ID** da unidade na Rua Tenente Djalma Dutra, 576, Centro, São José dos Pinhais, pelo identificador oficial: https://developers.google.com/maps/documentation/places/web-service/place-id . Conferir unidade e endereço; o projeto e o número do projeto não são Place IDs.
4. No projeto **do site público** na Vercel (não no CRM), cadastrar em Production:
   - `GOOGLE_PLACES_API_KEY`: chave criada no Google Cloud.
   - `GOOGLE_PLACE_ID`: identificador da unidade.
5. Definir cota de requisições da Places API e alertas de faturamento no Google Cloud. Alertas não interrompem automaticamente as despesas. A limitação em memória do endpoint é apenas uma proteção adicional por instância, não uma cota global.
6. Fazer redeploy. Abrir a seção Depoimentos e conferir autoria, origem, links e nota do perfil. Nunca colocar a chave em `VITE_*`, HTML, JavaScript público ou commits.

## Comportamento

- Google: até cinco avaliações por relevância, com autoria, foto disponível, link individual e identificação Google Maps. Sem filtrar estrelas nem recalcular a nota. Texto original quando disponível.
- Site: somente registros aprovados de `testimonials`, por data decrescente. O e-mail não é consultado nem exibido.
- As fontes se alternam no carrossel. Média e quantidade do Google são exclusivas do Google.
- A consulta ao Google acontece uma vez, quando a seção entra na tela. Não há cópia para Supabase, localStorage ou cache de navegador/CDN/servidor.
- Sem variáveis, o endpoint retorna `not_configured`. Em falha do Google, os depoimentos do site continuam disponíveis. Nunca gerar avaliações ou estrelas fictícias.
- Chave ausente, falhas e limites não exibem configuração técnica aos pacientes.

## Validação sem consumo da API

`node execution/check_google_reviews.mjs` testa o servidor com fetch simulado.
`node execution/check_reviews_ui.mjs` testa as duas fontes e falhas no navegador com dados fictícios e serviços interceptados.
Usar a prévia local na porta 4175. Os testes não consultam a API paga e não gravam depoimentos.

## Referências

- Configuração: https://developers.google.com/maps/documentation/places/web-service/get-api-key
- Campos, limite e faturamento: https://developers.google.com/maps/documentation/places/web-service/place-details
- Armazenamento e atribuição: https://developers.google.com/maps/documentation/places/web-service/policies
