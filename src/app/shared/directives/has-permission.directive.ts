import { Directive, input, inject, TemplateRef, ViewContainerRef, effect, OnInit } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';

@Directive({
  selector: '[appHasPermission]',
})
export class HasPermissionDirective implements OnInit {
  appHasPermission = input.required<string>();
  appHasPermissionElse = input<TemplateRef<unknown> | null>(null);

  private authService = inject(AuthService);
  private templateRef = inject(TemplateRef);
  private viewContainer = inject(ViewContainerRef);

  private lastState: boolean | null = null;

  ngOnInit(): void {
    effect(() => {
      const has = this.authService.hasPermission(this.appHasPermission());
      if (has !== this.lastState) {
        this.lastState = has;
        this.viewContainer.clear();
        if (has) {
          this.viewContainer.createEmbeddedView(this.templateRef);
        } else if (this.appHasPermissionElse()) {
          this.viewContainer.createEmbeddedView(this.appHasPermissionElse()!);
        }
      }
    });
  }
}
