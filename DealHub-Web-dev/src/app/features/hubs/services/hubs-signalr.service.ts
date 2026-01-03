import { Injectable } from '@angular/core';
import { SignalRService } from '../../../core/services/signalr.service';

@Injectable({ providedIn: 'root' })
export class HubsSignalRService {
  private readonly url = '/hubs/dealhub';

  constructor(private hub: SignalRService) {}

  async connect() {
    await this.hub.start(this.url);
  }

  onMessage(handler: (payload: any) => void) {
    this.hub.on('message', handler);
  }

  offMessage() {
    this.hub.off('message');
  }

  async join(hubId: string) {
    await this.hub.invoke('JoinHub', hubId);
  }

  async send(hubId: string, content: string) {
    await this.hub.invoke('SendMessage', hubId, content);
  }
}
