import { Component, signal } from '@angular/core';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';

import { APP_TITLE } from '../../app.constants';

@Component({
  selector: 'tplprefix-home',
  imports: [HlmButton, HlmCardImports],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  protected readonly title = APP_TITLE;
  protected readonly count = signal(0);

  protected onCountUp(): void {
    this.count.update((count) => count + 1);
  }
}
