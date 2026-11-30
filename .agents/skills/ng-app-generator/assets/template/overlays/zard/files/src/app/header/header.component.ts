import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ZardButtonComponent } from '@/shared/components/button';
import { EDarkModes, ZardDarkMode } from '@/shared/services/dark-mode';

import { APP_TITLE } from '../app.constants';

@Component({
  selector: 'tplprefix-header',
  imports: [RouterLink, ZardButtonComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private readonly darkMode = inject(ZardDarkMode);

  protected readonly title = APP_TITLE;
  protected readonly isDark = computed(() => this.darkMode.themeMode() === EDarkModes.DARK);

  protected onToggleDarkMode(): void {
    this.darkMode.toggleTheme();
  }
}
