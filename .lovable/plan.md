# Página inicial cinematográfica do CotaShare

Transformar a página inicial (vitrine pública) numa experiência de rolagem cinematográfica, usando os três efeitos enviados e a estrutura editorial da referência "landing piscinas", sem alterar o painel, anúncios, propostas, contratos ou qualquer funcionalidade.

## O que muda para o visitante

1. **Abertura com céu em movimento** — fundo de nuvens animadas atrás do título principal, com a busca de cotas mantida em destaque.
2. **Faixa de números** — "cotas anunciadas", "destinos", "economia média" surgindo com contagem animada ao entrar na tela.
3. **Galeria em paralaxe** — fotos de resorts/destinos deslizando em velocidades diferentes durante a rolagem.
4. **Painel que se inclina e revela** — uma tela do marketplace que "levanta" ao rolar (efeito de container), mostrando como funciona comprar/alugar uma cota.
5. **Destaques e Como Funciona** — os cards atuais ganham entrada escalonada, leve elevação ao passar o mouse e títulos maiores em estilo editorial.
6. **Chamada final** — bloco escuro com botão "Anunciar minha cota" e "Explorar".

Movimento intenso, porém suave; desativado automaticamente para quem prefere menos animação e simplificado no celular para manter a página leve.

## Etapas

1. Instalar a biblioteca de animação usada pelos efeitos (motion).
2. Adaptar os 3 efeitos enviados (nuvens, paralaxe, container de rolagem) às cores turquesa/laranja atuais.
3. Gerar imagens de destinos/resorts para a paralaxe (ou usar fotos dos anúncios reais, se preferir).
4. Reconstruir a página inicial com as seções acima, reaproveitando a busca e os destaques existentes.
5. Revisar no celular e no computador.

## Fora do escopo

- O pacote ZIP com "prompt mestre" para outras ferramentas (pedido do documento) — pode ser feito depois, separadamente.
- A entrevista estratégica do documento "Prompt-Chave": usarei o que já sei do CotaShare (multipropriedade, Lei 13.777/2018).

## Detalhes técnicos

- Novos componentes em `src/components/fx/` (CloudShader WebGL, ParallaxHeroImages, ContainerScroll) com import de `motion/react`.
- Shader pausado fora da tela (IntersectionObserver) e trocado por gradiente estático em `prefers-reduced-motion` ou sem WebGL.
- Vídeos .mp4 dos ZIPs são apenas referência; não entram no site.
- Imagens via lovable-assets; tokens de cor em `src/index.css`.
