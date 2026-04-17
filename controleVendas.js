// 1. Inicializa o estoque buscando dados salvos ou vazio se não houver nada
let estoque = JSON.parse(localStorage.getItem('meu_estoque')) || [];
let carrinho = [];

// Função para salvar no navegador
function salvarNoLocalStorage() {
    localStorage.setItem('meu_estoque', JSON.stringify(estoque));
}

// 1. Atualiza as tabelas e o select do PDV (Sem mostrar saldo)
function atualizarGeral() {
    const listaEstoque = document.getElementById('inventory-list');
    const selectPDV = document.getElementById('pdv-product-select');
    
    if (listaEstoque) listaEstoque.innerHTML = '';
    if (selectPDV) selectPDV.innerHTML = '<option value="">Selecione um produto...</option>';

    estoque.forEach((prod, index) => {
        // Atualiza Tabela Dashboard
        if (listaEstoque) {
            listaEstoque.innerHTML += `
                <tr>
                    <td>${prod.fornecedor}</td>
                    <td>${prod.codigo}</td>
                    <td>${prod.nome}</td>
                    <td><strong>${prod.qtd}</strong></td>
                    <td>0</td>
                    <td>${prod.qtd < 5 ? 'Sim' : 'Não'}</td>
                    <td>${prod.vencimento}</td>
                    <td>-</td>
                    <td>-</td>
                </tr>
            `;
        }

        // Atualiza Select do PDV (Apenas o nome)
        if (selectPDV && prod.qtd > 0) {
            selectPDV.innerHTML += `<option value="${index}">${prod.nome}</option>`;
        }
    });
}

// 2. Dar Entrada (Soma ao estoque e Salva)
document.querySelector('aside form').addEventListener('submit', function(e) {
    e.preventDefault();
    const inputs = this.querySelectorAll('input');
    
    const novoProd = {
        fornecedor: inputs[0].value,
        nome: inputs[1].value,
        codigo: inputs[2].value,
        qtd: parseInt(inputs[3].value),
        vencimento: inputs[4].value
    };

    const existente = estoque.find(p => p.codigo === novoProd.codigo);
    if (existente) {
        existente.qtd += novoProd.qtd;
    } else {
        estoque.push(novoProd);
    }

    salvarNoLocalStorage(); // Salva permanentemente
    this.reset();
    document.getElementById('modal-toggle').checked = false; 
    atualizarGeral();
});

// 3. Adicionar ao Carrinho (Visual apenas)
function adicionarAoCarrinho() {
    const select = document.getElementById('pdv-product-select');
    const qtdInput = document.querySelector('#content-pdv input[type="number"]');
    const index = select.value;
    const qtdVenda = parseInt(qtdInput.value);

    if (index !== "" && qtdVenda > 0) {
        const produto = estoque[index];
        
        carrinho.push({
            indexEstoque: index,
            nome: produto.nome,
            qtd: qtdVenda
        });

        renderizarCarrinho();
    }
}

function renderizarCarrinho() {
    const cartBody = document.getElementById('pdv-cart-list');
    cartBody.innerHTML = '';
    carrinho.forEach((item, i) => {
        cartBody.innerHTML += `
            <tr>
                <td>${item.nome}</td>
                <td>${item.qtd}</td>
                <td><button onclick="removerDoCarrinho(${i})">❌</button></td>
            </tr>
        `;
    });
}

function removerDoCarrinho(i) {
    carrinho.splice(i, 1);
    renderizarCarrinho();
}

// 4. Finalizar Venda (Baixa real no estoque e Salva)
function finalizarVenda() {
    if (carrinho.length === 0) return alert("Carrinho vazio!");

    for (let item of carrinho) {
        if (estoque[item.indexEstoque].qtd < item.qtd) {
            return alert(`Estoque insuficiente para: ${item.nome}`);
        }
    }

    carrinho.forEach(item => {
        estoque[item.indexEstoque].qtd -= item.qtd;
    });

    salvarNoLocalStorage(); // Salva permanentemente a baixa
    alert("Venda finalizada com sucesso!");
    carrinho = [];
    renderizarCarrinho();
    atualizarGeral();
}

// Vincula os botões
document.querySelector('#content-pdv button[type="button"]').onclick = adicionarAoCarrinho;
const btnFinalizar = document.querySelector('button[onclick*="finalizeSale"]') || document.querySelector('#content-pdv .btn-success');
if(btnFinalizar) btnFinalizar.onclick = finalizarVenda;

// Inicializa a tela com os dados salvos
atualizarGeral();
