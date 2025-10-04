// --- COMPRAS --- //
let compras = [];

function carregarCompras() {
    compras = JSON.parse(localStorage.getItem("compras") || "[]");
    renderizarCompras();
}

function salvarCompras() {
    localStorage.setItem("compras", JSON.stringify(compras));
}

function calcularDiasRestantes(dataPrevisao) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const previsao = new Date(dataPrevisao);
    previsao.setHours(0, 0, 0, 0);
    return Math.ceil((previsao - hoje) / (1000 * 60 * 60 * 24));
}

function formatarData(data) {
    return new Date(data).toLocaleDateString("pt-BR");
}

function renderizarCompras() {
    const lista = document.getElementById("comprasList");
    if (!lista) return;

    if (compras.length === 0) {
        lista.innerHTML = `<p class="empty">Nenhuma compra registrada.</p>`;
        return;
    }

    lista.innerHTML = compras.map((c, i) => {
        const dias = calcularDiasRestantes(c.dataPrevisao);
        const classe =
            dias < 0 ? "urgente" : dias <= 7 ? "atencao" : "normal";
        const texto =
            dias < 0
                ? `${Math.abs(dias)} dias atrasado`
                : dias === 0
                    ? "Hoje!"
                    : `${dias} dias`;

        return `
        <div class="compra-item">
            <div>
                <strong>${c.fornecedor}</strong><br>
                Compra: ${formatarData(c.dataCompra)}<br>
                Próxima: ${formatarData(c.dataPrevisao)}
            </div>
            <div>
                <span class="dias-restantes ${classe}">${texto}</span>
                <button class="btn-delete" onclick="excluirCompra(${i})">🗑️</button>
            </div>
        </div>`;
    }).join("");
}

function excluirCompra(i) {
    if (confirm("Excluir esta compra?")) {
        compras.splice(i, 1);
        salvarCompras();
        renderizarCompras();
    }
}

// --- FORNECEDORES --- //
let fornecedores = [];

function carregarFornecedores() {
    fornecedores = JSON.parse(localStorage.getItem("fornecedores") || "[]");

    // Preenche datalist (em index.html)
    const select = document.getElementById("fornecedor");
    if (select) {
        select.innerHTML = `<option value="">Selecione um fornecedor</option>` +
            fornecedores.map(f => `<option value="${f.nome}">${f.nome}</option>`).join("");
    }


    // Exibe lista (em fornecedores.html)
    const lista = document.getElementById("fornecedoresListDisplay");
    if (lista) {
        if (fornecedores.length === 0) {
            lista.innerHTML = `<p class="empty">Nenhum fornecedor cadastrado.</p>`;
            return;
        }
        lista.innerHTML = fornecedores
            .map(
                (f, i) => `
            <div class="compra-item">
                <div>
                    <strong>${f.nome}</strong><br>
                    <small>${f.contato || "Sem contato"}</small>
                </div>
                <button class="btn-delete" onclick="excluirFornecedor(${i})">🗑️</button>
            </div>`
            )
            .join("");
    }
}

function salvarFornecedores() {
    localStorage.setItem("fornecedores", JSON.stringify(fornecedores));
}

function excluirFornecedor(i) {
    if (confirm("Excluir este fornecedor?")) {
        fornecedores.splice(i, 1);
        salvarFornecedores();
        carregarFornecedores();
    }
}

// --- EVENTOS --- //
document.addEventListener("DOMContentLoaded", () => {
    carregarFornecedores();
    carregarCompras();

    // Form de compra
    const formCompra = document.getElementById("compraForm");
    if (formCompra) {
        document.getElementById("dataCompra").valueAsDate = new Date();
        formCompra.addEventListener("submit", e => {
            e.preventDefault();
            const compra = {
                fornecedor: document.getElementById("fornecedor").value,
                dataCompra: document.getElementById("dataCompra").value,
                dataPrevisao: document.getElementById("dataPrevisao").value
            };
            compras.push(compra);
            compras.sort((a, b) => new Date(a.dataPrevisao) - new Date(b.dataPrevisao));
            salvarCompras();
            renderizarCompras();
            formCompra.reset();
            document.getElementById("dataCompra").valueAsDate = new Date();
        });
    }

    // Form de fornecedor
    const formFornecedor = document.getElementById("fornecedorForm");
    if (formFornecedor) {
        formFornecedor.addEventListener("submit", e => {
            e.preventDefault();
            const fornecedor = {
                nome: document.getElementById("nomeFornecedor").value.trim(),
                contato: document.getElementById("contatoFornecedor").value.trim()
            };
            if (!fornecedor.nome) return;
            fornecedores.push(fornecedor);
            salvarFornecedores();
            carregarFornecedores();
            formFornecedor.reset();
        });
    }
});
