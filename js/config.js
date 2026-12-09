/*
 * ═══════════════════════════════════════════════════════════════════
 *  CONFIGURAÇÃO DA OFERTA — edite só este arquivo
 * ═══════════════════════════════════════════════════════════════════
 */
window.TC_CONFIG = {
  /* Link do checkout (Hotmart, Kiwify, Eduzz…). Vazio = os botões rolam até a oferta.
     As UTMs do anúncio (utm_*, fbclid, gclid) são repassadas automaticamente. */
  checkoutUrl: 'https://pay.kiwify.com.br/2rOArau',

  /* Endereço público da página (usado no Pixel e na prévia do link). Troque se usar domínio próprio. */
  siteUrl: 'https://infdlae.github.io/treinocerto/',

  /* PIXEL DO META (Facebook/Instagram Ads)
     Cole o ID do Pixel (só números) — Gerenciador de Eventos → Fontes de dados → seu Pixel → "Identificação".
     Vazio = nenhum Pixel carregado. Eventos enviados pela página:
       PageView         → toda visita (acesso)
       ViewContent      → visita na página de vendas
       InitiateCheckout → clique em qualquer botão de compra
     A COMPRA (Purchase) é enviada pela Kiwify: cadastre o MESMO ID em Kiwify → Produto → Configurações → Pixel. */
  metaPixel: {
    id: '',
    value: 9.9,
    currency: 'BRL',
  },

  price: {
    /* Preço "de" — precisa ter sido praticado de verdade (Código de Defesa do Consumidor). */
    from: 'R$ 249,90',
    /* Preço com o cupom (Black Friday 2026-11-27: R$ 9,99; Natal 2026-12: R$ 9,90; antes era R$ 29,90). Precisa bater com o valor final na Kiwify. */
    now: 'R$ 9,90', // 2026-12-09: era 9,99; o checkout da Kiwify cobra R$ 9,90 (conferido no navegador).
    /* Linha abaixo do preço (deixe vazio para esconder). */
    note: 'pagamento único · acesso imediato',
  },

  coupon: {
    code: 'NATAL96', // 2026-12-09: era CERTO29. Em 2026-12-09 o produto na Kiwify JÁ custava R$ 9,90 sem cupom; a página não pede mais para digitar código.
    /* Nome do parâmetro do cupom na URL do checkout (Hotmart: "offDiscount", Kiwify: "coupon", Eduzz: "cupom"). */
    urlParam: 'coupon', // Kiwify

    /* Mostrar o pop-up do cupom após X segundos na página (também aparece ao tentar sair, no computador). */
    popupAfterSeconds: 12,
  },

  timer: {
    /* Duração da oferta para cada visitante, contada a partir da primeira visita (fica salva no navegador). */
    hours: 3,
    /* Data/hora limite fixa para TODOS (ex.: '2026-12-01T23:59:00-03:00'). Se preenchida, substitui o modo de 3 horas. */
    deadline: '2026-12-25T23:59:59-03:00', // OFERTA DE NATAL (2026-12-09): igual para todas, termina no fim do dia 25/12 (Brasília). Vazio = volta ao relógio de 3 h por visitante.
    /* Ao zerar o relógio, o desconto acaba de verdade: a página passa a mostrar o preço cheio abaixo. */
    priceAfterExpire: 'R$ 249,90',
    /* Link do checkout DEPOIS que o relógio zera (ex.: uma 2ª oferta na Kiwify com o preço cheio).
       Vazio = usa o checkoutUrl sem o cupom. Para o preço bater, o produto na Kiwify deve custar o preço cheio
       e o cupom (coupon.code) dar o desconto — ou crie as duas ofertas e cole aqui o link da de preço cheio. */
    checkoutUrlAfterExpire: '',
  },

  guaranteeDays: 7,

  /* VSL: cole a URL do vídeo (YouTube, Vimeo ou arquivo .mp4 na pasta assets/).
     Vazio = mostra a VSL animada com a personagem do Treino Certo. */
  videoUrl: '',

  /* VÍDEOS DA EQUIPE (formato stories, vertical 9:16) — têm prioridade sobre videoUrl e sobre a VSL animada.
     Arquivos .mp4 em assets/videos/ (cada um com até 25 MB para subir pelo navegador do GitHub)
     e uma capa .jpg do mesmo tamanho. Ao terminar um vídeo, o próximo começa; no fim aparece o botão de compra.
     Lista vazia = volta para a VSL animada. Só use vídeos seus ou com autorização de uso de imagem. */
  videos: [
    { src: 'assets/videos/video-1.mp4', poster: 'assets/videos/video-1.jpg', titulo: 'Glúteo após os 40', subtitulo: 'Massa magra, exercícios e progressão' },
    { src: 'assets/videos/video-2.mp4', poster: 'assets/videos/video-2.jpg', titulo: 'Amplitude certa', subtitulo: 'Mobilidade de quadril e execução' },
  ],

  /* ANTES × DEPOIS (moldura com barra de arrastar, logo abaixo do 1º "Aproveitar Oferta").
     Coloque as 2 fotos na pasta assets/ (mesmo enquadramento e tamanho, de preferência na vertical 4:5)
     e escreva o caminho abaixo. Vazio = o bloco fica escondido.
     Use só fotos REAIS de aluna, com autorização de uso de imagem por escrito. */
  antesDepois: {
    antes: 'assets/antes-depois/antes.jpg',
    depois: 'assets/antes-depois/depois.jpg',
    legenda: 'Resultados variam de pessoa para pessoa.',
  },

  legal: {
    company: 'Treino Certo',
    /* Responsável pelo site (aparece no rodapé e nas páginas de Privacidade e Termos). */
    siteOwner: 'Beriz Digital',
    email: 'beriztec@gmail.com',
    /* Logo da Beriz Digital: salve o arquivo em assets/beriz-logo.png (vazio ou ausente = mostra o nome em texto). */
    ownerLogo: '', // 2026-12-09: o rodapé agora usa o crédito "site por" + logo da Beriz direto no HTML (assets/beriz-simbolo.png + beriz-wordmark.png)
    document: '', // CNPJ/CPF (opcional — vazio não aparece)
    responsible: '', // Responsável técnico — Nome, CREF (opcional)
  },
};
