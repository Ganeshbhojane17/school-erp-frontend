
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  AgentChatRequest,
  AgentChatResponse
} from '../models/chat.models';

@Injectable({
  providedIn: 'root'
})
export class ChatbotApi {

  private http = inject(HttpClient);

  private readonly apiUrl =
    'https://localhost:44344/api/AI/agent/ask';

  sendMessage(
    request: AgentChatRequest
  ): Observable<AgentChatResponse> {

    return this.http.post<AgentChatResponse>(
      this.apiUrl,
      request
    );
  }
}
