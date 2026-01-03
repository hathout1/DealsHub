import { Component } from '@angular/core';
import { MyHubComponent } from '../my-hub/component';

@Component({
  standalone: true,
  selector: 'dh-my-hubs',
  imports: [MyHubComponent],
  template: `<dh-my-hub />`,
})
export class MyHubsComponent {}
