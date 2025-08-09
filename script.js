// Array para armazenar os empréstimos
let emprestimos = JSON.parse(localStorage.getItem('emprestimos')) || [];
let proximoId = parseInt(localStorage.getItem('proximoId')) || 1;

// Elementos do DOM
const form = document.getElementById('emprestimoForm');
const listaEmprestimos = document.getElementById('listaEmprestimos');
const buscarAluno = document.getElementById('buscarAluno');
const filtroTurma = document.getElementById('filtroTurma');
const filtroAno = document.getElementById('filtroAno');
const filtroStatus = document.getElementById('filtroStatus');

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Definir data atual como padrão
    document.getElementById('dataEmprestimo').valueAsDate = new Date();
    
    renderizarEmprestimos();
    atualizarEstatisticas();
});

form.addEventListener('submit', adicionarEmprestimo);
buscarAluno.addEventListener('input', aplicarFiltros);
filtroTurma.addEventListener('change', aplicarFiltros);
filtroAno.addEventListener('change', aplicarFiltros);
filtroStatus.addEventListener('change', aplicarFiltros);

// Função para adicionar novo empréstimo
function adicionarEmprestimo(e) {
    e.preventDefault();
    
    const novoEmprestimo = {
        id: proximoId++,
        nomeAluno: document.getElementById('nomeAluno').value.trim(),
        turma: document.getElementById('turma').value,
        ano: document.getElementById('ano').value,
        livro: document.getElementById('livro').value.trim(),
        dataEmprestimo: document.getElementById('dataEmprestimo').value,
        status: document.getElementById('status').value,
        dataCriacao: new Date().toISOString()
    };
    
    emprestimos.push(novoEmprestimo);
    salvarDados();
    
    // Limpar formulário
    form.reset();
    document.getElementById('dataEmprestimo').valueAsDate = new Date();
    
    renderizarEmprestimos();
    atualizarEstatisticas();
    
    // Feedback visual
    mostrarNotificacao('✅ Empréstimo adicionado com sucesso!', 'success');
}

// Função para renderizar a lista de empréstimos
function renderizarEmprestimos(emprestimosParaRender = emprestimos) {
    if (emprestimosParaRender.length === 0) {
        listaEmprestimos.innerHTML = `
            <div class="empty-state">
                <p>📚 Nenhum empréstimo encontrado.</p>
                <p>Tente ajustar os filtros ou adicione um novo empréstimo.</p>
            </div>
        `;
        return;
    }
    
    listaEmprestimos.innerHTML = emprestimosParaRender
        .sort((a, b) => new Date(b.dataCriacao) - new Date(a.dataCriacao))
        .map(emprestimo => criarCardEmprestimo(emprestimo))
        .join('');
}

// Função para criar card de empréstimo
function criarCardEmprestimo(emprestimo) {
    const dataFormatada = formatarData(emprestimo.dataEmprestimo);
    const statusClass = `status-${emprestimo.status}`;
    const statusIcon = getStatusIcon(emprestimo.status);
    
    return `
        <div class="emprestimo-card" data-id="${emprestimo.id}">
            <div class="emprestimo-header">
                <div class="aluno-info">
                    <h3>${emprestimo.nomeAluno}</h3>
                    <span class="turma-ano">${emprestimo.ano}º ${emprestimo.turma}</span>
                </div>
            </div>
            
            <div class="livro-info">
                <p>📖 ${emprestimo.livro}</p>
            </div>
            
            <div class="emprestimo-footer">
                <span class="status-badge ${statusClass}">
                    ${statusIcon} ${emprestimo.status}
                </span>
                <span class="data-emprestimo">📅 ${dataFormatada}</span>
            </div>
            
            <div class="acoes-emprestimo">
                ${emprestimo.status !== 'devolvido' ? 
                    `<button class="btn-acao btn-devolver" onclick="marcarComoDevolvido(${emprestimo.id})">
                        ✅ Devolver
                    </button>` : ''
                }
                <button class="btn-acao btn-excluir" onclick="excluirEmprestimo(${emprestimo.id})">
                    🗑️ Excluir
                </button>
            </div>
        </div>
    `;
}

// Função para obter ícone do status
function getStatusIcon(status) {
    const icons = {
        'emprestado': '📖',
        'pendente': '⏰',
        'devolvido': '✅'
    };
    return icons[status] || '📖';
}

// Função para formatar data
function formatarData(dataString) {
    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR');
}

// Função para marcar como devolvido
function marcarComoDevolvido(id) {
    const emprestimo = emprestimos.find(e => e.id === id);
    if (emprestimo) {
        emprestimo.status = 'devolvido';
        emprestimo.dataData = new Date().toISOString();
        
        salvarDados();
        renderizarEmprestimos();
        atualizarEstatisticas();
        
        mostrarNotificacao('✅ Livro marcado como devolvido!', 'success');
    }
}

// Função para excluir empréstimo
function excluirEmprestimo(id) {
    if (confirm('Tem certeza que deseja excluir este empréstimo?')) {
        emprestimos = emprestimos.filter(e => e.id !== id);
        
        salvarDados();
        renderizarEmprestimos();
        atualizarEstatisticas();
        
        mostrarNotificacao('🗑️ Empréstimo excluído com sucesso!', 'warning');
    }
}

// Função para aplicar filtros
function aplicarFiltros() {
    const termoBusca = buscarAluno.value.toLowerCase().trim();
    const turmaFiltro = filtroTurma.value;
    const anoFiltro = filtroAno.value;
    const statusFiltro = filtroStatus.value;
    
    let emprestimosFiltrados = emprestimos.filter(emprestimo => {
        const nomeMatch = emprestimo.nomeAluno.toLowerCase().includes(termoBusca);
        const turmaMatch = !turmaFiltro || emprestimo.turma === turmaFiltro;
        const anoMatch = !anoFiltro || emprestimo.ano === anoFiltro;
        const statusMatch = !statusFiltro || emprestimo.status === statusFiltro;
        
        return nomeMatch && turmaMatch && anoMatch && statusMatch;
    });
    
    renderizarEmprestimos(emprestimosFiltrados);
}

// Função para atualizar estatísticas
function atualizarEstatisticas() {
    const stats = {
        emprestados: emprestimos.filter(e => e.status === 'emprestado').length,
        pendentes: emprestimos.filter(e => e.status === 'pendente').length,
        devolvidos: emprestimos.filter(e => e.status === 'devolvido').length,
        total: emprestimos.length
    };
    
    document.getElementById('totalEmprestados').textContent = stats.emprestados;
    document.getElementById('totalPendentes').textContent = stats.pendentes;
    document.getElementById('totalDevolvidos').textContent = stats.devolvidos;
    document.getElementById('totalGeral').textContent = stats.total;
}

// Função para salvar dados no localStorage
function salvarDados() {
    localStorage.setItem('emprestimos', JSON.stringify(emprestimos));
    localStorage.setItem('proximoId', proximoId.toString());
}

// Função para mostrar notificações
function mostrarNotificacao(mensagem, tipo = 'info') {
    // Criar elemento de notificação
    const notificacao = document.createElement('div');
    notificacao.className = `notificacao ${tipo}`;
    notificacao.textContent = mensagem;
    
    // Estilos da notificação
    notificacao.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${tipo === 'success' ? '#10B981' : tipo === 'warning' ? '#F59E0B' : '#2563EB'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        z-index: 1000;
        font-weight: 600;
        transform: translateX(100%);
        transition: all 0.3s ease;
    `;
    
    document.body.appendChild(notificacao);
    
    // Animação de entrada
    setTimeout(() => {
        notificacao.style.transform = 'translateX(0)';
    }, 100);
    
    // Remover após 3 segundos
    setTimeout(() => {
        notificacao.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notificacao);
        }, 300);
    }, 3000);
}

// Função para exportar dados (bonus)
function exportarDados() {
    const dataStr = JSON.stringify(emprestimos, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `biblioteca_emprestimos_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
}

// Dados de exemplo para demonstração
function adicionarDadosExemplo() {
    if (emprestimos.length === 0) {
        const exemplos = [
            {
                id: proximoId++,
                nomeAluno: 'Carolina Duarte',
                turma: 'DDS',
                ano: '2',
                livro: 'Dom Casmurro',
                dataEmprestimo: '2024-01-15',
                status: 'pendente',
                dataCriacao: new Date('2024-01-15').toISOString()
            },
            {
                id: proximoId++,
                nomeAluno: 'João Silva',
                turma: 'ADM',
                ano: '3',
                livro: 'O Cortiço',
                dataEmprestimo: '2024-01-10',
                status: 'emprestado',
                dataCriacao: new Date('2024-01-10').toISOString()
            },
            {
                id: proximoId++,
                nomeAluno: 'Maria Santos',
                turma: 'AGRO',
                ano: '1',
                livro: 'Iracema',
                dataEmprestimo: '2024-01-05',
                status: 'devolvido',
                dataCriacao: new Date('2024-01-05').toISOString()
            }
        ];
        
        emprestimos = exemplos;
        salvarDados();
        renderizarEmprestimos();
        atualizarEstatisticas();
        
        mostrarNotificacao('📚 Dados de exemplo carregados!', 'info');
    }
}