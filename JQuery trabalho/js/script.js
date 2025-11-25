$(document).ready(function() {
    // Variável para controlar o modo de edição
    let editingId = null;

    // Função para salvar no Local Storage
    function saveToLocalStorage(clients) {
        localStorage.setItem('clients', JSON.stringify(clients));
        updateStats();
    }

    // Função para carregar do Local Storage
    function loadFromLocalStorage() {
        const clients = localStorage.getItem('clients');
        return clients ? JSON.parse(clients) : [];
    }

    // Função para atualizar estatísticas
    function updateStats() {
        const clients = loadFromLocalStorage();
        $('#totalClients').text(clients.length);
        
        // Calcular idade média
        if (clients.length > 0) {
            const today = new Date();
            const totalAge = clients.reduce((sum, client) => {
                const birthDate = new Date(client.birth);
                let age = today.getFullYear() - birthDate.getFullYear();
                const monthDiff = today.getMonth() - birthDate.getMonth();
                if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                    age--;
                }
                return sum + age;
            }, 0);
            $('#avgAge').text(Math.round(totalAge / clients.length));
        } else {
            $('#avgAge').text('0');
        }
    }

    // Função para renderizar a lista de clientes
    function renderClientList(clients = null) {
        const clientList = clients || loadFromLocalStorage();
        const $clientList = $('#clientList');
        $clientList.empty();

        if (clientList.length === 0) {
            $clientList.html(`
                <div class="empty-state">
                    <i class="fas fa-coffee"></i>
                    <h4>Nenhum cliente cadastrado</h4>
                    <p>Adicione seu primeiro cliente usando o formulário ao lado</p>
                </div>
            `);
            return;
        }

        clientList.forEach(client => {
            const birthDate = new Date(client.birth);
            const today = new Date();
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }

            const $clientItem = $(`
                <div class="client-item">
                    <div class="client-info">
                        <h5>${client.name}</h5>
                        <p><i class="fas fa-envelope me-1"></i>${client.email} | <i class="fas fa-birthday-cake me-1"></i>${client.birth} (${age} anos)</p>
                    </div>
                    <div class="client-actions">
                        <button class="btn btn-warning btn-sm edit-btn" data-id="${client.id}">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn btn-danger btn-sm delete-btn" data-id="${client.id}">
                            <i class="fas fa-trash"></i> Excluir
                        </button>
                    </div>
                </div>
            `);
            $clientList.append($clientItem);
        });
    }

    // Função para gerar ID único
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Evento de envio do formulário
    $('#clientForm').submit(function(e) {
        e.preventDefault();
        
        const clientData = {
            id: editingId || generateId(),
            name: $('#clientName').val(),
            email: $('#clientEmail').val(),
            birth: $('#clientBirth').val()
        };

        const clients = loadFromLocalStorage();

        if (editingId) {
            // Modo edição - atualiza cliente existente
            const index = clients.findIndex(c => c.id === editingId);
            clients[index] = clientData;
            editingId = null;
            $('#saveButton').html('<i class="fas fa-save me-2"></i>Salvar Cliente');
            $('#cancelButton').addClass('d-none');
        } else {
            // Modo adição - adiciona novo cliente
            clients.push(clientData);
        }

        saveToLocalStorage(clients);
        renderClientList();
        this.reset();
        
        // Mostrar mensagem de sucesso
        showNotification(editingId ? 'Cliente atualizado com sucesso!' : 'Cliente adicionado com sucesso!', 'success');
    });

    // Evento para cancelar edição
    $('#cancelButton').click(function() {
        editingId = null;
        $('#clientForm').trigger('reset');
        $('#saveButton').html('<i class="fas fa-save me-2"></i>Salvar Cliente');
        $(this).addClass('d-none');
    });

    // Eventos delegados para botões editar/excluir
    $('#clientList').on('click', '.edit-btn', function() {
        const clientId = $(this).data('id');
        const clients = loadFromLocalStorage();
        const client = clients.find(c => c.id === clientId);

        // Preenche o formulário com os dados do cliente
        $('#clientName').val(client.name);
        $('#clientEmail').val(client.email);
        $('#clientBirth').val(client.birth);
        
        // Ativa modo edição
        editingId = clientId;
        $('#saveButton').html('<i class="fas fa-save me-2"></i>Atualizar Cliente');
        $('#cancelButton').removeClass('d-none');
        
        // Scroll para o formulário
        $('html, body').animate({
            scrollTop: $('#clientForm').offset().top - 20
        }, 500);
    });

    $('#clientList').on('click', '.delete-btn', function() {
        const clientId = $(this).data('id');
        const clients = loadFromLocalStorage().filter(c => c.id !== clientId);
        
        saveToLocalStorage(clients);
        renderClientList();
        
        // Mostrar mensagem de sucesso
        showNotification('Cliente excluído com sucesso!', 'warning');
    });

    // Evento de busca
    $('#searchInput').on('input', function() {
        const searchTerm = $(this).val().toLowerCase();
        const clients = loadFromLocalStorage();
        
        if (searchTerm) {
            const filteredClients = clients.filter(client => 
                client.name.toLowerCase().includes(searchTerm) || 
                client.email.toLowerCase().includes(searchTerm)
            );
            renderClientList(filteredClients);
        } else {
            renderClientList();
        }
    });

    // Botão flutuante para adicionar cliente
    $('#addClientButton').click(function() {
        $('html, body').animate({
            scrollTop: $('#clientForm').offset().top - 20
        }, 500);
    });

    // Função para mostrar notificações
    function showNotification(message, type) {
        // Remove notificações anteriores
        $('.alert-notification').remove();
        
        const bgClass = type === 'success' ? 'alert-success' : 'alert-warning';
        const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
        const title = type === 'success' ? 'Sucesso!' : 'Atenção!';
        
        const $notification = $(`
            <div class="alert ${bgClass} alert-notification alert-dismissible fade show" role="alert" 
                 style="position: fixed; top: 20px; right: 20px; z-index: 1050; min-width: 300px; border-radius: 15px; border: none; box-shadow: 0 5px 15px rgba(0,0,0,0.1);">
                <div class="d-flex align-items-center">
                    <i class="fas ${icon} me-2 fs-4"></i>
                    <div>
                        <strong>${title}</strong><br>
                        ${message}
                    </div>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `);
        
        $('body').append($notification);
        
        // Auto-remover após 3 segundos
        setTimeout(() => {
            $notification.alert('close');
        }, 3000);
    }

    // Inicialização
    renderClientList();
    updateStats();
});
