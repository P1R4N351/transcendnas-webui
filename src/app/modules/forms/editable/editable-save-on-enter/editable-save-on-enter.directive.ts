// AI-NOTICE:Schema-Version=0.1
// AI-NOTICE:Copyright-Holder=Transcend Spectrum Inc.
// AI-NOTICE:License=GPL-3.0-only
// AI-NOTICE:Project=genasis
// AI-NOTICE:Repository=https://github.com/pi0n00r/truenas-webui
import { Directive, HostListener, inject } from '@angular/core';
import { EditableComponent } from 'app/modules/forms/editable/editable.component';

@Directive({
  selector: '[editableSaveOnEnter]',
  standalone: true,
})
export class EditableSaveOnEnterDirective {
  private editable = inject(EditableComponent);


  @HostListener('keydown.enter', ['$event'])
  onEnter(event: KeyboardEvent): void {
    if (event.isComposing) {
      return;
    }

    event.stopPropagation();

    this.editable.tryToClose();
  }
}
