# LeoKar · Sites

Duas propostas de site para a LeoKar Locadora de Veículos (Ponte Nova – MG). Os dois são HTML, CSS e JS puros, sem etapa de build. GSAP, ScrollTrigger e Lenis são carregados por CDN.

| Pasta | O que é |
|---|---|
| `pagina/` | Landing page. Todos os botões abrem o WhatsApp (31) 3798-0301 com uma mensagem pronta. |
| `site/` | Site com reserva online em 4 passos (`reserva.html`) e painel de gestão (`admin/`). |

## Como visualizar
Abra `pagina/index.html` ou `site/index.html` no navegador. Também dá para servir a pasta com um servidor local, por exemplo `npx serve`.
O painel fica em `site/admin/index.html`. É só visual: não tem login nem back-end.

## Onde editar
- **Preços da landing page:** array `FLEET` em `pagina/js/main.js`.
- **Preços, frota e regras do site:** `DEFAULT_FLEET` e `DEFAULT_CONFIG` em `site/js/data.js`.
- **Número de WhatsApp:** constante `WHATSAPP` em `pagina/js/main.js` e em `site/js/data.js`.

## Protótipo do site de reservas
Os dados ficam no `localStorage` do navegador. Por isso:
- uma reserva feita em `reserva.html` aparece no painel;
- preço, situação do carro e regras alterados no painel passam a valer no site;
- **Regras e configurações → Restaurar dados de demonstração** volta tudo ao padrão.

Para produção, `site/js/data.js` deve ser trocado por uma API com autenticação, upload da CNH e um gateway de Pix ou cartão.
