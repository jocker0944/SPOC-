import { Directive, ElementRef, Input, OnInit, forwardRef, Renderer2, OnDestroy } from '@angular/core';
import { NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';

declare const Quill: any;

@Directive({
  selector: '[appQuillEditor]',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => QuillEditorDirective),
      multi: true
    }
  ]
})
export class QuillEditorDirective implements OnInit, OnDestroy, ControlValueAccessor {
  @Input() modules: any;
  @Input() placeholder: string = '';
  @Input() theme: string = 'snow';
  
  quill: any;
  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};
  private isDisabled: boolean = false;
  
  constructor(private elementRef: ElementRef, private renderer: Renderer2) { }

  ngOnInit(): void {
    // Attendre que Quill soit chargé par le CDN
    this.waitForQuill().then(() => this.initQuill());
  }

  private waitForQuill(retries = 0, maxRetries = 20): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof Quill !== 'undefined') {
        resolve();
        return;
      }

      if (retries >= maxRetries) {
        reject(new Error('Quill not loaded'));
        return;
      }

      setTimeout(() => {
        this.waitForQuill(retries + 1, maxRetries)
          .then(resolve)
          .catch(reject);
      }, 100);
    });
  }

  private initQuill(): void {
    const editorElement = this.elementRef.nativeElement;
    
    // Créer un conteneur pour l'éditeur
    const editorContainer = this.renderer.createElement('div');
    this.renderer.addClass(editorContainer, 'quill-editor-container');
    
    // Ajouter le conteneur au DOM
    this.renderer.appendChild(editorElement, editorContainer);
    
    // Initialiser Quill
    this.quill = new Quill(editorContainer, {
      modules: this.modules || {
        toolbar: [
          ['bold', 'italic', 'underline', 'strike'],
          ['blockquote', 'code-block'],
          [{ 'header': 1 }, { 'header': 2 }],
          [{ 'list': 'ordered'}, { 'list': 'bullet' }],
          [{ 'script': 'sub'}, { 'script': 'super' }],
          [{ 'indent': '-1'}, { 'indent': '+1' }],
          [{ 'direction': 'rtl' }],
          [{ 'size': ['small', false, 'large', 'huge'] }],
          [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
          [{ 'color': [] }, { 'background': [] }],
          [{ 'font': [] }],
          [{ 'align': [] }],
          ['clean'],
          ['link', 'image']
        ]
      },
      placeholder: this.placeholder,
      theme: this.theme
    });
    
    // Écouter les changements de contenu
    this.quill.on('text-change', () => {
      const html = editorContainer.querySelector('.ql-editor').innerHTML;
      this.onChange(html);
      this.onTouched();
    });
    
    // Gérer l'état désactivé si nécessaire
    if (this.isDisabled) {
      this.quill.disable();
    }
  }

  // Implémentation de ControlValueAccessor
  writeValue(value: string): void {
    if (this.quill) {
      if (value) {
        this.quill.clipboard.dangerouslyPasteHTML(value);
      } else {
        this.quill.setText('');
      }
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
    if (this.quill) {
      isDisabled ? this.quill.disable() : this.quill.enable();
    }
  }

  ngOnDestroy(): void {
    if (this.quill) {
      this.quill = null;
    }
  }
}
