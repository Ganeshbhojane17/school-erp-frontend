
import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MarkdownComponent } from 'ngx-markdown';

import { ChatbotApi } from './services/chatbot-api';

import {
  Chat,
  ChatMessage
} from './models/chat.models';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [
    FormsModule,
    MarkdownComponent
  ],
  templateUrl: './chatbot.html',
  styleUrl: './chatbot.css'
})
export class Chatbot implements OnInit {

  constructor(
    private chatbotApi: ChatbotApi
  ) { }

  // =========================================
  // 1. COMPONENT STATE
  // =========================================

  // Text entered by the user.
  question = '';

  // Currently selected conversation ID.
  currentConversationId: string | null = null;

  // Recent conversations from SQL Server.
  //chats: Chat[] = [];
  chats = signal<Chat[]>([]);

  // All messages in the currently selected conversation.
  messages = signal<ChatMessage[]>([]);

  // Indicates whether AI is processing a request.
  isLoading = signal(false);

  // Stores API error messages.
  errorMessage = signal('');

  // Controls welcome screen versus chat screen.
  isChatStarted = signal(false);

  // Tracks which user message is being edited.
  editingMessageIndex = signal<number | null>(null);


  // =========================================
  // 2. COMPONENT INITIALIZATION
  // =========================================

  ngOnInit(): void {

    // Load previous conversations when chatbot opens.
    this.loadConversations();

  }


  // =========================================
  // 3. LOAD RECENT CONVERSATIONS
  // =========================================

  loadConversations(): void {
    console.log('[Chat] Loading recent conversations...');

    this.chatbotApi.getConversations().subscribe({

      next: (response) => {

        this.chats.set(response);

        console.log(
          '[Chat] Recent conversations loaded:',
          response
        );

      },

      error: (error) => {

        console.error(
          '[Chat] Unable to load conversations:',
          error
        );

      }

    });

  }


  // =========================================
  // 4. SEND MESSAGE
  // =========================================

  sendMessage(): void {

    const message = this.question.trim();

    // Basic validation.
    if (!message || this.isLoading()) {
      return;
    }

    // Editing persisted messages is not supported yet.
    // We will add a proper backend edit/regenerate endpoint later.
    const editIndex = this.editingMessageIndex();

    if (editIndex !== null) {
      this.submitEditedMessage(message, editIndex);
      return;
    }

    // Display the user message immediately.
    this.messages.update(current => [
      ...current,
      {
        role: 'user',
        text: message
      }
    ]);

    // Clear input.
    this.question = '';

    // Switch to chat screen.
    this.isChatStarted.set(true);

    this.isLoading.set(true);

    this.errorMessage.set('');

    const requestStartedAt = performance.now();


    // =====================================
    // NEW OR EXISTING CONVERSATION
    // =====================================

    if (this.currentConversationId === null) {

      // First message: create a new conversation.
      this.createNewConversation(message, requestStartedAt);

    } else {

      // Subsequent messages: use existing conversation.
      this.continueConversation(message, requestStartedAt);

    }

  }


  // =========================================
  // 5. CREATE NEW CONVERSATION
  // =========================================

  private createNewConversation(
    message: string,
    requestStartedAt: number
  ): void {

    this.chatbotApi.createConversation({
      message: message
    }).subscribe({

      next: (response) => {

        // Store the newly generated conversation ID.
        this.currentConversationId = response.conversationId;

        // Add AI response.
        this.addAssistantMessage(response.answer);

        this.finishRequest(requestStartedAt);

      },

      error: (error) => {

        this.handleApiError(error);

      }

    });

  }


  // =========================================
  // 6. CONTINUE EXISTING CONVERSATION
  // =========================================

  private continueConversation(
    message: string,
    requestStartedAt: number
  ): void {

    const conversationId = this.currentConversationId;

    if (!conversationId) {
      return;
    }

    this.chatbotApi.sendConversationMessage(
      conversationId,
      {
        message: message
      }
    ).subscribe({

      next: (response) => {

        // Add AI response.
        this.addAssistantMessage(response.answer);

        this.finishRequest(requestStartedAt);

      },

      error: (error) => {

        this.handleApiError(error);

      }

    });

  }


  // =========================================
  // 7. ADD ASSISTANT MESSAGE
  // =========================================

  private addAssistantMessage(answer: string): void {

    this.messages.update(current => [
      ...current,
      {
        role: 'assistant',
        text: answer
      }
    ]);

  }


  // =========================================
  // 8. FINISH API REQUEST
  // =========================================

  private finishRequest(requestStartedAt: number): void {

    const elapsed =
      ((performance.now() - requestStartedAt) / 1000).toFixed(2);

    console.log(
      `[Chat] Response received after ${elapsed} seconds`
    );

    this.isLoading.set(false);

    // Refresh sidebar with latest conversations.
    this.loadConversations();

  }


  // =========================================
  // 9. HANDLE API ERRORS
  // =========================================

  private handleApiError(error: any): void {

    console.error(
      '[Chat] API request failed:',
      error
    );

    this.errorMessage.set(
      error.error?.detail ||
      error.error?.title ||
      error.error?.message ||
      'Unable to get a response. Please try again.'
    );

    this.isLoading.set(false);

  }


  // =========================================
  // 10. OPEN EXISTING CONVERSATION
  // =========================================

  openChat(chat: Chat): void {

    if (this.isLoading()) {
      return;
    }

    // Set selected conversation ID.
    this.currentConversationId = chat.conversationId;

    // Clear old messages.
    this.messages.set([]);

    this.question = '';

    this.isChatStarted.set(true);

    this.isLoading.set(true);

    this.errorMessage.set('');

    this.editingMessageIndex.set(null);


    // Retrieve messages from SQL Server.
    this.chatbotApi
      .getConversationMessages(chat.conversationId)
      .subscribe({

        next: (response) => {

          // Convert backend response into frontend message format.
          const chatMessages: ChatMessage[] = response.map(message => ({

            messageId: message.messageId,

            conversationId: message.conversationId,

            role: message.role.toLowerCase() as
              'user' | 'assistant',

            text: message.content,

            createdAt: message.createdAt

          }));

          // Update chat UI.
          this.messages.set(chatMessages);

          this.isLoading.set(false);

          console.log(
            '[Chat] Conversation loaded:',
            chat.conversationId
          );

        },

        error: (error) => {

          this.handleApiError(error);

        }

      });

  }


  // =========================================
  // 11. START NEW CHAT
  // =========================================

  startNewChat(): void {

    if (this.isLoading()) {
      return;
    }

    // Reset conversation ID.
    this.currentConversationId = null;

    // Clear messages.
    this.messages.set([]);

    // Clear input.
    this.question = '';

    // Show welcome screen.
    this.isChatStarted.set(false);

    // Reset other states.
    this.errorMessage.set('');

    this.editingMessageIndex.set(null);

  }


  // =========================================
  // 12. ENTER KEY HANDLING
  // =========================================

  sendOnEnter(event: Event): void {

    const keyboardEvent = event as KeyboardEvent;

    // Shift + Enter inserts a new line.
    if (keyboardEvent.shiftKey) {
      return;
    }

    event.preventDefault();

    this.sendMessage();

  }


  // =========================================
  // 13. EDIT MESSAGE
  // =========================================

  editMessage(index: number): void {

    if (this.isLoading()) {
      return;
    }

    const message = this.messages()[index];

    if (!message || message.role !== 'user') {
      return;
    }

    // Load selected question into input.
    this.question = message.text;

    // Store selected message index.
    this.editingMessageIndex.set(index);

    this.errorMessage.set('');

  }


  // =========================================
  // 14. CANCEL EDIT
  // =========================================

  cancelEdit(): void {

    this.question = '';

    this.editingMessageIndex.set(null);

    this.errorMessage.set('');

  }


  private submitEditedMessage(
    updatedMessage: string,
    editIndex: number
  ): void {

    const conversationId = this.currentConversationId;

    const selectedMessage = this.messages()[editIndex];

    if (!conversationId ||
      !selectedMessage?.messageId ||
      selectedMessage.role !== 'user') {

      this.errorMessage.set(
        'Unable to edit this message. Please reopen the conversation.'
      );

      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.chatbotApi.editConversationMessage(
      conversationId, selectedMessage.messageId, updatedMessage
    ).subscribe({

      next: (response) => {

        // Keep messages before the edited message.
        const previousMessages =
          this.messages().slice(0, editIndex);

        // Add edited question and regenerated AI response.
        this.messages.set([
          ...previousMessages,
          {
            role: 'user',
            text: response.question
          },
          {
            role: 'assistant',
            text: response.answer
          }
        ]);

        this.editingMessageIndex.set(null);
        this.question = '';

        this.isLoading.set(false);

        this.loadConversations();

      },

      error: (error) => {

        console.error('Message editing failed:', error);

        this.errorMessage.set(
          error.error?.detail ||
          error.error?.title ||
          'Unable to edit this message.'
        );

        this.isLoading.set(false);

      }

    });
  }


  deleteChat(chat: Chat): void {

    const confirmed = window.confirm(
      `Are you sure you want to delete "${chat.title}"?\n\n` +
      'This will permanently delete the conversation and all its messages.'
    );

    if (!confirmed) {
      return;
    }

    this.chatbotApi.deleteConversation(
      chat.conversationId
    ).subscribe({

      next: () => {

        console.log(
          '[Chat] Conversation deleted:',
          chat.conversationId
        );

        // Remove from sidebar immediately.
        this.chats.update(current =>
          current.filter(
            item => item.conversationId !== chat.conversationId
          )
        );

        // If currently opened conversation is deleted,
        // return to the welcome screen.
        if (this.currentConversationId === chat.conversationId) {

          this.startNewChat();

        }

        this.loadConversations();

      },

      error: (error) => {

        console.error(
          '[Chat] Conversation deletion failed:',
          error
        );

        this.errorMessage.set(
          error.error?.detail ||
          error.error?.title ||
          'Unable to delete this conversation.'
        );

      }

    });

  }



}
