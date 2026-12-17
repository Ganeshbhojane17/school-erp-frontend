
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  Chat,
  ApiConversationMessage,
  ConversationChatResponse,
  CreateConversationRequest,
  SendConversationMessageRequest
} from '../models/chat.models';

@Injectable({
  providedIn: 'root'
})
export class ChatbotApi {

  // Use your existing working API URL.
  private readonly apiBaseUrl = 'https://localhost:44344/api/AI';

  constructor(private http: HttpClient) { }

  // Create a new conversation and send its first message.
  createConversation(
    request: CreateConversationRequest
  ): Observable<ConversationChatResponse> {

    return this.http.post<ConversationChatResponse>(
      `${this.apiBaseUrl}/conversations`,
      request
    );
  }

  // Send a message to an existing conversation.
  sendConversationMessage(
    conversationId: string,
    request: SendConversationMessageRequest
  ): Observable<ConversationChatResponse> {

    return this.http.post<ConversationChatResponse>(
      `${this.apiBaseUrl}/conversations/${conversationId}/messages`,
      request
    );
  }

  // Get recent conversations.
  getConversations(): Observable<Chat[]> {

    return this.http.get<Chat[]>(
      `${this.apiBaseUrl}/conversations`
    );
  }

  // Get all messages belonging to a conversation.
  getConversationMessages(
    conversationId: string
  ): Observable<ApiConversationMessage[]> {

    return this.http.get<ApiConversationMessage[]>(
      `${this.apiBaseUrl}/conversations/${conversationId}/messages`
    );
  }

  // Edit an existing user message and regenerate the AI response.
  editConversationMessage(
    conversationId: string,
    messageId: number,
    message: string
  ): Observable<ConversationChatResponse> {

    return this.http.put<ConversationChatResponse>(
      `${this.apiBaseUrl}/conversations/${conversationId}/messages/${messageId}`,
      { message }
    );
  }

  // Delete a conversation.
  deleteConversation(
    conversationId: string
  ): Observable<void> {

    return this.http.delete<void>(
      `${this.apiBaseUrl}/conversations/${conversationId}`
    );
  }
}
