import { Component, DOCUMENT, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HlmButton } from '@spartan-ng/helm/button';

import { APP_TITLE } from '../app.constants';

@Component({
  selector: 'tplprefix-header',
  imports: [HlmButton, RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private readonly root = inject(DOCUMENT).documentElement;

  protected readonly title = APP_TITLE;
  protected readonly isDark = signal(this.root.classList.contains('dark'));

  protected onToggleDarkMode(): void {
    this.isDark.update((isDark) => !isDark);
    // the theme of `src/styles.scss` keys its dark tokens off this class
    this.root.classList.toggle('dark', this.isDark());
  }
}
