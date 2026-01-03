import {
  ChatbotService,
  ChatQueryResponse,
  ChatHistoryResponse,
} from './../../shared/services/chatbot.service';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface ChatMessage {
  text: string;
  from: 'user' | 'bot';
  offers?: ChatQueryResponse['offers'];
  suggestions?: string[];
  stats?: ChatQueryResponse['statistics'];
}

const SESSION_KEY = 'chatbotSessionId';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.html',
  styleUrls: ['./chatbot.scss'],
})
export class Chatbot implements OnInit {
  constructor(private chatbotService: ChatbotService) {}

  sessionId: string | null = null;
  historyLoaded = false;
  welcomeLoaded = false;
  isLoading = false;
  language: 'ar' | 'en' = 'ar';

  messagesReady = false;

  isOpen = false;
  inputValue = '';
  messages: ChatMessage[] = [];

  ngOnInit(): void {
    console.log('[Chatbot] init start');
    const storedSession = localStorage.getItem(SESSION_KEY);
    if (storedSession) {
      this.sessionId = storedSession;
      console.log('[Chatbot] found stored session', storedSession);
    } else {
      console.log('[Chatbot] no stored session, will load welcome on first open');
    }
  }

  toggleChat() {
    console.log(
      '[Chatbot] toggleChat from',
      this.isOpen,
      'to',
      !this.isOpen,
      'messagesReady:',
      this.messagesReady,
      'messages:',
      this.messages.length
    );
    this.isOpen = !this.isOpen;

    // Load welcome/history on first open
    if (this.isOpen && !this.welcomeLoaded && !this.historyLoaded) {
      if (this.sessionId) {
        this.loadHistory();
      } else {
        this.loadWelcome();
      }
    }
  }

  sendMessage() {
    const text = this.inputValue.trim();
    if (!text) return;

    // push user msg
    this.messages.push({ text, from: 'user' });
    this.inputValue = '';
    this.isLoading = true;
    console.log('[Chatbot] sendMessage', {
      text,
      sessionId: this.sessionId,
      messagesReady: this.messagesReady,
      messagesLength: this.messages.length,
    });

    // call backend via query endpoint
    this.chatbotService
      .query({ message: text, language: this.language, sessionId: this.sessionId || undefined })
      .subscribe({
        next: (res: ChatQueryResponse) => {
          console.log('[Chatbot] query success', {
            sessionId: res.sessionId,
            message: res.message,
            messageLength: res.message?.length,
            offers: res.offers?.length,
            suggestions: res.suggestions?.length,
            stats: res.statistics,
          });
          console.log('[Chatbot] full response:', res);
          if (res.sessionId) {
            this.sessionId = res.sessionId;
            localStorage.setItem(SESSION_KEY, res.sessionId);
          }
          this.messages.push({
            text: res.message || 'No answer returned from server.',
            from: 'bot',
            offers: res.offers,
            suggestions: res.suggestions,
            stats: res.statistics,
          });
          this.messagesReady = true;
          console.log(
            '[Chatbot] messages array after push:',
            this.messages.length,
            'messagesReady:',
            this.messagesReady
          );
          this.isLoading = false;
        },
        error: (err) => {
          console.error('[Chatbot] query error', err);
          console.error('[Chatbot] error status:', err?.status);
          console.error('[Chatbot] error body:', err?.error);
          console.error('[Chatbot] error message:', err?.message);
          this.messages.push({
            text: 'Error contacting the server.',
            from: 'bot',
          });
          this.isLoading = false;
        },
      });
  }

  onInputKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  private loadHistory(): void {
    if (!this.sessionId || this.historyLoaded) return;

    console.log('[Chatbot] loadHistory start', this.sessionId);
    this.chatbotService.history(1, 50, this.sessionId).subscribe({
      next: (res: ChatHistoryResponse) => {
        console.log('[Chatbot] loadHistory success', {
          items: res.items?.length,
          pageNumber: res.pageNumber,
          pageSize: res.pageSize,
        });

        // Guard against missing or invalid items array
        if (!res.items || !Array.isArray(res.items)) {
          console.warn('[Chatbot] loadHistory: no items array, loading welcome instead');
          this.historyLoaded = true;
          this.loadWelcome();
          return;
        }

        const sorted = [...res.items].sort(
          (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );

        const historyMessages: ChatMessage[] = [];
        for (const item of sorted) {
          if (item.userMessage) historyMessages.push({ text: item.userMessage, from: 'user' });
          if (item.assistantMessage)
            historyMessages.push({ text: item.assistantMessage, from: 'bot' });
        }

        if (historyMessages.length) {
          this.messages = historyMessages;
          this.messagesReady = true;
        } else {
          // If history is empty, load welcome message
          console.log('[Chatbot] loadHistory: no messages in history, loading welcome');
          this.loadWelcome();
        }
        this.historyLoaded = true;
      },
      error: (err) => {
        console.error('[Chatbot] loadHistory error', err);
        this.historyLoaded = true;
        this.messagesReady = true;
      },
    });
  }

  private loadWelcome(): void {
    console.log('[Chatbot] loadWelcome start', {
      sessionId: this.sessionId,
      language: this.language,
    });
    this.chatbotService.welcome('ar', this.sessionId || undefined).subscribe({
      next: (res: ChatQueryResponse) => {
        console.log('[Chatbot] welcome success', {
          sessionId: res.sessionId,
          hasMessage: !!res.message,
          offers: res.offers?.length,
          suggestions: res.suggestions?.length,
        });
        if (res.sessionId) {
          this.sessionId = res.sessionId;
          localStorage.setItem(SESSION_KEY, res.sessionId);
        }
        if (res.message) {
          this.messages = [
            {
              text: res.message,
              from: 'bot',
              offers: res.offers,
              suggestions: res.suggestions,
              stats: res.statistics,
            },
          ];
        } else {
          // Fallback welcome if backend doesn't provide one
          this.messages = [
            {
              text: 'مرحباً! أنا هنا لمساعدتك في العثور على أفضل العروض في منطقتك. 🎉\n\nيمكنني مساعدتك في:\n• البحث عن عروض حسب الموقع (المدينة/المحافظة) 📍\n• العروض الرائجة مع مجتمعات نشطة 🔥\n• منتجات أو فئات معينة 🎯\n• توصيات مخصصة بناءً على اهتماماتك ✨\n\nاسألني أي سؤال عن عروضنا وسأساعدك في العثور على الأفضل!',
              from: 'bot',
            },
          ];
        }
        this.messagesReady = true;
        this.welcomeLoaded = true;
        console.log('[Chatbot] Welcome message set, messages length:', this.messages.length);
      },
      error: (err) => {
        console.error('[Chatbot] welcome error', err);
        // ignore welcome failure; keep default greeting
        this.messagesReady = true;
        this.welcomeLoaded = true;
      },
    });
  }
}
