import { Component, computed, DOCUMENT, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgcButton } from '@agentic-software/ng-components/button';
import { NgcThemeService } from '@agentic-software/ng-components/core';

import { APP_TITLE } from '../app.constants';

@Component({
  selector: 'tplprefix-header',
  imports: [NgcButton, RouterLink],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private readonly themeService = inject(NgcThemeService);
  // the mode `auto` follows the operating system; matchMedia is missing in the unit test environment
  private readonly prefersDark =
    inject(DOCUMENT).defaultView?.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;

  protected readonly title = APP_TITLE;
  protected readonly isDark = computed(() => {
    const mode = this.themeService.mode();
    return mode === 'dark' || (mode === 'auto' && this.prefersDark);
  });

  protected onToggleDarkMode(): void {
    this.themeService.setMode(this.isDark() ? 'light' : 'dark');
  }
}
