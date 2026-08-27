const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const messages = document.getElementById("messages");

const newChatButton = document.getElementById("newChatButton");
const clearHistoryButton = document.getElementById("clearHistoryButton");
const history = document.getElementById("history");

const sendButton = document.getElementById("sendButton");


// ==========================================
// CONFIGURAÇÃO
// ==========================================

const API_URL = "http://localhost:8080/chat";


// ==========================================
// HISTÓRICO
// ==========================================

let conversations =
    JSON.parse(localStorage.getItem("chatHistory")) || [];

let currentConversationId = null;


// ==========================================
// INICIALIZAÇÃO
// ==========================================

iniciar();


function iniciar() {

    renderizarHistorico();

    if (conversations.length > 0) {

        carregarConversa(
            conversations[0].id
        );

    } else {

        criarNovaConversa();
    }
}


// ==========================================
// NOVA CONVERSA
// ==========================================

newChatButton.addEventListener(
    "click",
    function () {

        criarNovaConversa();

    }
);


function criarNovaConversa() {

    const conversa = {

        id: Date.now(),

        titulo: "Nova conversa",

        mensagens: []

    };


    conversations.unshift(conversa);


    currentConversationId =
        conversa.id;


    salvarHistorico();

    renderizarHistorico();

    mostrarTelaInicial();
}


// ==========================================
// TELA INICIAL
// ==========================================

function mostrarTelaInicial() {

    messages.innerHTML = "";

    criarMensagem(
        "Olá! 👋",
        "received",
        false
    );

    criarMensagem(
        "Digite uma mensagem para começar.",
        "received",
        false
    );

    messageInput.value = "";

    messageInput.disabled = false;

    sendButton.disabled = false;

    messageInput.focus();
}


// ==========================================
// ENVIAR MENSAGEM
// ==========================================

chatForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        const texto =
            messageInput.value.trim();


        if (texto === "") {
            return;
        }


        const conversa =
            obterConversaAtual();


        if (!conversa) {
            return;
        }


        // Mostra mensagem do usuário

        criarMensagem(
            texto,
            "sent",
            false
        );


        // Salva mensagem

        conversa.mensagens.push({

            tipo: "sent",

            texto: texto

        });


        // Define título automaticamente

        if (
            conversa.titulo === "Nova conversa"
        ) {

            conversa.titulo =
                texto.length > 30
                    ? texto.substring(0, 30) + "..."
                    : texto;

        }


        salvarHistorico();

        renderizarHistorico();


        // Limpa campo

        messageInput.value = "";


        // Desabilita

        messageInput.disabled = true;

        sendButton.disabled = true;


        try {

            const resposta =
                await fetch(
                    API_URL,
                    {

                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({

                            mensagem: texto

                        })

                    }
                );


            if (!resposta.ok) {

                throw new Error(
                    "Erro HTTP: " +
                    resposta.status
                );

            }


            const dados =
                await resposta.json();


            const textoResposta =
                dados.resposta ||
                "A IA não retornou nenhuma resposta.";


            // Mostra resposta

            criarMensagem(
                textoResposta,
                "received",
                true
            );


            // Salva resposta

            conversa.mensagens.push({

                tipo: "received",

                texto: textoResposta

            });


            salvarHistorico();


        } catch (erro) {

            console.error(
                "Erro:",
                erro
            );


            const mensagemErro =
                "Não consegui me conectar ao servidor. Verifique se o Spring Boot está rodando.";


            criarMensagem(
                mensagemErro,
                "received",
                false,
                true
            );

        }


        messageInput.disabled = false;

        sendButton.disabled = false;

        messageInput.focus();

    }
);


// ==========================================
// CRIAR MENSAGEM
// ==========================================

function criarMensagem(
    texto,
    tipo,
    mostrarCopiar = false,
    erro = false
) {

    const message =
        document.createElement("div");


    message.className =
        "message " + tipo;


    if (erro) {

        message.classList.add(
            "error-message"
        );

    }


    const bubble =
        document.createElement("div");


    bubble.className =
        "bubble";


    const textoMensagem =
        document.createElement("div");


    textoMensagem.className =
        "message-text";


    textoMensagem.textContent =
        texto;


    bubble.appendChild(
        textoMensagem
    );


    const footer =
        document.createElement("div");


    footer.className =
        "message-footer";


    // Botão copiar

    if (
        tipo === "received" &&
        mostrarCopiar
    ) {

        const copyButton =
            document.createElement("button");


        copyButton.className =
            "copy-button";


        copyButton.textContent =
            "📋 Copiar";


        copyButton.type =
            "button";


        copyButton.addEventListener(
            "click",
            function () {

                copiarTexto(
                    texto,
                    copyButton
                );

            }
        );


        footer.appendChild(
            copyButton
        );

    }


    // Horário

    const horario =
        document.createElement("span");


    horario.textContent =
        obterHora();


    footer.appendChild(
        horario
    );


    bubble.appendChild(
        footer
    );


    message.appendChild(
        bubble
    );


    messages.appendChild(
        message
    );


    messages.scrollTop =
        messages.scrollHeight;
}


// ==========================================
// COPIAR RESPOSTA
// ==========================================

async function copiarTexto(
    texto,
    botao
) {

    try {

        await navigator.clipboard.writeText(
            texto
        );


        const textoOriginal =
            botao.textContent;


        botao.textContent =
            "✓ Copiado";


        setTimeout(
            function () {

                botao.textContent =
                    textoOriginal;

            },
            1500
        );


    } catch (erro) {

        console.error(
            "Erro ao copiar:",
            erro
        );

    }
}


// ==========================================
// CARREGAR CONVERSA
// ==========================================

function carregarConversa(id) {

    const conversa =
        conversations.find(
            item => item.id === id
        );


    if (!conversa) {
        return;
    }


    currentConversationId =
        conversa.id;


    messages.innerHTML = "";


    if (
        conversa.mensagens.length === 0
    ) {

        mostrarTelaInicial();

    } else {

        conversa.mensagens.forEach(
            mensagem => {

                criarMensagem(
                    mensagem.texto,
                    mensagem.tipo,
                    mensagem.tipo === "received"
                );

            }
        );

    }


    renderizarHistorico();

    messageInput.focus();
}


// ==========================================
// RENDERIZAR HISTÓRICO
// ==========================================

function renderizarHistorico() {

    history.innerHTML = "";


    conversations.forEach(
        conversa => {

            const item =
                document.createElement("button");


            item.className =
                "history-item";


            if (
                conversa.id ===
                currentConversationId
            ) {

                item.classList.add(
                    "active"
                );

            }


            item.textContent =
                "💬 " +
                conversa.titulo;


            item.addEventListener(
                "click",
                function () {

                    carregarConversa(
                        conversa.id
                    );

                }
            );


            history.appendChild(
                item
            );

        }
    );
}


// ==========================================
// LIMPAR HISTÓRICO
// ==========================================

clearHistoryButton.addEventListener(
    "click",
    function () {

        const confirmar =
            confirm(
                "Tem certeza que deseja apagar todo o histórico?"
            );


        if (!confirmar) {
            return;
        }


        conversations = [];

        currentConversationId = null;

        localStorage.removeItem(
            "chatHistory"
        );


        criarNovaConversa();

    }
);


// ==========================================
// OBTER CONVERSA ATUAL
// ==========================================

function obterConversaAtual() {

    return conversations.find(
        conversa =>
            conversa.id ===
            currentConversationId
    );
}


// ==========================================
// SALVAR HISTÓRICO
// ==========================================

function salvarHistorico() {

    localStorage.setItem(
        "chatHistory",
        JSON.stringify(
            conversations
        )
    );
}


// ==========================================
// HORÁRIO
// ==========================================

function obterHora() {

    const agora =
        new Date();


    return agora.toLocaleTimeString(
        "pt-BR",
        {

            hour: "2-digit",

            minute: "2-digit"

        }
    );
}