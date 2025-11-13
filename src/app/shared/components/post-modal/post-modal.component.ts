import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Post } from '../../../core/models/post.model';

@Component({
  selector: 'app-post-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div class="bg-white rounded shadow-lg w-96 p-6 relative">

        <h2 class="text-xl font-bold mb-4">
          {{ post ? 'Editar Post' : 'Novo Post' }}
        </h2>

        <label class="block font-semibold mb-1">Título</label>
        <input
          class="border p-2 w-full mb-3"
          [(ngModel)]="form.title"
          placeholder="Título"
        />

        <label class="block font-semibold mb-1">Conteúdo</label>
        <textarea
          class="border p-2 w-full mb-3"
          rows="4"
          [(ngModel)]="form.body"
          placeholder="Conteúdo..."
        ></textarea>

        <div class="flex justify-end space-x-2 mt-4">
          <button
            class="px-4 py-2 bg-gray-400 text-white rounded"
            (click)="close()"
          >
            Cancelar
          </button>

          <button
            class="px-4 py-2 bg-blue-600 text-white rounded"
            (click)="submit()"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  `
})
export class PostModalComponent {

  @Input() post: Post | null = null;
  @Output() saved = new EventEmitter<Omit<Post, 'id'>>();
  @Output() closed = new EventEmitter<void>();

  form = {
    title: '',
    body: ''
  };

  ngOnInit() {
    if (this.post) {
      this.form.title = this.post.title;
      this.form.body = this.post.body;
    }
  }

  submit() {
    if (!this.form.title || !this.form.body) {
      alert("Preencha todos os campos.");
      return;
    }

    this.saved.emit({
      title: this.form.title,
      body: this.form.body,
      userId: 1
    });
  }

  close() {
    this.closed.emit();
  }
}
