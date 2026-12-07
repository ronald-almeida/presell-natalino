# Bubble Natalina

Pré-ciação estática para tráfego de Facebook, com CTA único e estética natalina premium.

## Trocar o link do botão

Edite `DESTINATION_URL` em `script.js` e substitua `https://seu-destino-aqui.com.br` pelo destino final.

## Meta Pixel e evento Purchase

O clique no CTA dispara o evento padrão `Purchase` no Pixel do navegador e, com o mesmo `event_id`, também na Conversions API. O mesmo ID evita duplicidade entre os dois canais.

Configure estas variáveis no projeto da Vercel, em **Settings → Environment Variables**:

- `META_PIXEL_ID`: ID numérico do Pixel.
- `META_ACCESS_TOKEN`: Access Token da Conversions API. Mantenha-o somente na Vercel; nunca coloque esse valor em `script.js` ou no HTML.
- `META_GRAPH_API_VERSION`: opcional; padrão atual do projeto: `v27.0`.
- `META_PURCHASE_VALUE`: opcional; valor enviado à Meta, sem símbolo de moeda. O padrão é `1`.
- `META_PURCHASE_CURRENCY`: opcional; padrão `BRL`.

Sem `META_PIXEL_ID`, o site continua funcionando, mas o rastreamento fica desativado. O evento é disparado no clique conforme solicitado; se o clique apenas iniciar um checkout e não confirmar uma venda, o evento recomendado pela Meta é `InitiateCheckout`.

## Desenvolvimento local

Como é uma página estática, basta abrir `index.html` ou servir a pasta com qualquer servidor estático. Para um teste local simples:

```bash
npx serve .
```
