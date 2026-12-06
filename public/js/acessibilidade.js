// Menu de acessibilidade: tamanho do texto, alto contraste e pausa das animações.
// As escolhas ficam salvas no navegador de quem visita.
(function () {
    const CHAVE = 'aggrem-acessibilidade';
    const TAMANHOS = [100, 112.5, 125, 137.5];
    const raiz = document.documentElement;
    const padrao = {
        fonte: 0,
        contraste: false,
        semAnimacao: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    };

    let prefs = { ...padrao };
    try {
        prefs = { ...padrao, ...JSON.parse(localStorage.getItem(CHAVE)) };
    } catch (e) { /* sem armazenamento: vale só para esta visita */ }

    const caixa = document.createElement('div');
    caixa.className = 'a11y';
    caixa.innerHTML = `
        <button type="button" class="a11y-botao" aria-expanded="false" aria-controls="a11y-painel" aria-label="Opções de acessibilidade">
            <i class="fa-solid fa-universal-access" aria-hidden="true"></i>
        </button>
        <div class="a11y-painel" id="a11y-painel" role="group" aria-label="Acessibilidade" hidden>
            <p>Acessibilidade</p>
            <div class="a11y-fonte">
                <button type="button" data-acao="menor" aria-label="Diminuir o texto">A−</button>
                <button type="button" data-acao="maior" aria-label="Aumentar o texto">A+</button>
            </div>
            <button type="button" data-acao="contraste">Alto contraste</button>
            <button type="button" data-acao="animacao">Pausar animações</button>
            <button type="button" data-acao="restaurar">Restaurar padrão</button>
        </div>`;
    // logo depois do "pular para o conteúdo", para o teclado chegar cedo ao menu
    const pular = document.querySelector('.pular-conteudo');
    if (pular) pular.after(caixa);
    else document.body.prepend(caixa);

    const botao = caixa.querySelector('.a11y-botao');
    const painel = caixa.querySelector('.a11y-painel');

    function aplicar() {
        raiz.style.fontSize = prefs.fonte ? TAMANHOS[prefs.fonte] + '%' : '';
        raiz.classList.toggle('texto-ampliado', prefs.fonte > 0);
        raiz.classList.toggle('alto-contraste', prefs.contraste);
        raiz.classList.toggle('sem-animacao', prefs.semAnimacao);
        painel.querySelector('[data-acao="contraste"]').setAttribute('aria-pressed', prefs.contraste);
        painel.querySelector('[data-acao="animacao"]').setAttribute('aria-pressed', prefs.semAnimacao);
    }

    function abrir(aberto) {
        painel.hidden = !aberto;
        botao.setAttribute('aria-expanded', aberto);
    }

    botao.addEventListener('click', () => abrir(painel.hidden));

    painel.addEventListener('click', (e) => {
        const acao = e.target.closest('button')?.dataset.acao;
        if (!acao) return;
        if (acao === 'menor') prefs.fonte = Math.max(prefs.fonte - 1, 0);
        if (acao === 'maior') prefs.fonte = Math.min(prefs.fonte + 1, TAMANHOS.length - 1);
        if (acao === 'contraste') prefs.contraste = !prefs.contraste;
        if (acao === 'animacao') prefs.semAnimacao = !prefs.semAnimacao;
        if (acao === 'restaurar') prefs = { ...padrao };
        aplicar();
        try {
            localStorage.setItem(CHAVE, JSON.stringify(prefs));
        } catch (err) { /* idem */ }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !painel.hidden) {
            abrir(false);
            botao.focus();
        }
    });

    document.addEventListener('click', (e) => {
        if (!caixa.contains(e.target)) abrir(false);
    });

    aplicar();
})();
