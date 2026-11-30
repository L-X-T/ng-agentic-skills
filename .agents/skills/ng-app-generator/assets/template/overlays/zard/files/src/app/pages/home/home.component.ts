import { Component, signal } from '@angular/core';

import { ZardButtonComponent } from '@/shared/components/button';
import { ZardCardImports } from '@/shared/components/card';

import { APP_TITLE } from '../../app.constants';

@Component({
  selector: 'tplprefix-home',
  imports: [ZardButtonComponent, ZardCardImports],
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
