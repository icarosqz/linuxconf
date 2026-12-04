(function (root) {
    'use strict';

    root.StartPage = root.StartPage || {};

    root.StartPage.STRINGS = Object.freeze({
        locale: 'pt-BR',
        pageTitle: 'New Tab',
        quickAccess: Object.freeze({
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
            submitAriaLabel: 'Pesquisar',
            engines: Object.freeze({
                duckduckgo: Object.freeze({
                    name: 'DuckDuckGo',
                    placeholder: 'Pesquisar no DuckDuckGo...'
                }),
                twitter: Object.freeze({
                    name: 'Twitter / X',
                    placeholder: 'Pesquisar no Twitter / X...'
                }),
                marketplace: Object.freeze({
                    name: 'Marketplace',
                    placeholder: 'Pesquisar no Facebook Marketplace...'
                }),
                googleWeb: Object.freeze({
                    name: 'Google Web',
                    placeholder: 'Pesquisar no Google Web (udm=14)...'
                })
            }),
            lens: Object.freeze({
                name: 'Google Lens',
                placeholder: 'Google Lens (cole URL da imagem ou dê Enter)...',
                submitTitle: 'Abrir Google Lens'
            })
        }),
        clock: Object.freeze({
            greetings: Object.freeze({
                morning: 'Bom dia',
                afternoon: 'Boa tarde',
                evening: 'Boa noite'
            })
        }),
        focusSounds: Object.freeze({
            statusPaused: 'Pausado',
            statusPlayingPrefix: 'Tocando: ',
            volumeAriaLabel: 'Volume dos sons de foco',
            tracks: Object.freeze({
                brown: 'Ruído Marrom',
                rain: 'Chuva Suave',
                white: 'Ruído Branco'
            })
        }),
        photoFrame: Object.freeze({
            addLabel: 'Adicionar foto',
            changeTitle: 'Trocar foto',
            removeTitle: 'Remover foto',
            imageAlt: 'Foto personalizada'
        }),
        todoList: Object.freeze({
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
            clearButton: 'Limpar',
            clearTitle: 'Limpar conversa',
            loadingText: 'Gemini pensando',
            inputPlaceholder: 'Pergunte ao Gemini...',
            sendAriaLabel: 'Enviar',
            errorMessage: 'Não foi possível conectar ao Gemini agora. Verifique sua conexão ou chave de API.',
            systemInstruction: 'Você é um assistente rápido, direto e prestativo integrado à página inicial do navegador Firefox do usuário. Responda sempre em português do Brasil de forma concisa e clara.'
        }),
        pomodoro: Object.freeze({
            badgeTitle: 'Pomodoros concluídos hoje',
            badgeUnit: 'hoje',
            minuteSuffix: 'm',
            modes: Object.freeze({
                focus: Object.freeze({
                    shortName: 'Foco',
                    label: 'Foco'
                }),
                short: Object.freeze({
                    shortName: 'Pausa',
                    label: 'Pausa Curta'
                }),
                long: Object.freeze({
                    shortName: 'Longa',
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
            }),
            settings: Object.freeze({
                openTitle: 'Configurar Pomodoro',
                modalTitle: 'Configurar Pomodoro',
                closeAriaLabel: 'Fechar',
                focusLabel: 'Foco (minutos)',
                shortLabel: 'Pausa curta (minutos)',
                longLabel: 'Pausa longa (minutos)',
                resetButton: 'Restaurar Padrão',
                cancelButton: 'Cancelar',
                saveButton: 'Salvar'
            })
        })
    });
})(window);
