import { Component, signal } from '@angular/core';
import { NgcButton } from '@agentic-software/ng-components/button';
import {
  NgcCard,
  NgcCardContent,
  NgcCardDescription,
  NgcCardFooter,
  NgcCardHeader,
  NgcCardTitle,
} from '@agentic-software/ng-components/card';

import { APP_TITLE } from '../../app.constants';

@Component({
  selector: 'tplprefix-home',
  imports: [NgcButton, NgcCard, NgcCardContent, NgcCardDescription, NgcCardFooter, NgcCardHeader, NgcCardTitle],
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
