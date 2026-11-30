// ===== Catálogo de produtos =====
// Por enquanto os produtos ficam aqui. Depois vamos buscar
// esses dados na API (backend + PostgreSQL).
const produtos = [
    { id: 1,  nome: "Filtro de óleo",              categoria: "Motor",     origem: "Nacional",   preco: 29.90 },
    { id: 2,  nome: "Vela de ignição (jogo com 4)", categoria: "Motor",     origem: "Importado",  preco: 119.90 },
    { id: 3,  nome: "Correia dentada",              categoria: "Motor",     origem: "Nacional",   preco: 89.50 },
    { id: 4,  nome: "Bomba d'água",                 categoria: "Motor",     origem: "Importado",  preco: 174.00 },
    { id: 5,  nome: "Pastilha de freio dianteira",  categoria: "Freios",    origem: "Nacional",   preco: 79.90 },
    { id: 6,  nome: "Disco de freio ventilado",     categoria: "Freios",    origem: "Importado",  preco: 219.90 },
    { id: 7,  nome: "Fluido de freio DOT 4",        categoria: "Freios",    origem: "Nacional",   preco: 24.90 },
    { id: 8,  nome: "Cabo de freio de mão",         categoria: "Freios",    origem: "Nacional",   preco: 46.00 },
    { id: 9,  nome: "Amortecedor dianteiro",        categoria: "Suspensão", origem: "Nacional",   preco: 249.90 },
    { id: 10, nome: "Mola helicoidal",              categoria: "Suspensão", origem: "Importado",  preco: 189.00 },
    { id: 11, nome: "Pivô de suspensão",            categoria: "Suspensão", origem: "Nacional",   preco: 64.90 },
    { id: 12, nome: "Bieleta da barra estabilizadora", categoria: "Suspensão", origem: "Importado", preco: 54.90 }
];

// Pega os elementos da página. Na página inicial eles não existem,
// então o código abaixo só roda na página de produtos.
const campoBusca = document.getElementById("busca");
const filtroCategoria = document.getElementById("filtro-categoria");
const listaProdutos = document.getElementById("lista-produtos");
const contador = document.getElementById("contador");

// Transforma 29.9 em "R$ 29,90"
function formatarPreco(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Remove acentos e deixa em minúsculas, para "suspensao" achar "Suspensão"
function normalizar(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

// Desenha os produtos na tela
function mostrarProdutos(lista) {
    listaProdutos.innerHTML = "";

    if (lista.length === 0) {
        listaProdutos.innerHTML =
            '<p class="sem-resultados">Nenhuma peça encontrada. Tente outro nome ou escolha "Todas as categorias".</p>';
    }

    lista.forEach(function (produto) {
        const cartao = document.createElement("article");
        cartao.className = "produto";
        cartao.innerHTML =
            '<span class="categoria-tag">' + produto.categoria + "</span>" +
            "<h3>" + produto.nome + "</h3>" +
            '<span class="origem">' + produto.origem + "</span>" +
            '<span class="preco">' + formatarPreco(produto.preco) + "</span>";
        listaProdutos.appendChild(cartao);
    });

    contador.textContent =
        lista.length === 1 ? "1 peça encontrada" : lista.length + " peças encontradas";
}

// Aplica a busca e o filtro de categoria juntos
function filtrarProdutos() {
    const termo = normalizar(campoBusca.value.trim());
    const categoria = filtroCategoria.value;

    const filtrados = produtos.filter(function (produto) {
        const bateNome = normalizar(produto.nome).includes(termo);
        const bateCategoria = categoria === "todas" || produto.categoria === categoria;
        return bateNome && bateCategoria;
    });

    mostrarProdutos(filtrados);
}

if (listaProdutos) {
    campoBusca.addEventListener("input", filtrarProdutos);
    filtroCategoria.addEventListener("change", filtrarProdutos);
    filtrarProdutos(); // mostra todos ao abrir a página
}

// ===== Formulário de contato =====
// Só roda na página contato.html (nas outras o formulário não existe).
const formContato = document.getElementById("form-contato");

// Mostra ou limpa a mensagem de erro de um campo
function definirErro(idCampo, mensagem) {
    const campo = document.getElementById(idCampo);
    const erro = document.getElementById("erro-" + idCampo);
    erro.textContent = mensagem;
    campo.parentElement.classList.toggle("com-erro", mensagem !== "");
}

// Confere os campos. Devolve true se estiver tudo certo.
function validarContato() {
    let valido = true;

    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const assunto = document.getElementById("assunto").value;
    const mensagem = document.getElementById("mensagem").value.trim();

    if (nome.length < 3) {
        definirErro("nome", "Informe seu nome (mínimo de 3 letras).");
        valido = false;
    } else {
        definirErro("nome", "");
    }

    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formatoEmail.test(email)) {
        definirErro("email", "Informe um e-mail válido, como nome@exemplo.com.");
        valido = false;
    } else {
        definirErro("email", "");
    }

    if (assunto === "") {
        definirErro("assunto", "Escolha um assunto.");
        valido = false;
    } else {
        definirErro("assunto", "");
    }

    if (mensagem.length < 10) {
        definirErro("mensagem", "Escreva sua mensagem (mínimo de 10 caracteres).");
        valido = false;
    } else {
        definirErro("mensagem", "");
    }

    return valido;
}

if (formContato) {
    formContato.addEventListener("submit", function (evento) {
        evento.preventDefault(); // impede a página de recarregar

        const resultado = document.getElementById("resultado-contato");
        resultado.textContent = "";

        if (validarContato()) {
            // Por enquanto a mensagem não é enviada para lugar nenhum.
            // Quando o backend estiver pronto, o envio entra aqui.
            resultado.textContent = "Mensagem pronta para envio. Obrigado pelo contato!";
            formContato.reset();
        }
    });
}