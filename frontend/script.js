const API = "/api/produtos";

let produtos = [];

const modal = document.getElementById("modal");
const form = document.getElementById("formProduto");

const btnNovoProduto = document.getElementById("btnNovoProduto");
const fecharModal = document.getElementById("fecharModal");

const campoBusca = document.getElementById("campoBusca");


// ===============================
// CARREGAR PRODUTOS
// ===============================

async function carregarProdutos() {

    try {

        const resposta = await fetch(API);

        if (!resposta.ok) {
            throw new Error("Erro ao carregar produtos.");
        }

        produtos = await resposta.json();

        mostrarProdutos(produtos);

        atualizarDashboard();

    } catch (erro) {

        console.error(erro);

        alert("Não foi possível conectar ao servidor.");

    }

}


// ===============================
// MOSTRAR PRODUTOS
// ===============================

function mostrarProdutos(lista) {

    const tabela = document.getElementById("listaProdutos");

    tabela.innerHTML = "";


    if (lista.length === 0) {

        tabela.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center;">
                    Nenhum produto encontrado.
                </td>
            </tr>
        `;

        return;

    }


    lista.forEach(produto => {

        const alerta =
            Number(produto.quantidade) <= 5
                ? "estoque-alerta"
                : "";


        tabela.innerHTML += `
            <tr>

                <td>
                    ${produto.id}
                </td>

                <td>
                    <strong>
                        ${produto.nome}
                    </strong>
                </td>

                <td>
                    ${produto.categoria}
                </td>

                <td>
                    ${produto.tamanho}
                </td>

                <td class="${alerta}">
                    ${produto.quantidade}
                </td>

                <td>
                    ${formatarMoeda(produto.preco)}
                </td>

                <td>

                    <div class="acoes">

                        <button
                            class="btn-editar"
                            onclick="editarProduto(${produto.id})"
                        >
                            Editar
                        </button>

                        <button
                            class="btn-excluir"
                            onclick="excluirProduto(${produto.id})"
                        >
                            Excluir
                        </button>

                    </div>

                </td>

            </tr>
        `;

    });

}


// ===============================
// ATUALIZAR DASHBOARD
// ===============================

function atualizarDashboard() {

    const totalProdutos = produtos.length;


    const totalUnidades = produtos.reduce(
        (total, produto) => {

            return total + Number(produto.quantidade);

        },
        0
    );


    const estoqueBaixo = produtos.filter(
        produto =>
            Number(produto.quantidade) <= 5
    ).length;


    const valorEstoque = produtos.reduce(
        (total, produto) => {

            return total +
                Number(produto.quantidade) *
                Number(produto.preco);

        },
        0
    );


    document.getElementById(
        "totalProdutos"
    ).textContent = totalProdutos;


    document.getElementById(
        "totalUnidades"
    ).textContent = totalUnidades;


    document.getElementById(
        "estoqueBaixo"
    ).textContent = estoqueBaixo;


    document.getElementById(
        "valorEstoque"
    ).textContent = formatarMoeda(valorEstoque);

}


// ===============================
// FORMATAR MOEDA
// ===============================

function formatarMoeda(valor) {

    return Number(valor).toLocaleString(
        "pt-BR",
        {
            style: "currency",
            currency: "BRL"
        }
    );

}


// ===============================
// ABRIR MODAL
// ===============================

btnNovoProduto.addEventListener(
    "click",
    () => {

        form.reset();


        document.getElementById(
            "produtoId"
        ).value = "";


        document.getElementById(
            "tituloModal"
        ).textContent = "Novo Produto";


        modal.style.display = "flex";

    }
);


// ===============================
// FECHAR MODAL
// ===============================

fecharModal.addEventListener(
    "click",
    () => {

        modal.style.display = "none";

    }
);


// ===============================
// SALVAR / EDITAR PRODUTO
// ===============================

form.addEventListener(
    "submit",
    async (event) => {

        event.preventDefault();


        const id =
            document.getElementById(
                "produtoId"
            ).value;


        const produto = {

            nome:
                document.getElementById(
                    "nome"
                ).value,

            categoria:
                document.getElementById(
                    "categoria"
                ).value,

            tamanho:
                document.getElementById(
                    "tamanho"
                ).value,

            quantidade:
                document.getElementById(
                    "quantidade"
                ).value,

            preco:
                document.getElementById(
                    "preco"
                ).value

        };


        try {

            let resposta;


            if (id) {

                resposta = await fetch(
                    `${API}/${id}`,
                    {
                        method: "PUT",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(produto)
                    }
                );

            } else {

                resposta = await fetch(
                    API,
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify(produto)
                    }
                );

            }


            const dados =
                await resposta.json();


            if (!resposta.ok) {

                alert(
                    dados.erro ||
                    "Erro ao salvar produto."
                );

                return;

            }


            alert(dados.mensagem);


            modal.style.display = "none";


            carregarProdutos();

        } catch (erro) {

            console.error(erro);

            alert(
                "Erro ao conectar com o servidor."
            );

        }

    }
);


// ===============================
// EXCLUIR PRODUTO
// ===============================

async function excluirProduto(id) {

    const confirmar = confirm(
        "Tem certeza que deseja excluir este produto?"
    );


    if (!confirmar) {
        return;
    }


    try {

        const resposta =
            await fetch(
                `${API}/${id}`,
                {
                    method: "DELETE"
                }
            );


        const dados =
            await resposta.json();


        if (!resposta.ok) {

            alert(
                dados.erro ||
                "Erro ao excluir produto."
            );

            return;

        }


        alert(dados.mensagem);


        carregarProdutos();

    } catch (erro) {

        console.error(erro);

        alert(
            "Erro ao conectar com o servidor."
        );

    }

}


// ===============================
// EDITAR PRODUTO
// ===============================

function editarProduto(id) {

    const produto =
        produtos.find(
            item =>
                Number(item.id) === Number(id)
        );


    if (!produto) {
        return;
    }


    document.getElementById(
        "produtoId"
    ).value = produto.id;


    document.getElementById(
        "nome"
    ).value = produto.nome;


    document.getElementById(
        "categoria"
    ).value = produto.categoria;


    document.getElementById(
        "tamanho"
    ).value = produto.tamanho;


    document.getElementById(
        "quantidade"
    ).value = produto.quantidade;


    document.getElementById(
        "preco"
    ).value = produto.preco;


    document.getElementById(
        "tituloModal"
    ).textContent = "Editar Produto";


    modal.style.display = "flex";

}


// ===============================
// PESQUISAR PRODUTO
// ===============================

campoBusca.addEventListener(
    "input",
    () => {

        const termo =
            campoBusca.value
                .toLowerCase()
                .trim();


        const resultado =
            produtos.filter(
                produto =>

                    produto.nome
                        .toLowerCase()
                        .includes(termo)

            );


        mostrarProdutos(resultado);

    }
);


// ===============================
// INICIAR SISTEMA
// ===============================

carregarProdutos();