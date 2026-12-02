// =====================================================
// Autobots - JavaScript das páginas públicas
// (catálogo de produtos e formulário de contato)
// Os dados vêm da API (backend + PostgreSQL).
// =====================================================

// ----- Funções auxiliares -----

// Transforma 29.9 em "R$ 29,90"
function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Remove acentos e deixa em minúsculas, para "suspensao" achar "Suspensão"
function normalizar(texto) {
    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

// Cria um elemento com classe e texto (textContent evita problemas
// com caracteres especiais vindos do banco)
function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

// Monta o cartão de um produto (usado no catálogo e nos destaques da página inicial)
function criarCartaoProduto(produto) {
    const cartao = criarElemento("article", "produto");
    cartao.appendChild(criarElemento("span", "categoria-tag", produto.categoria));
    cartao.appendChild(criarElemento("h3", "", produto.nome));
    if (produto.descricao) {
        cartao.appendChild(criarElemento("p", "descricao", produto.descricao));
    }
    cartao.appendChild(criarElemento("span", "origem", produto.origem));
    cartao.appendChild(criarElemento("span", "preco", formatarPreco(produto.preco)));
    return cartao;
}

// =====================================================
// Página de produtos
// =====================================================
const campoBusca = document.getElementById("busca");
const filtroCategoria = document.getElementById("filtro-categoria");
const listaProdutos = document.getElementById("lista-produtos");
const contador = document.getElementById("contador");

let todosProdutos = [];

// Mostra uma mensagem no lugar da lista (carregando, erro, vazio)
function mostrarMensagem(texto, ehErro) {
    const aviso = criarElemento("p", ehErro ? "sem-resultados erro-carga" : "sem-resultados", texto);
    listaProdutos.replaceChildren(aviso);
}

// Preenche o filtro de categorias com as categorias do banco
function preencherCategorias(categorias) {
    categorias.forEach(function (categoria) {
        const opcao = criarElemento("option", "", categoria.nome);
        opcao.value = categoria.nome;
        filtroCategoria.appendChild(opcao);
    });
}

// Desenha os produtos na tela
function mostrarProdutos(lista) {
    listaProdutos.replaceChildren();

    if (lista.length === 0) {
        mostrarMensagem('Nenhuma peça encontrada. Tente outro nome ou escolha "Todas as categorias".');
    }

    lista.forEach(function (produto) {
        listaProdutos.appendChild(criarCartaoProduto(produto));
    });

    contador.textContent =
        lista.length === 1 ? "1 peça encontrada" : lista.length + " peças encontradas";
}

// Aplica a busca e o filtro de categoria juntos
function filtrarProdutos() {
    const termo = normalizar(campoBusca.value.trim());
    const categoria = filtroCategoria.value;

    const filtrados = todosProdutos.filter(function (produto) {
        // a busca olha o nome, a categoria e a descrição da peça
        const textoDoProduto = produto.nome + " " + produto.categoria + " " + (produto.descricao || "");
        const bateBusca = normalizar(textoDoProduto).includes(termo);
        const bateCategoria = categoria === "todas" || produto.categoria === categoria;
        return bateBusca && bateCategoria;
    });

    mostrarProdutos(filtrados);
}

// Busca os dados na API e liga a busca e o filtro
async function iniciarCatalogo() {
    mostrarMensagem("Carregando produtos...");

    try {
        const respostas = await Promise.all([
            fetch("/api/produtos"),
            fetch("/api/categorias")
        ]);

        if (!respostas[0].ok || !respostas[1].ok) {
            throw new Error("Resposta inválida da API");
        }

        todosProdutos = await respostas[0].json();
        preencherCategorias(await respostas[1].json());

        // Vindo da página inicial, a categoria já chega escolhida (?categoria=Motor)
        const categoriaDaUrl = new URLSearchParams(window.location.search).get("categoria");
        if (categoriaDaUrl) {
            filtroCategoria.value = categoriaDaUrl;
            if (filtroCategoria.value !== categoriaDaUrl) filtroCategoria.value = "todas";
        }

        campoBusca.addEventListener("input", filtrarProdutos);
        filtroCategoria.addEventListener("change", filtrarProdutos);
        filtrarProdutos();
    } catch (erro) {
        console.error(erro);
        contador.textContent = "";
        mostrarMensagem("Não foi possível carregar os produtos agora. Tente novamente em instantes.", true);
    }
}

if (listaProdutos) {
    iniciarCatalogo();
}

// =====================================================
// Formulário de contato
// =====================================================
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
    const telefone = document.getElementById("telefone").value.trim();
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

    if (telefone.replace(/\D/g, "").length < 10) {
        definirErro("telefone", "Informe um telefone com DDD, por exemplo (00) 00000-0000.");
        valido = false;
    } else {
        definirErro("telefone", "");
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
    formContato.addEventListener("submit", async function (evento) {
        evento.preventDefault(); // impede a página de recarregar

        const resultado = document.getElementById("resultado-contato");
        const botao = formContato.querySelector("button[type='submit']");
        resultado.textContent = "";
        resultado.classList.remove("falha");

        if (!validarContato()) return;

        // O assunto não tem coluna própria no banco, então vai junto da mensagem
        const assunto = document.getElementById("assunto").value;
        const dados = {
            nome: document.getElementById("nome").value.trim(),
            email: document.getElementById("email").value.trim(),
            telefone: document.getElementById("telefone").value.trim(),
            mensagem: "Assunto: " + assunto + "\n\n" + document.getElementById("mensagem").value.trim()
        };

        botao.disabled = true;
        botao.textContent = "Enviando...";

        try {
            const resposta = await fetch("/api/contatos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dados)
            });
            const corpo = await resposta.json().catch(function () { return {}; });

            if (!resposta.ok) {
                throw new Error(corpo.erro || "Não foi possível enviar sua mensagem. Tente novamente.");
            }

            resultado.textContent = "Mensagem enviada com sucesso! Entraremos em contato em breve.";
            formContato.reset();
        } catch (erro) {
            resultado.classList.add("falha");
            resultado.textContent = erro instanceof TypeError
                ? "Não foi possível conectar ao servidor. Tente novamente em instantes."
                : erro.message;
        } finally {
            botao.disabled = false;
            botao.textContent = "Enviar mensagem";
        }
    });
}

// =====================================================
// Destaques da página inicial
// =====================================================
const listaDestaques = document.getElementById("destaques-lista");

async function carregarDestaques() {
    try {
        const resposta = await fetch("/api/produtos");
        if (!resposta.ok) throw new Error("Resposta inválida da API");
        const todos = await resposta.json();
        todos.slice(0, 4).forEach(function (produto) {
            listaDestaques.appendChild(criarCartaoProduto(produto));
        });
    } catch (erro) {
        console.error(erro);
        // Se a API não responder, a seção simplesmente some da página
        listaDestaques.closest(".destaques").hidden = true;
    }
}

if (listaDestaques) {
    carregarDestaques();
}
