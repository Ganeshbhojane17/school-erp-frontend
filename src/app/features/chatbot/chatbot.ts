
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatbotApi } from './services/chatbot-api';
import { MarkdownComponent } from 'ngx-markdown';

interface Chat {
  id: number;
  title: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [FormsModule, MarkdownComponent],
  templateUrl: './chatbot.html',
  styleUrl: './chatbot.css'
})
export class Chatbot {

  constructor(private chatbotApi: ChatbotApi) { }

  question = '';

  // Reactive state
  messages = signal<ChatMessage[]>([]);

  isLoading = signal(false);

  errorMessage = signal('');

  isChatStarted = signal(false);
  editingMessageIndex = signal<number | null>(null);

  chats: Chat[] = [
    { id: 1, title: 'Student attendance' },
    { id: 2, title: 'Fee details' },
    { id: 3, title: 'School admission policy' }
  ];

  sendMessage(): void {

    const message = this.question.trim();

    if (!message || this.isLoading()) {
      return;
    }

    // Immediately display user's message
    const editIndex = this.editingMessageIndex();

    if (editIndex !== null) {

      // Keep messages before the edited question.
      // Remove the edited question and all subsequent messages.
      this.messages.update(current =>
        current.slice(0, editIndex)
      );

      this.editingMessageIndex.set(null);
    }

    // Add the updated question.
    this.messages.update(current => [
      ...current,
      { role: 'user', text: message }
    ]);

    this.question = '';
    this.isChatStarted.set(true);
    this.isLoading.set(true);
    this.errorMessage.set('');

    const requestStartedAt = performance.now();

    console.log(
      '[Chat] Request started:',
      new Date().toLocaleTimeString()
    );

    this.chatbotApi.sendMessage({
      question: message
    }).subscribe({

      next: (response) => {

        const elapsed =
          ((performance.now() - requestStartedAt) / 1000).toFixed(2);

        console.log(
          `[Chat] HTTP response received after ${elapsed} seconds`,
          response
        );

        // Update the message signal
        this.messages.update(current => [
          ...current,
          {
            role: 'assistant',
            text: response.answer
          }
        ]);

        this.isLoading.set(false);

        console.log(
          '[Chat] Assistant message added to UI state'
        );
      },

      error: (error) => {

        console.error('[Chat] API request failed:', error);

        this.errorMessage.set(
          error.error?.detail ||
          error.error?.title ||
          'Unable to get a response. Please try again.'
        );

        this.isLoading.set(false);
      }

    });
  }


  sendOnEnter(event: Event): void {

    const keyboardEvent = event as KeyboardEvent;

    // Shift + Enter inserts a new line
    if (keyboardEvent.shiftKey) {
      return;
    }

    event.preventDefault();

    this.sendMessage();
  }


  startNewChat(): void {
    this.editingMessageIndex.set(null);

    this.messages.set([]);

    this.question = '';

    this.isChatStarted.set(false);

    this.isLoading.set(false);

    this.errorMessage.set('');
  }

  openChat(chat: Chat): void {

    this.messages.set([
      {
        role: 'user',
        text: chat.title
      }
    ]);

    this.isChatStarted.set(true);
    this.errorMessage.set('');
  }

  editMessage(index: number): void {

    if (this.isLoading()) {
      return;
    }

    const message = this.messages()[index];

    if (!message || message.role !== 'user') {
      return;
    }

    // Load the selected question into the input.
    this.question = message.text;

    // Remember which message is being edited.
    this.editingMessageIndex.set(index);

    // Clear previous errors.
    this.errorMessage.set('');
  }

  cancelEdit(): void {
    this.question = '';
    this.editingMessageIndex.set(null);
  }
}
