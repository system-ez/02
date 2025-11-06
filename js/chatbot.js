// Chatbot Ezeq - Funcionalidades básicas CORREGIDO
class ChatbotEzeq {
    constructor() {
        this.isOpen = false;
        this.isDragging = false;
        this.dragOffset = { x: 0, y: 0 };
        this.conversationHistory = [];
        this.initializeChatbot();
    }

    initializeChatbot() {
        this.createChatbotHTML();
        this.setupEventListeners();
        this.loadPosition();
        this.loadConversationHistory();
        
        // Pequeño delay para mostrar mensaje de bienvenida
        setTimeout(() => {
            this.showWelcomeMessage();
        }, 500);
    }

    createChatbotHTML() {
        const chatbotHTML = `
            <div class="chatbot-container" id="ezeqChatbot">
                <div class="chatbot-modal" id="chatbotModal">
                    <div class="chatbot-header">
                        <h3>
                            <span class="chatbot-status"></span>
                            Ezeq - Asistente Virtual
                        </h3>
                        <button class="chatbot-close" id="closeChatbot">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div class="chatbot-messages" id="chatMessages">
                        <!-- Mensajes se cargarán aquí -->
                    </div>
                    
                    <div class="typing-indicator" id="typingIndicator">
                        Ezeq está escribiendo...
                    </div>
                    
                    <div class="quick-actions" id="quickActions">
                        <button class="quick-action" data-action="cursos">📚 Cursos</button>
                        <button class="quick-action" data-action="estudiantes">👥 Estudiantes</button>
                        <button class="quick-action" data-action="pagos">💰 Pagos</button>
                        <button class="quick-action" data-action="ayuda">❓ Ayuda</button>
                    </div>
                    
                    <div class="chatbot-input-container">
                        <input type="text" class="chatbot-input" id="chatInput" placeholder="Escribe tu mensaje..." maxlength="500">
                        <button class="chatbot-send" id="sendMessage">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                    </div>
                </div>
                
                <button class="chatbot-button" id="chatbotButton">
                    <i class="fas fa-robot"></i>
                </button>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', chatbotHTML);
        
        // Guardar referencia a los elementos del DOM
        this.elements = {
            chatbotContainer: document.getElementById('ezeqChatbot'),
            chatbotModal: document.getElementById('chatbotModal'),
            chatbotButton: document.getElementById('chatbotButton'),
            closeButton: document.getElementById('closeChatbot'),
            chatMessages: document.getElementById('chatMessages'),
            chatInput: document.getElementById('chatInput'),
            sendButton: document.getElementById('sendMessage'),
            typingIndicator: document.getElementById('typingIndicator'),
            quickActions: document.getElementById('quickActions')
        };
    }

    setupEventListeners() {
        const { chatbotButton, closeButton, sendButton, chatInput, quickActions } = this.elements;

        // Botón de toggle del chatbot - CORREGIDO
        chatbotButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleChatbot();
        });
        
        // Cerrar chatbot - CORREGIDO
        closeButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.closeChatbot();
        });
        
        // Enviar mensaje - CORREGIDO
        sendButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.sendMessage();
        });
        
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.stopPropagation();
                this.sendMessage();
            }
        });
        
        // Acciones rápidas - CORREGIDO
        quickActions.addEventListener('click', (e) => {
            e.stopPropagation();
            if (e.target.classList.contains('quick-action')) {
                const action = e.target.getAttribute('data-action');
                this.handleQuickAction(action);
            }
        });
        
        // Funcionalidad de arrastrar - CORREGIDO
        this.setupDragAndDrop();
        
        // Cerrar al hacer clic fuera - CORREGIDO
        document.addEventListener('click', (e) => {
            if (this.isOpen && !this.elements.chatbotContainer.contains(e.target)) {
                this.closeChatbot();
            }
        });

        // Prevenir que los clics dentro del chat se propaguen
        this.elements.chatbotModal.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }

    setupDragAndDrop() {
        const { chatbotButton } = this.elements;
        let startX, startY, initialX, initialY;

        const startDrag = (clientX, clientY) => {
            if (this.isOpen) return;
            
            this.isDragging = true;
            startX = clientX;
            startY = clientY;
            
            const rect = this.elements.chatbotContainer.getBoundingClientRect();
            initialX = rect.left;
            initialY = rect.top;
            
            chatbotButton.style.cursor = 'grabbing';
            chatbotButton.classList.add('pulsing');
            
            // Agregar estilos para prevenir selección de texto durante el arrastre
            document.body.style.userSelect = 'none';
            document.body.style.cursor = 'grabbing';
        };

        const doDrag = (clientX, clientY) => {
            if (!this.isDragging) return;
            
            const dx = clientX - startX;
            const dy = clientY - startY;
            
            this.updatePosition(initialX + dx, initialY + dy);
        };

        const stopDrag = () => {
            if (!this.isDragging) return;
            
            this.isDragging = false;
            chatbotButton.style.cursor = 'pointer';
            chatbotButton.classList.remove('pulsing');
            
            // Restaurar estilos
            document.body.style.userSelect = '';
            document.body.style.cursor = '';
            
            // Guardar posición
            this.savePosition();
        };

        // Eventos de mouse
        chatbotButton.addEventListener('mousedown', (e) => {
            e.preventDefault();
            e.stopPropagation();
            startDrag(e.clientX, e.clientY);
            
            const mouseMoveHandler = (e) => doDrag(e.clientX, e.clientY);
            const mouseUpHandler = () => {
                document.removeEventListener('mousemove', mouseMoveHandler);
                document.removeEventListener('mouseup', mouseUpHandler);
                stopDrag();
            };
            
            document.addEventListener('mousemove', mouseMoveHandler);
            document.addEventListener('mouseup', mouseUpHandler);
        });

        // Eventos táctiles
        chatbotButton.addEventListener('touchstart', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const touch = e.touches[0];
            startDrag(touch.clientX, touch.clientY);
        }, { passive: false });

        chatbotButton.addEventListener('touchmove', (e) => {
            if (!this.isDragging) return;
            e.preventDefault();
            const touch = e.touches[0];
            doDrag(touch.clientX, touch.clientY);
        }, { passive: false });

        chatbotButton.addEventListener('touchend', (e) => {
            if (!this.isDragging) return;
            e.preventDefault();
            stopDrag();
        }, { passive: false });

        chatbotButton.addEventListener('touchcancel', (e) => {
            if (!this.isDragging) return;
            e.preventDefault();
            stopDrag();
        }, { passive: false });
    }

    updatePosition(x, y) {
        const { chatbotContainer, chatbotButton } = this.elements;
        const buttonWidth = chatbotButton.offsetWidth;
        const buttonHeight = chatbotButton.offsetHeight;
        
        const maxX = window.innerWidth - buttonWidth;
        const maxY = window.innerHeight - buttonHeight;
        
        // Mantener dentro de los límites de la ventana
        x = Math.max(10, Math.min(x, maxX - 10));
        y = Math.max(10, Math.min(y, maxY - 10));
        
        chatbotContainer.style.position = 'fixed';
        chatbotContainer.style.left = x + 'px';
        chatbotContainer.style.top = y + 'px';
        chatbotContainer.style.right = 'auto';
        chatbotContainer.style.bottom = 'auto';
        chatbotContainer.style.transform = 'none';
    }

    savePosition() {
        const { chatbotContainer } = this.elements;
        const position = {
            x: parseInt(chatbotContainer.style.left) || window.innerWidth - 80,
            y: parseInt(chatbotContainer.style.top) || window.innerHeight - 80
        };
        localStorage.setItem('ezeq_chatbot_position', JSON.stringify(position));
    }

    loadPosition() {
        const savedPosition = localStorage.getItem('ezeq_chatbot_position');
        if (savedPosition) {
            try {
                const position = JSON.parse(savedPosition);
                this.updatePosition(position.x, position.y);
            } catch (e) {
                console.log('Error loading chatbot position, using default');
                this.setDefaultPosition();
            }
        } else {
            this.setDefaultPosition();
        }
    }

    setDefaultPosition() {
        const { chatbotContainer } = this.elements;
        // Posición por defecto: esquina inferior derecha
        chatbotContainer.style.position = 'fixed';
        chatbotContainer.style.right = '20px';
        chatbotContainer.style.bottom = '20px';
        chatbotContainer.style.left = 'auto';
        chatbotContainer.style.top = 'auto';
    }

    toggleChatbot() {
        if (this.isOpen) {
            this.closeChatbot();
        } else {
            this.openChatbot();
        }
    }

    openChatbot() {
        this.isOpen = true;
        this.elements.chatbotModal.classList.add('active');
        this.elements.chatbotButton.innerHTML = '<i class="fas fa-times"></i>';
        this.elements.chatInput.focus();
        
        console.log('Chatbot abierto'); // Para debug
    }

    closeChatbot() {
        this.isOpen = false;
        this.elements.chatbotModal.classList.remove('active');
        this.elements.chatbotButton.innerHTML = '<i class="fas fa-robot"></i>';
        this.hideTypingIndicator();
        
        console.log('Chatbot cerrado'); // Para debug
    }

    showWelcomeMessage() {
        const welcomeMessage = "¡Hola! Soy Ezeq, tu asistente virtual. ¿En qué puedo ayudarte hoy? Puedo ayudarte con información sobre cursos, estudiantes, pagos y más.";
        this.addMessage(welcomeMessage, 'bot');
    }

    addMessage(text, sender) {
        const { chatMessages } = this.elements;
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const time = new Date().toLocaleTimeString('es-ES', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        messageDiv.innerHTML = `
            <div class="message-text">${this.formatMessage(text)}</div>
            <div class="message-time">${time}</div>
        `;
        
        chatMessages.appendChild(messageDiv);
        this.scrollToBottom();
        
        // Guardar en historial
        this.conversationHistory.push({
            text,
            sender,
            timestamp: new Date().toISOString()
        });
        
        this.saveConversationHistory();
    }

    formatMessage(text) {
        // Escapar HTML y convertir URLs en enlaces
        const escapedText = text.replace(/</g, '&lt;').replace(/>/g, '&gt;');
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        return escapedText.replace(urlRegex, '<a href="$1" target="_blank" style="color: inherit; text-decoration: underline;">$1</a>');
    }

    showTypingIndicator() {
        this.elements.typingIndicator.classList.add('active');
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.elements.typingIndicator.classList.remove('active');
    }

    scrollToBottom() {
        const { chatMessages } = this.elements;
        setTimeout(() => {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 100);
    }

    async sendMessage() {
        const { chatInput } = this.elements;
        const message = chatInput.value.trim();
        
        if (!message) return;
        
        // Limpiar input
        chatInput.value = '';
        
        // Agregar mensaje del usuario
        this.addMessage(message, 'user');
        
        // Mostrar indicador de typing
        this.showTypingIndicator();
        
        // Simular delay de respuesta
        setTimeout(() => {
            this.hideTypingIndicator();
            const response = this.generateResponse(message);
            this.addMessage(response, 'bot');
        }, 1000 + Math.random() * 1000);
    }

    handleQuickAction(action) {
        let message = '';
        
        switch(action) {
            case 'cursos':
                message = '¿Qué necesitas saber sobre los cursos? Puedo mostrarte información sobre cursos disponibles, horarios, o ayudarte a gestionarlos.';
                break;
            case 'estudiantes':
                message = 'Sobre estudiantes: puedo ayudarte a buscar información de estudiantes, ver su progreso o gestionar inscripciones.';
                break;
            case 'pagos':
                message = 'En cuanto a pagos: puedo mostrarte estados de cuenta, pagos pendientes o ayudarte con reportes financieros.';
                break;
            case 'ayuda':
                message = '¡Claro! Estoy aquí para ayudarte. Puedes preguntarme sobre: cursos, estudiantes, profesores, pagos, calificaciones, certificados, o cualquier otra función del sistema.';
                break;
        }
        
        this.addMessage(message, 'bot');
    }

    generateResponse(userMessage) {
        const message = userMessage.toLowerCase();
        
        // Respuestas predefinidas
        if (message.includes('hola') || message.includes('hi') || message.includes('hey')) {
            return '¡Hola! ¿En qué puedo ayudarte hoy?';
        }
        
        if (message.includes('curso') || message.includes('clase')) {
            return 'Puedo ayudarte con información sobre cursos. ¿Quieres saber sobre cursos disponibles, horarios, o necesitas gestionar algún curso específico?';
        }
        
        if (message.includes('estudiante') || message.includes('alumno')) {
            return 'Sobre estudiantes: puedo ayudarte a buscar información, ver inscripciones o gestionar datos de estudiantes.';
        }
        
        if (message.includes('pago') || message.includes('pagar') || message.includes('cuota')) {
            return 'En temas de pagos, puedo mostrarte estados de cuenta, pagos pendientes o generar reportes. ¿Qué información necesitas?';
        }
        
        if (message.includes('profesor') || message.includes('instructor')) {
            return 'Puedo ayudarte con información sobre profesores, sus cursos asignados y disponibilidad.';
        }
        
        if (message.includes('certificado') || message.includes('diploma')) {
            return 'Sobre certificados: puedo guiarte en la generación de certificados, usar plantillas o gestionar certificados existentes.';
        }
        
        if (message.includes('gracias') || message.includes('thanks')) {
            return '¡De nada! Estoy aquí para ayudarte cuando lo necesites.';
        }
        
        if (message.includes('adiós') || message.includes('chao') || message.includes('bye')) {
            return '¡Hasta luego! No dudes en volver si necesitas más ayuda.';
        }
        
        // Respuesta por defecto
        return 'Entiendo que quieres saber sobre: "' + userMessage + '". Como asistente básico, puedo orientarte sobre las funciones del sistema. Próximamente tendré más capacidades para ayudarte de manera más específica. ¿Hay algo más en lo que pueda asistirte?';
    }

    saveConversationHistory() {
        // Guardar solo los últimos 50 mensajes
        if (this.conversationHistory.length > 50) {
            this.conversationHistory = this.conversationHistory.slice(-50);
        }
        localStorage.setItem('ezeq_conversation_history', JSON.stringify(this.conversationHistory));
    }

    loadConversationHistory() {
        const savedHistory = localStorage.getItem('ezeq_conversation_history');
        if (savedHistory) {
            try {
                this.conversationHistory = JSON.parse(savedHistory);
                
                // Recargar mensajes en el chat
                this.elements.chatMessages.innerHTML = '';
                this.conversationHistory.forEach(msg => {
                    this.addMessage(msg.text, msg.sender);
                });
            } catch (e) {
                console.log('Error loading conversation history');
                this.conversationHistory = [];
            }
        }
    }
}

// Inicialización mejorada
function initializeChatbot() {
    // Esperar a que el DOM esté completamente listo
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.ezeqChatbot = new ChatbotEzeq();
        });
    } else {
        window.ezeqChatbot = new ChatbotEzeq();
    }
}

// Inicializar inmediatamente
initializeChatbot();