// =====================================================
// Autobots - Área administrativa
// Cadastrar, alterar e remover produtos pela API.
// =====================================================

const telaSenha = document.getElementById("tela-senha");
const formSenha = document.getElementById("form-senha");
const campoSenha = document.getElementById("senha-admin");
const erroSenha = document.getElementById("erro-senha");
const areaAdmin = document.getElementById("area-admin");

const form = document.getElementById("form-produto");
const tituloForm = document.getElementById("titulo-form");
const campoId = document.getElementById("produto-id");
const campoNome = document.getElementById("nome");
const campoDescricao = document.getElementById("descricao");
const campoPreco = document.getElementById("preco");
const campoOrigem = document.getElementById("origem");
const campoCategoria = document.getElementById("categoria");
const botaoSalvar = document.getElementById("botao-salvar");
const botaoCancelar = document.getElementById("botao-cancelar");
const resultado = document.getElementById("resultado-admin");
const tabela = document.getElementById("tabela-produtos");
const contadorAdmin = document.getElementById("contador-admin");

let produtos = [];

// ----- Funções auxiliares -----

function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

// Chama a API e devolve o JSON. Se der erro, lança uma mensagem legível.
async function chamarApi(url, opcoes) {
    let resposta;
    try {
        resposta = await fetch(url, opcoes);
    } catch (erro) {
        throw new Error("Não foi possível conectar ao servidor. Verifique se ele está rodando.");
    }
    const corpo = await resposta.json().catch(function () { return {}; });
    if (!resposta.ok) {
        throw new Error(corpo.erro || "Erro na requisição.");
    }
    return corpo;
}

function mostrarResultado(texto, deuCerto) {
    resultado.textContent = texto;
    resultado.classList.toggle("falha", !deuCerto);
}

function definirErro(idCampo, mensagem) {
    document.getElementById("erro-" + idCampo).textContent = mensagem;
    document.getElementById(idCampo).parentElement.classList.toggle("com-erro", mensagem !== "");
}

// ----- Validação -----

function validarFormulario() {
    let valido = true;

    if (campoNome.value.trim().length < 2) {
        definirErro("nome", "Informe o nome do produto.");
        valido = false;
    } else {
        definirErro("nome", "");
    }

    const preco = campoPreco.value;
    if (preco === "" || isNaN(Number(preco)) || Number(preco) < 0) {
        definirErro("preco", "Informe um preço válido (zero ou maior).");
        valido = false;
    } else {
        definirErro("preco", "");
    }

    if (campoOrigem.value === "") {
        definirErro("origem", "Escolha a origem.");
        valido = false;
    } else {
        definirErro("origem", "");
    }

    if (campoCategoria.value === "") {
        definirErro("categoria", "Escolha a categoria.");
        valido = false;
    } else {
        definirErro("categoria", "");
    }

    return valido;
}

// ----- Formulário: modo novo / modo edição -----

function limparFormulario() {
    form.reset();
    campoId.value = "";
    tituloForm.textContent = "Novo produto";
    botaoSalvar.textContent = "Cadastrar produto";
    botaoCancelar.hidden = true;
    ["nome", "descricao", "preco", "origem", "categoria"].forEach(function (id) {
        definirErro(id, "");
    });
}

function editarProduto(produto) {
    campoId.value = produto.id;
    campoNome.value = produto.nome;
    campoDescricao.value = produto.descricao || "";
    campoPreco.value = produto.preco;
    campoOrigem.value = produto.origem;
    campoCategoria.value = produto.categoria_id;

    tituloForm.textContent = "Editar produto";
    botaoSalvar.textContent = "Salvar alterações";
    botaoCancelar.hidden = false;
    mostrarResultado("", true);
    form.scrollIntoView({ behavior: "smooth" });
    campoNome.focus();
}

// ----- Tabela de produtos -----

function desenharTabela() {
    tabela.replaceChildren();

    contadorAdmin.textContent =
        produtos.length === 1 ? "1 produto cadastrado" : produtos.length + " produtos cadastrados";

    if (produtos.length === 0) {
        const linha = criarElemento("tr");
        const celula = criarElemento("td", "tabela-vazia", "Nenhum produto cadastrado ainda.");
        celula.colSpan = 5;
        linha.appendChild(celula);
        tabela.appendChild(linha);
        return;
    }

    produtos.forEach(function (produto) {
        const linha = criarElemento("tr");
        linha.appendChild(criarElemento("td", "", produto.nome));
        linha.appendChild(criarElemento("td", "", produto.categoria));
        linha.appendChild(criarElemento("td", "", produto.origem));
        linha.appendChild(criarElemento("td", "", formatarPreco(produto.preco)));

        const celulaAcoes = criarElemento("td", "acoes");

        const botaoEditar = criarElemento("button", "botao-pequeno", "Editar");
        botaoEditar.type = "button";
        botaoEditar.addEventListener("click", function () { editarProduto(produto); });

        const botaoRemover = criarElemento("button", "botao-pequeno perigo", "Remover");
        botaoRemover.type = "button";
        botaoRemover.addEventListener("click", function () { removerProduto(produto); });

        celulaAcoes.appendChild(botaoEditar);
        celulaAcoes.appendChild(botaoRemover);
        linha.appendChild(celulaAcoes);
        tabela.appendChild(linha);
    });
}

async function carregarProdutos() {
    produtos = await chamarApi("/api/produtos");
    desenharTabela();
}

async function carregarCategorias() {
    const categorias = await chamarApi("/api/categorias");
    categorias.forEach(function (categoria) {
        const opcao = criarElemento("option", "", categoria.nome);
        opcao.value = categoria.id;
        campoCategoria.appendChild(opcao);
    });
}

// ----- Ações: salvar e remover -----

form.addEventListener("submit", async function (evento) {
    evento.preventDefault();
    mostrarResultado("", true);

    if (!validarFormulario()) return;

    const dados = {
        nome: campoNome.value.trim(),
        descricao: campoDescricao.value.trim(),
        preco: Number(campoPreco.value),
        origem: campoOrigem.value,
        categoria_id: Number(campoCategoria.value)
    };

    const editando = campoId.value !== "";
    botaoSalvar.disabled = true;

    try {
        await chamarApi(editando ? "/api/produtos/" + campoId.value : "/api/produtos", {
            method: editando ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados)
        });
        await carregarProdutos();
        limparFormulario();
        mostrarResultado(editando ? "Produto alterado com sucesso." : "Produto cadastrado com sucesso.", true);
    } catch (erro) {
        mostrarResultado(erro.message, false);
    } finally {
        botaoSalvar.disabled = false;
    }
});

botaoCancelar.addEventListener("click", function () {
    limparFormulario();
    mostrarResultado("", true);
});

async function removerProduto(produto) {
    if (!confirm('Remover "' + produto.nome + '" do catálogo?')) return;

    try {
        await chamarApi("/api/produtos/" + produto.id, { method: "DELETE" });
        if (campoId.value === String(produto.id)) limparFormulario();
        await carregarProdutos();
        mostrarResultado("Produto removido.", true);
    } catch (erro) {
        mostrarResultado(erro.message, false);
    }
}

// ----- Acesso administrativo -----

// Senha solicitada para acessar a tela administrativa.
const SENHA_ADMIN = "admin123";

formSenha.addEventListener("submit", function (evento) {
    evento.preventDefault();

    if (campoSenha.value === SENHA_ADMIN) {
        erroSenha.textContent = "";
        telaSenha.hidden = true;
        areaAdmin.hidden = false;
        iniciar();
    } else {
        erroSenha.textContent = "Senha incorreta. Tente novamente.";
        campoSenha.value = "";
        campoSenha.focus();
    }
});

campoSenha.addEventListener("input", function () {
    erroSenha.textContent = "";
});

// ----- Início -----

async function iniciar() {
    try {
        await carregarCategorias();
        await carregarProdutos();
    } catch (erro) {
        mostrarResultado(erro.message, false);
    }
}
