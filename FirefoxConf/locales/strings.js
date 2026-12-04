(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};

    root.StartPage.STRINGS = Object.freeze({
        locale: 'pt-BR',
        pageTitle: 'Nova Aba — Firefox Start Page',
        quickAccess: Object.freeze({
            title: 'Acesso Rápido',
            editTitle: 'Editar atalhos',
            modalTitle: 'Editar Atalhos Rápidos',
            closeAriaLabel: 'Fechar',
            namePlaceholder: 'Nome',
            urlPlaceholder: 'https://...',
            resetButton: 'Restaurar Padrão',
            cancelButton: 'Cancelar',
            saveButton: 'Salvar Alterações'
        }),
        search: Object.freeze({
            title: 'Buscas Rápidas',
            hint: 'Enter abre em nova aba',
            submitAriaLabel: 'Pesquisar',
            engines: Object.freeze({
                duckduckgo: Object.freeze({
                    name: 'DuckDuckGo',
                    title: 'DuckDuckGo',
                    placeholder: 'Pesquisar no DuckDuckGo...'
                }),
                twitter: Object.freeze({
                    name: 'Twitter / X',
                    title: 'Twitter / X',
                    placeholder: 'Pesquisar no Twitter / X...'
                }),
                marketplace: Object.freeze({
                    name: 'Marketplace',
                    title: 'Facebook Marketplace',
                    placeholder: 'Pesquisar no Facebook Marketplace...'
                }),
                googleWeb: Object.freeze({
                    name: 'Google Web',
                    title: 'Google Web (udm=14 sem IA)',
                    placeholder: 'Pesquisar no Google Web (udm=14)...'
                })
            }),
            lens: Object.freeze({
                name: 'Google Lens',
                title: 'Google Lens',
                placeholder: 'Google Lens (cole URL da imagem ou dê Enter)...',
                submitTitle: 'Abrir Google Lens'
            }),
            history: Object.freeze({
                title: 'Histórico de buscas desta página',
                placeholder: 'Pesquisar no Histórico local...',
                tipBadge: 'Dica: ^',
                tipTooltip: "No Firefox, digite '^ ' na barra de endereços para buscar no histórico nativo",
                emptyAll: 'Nenhuma busca registrada nesta página ainda.',
                emptyFiltered: 'Nenhum resultado encontrado no histórico local.',
                tipPrefix: 'Dica: no Firefox, digite ',
                tipKey: '^',
                tipSuffix: ' na barra de endereços para buscar no histórico do navegador.',
                clearButton: 'Limpar histórico local'
            })
        }),
        clock: Object.freeze({
            greetings: Object.freeze({
                morning: 'Bom dia',
                afternoon: 'Boa tarde',
                evening: 'Boa noite'
            })
        }),
        scratchpad: Object.freeze({
            title: 'Notas Rápidas',
            savedIndicator: 'Salvo',
            placeholder: 'Anote ideias, links ou lembretes rápidos aqui...'
        }),
        focusSounds: Object.freeze({
            title: 'Sons de Foco',
            statusPaused: 'Pausado',
            statusPlayingPrefix: 'Tocando: ',
            volumeAriaLabel: 'Volume dos sons de foco',
            tracks: Object.freeze({
                brown: 'Ruído Marrom',
                rain: 'Chuva Suave',
                white: 'Ruído Branco'
            })
        }),
        todoList: Object.freeze({
            title: 'Lista de Tarefas',
            inputPlaceholder: 'Adicionar nova tarefa...',
            addButton: 'Adicionar',
            emptyState: 'Nenhuma tarefa por enquanto. Adicione uma acima!',
            deleteTitle: 'Excluir tarefa',
            pendingSingular: 'pendente',
            pendingPlural: 'pendentes',
            completedSingular: 'concluída',
            completedPlural: 'concluídas',
            statsSeparator: ' • '
        }),
        geminiChat: Object.freeze({
            title: 'Chat Gemini',
            clearButton: 'Limpar',
            clearTitle: 'Limpar conversa',
            welcomeMessage: 'Olá! Sou o Gemini. Pergunte qualquer coisa rápida sem sair da sua página inicial.',
            clearedMessage: 'Conversa limpa! Como posso ajudar agora?',
            loadingText: 'Gemini pensando',
            inputPlaceholder: 'Pergunte ao Gemini...',
            sendAriaLabel: 'Enviar',
            errorMessage: 'Não foi possível conectar ao Gemini agora. Verifique sua conexão ou chave de API.',
            systemInstruction: 'Você é um assistente rápido, direto e prestativo integrado à página inicial do navegador Firefox do usuário. Responda sempre em português do Brasil de forma concisa e clara.'
        }),
        pomodoro: Object.freeze({
            title: 'Pomodoro',
            badgeTitle: 'Pomodoros concluídos hoje',
            badgeUnit: 'hoje',
            modes: Object.freeze({
                focus: Object.freeze({
                    button: 'Foco 25m',
                    label: 'Foco'
                }),
                short: Object.freeze({
                    button: 'Pausa 5m',
                    label: 'Pausa Curta'
                }),
                long: Object.freeze({
                    button: 'Longa 15m',
                    label: 'Pausa Longa'
                })
            }),
            status: Object.freeze({
                ready: 'Pronto',
                paused: 'Pausado',
                completed: 'Concluído!'
            }),
            controls: Object.freeze({
                start: 'Iniciar',
                pause: 'Pausar',
                resume: 'Continuar',
                resetTitle: 'Resetar timer'
            })
        })
    });
})(window);
