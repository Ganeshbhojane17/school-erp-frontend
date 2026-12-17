
export interface Chat {
  conversationId: string;
  title: string;
  updatedAt: string;
}

export interface ChatMessage {
  messageId?: number;
  conversationId?: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt?: string;
}

// Response returned by the backend when loading messages.
export interface ApiConversationMessage {
  messageId: number;
  conversationId: string;
  role: string;
  content: string;
  createdAt: string;
}

export interface CreateConversationRequest {
  message: string;
}

export interface SendConversationMessageRequest {
  message: string;
}

export interface ConversationChatResponse {
  conversationId: string;
  question: string;
  answer: string;
}
