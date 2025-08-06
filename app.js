// Login
document.getElementById('login-btn').onclick = async () => {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    document.getElementById('login-error').innerText = error.message;
  } else {
    showAppSection();
  }
};

// Sign up (criar conta)
document.getElementById('signup-btn').onclick = async () => {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) {
    document.getElementById('login-error').innerText = error.message;
  } else {
    alert("Confirme o email para ativar sua conta!");
  }
};

function showAppSection() {
  document.getElementById('auth-section').style.display = 'none';
  document.getElementById('app-section').style.display = 'block';
}

// Checa se o usuário já está logado
supabase.auth.getUser().then(({ data }) => {
  if (data.user) showAppSection();
});
// PRF Simulados System
class PRFSystem {
    constructor() {
        this.defaultDisciplinas = [
            { id: 1, nome: "Língua Portuguesa", emoji: "" },
            { id: 2, nome: "Matemática e Raciocínio Lógico", emoji: "📐" },
            { id: 3, nome: "Informática", emoji: "💻" },
            { id: 4, nome: "Legislação de Trânsito", emoji: "🚦" },
            { id: 5, nome: "Direito Constitucional", emoji: "⚖️" },
            { id: 6, nome: "Direito Administrativo", emoji: "⚖️" }
        ];
        
        this.chartColors = ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C', '#964325', '#944454', '#13343B'];
        this.charts = {};
        this.currentSection = 'dashboard';
        this.selectedDisciplina = '';
        
        // Initialize when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        console.log('Initializing PRF System...');
        this.initializeData();
        this.setupTheme();
        this.setupEventListeners();
        this.renderAll();
        this.updateDashboard();
        console.log('PRF System initialized successfully');
    }

    // Data Management
    initializeData() {
        if (!localStorage.getItem('prf_disciplinas')) {
            localStorage.setItem('prf_disciplinas', JSON.stringify(this.defaultDisciplinas));
        }
        if (!localStorage.getItem('prf_simulados')) {
            localStorage.setItem('prf_simulados', JSON.stringify([]));
        }
        if (!localStorage.getItem('prf_desempenhos')) {
            localStorage.setItem('prf_desempenhos', JSON.stringify([]));
        }
        if (!localStorage.getItem('prf_meta')) {
            localStorage.setItem('prf_meta', '0');
        }
    }

    getData(key) {
        return JSON.parse(localStorage.getItem(key) || '[]');
    }

    setData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    getDisciplinas() {
        return this.getData('prf_disciplinas');
    }

    getSimulados() {
        return this.getData('prf_simulados');
    }

    getDesempenhos() {
        return this.getData('prf_desempenhos');
    }

    getMeta() {
        return parseInt(localStorage.getItem('prf_meta') || '0');
    }

    setMeta(meta) {
        localStorage.setItem('prf_meta', meta.toString());
    }

    // Theme Management
    setupTheme() {
        const savedTheme = localStorage.getItem('prf_theme') || 'light';
        this.applyTheme(savedTheme);
        
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const currentTheme = document.documentElement.getAttribute('data-color-scheme') || 'light';
                const newTheme = currentTheme === 'light' ? 'dark' : 'light';
                this.applyTheme(newTheme);
                localStorage.setItem('prf_theme', newTheme);
            });
        }
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-color-scheme', theme);
        const themeToggle = document.getElementById('themeToggle');
        const themeLabel = document.querySelector('.theme-label');
        
        if (themeToggle) {
            themeToggle.setAttribute('data-theme', theme);
        }
        
        if (themeLabel) {
            themeLabel.textContent = theme === 'dark' ? '🌙' : '☀️';
        }
        
        // Update charts if they exist
        setTimeout(() => {
            if (this.currentSection === 'dashboard') {
                this.renderDashboardCharts();
            } else if (this.currentSection === 'relatorios') {
                this.renderReports();
            }
        }, 100);
    }

    // Event Listeners Setup
    setupEventListeners() {
        console.log('Setting up event listeners...');
        
        // Navigation
        this.setupNavigation();
        
        // Buttons
        this.setupButtons();
        
        // Modals
        this.setupModals();
        
        // Forms
        this.setupForms();
        
        // Meta input
        this.setupMetaInput();
        
        // Report filters
        this.setupReportFilters();
        

        
        console.log('Event listeners setup complete');
    }

    setupNavigation() {
        const navTabs = document.querySelectorAll('.nav__tab, .bottom-nav__item');
        console.log('Found navigation tabs:', navTabs.length);
        
        navTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const section = e.currentTarget.getAttribute('data-section');
                console.log('Navigation clicked:', section);
                if (section) {
                    this.showSection(section);
                }
            });
        });
    }

    setupButtons() {
        // Add Simulado Button
        const addSimuladoBtn = document.getElementById('addSimuladoBtn');
        if (addSimuladoBtn) {
            addSimuladoBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Add simulado button clicked');
                this.openModal('addSimuladoModal');
            });
        }

        // Add Disciplina Button
        const addDisciplinaBtn = document.getElementById('addDisciplinaBtn');
        if (addDisciplinaBtn) {
            addDisciplinaBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Add disciplina button clicked');
                this.openModal('addDisciplinaModal');
            });
        }
    }

    setupModals() {
        // Close modal listeners
        const modalOverlays = document.querySelectorAll('.modal__overlay');
        const modalCloses = document.querySelectorAll('.modal__close');
        const cancelButtons = document.querySelectorAll('#cancelSimulado, #cancelDisciplina, #cancelDesempenho');
        
        [...modalOverlays, ...modalCloses, ...cancelButtons].forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.closeAllModals();
            });
        });

        // Prevent modal content clicks from closing modal
        document.querySelectorAll('.modal__content').forEach(content => {
            content.addEventListener('click', (e) => {
                e.stopPropagation();
            });
        });
    }

    setupForms() {
        // Simulado Form
        const simuladoForm = document.getElementById('simuladoForm');
        if (simuladoForm) {
            simuladoForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addSimulado();
            });
        }

        // Disciplina Form
        const disciplinaForm = document.getElementById('disciplinaForm');
        if (disciplinaForm) {
            disciplinaForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addDisciplina();
            });
        }

        // Desempenho Form
        const desempenhoForm = document.getElementById('desempenhoForm');
        if (desempenhoForm) {
            desempenhoForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addDesempenho();
            });
        }

        // Auto-calculate total when inputs change
        ['desempenhoAcertos', 'desempenhoErros', 'desempenhoBrancos'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('input', this.updateDesempenhoTotal.bind(this));
            }
        });
    }



    setupMetaInput() {
        const saveMetaBtn = document.getElementById('saveMetaBtn');
        const metaInput = document.getElementById('metaInput');
        
        if (saveMetaBtn && metaInput) {
            // Load current meta
            metaInput.value = this.getMeta();
            
            saveMetaBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const meta = parseInt(metaInput.value) || 0;
                this.setMeta(meta);
                this.updateDashboard();
                alert('Meta salva com sucesso!');
            });
        }
    }

    setupReportFilters() {
        const disciplinaSelect = document.getElementById('disciplinaSelect');
        if (disciplinaSelect) {
            disciplinaSelect.addEventListener('change', (e) => {
                this.selectedDisciplina = e.target.value;
                this.renderReports();
            });
        }
    }

    updateDesempenhoTotal() {
        const acertos = parseInt(document.getElementById('desempenhoAcertos')?.value) || 0;
        const erros = parseInt(document.getElementById('desempenhoErros')?.value) || 0;
        const brancos = parseInt(document.getElementById('desempenhoBrancos')?.value) || 0;
        const totalInput = document.getElementById('desempenhoTotal');
        
        if (totalInput) {
            totalInput.value = acertos + erros + brancos;
        }
    }

    showSection(sectionName) {
        console.log('Showing section:', sectionName);
        
        // Hide all sections
        const sections = document.querySelectorAll('.section');
        sections.forEach(section => {
            section.classList.remove('section--active');
        });
        
        // Show target section
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.add('section--active');
            this.currentSection = sectionName;
            console.log('Section activated:', sectionName);
        } else {
            console.error('Section not found:', sectionName);
            return;
        }

        // Update navigation tabs
        const allTabs = document.querySelectorAll('.nav__tab, .bottom-nav__item');
        allTabs.forEach(tab => {
            tab.classList.remove('nav__tab--active', 'bottom-nav__item--active');
        });
        
        const activeTabs = document.querySelectorAll(`[data-section="${sectionName}"]`);
        activeTabs.forEach(tab => {
            if (tab.classList.contains('nav__tab')) {
                tab.classList.add('nav__tab--active');
            } else if (tab.classList.contains('bottom-nav__item')) {
                tab.classList.add('bottom-nav__item--active');
            }
        });

        // Render section specific content
        if (sectionName === 'relatorios') {
            setTimeout(() => {
                this.populateReportFilters();
                this.renderReports();
            }, 100);
        }
    }

    openModal(modalId) {
        console.log('Opening modal:', modalId);
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('hidden');
            
            // Set today's date for simulado modal
            if (modalId === 'addSimuladoModal') {
                const dateInput = document.getElementById('simuladoData');
                if (dateInput && !dateInput.value) {
                    dateInput.value = new Date().toISOString().split('T')[0];
                }
            }
            
            // Populate disciplines for desempenho modal
            if (modalId === 'addDesempenhoModal') {
                setTimeout(() => {
                    this.populateDesempenhoDisciplinas();
                }, 50);
            }

            // Reset disciplina modal
            if (modalId === 'addDisciplinaModal') {
                // No emoji selection needed anymore
            }
        } else {
            console.error('Modal not found:', modalId);
        }
    }

    closeAllModals() {
        console.log('Closing all modals');
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
        this.resetForms();
    }

    resetForms() {
        document.querySelectorAll('form').forEach(form => form.reset());
    }

    // Form Handlers
    addSimulado() {
        const nome = document.getElementById('simuladoNome')?.value;
        const data = document.getElementById('simuladoData')?.value;
        
        if (!nome || !data) {
            alert('Por favor, preencha todos os campos.');
            return;
        }
        
        const simulados = this.getSimulados();
        const novoSimulado = {
            id: Date.now(),
            nome,
            data,
            created: new Date().toISOString()
        };
        
        simulados.push(novoSimulado);
        this.setData('prf_simulados', simulados);
        
        this.closeAllModals();
        this.renderSimulados();
        this.updateDashboard();
        
        console.log('Simulado added:', novoSimulado);
    }

    addDisciplina() {
        const nome = document.getElementById('disciplinaNome')?.value;
        
        if (!nome) {
            alert('Por favor, preencha o nome da disciplina.');
            return;
        }
        
        const disciplinas = this.getDisciplinas();
        const novaDisciplina = {
            id: Date.now(),
            nome,
            emoji: '' // Default emoji
        };
        
        disciplinas.push(novaDisciplina);
        this.setData('prf_disciplinas', disciplinas);
        
        this.closeAllModals();
        this.renderDisciplinas();
        this.updateDashboard();
        
        console.log('Disciplina added:', novaDisciplina);
    }

    addDesempenho() {
        const simuladoId = parseInt(document.getElementById('desempenhoForm')?.getAttribute('data-simulado-id'));
        const disciplinaId = parseInt(document.getElementById('desempenhoDisciplina')?.value);
        const acertos = parseInt(document.getElementById('desempenhoAcertos')?.value) || 0;
        const erros = parseInt(document.getElementById('desempenhoErros')?.value) || 0;
        const brancos = parseInt(document.getElementById('desempenhoBrancos')?.value) || 0;
        const total = parseInt(document.getElementById('desempenhoTotal')?.value) || 0;
        
        if (!disciplinaId || !simuladoId) {
            alert('Por favor, selecione uma disciplina.');
            return;
        }
        
        if (acertos + erros + brancos !== total) {
            alert('A soma de acertos, erros e brancos deve ser igual ao total de questões.');
            return;
        }
        
        if (total < 1) {
            alert('O total de questões deve ser pelo menos 1.');
            return;
        }
        
        const desempenhos = this.getDesempenhos();
        const notaLiquida = acertos - erros;
        
        // Calculate percentage based on nota líquida over total questions
        const percentual = Math.round((notaLiquida / total) * 100);
        
        const novoDesempenho = {
            id: Date.now(),
            simuladoId,
            disciplinaId,
            acertos,
            erros,
            brancos,
            total,
            notaLiquida,
            percentual: Math.max(0, percentual) // Ensure non-negative
        };
        
        desempenhos.push(novoDesempenho);
        this.setData('prf_desempenhos', desempenhos);
        
        this.closeAllModals();
        this.renderSimulados();
        this.updateDashboard();
        
        console.log('Desempenho added:', novoDesempenho);
    }

    populateDesempenhoDisciplinas() {
        const select = document.getElementById('desempenhoDisciplina');
        if (!select) return;
        
        const disciplinas = this.getDisciplinas();
        
        select.innerHTML = '<option value="">Selecione uma disciplina</option>';
        disciplinas.forEach(disciplina => {
            const option = document.createElement('option');
            option.value = disciplina.id;
            option.textContent = `${disciplina.emoji} ${disciplina.nome}`;
            select.appendChild(option);
        });
    }

    populateReportFilters() {
        const select = document.getElementById('disciplinaSelect');
        if (!select) return;
        
        const disciplinas = this.getDisciplinas();
        
        select.innerHTML = '<option value="">Todas as disciplinas</option>';
        disciplinas.forEach(disciplina => {
            const option = document.createElement('option');
            option.value = disciplina.id;
            option.textContent = `${disciplina.emoji} ${disciplina.nome}`;
            select.appendChild(option);
        });
    }

    // Performance classification
    getPerformanceClass(percentual) {
        const perc = parseInt(percentual);
        if (perc >= 90) return 'excellent';
        if (perc >= 75) return 'good';
        if (perc >= 60) return 'regular';
        return 'bad';
    }

    getPerformanceColor(percentual) {
        const perc = parseInt(percentual);
        if (perc >= 90) return '#006400'; // Verde escuro - Excelente
        if (perc >= 75) return '#90EE90'; // Verde claro - Bom
        if (perc >= 60) return '#FFD700'; // Amarelo - Regular
        return '#FF0000'; // Vermelho - Ruim
    }

    // Rendering Methods
    renderAll() {
        console.log('Rendering all components...');
        this.renderSimulados();
        this.renderDisciplinas();
        this.renderDashboardCharts();
    }

    renderSimulados() {
        const container = document.getElementById('simuladosList');
        if (!container) return;
        
        const simulados = this.getSimulados().sort((a, b) => b.id - a.id);
        
        if (simulados.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state__icon">📝</div>
                    <h3 class="empty-state__title">Nenhum simulado encontrado</h3>
                    <p class="empty-state__description">Comece adicionando seu primeiro simulado para acompanhar seu desempenho.</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = simulados.map(simulado => {
            const desempenhos = this.getDesempenhosBySimulado(simulado.id);
            const stats = this.calculateSimuladoStats(desempenhos);
            
            return `
                <div class="simulado-card">
                    <div class="simulado-card__header">
                        <div>
                            <h3 class="simulado-card__title">${simulado.nome}</h3>
                            <div class="simulado-card__date">${this.formatDate(simulado.data)}</div>
                        </div>
                        <div class="simulado-card__actions">
                            <button class="btn btn--sm btn--primary" onclick="prfSystem.openAddDesempenho(${simulado.id})">
                                Adicionar Desempenho
                            </button>
                            <button class="btn btn--sm btn--danger" onclick="prfSystem.deleteSimulado(${simulado.id})">
                                Excluir
                            </button>
                        </div>
                    </div>
                    <div class="simulado-card__stats">
                        <div class="simulado-stat simulado-stat--success">
                            <div class="simulado-stat__number">${stats.totalAcertos}</div>
                            <div class="simulado-stat__label">Acertos</div>
                        </div>
                        <div class="simulado-stat simulado-stat--error">
                            <div class="simulado-stat__number">${stats.totalErros}</div>
                            <div class="simulado-stat__label">Erros</div>
                        </div>
                        <div class="simulado-stat simulado-stat--neutral">
                            <div class="simulado-stat__number">${stats.totalBrancos}</div>
                            <div class="simulado-stat__label">Brancos</div>
                        </div>
                        <div class="simulado-stat">
                            <div class="simulado-stat__number simulado-card__score">${stats.totalPontos}</div>
                            <div class="simulado-stat__label">Total de Pontos</div>
                        </div>
                            <div class="simulado-stat">
                                <div class="simulado-stat__number" style="color: ${this.getPerformanceColor(stats.percentualMedio)};">${stats.notaLiquida}</div>
                                <div class="simulado-stat__label">Pontuação Líquida</div>
                            </div>
                        <div class="simulado-stat">
                            <div class="simulado-stat__number" style="color: ${this.getPerformanceColor(stats.percentualMedio)};">${stats.percentualMedio}%</div>
                            <div class="simulado-stat__label">Desempenho</div>
                        </div>
                    </div>
                    ${desempenhos.length > 0 ? `
                    <div class="simulado-card__desempenhos">
                        ${desempenhos.map(desempenho => {
                            const disciplina = this.getDisciplinaById(desempenho.disciplinaId);
                            return `
                                <div class="desempenho-item" style="background-color: ${this.getPerformanceColor(desempenho.percentual)}20; border-left: 4px solid ${this.getPerformanceColor(desempenho.percentual)};">
                                    <div class="desempenho-disciplina">
                                        <span class="desempenho-emoji">${disciplina?.emoji || ''}</span>
                                        ${disciplina ? disciplina.nome : 'Disciplina não encontrada'}
                                    </div>
                                    <div class="desempenho-stats">
                                                                     <span class="stat-item" style="color: var(--color-success);">C: ${desempenho.acertos}</span>
                                            <span class="stat-item" style="color: var(--color-error);">E: ${desempenho.erros}</span>
                                            <span class="stat-item" style="color: var(--color-info);">B: ${desempenho.brancos}</span>
                                            <span class="stat-item" style="color: var(--color-total-pontos);">TP: ${desempenho.total}</span>
                                            <span class="stat-item" style="color: ${this.getPerformanceColor(desempenho.percentual)};">PL: ${desempenho.notaLiquida}</span>                                       <span class="stat-item" style="color: ${this.getPerformanceColor(desempenho.percentual)};">D: ${desempenho.percentual}%</span>     <button class="btn btn--sm btn--danger" onclick="prfSystem.deleteDesempenho(${desempenho.id})" style="margin-left: 8px;">×</button>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    renderDisciplinas() {
        const container = document.getElementById('disciplinasList');
        if (!container) return;
        
        const disciplinas = this.getDisciplinas();
        
        container.innerHTML = disciplinas.map(disciplina => {
            const stats = this.getDisciplinaStats(disciplina.id);
            
            return `
                <div class="disciplina-card">
                    <div class="disciplina-card__content">
                        <div class="disciplina-card__emoji">${disciplina.emoji}</div>
                        <div>
                            <h3>${disciplina.nome}</h3>
                            <div class="disciplina-card__stats">
                                ${stats.simulados} simulados • Média: ${Math.round(stats.mediaPercentual)}%
                            </div>
                        </div>
                    </div>
                    <div class="disciplina-card__actions">
                        <button class="btn btn--sm btn--danger" onclick="prfSystem.deleteDisciplina(${disciplina.id})">
                            Remover
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    renderDashboardCharts() {
        setTimeout(() => {
            this.renderGrowthChart();
        }, 100);
    }



    renderGrowthChart() {
        const ctx = document.getElementById('growthChart');
        if (!ctx) return;

        if (this.charts.growth) {
            this.charts.growth.destroy();
        }

        const simulados = this.getSimulados().sort((a, b) => new Date(a.data) - new Date(b.data));
        
        const labels = simulados.length > 0 ? simulados.map(s => this.formatDate(s.data)) : ['Sem dados'];
        const data = simulados.length > 0 ? simulados.map(s => {
            const desempenhos = this.getDesempenhosBySimulado(s.id);
            const stats = this.calculateSimuladoStats(desempenhos);
            return stats.totalPontos;
        }) : [0];

        this.charts.growth = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Total de Pontos',
                    data,
                    borderColor: this.chartColors[1],
                    backgroundColor: this.chartColors[1] + '20',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: this.chartColors[1],
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return Math.round(value) + ' pts';
                            }
                        }
                    },
                    x: {
                        ticks: {
                            maxRotation: 45
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Pontos: ${Math.round(context.parsed.y)}`;
                            }
                        }
                    }
                }
            }
        });
    }

    renderReports() {
        this.renderEvolutionChart();
        this.renderPerformanceChart();
        this.renderDetailedStats();
    }

    renderEvolutionChart() {
        const ctx = document.getElementById('evolutionChart');
        if (!ctx) return;

        if (this.charts.evolution) {
            this.charts.evolution.destroy();
        }

        let desempenhos = this.getDesempenhos();
        
        // Filter by selected discipline if any
        if (this.selectedDisciplina) {
            desempenhos = desempenhos.filter(d => d.disciplinaId == this.selectedDisciplina);
        }

        // Group by simulado and calculate averages
        const simuladoGroups = {};
        desempenhos.forEach(d => {
            if (!simuladoGroups[d.simuladoId]) {
                simuladoGroups[d.simuladoId] = [];
            }
            simuladoGroups[d.simuladoId].push(d);
        });

        const simulados = this.getSimulados().sort((a, b) => new Date(a.data) - new Date(b.data));
        const labels = [];
        const data = [];

        simulados.forEach(simulado => {
            if (simuladoGroups[simulado.id]) {
                const simuladoDesempenhos = simuladoGroups[simulado.id];
                const avgPercentual = simuladoDesempenhos.reduce((sum, d) => sum + d.percentual, 0) / simuladoDesempenhos.length;
                
                labels.push(this.formatDate(simulado.data));
                data.push(Math.round(avgPercentual));
            }
        });

        if (labels.length === 0) {
            labels.push('Sem dados');
            data.push(0);
        }

        this.charts.evolution = new Chart(ctx, {
            type: 'line',
            data: {
                labels,
                datasets: [{
                    label: 'Evolução (%)',
                    data,
                    borderColor: this.chartColors[0],
                    backgroundColor: this.chartColors[0] + '20',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: this.chartColors[0],
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        ticks: {
                            callback: function(value) {
                                return Math.round(value) + '%';
                            }
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `Média: ${Math.round(context.parsed.y)}%`;
                            }
                        }
                    }
                }
            }
        });
    }

    renderPerformanceChart() {
        const ctx = document.getElementById('performanceChart');
        if (!ctx) return;

        if (this.charts.performance) {
            this.charts.performance.destroy();
        }

        let desempenhos = this.getDesempenhos();
        
        // Filter by selected discipline if any
        if (this.selectedDisciplina) {
            desempenhos = desempenhos.filter(d => d.disciplinaId == this.selectedDisciplina);
        }

        // Get last 7 simulados
        const simulados = this.getSimulados().sort((a, b) => new Date(b.data) - new Date(a.data)).slice(0, 7);
        const simuladoIds = simulados.map(s => s.id);
        
        desempenhos = desempenhos.filter(d => simuladoIds.includes(d.simuladoId));

        const ranges = [
            { label: 'Ruim (0-59%)', count: 0, color: '#FF0000' },
            { label: 'Regular (60-74%)', count: 0, color: '#FFD700' },
            { label: 'Bom (75-89%)', count: 0, color: '#90EE90' },
            { label: 'Excelente (90-100%)', count: 0, color: '#006400' }
        ];

        desempenhos.forEach(d => {
            const perc = parseInt(d.percentual);
            if (perc < 60) ranges[0].count++;
            else if (perc < 75) ranges[1].count++;
            else if (perc < 90) ranges[2].count++;
            else ranges[3].count++;
        });

        this.charts.performance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ranges.map(r => r.label),
                datasets: [{
                    data: ranges.map(r => r.count),
                    backgroundColor: ranges.map(r => r.color),
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = total > 0 ? Math.round((context.parsed / total) * 100) : 0;
                                return `${context.label}: ${context.parsed} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    renderDetailedStats() {
        const container = document.getElementById('detailedStats');
        if (!container) return;
        
        let desempenhos = this.getDesempenhos();
        
        // Filter by selected discipline if any
        if (this.selectedDisciplina) {
            desempenhos = desempenhos.filter(d => d.disciplinaId == this.selectedDisciplina);
            
            const disciplina = this.getDisciplinaById(parseInt(this.selectedDisciplina));
            if (disciplina) {
                container.innerHTML = `<h4 style="text-align: center; margin-bottom: 20px; color: var(--color-primary);">${disciplina.emoji} ${disciplina.nome}</h4>`;
            }
        } else {
            container.innerHTML = '';
        }
        
        const simulados = this.getSimulados();
        
        if (simulados.length === 0 || desempenhos.length === 0) {
            container.innerHTML += '<p class="empty-state__description">Adicione simulados para ver estatísticas detalhadas.</p>';
            return;
        }

        const totalAcertos = desempenhos.reduce((sum, d) => sum + d.acertos, 0);
        const totalErros = desempenhos.reduce((sum, d) => sum + d.erros, 0);
        const totalBrancos = desempenhos.reduce((sum, d) => sum + (d.brancos || 0), 0);
        const totalQuestoes = desempenhos.reduce((sum, d) => sum + d.total, 0);
        const notaLiquidaTotal = desempenhos.reduce((sum, d) => sum + d.notaLiquida, 0);
        const mediaGeral = totalQuestoes > 0 ? Math.round((notaLiquidaTotal / totalQuestoes) * 100) : 0;
        
        const disciplinas = this.getDisciplinas();
        let melhorDisciplina = '-';
        
        if (!this.selectedDisciplina && desempenhos.length > 0) {
            melhorDisciplina = disciplinas.reduce((best, current) => {
                const currentStats = this.getDisciplinaStats(current.id);
                const bestStats = this.getDisciplinaStats(best.id);
                return Math.round(currentStats.mediaPercentual) > Math.round(bestStats.mediaPercentual) ? current : best;
            });
            melhorDisciplina = `${melhorDisciplina.emoji} ${melhorDisciplina.nome}`;
        }

        container.innerHTML += `
            <div class="detailed-stats">
                <div class="detailed-stat">
                    <div class="detailed-stat__value">${totalAcertos}</div>
                    <div class="detailed-stat__label">Total de Acertos</div>
                </div>
                <div class="detailed-stat">
                    <div class="detailed-stat__value">${totalErros}</div>
                    <div class="detailed-stat__label">Total de Erros</div>
                </div>
                <div class="detailed-stat">
                    <div class="detailed-stat__value">${totalBrancos}</div>
                    <div class="detailed-stat__label">Total de Brancos</div>
                </div>
                <div class="detailed-stat">
                    <div class="detailed-stat__value">${notaLiquidaTotal}</div>
                    <div class="detailed-stat__label">Pontuação Líquida Total</div>
                </div>
                <div class="detailed-stat">
                    <div class="detailed-stat__value">${Math.max(0, mediaGeral)}%</div>
                    <div class="detailed-stat__label">Média Geral</div>
                </div>
                ${!this.selectedDisciplina ? `
                <div class="detailed-stat">
                    <div class="detailed-stat__value">${melhorDisciplina}</div>
                    <div class="detailed-stat__label">Melhor Disciplina</div>
                </div>
                ` : ''}
            </div>
        `;
    }

    // Update Dashboard
    updateDashboard() {
        const simulados = this.getSimulados();
        const disciplinas = this.getDisciplinas();
        const desempenhos = this.getDesempenhos();
        const meta = this.getMeta();
        
        // Update stat cards
        const elements = {
            totalSimulados: document.getElementById('totalSimulados'),
            metaPontuacao: document.getElementById('metaPontuacao'),
            piorDisciplina1: document.getElementById('piorDisciplina1'),
            piorDisciplina2: document.getElementById('piorDisciplina2'),
            mediaGeral: document.getElementById('mediaGeral'),
            mediaPontuacao: document.getElementById('mediaPontuacao')
        };
        
        if (elements.totalSimulados) elements.totalSimulados.textContent = simulados.length;
        if (elements.metaPontuacao) elements.metaPontuacao.textContent = meta > 0 ? `${meta} pts` : '-';
        
        if (desempenhos.length > 0) {
            const totalQuestoes = desempenhos.reduce((sum, d) => sum + d.total, 0);
            const totalNotaLiquida = desempenhos.reduce((sum, d) => sum + d.notaLiquida, 0);
            const totalPontos = desempenhos.reduce((sum, d) => sum + d.acertos, 0);
            const mediaGeral = Math.round((totalNotaLiquida / totalQuestoes) * 100);
            const mediaPontos = Math.round(totalPontos / simulados.length);
            
            if (elements.mediaGeral) elements.mediaGeral.textContent = Math.max(0, mediaGeral) + '%';
            if (elements.mediaPontuacao) elements.mediaPontuacao.textContent = mediaPontos + ' pts';
            
            // Get disciplines with stats and sort by performance
            const disciplinasComStats = disciplinas.map(d => ({
                ...d,
                stats: this.getDisciplinaStats(d.id)
            })).filter(d => d.stats.simulados > 0);
            
            disciplinasComStats.sort((a, b) => Math.round(a.stats.mediaPercentual) - Math.round(b.stats.mediaPercentual));
            
            if (disciplinasComStats.length > 0) {
                if (elements.piorDisciplina1) {
                    const pior1 = disciplinasComStats[0];
                    elements.piorDisciplina1.textContent = `${pior1.emoji} ${pior1.nome}`;
                }
                if (elements.piorDisciplina2) {
                    const pior2 = disciplinasComStats[1];
                    elements.piorDisciplina2.textContent = pior2 ? `${pior2.emoji} ${pior2.nome}` : '-';
                }
            }
        } else {
            if (elements.mediaGeral) elements.mediaGeral.textContent = '0%';
            if (elements.mediaPontuacao) elements.mediaPontuacao.textContent = '0 pts';
            if (elements.piorDisciplina1) elements.piorDisciplina1.textContent = '-';
            if (elements.piorDisciplina2) elements.piorDisciplina2.textContent = '-';
        }
        
        this.renderDashboardCharts();
    }

    // Helper Methods
    getDesempenhosBySimulado(simuladoId) {
        return this.getDesempenhos().filter(d => d.simuladoId === simuladoId);
    }

    getDisciplinaById(id) {
        return this.getDisciplinas().find(d => d.id === id);
    }

        calculateSimuladoStats(desempenhos) {
            const totalAcertos = desempenhos.reduce((sum, d) => sum + d.acertos, 0);
            const totalErros = desempenhos.reduce((sum, d) => sum + d.erros, 0);
            const totalBrancos = desempenhos.reduce((sum, d) => sum + d.brancos, 0);
            const totalQuestoes = totalAcertos + totalErros + totalBrancos;
            const notaLiquida = totalAcertos - totalErros;
            const percentualMedio = totalQuestoes > 0 ? Math.round((notaLiquida / totalQuestoes) * 100) : 0;
            const totalPontos = totalQuestoes;

            return {
                totalAcertos,
                totalErros,
                totalBrancos,
                notaLiquida,
                percentualMedio: Math.max(0, percentualMedio),
                totalPontos
            };
    }

    getDisciplinaStats(disciplinaId) {
        const desempenhos = this.getDesempenhos().filter(d => d.disciplinaId === disciplinaId);
        const simulados = [...new Set(desempenhos.map(d => d.simuladoId))].length;
        
        if (desempenhos.length === 0) {
            return { simulados, mediaPercentual: 0 };
        }
        
        const mediaPercentual = desempenhos.reduce((sum, d) => sum + d.percentual, 0) / desempenhos.length;
        return { simulados, mediaPercentual };
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('pt-BR');
    }

    // Delete Methods
    deleteSimulado(id) {
        if (confirm('Tem certeza que deseja excluir este simulado? Todos os desempenhos relacionados também serão excluídos.')) {
            const simulados = this.getSimulados().filter(s => s.id !== id);
            const desempenhos = this.getDesempenhos().filter(d => d.simuladoId !== id);
            
            this.setData('prf_simulados', simulados);
            this.setData('prf_desempenhos', desempenhos);
            
            this.renderSimulados();
            this.updateDashboard();
        }
    }

    deleteDisciplina(id) {
        if (confirm('Tem certeza que deseja remover esta disciplina? Todos os desempenhos relacionados também serão excluídos.')) {
            const disciplinas = this.getDisciplinas().filter(d => d.id !== id);
            const desempenhos = this.getDesempenhos().filter(d => d.disciplinaId !== id);
            
            this.setData('prf_disciplinas', disciplinas);
            this.setData('prf_desempenhos', desempenhos);
            
            this.renderDisciplinas();
            this.updateDashboard();
        }
    }

    deleteDesempenho(id) {
        if (confirm('Tem certeza que deseja excluir este desempenho?')) {
            const desempenhos = this.getDesempenhos().filter(d => d.id !== id);
            this.setData('prf_desempenhos', desempenhos);
            
            this.renderSimulados();
            this.updateDashboard();
        }
    }

    // Public Methods
    openAddDesempenho(simuladoId) {
        const form = document.getElementById('desempenhoForm');
        if (form) {
            form.setAttribute('data-simulado-id', simuladoId);
            this.openModal('addDesempenhoModal');
        }
    }
}

// Initialize the system
let prfSystem;

// Ensure system is initialized when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        prfSystem = new PRFSystem();
    });
} else {
    prfSystem = new PRFSystem();
}