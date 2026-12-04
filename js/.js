document.addEventListener('DOMContentLoaded', function () {
    // Dados simulados do parque tecnológico Kyvora
    const patrimoniosMock = [
      {
        tombamento: 'KYV-2026-001',
        equipamento: 'Dell Precision 3660 (i7 / 32GB / RTX 3060)',
        local: 'Lab. 02 - Design e Multimídia',
        perfil: 'Design Gráfico & 3D',
        status: 'Operante'
      },
      {
        tombamento: 'KYV-2026-014',
        equipamento: 'Lenovo ThinkCentre M70s (i7 / 16GB / NVMe 512GB)',
        local: 'Lab. 01 - Engenharia de Software',
        perfil: 'Desenvolvimento de Software',
        status: 'Operante'
      },
      {
        tombamento: 'KYV-2026-019',
        equipamento: 'Dell Precision 3660 (i7 / 32GB / RTX 3060)',
        local: 'Lab. 02 - Design e Multimídia',
        perfil: 'Design Gráfico & 3D',
        status: 'Em Manutenção'
      },
      {
        tombamento: 'KYV-2026-042',
        equipamento: 'HP ProDesk 400 G7 (i5 / 8GB / SSD 256GB)',
        local: 'Lab. 03 - Informática Básica',
        perfil: 'Uso Geral / Escritório',
        status: 'Inoperante'
      }
    ];
  
    // Utilitário de Toast (Bootstrap 5.0.2)
    const toastEl = document.getElementById('kyvoraToast');
    const toastMsgEl = document.getElementById('kyvoraToastMsg');
    const kyvoraToast = toastEl ? new bootstrap.Toast(toastEl, { delay: 3500 }) : null;
  
    function mostrarNotificacao(mensagem) {
      if (!kyvoraToast || !toastMsgEl) return;
      toastMsgEl.textContent = mensagem;
      kyvoraToast.show();
    }
  
    // Filtro de busca textual e por categoria (Cadastro vs Manutenção)
    const inputFiltro = document.getElementById('filtroOpcoes');
    const botoesFiltro = document.querySelectorAll('.kyvora-filter-btn');
    const cardsMenu = document.querySelectorAll('.menu-item-card');
    const secoesMenu = document.querySelectorAll('section[data-section]');
    let categoriaAtiva = 'todos';
  
    function aplicarFiltros() {
      const termo = (inputFiltro ? inputFiltro.value : '').toLowerCase().trim();
  
      cardsMenu.forEach(function (card) {
        const categoriaCard = card.getAttribute('data-category');
        const textoCard = (card.textContent + ' ' + (card.getAttribute('data-keywords') || '')).toLowerCase();
  
        const correspondeCategoria = categoriaAtiva === 'todos' || categoriaCard === categoriaAtiva;
        const correspondeTexto = termo === '' || textoCard.includes(termo);
  
        if (correspondeCategoria && correspondeTexto) {
          card.classList.remove('d-none');
        } else {
          card.classList.add('d-none');
        }
      });
  
      // Oculta o cabeçalho da seção caso nenhum card dela esteja visível
      secoesMenu.forEach(function (secao) {
        const visiveis = secao.querySelectorAll('.menu-item-card:not(.d-none)');
        if (visiveis.length === 0) {
          secao.classList.add('d-none');
        } else {
          secao.classList.remove('d-none');
        }
      });
    }
  
    if (inputFiltro) {
      inputFiltro.addEventListener('input', aplicarFiltros);
    }
  
    botoesFiltro.forEach(function (btn) {
      btn.addEventListener('click', function () {
        botoesFiltro.forEach(function (b) {
          b.classList.remove('active');
        });
        this.classList.add('active');
        categoriaAtiva = this.getAttribute('data-filter');
        aplicarFiltros();
      });
    });
  
    // Renderização da Tabela Dinâmica de Inventário / Histórico
    const painelTabela = document.getElementById('painelTabelaDinamica');
    const tituloTabela = document.getElementById('tituloTabelaDinamica');
    const tbodyPatrimonio = document.getElementById('tbodyPatrimonio');
    const btnFecharTabela = document.getElementById('btnFecharTabela');
  
    function obterBadgeStatus(status) {
      if (status === 'Operante') return '<span class="badge bg-success">Operante</span>';
      if (status === 'Em Manutenção') return '<span class="badge bg-warning text-dark">Em Manutenção</span>';
      return '<span class="badge bg-danger">Inoperante</span>';
    }
  
    function renderizarTabelaInventario(modo) {
      if (!painelTabela || !tbodyPatrimonio) return;
  
      tituloTabela.textContent =
        modo === 'historico'
          ? 'Histórico Recente de Manutenções e Intervenções'
          : 'Inventário de Patrimônios e Adequação Técnica';
  
      tbodyPatrimonio.innerHTML = '';
  
      patrimoniosMock.forEach(function (item) {
        const tr = document.createElement('tr');
        tr.innerHTML =
          '<td class="fw-bold">' + item.tombamento + '</td>' +
          '<td>' + item.equipamento + '</td>' +
          '<td>' + item.local + '</td>' +
          '<td><span class="badge bg-light text-dark border">' + item.perfil + '</span></td>' +
          '<td>' + obterBadgeStatus(item.status) + '</td>' +
          '<td class="text-end">' +
            '<button type="button" class="btn btn-sm kyvora-btn-outline btn-detalhe-ativo" data-tombamento="' + item.tombamento + '">' +
              'Detalhes' +
            '</button>' +
          '</td>';
        tbodyPatrimonio.appendChild(tr);
      });
  
      painelTabela.classList.remove('d-none');
      painelTabela.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  
    if (btnFecharTabela) {
      btnFecharTabela.addEventListener('click', function () {
        painelTabela.classList.add('d-none');
      });
    }
  
    // Delegação de cliques para botões de ação
    document.addEventListener('click', function (e) {
      const btnAcao = e.target.closest('[data-action]');
      if (btnAcao) {
        const acao = btnAcao.getAttribute('data-action');
        if (acao === 'abrir-inventario') {
          renderizarTabelaInventario('inventario');
        } else if (acao === 'abrir-historico') {
          renderizarTabelaInventario('historico');
        } else if (acao === 'toast-info') {
          mostrarNotificacao(btnAcao.getAttribute('data-msg') || 'Operação iniciada.');
        }
      }
  
      const btnDetalhe = e.target.closest('.btn-detalhe-ativo');
      if (btnDetalhe) {
        const code = btnDetalhe.getAttribute('data-tombamento');
        mostrarNotificacao('Carregando ficha técnica e telemetria de ' + code + '...');
      }
    });
  
    // Submissão do Formulário de Cadastro de Patrimônio
    const formCadastro = document.getElementById('formCadastroPatrimonio');
    if (formCadastro) {
      formCadastro.addEventListener('submit', function (e) {
        e.preventDefault();
  
        const novoItem = {
          tombamento: document.getElementById('cadTombamento').value.trim(),
          equipamento:
            document.getElementById('cadModelo').value.trim() +
            ' (' +
            document.getElementById('cadCpu').value.trim() +
            ' / ' +
            document.getElementById('cadRam').value +
            ')',
          local: document.getElementById('cadLaboratorio').value,
          perfil: document.getElementById('cadGpu').value.trim() ? 'Design Gráfico / Dev' : 'Desenvolvimento / Geral',
          status: document.getElementById('cadStatus').value
        };
  
        patrimoniosMock.unshift(novoItem);
  
        // Atualiza contador total na tela
        const statTotal = document.getElementById('statTotal');
        if (statTotal) {
          statTotal.textContent = parseInt(statTotal.textContent, 10) + 1;
        }
  
        const modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalCadastroPatrimonio'));
        if (modalInstance) modalInstance.hide();
  
        formCadastro.reset();
        renderizarTabelaInventario('inventario');
        mostrarNotificacao('Patrimônio ' + novoItem.tombamento + ' cadastrado com sucesso!');
      });
    }
  
    // Submissão do Formulário de Ordem de Manutenção
    const formManutencao = document.getElementById('formOrdemManutencao');
    if (formManutencao) {
      formManutencao.addEventListener('submit', function (e) {
        e.preventDefault();
  
        const tombamento = document.getElementById('manTombamento').value.trim();
        const tipo = document.getElementById('manTipo').value;
  
        const modalInstance = bootstrap.Modal.getInstance(document.getElementById('modalOrdemManutencao'));
        if (modalInstance) modalInstance.hide();
  
        formManutencao.reset();
        mostrarNotificacao('Ordem de manutenção (' + tipo + ') aberta para ' + tombamento + '.');
      });
    }
  });