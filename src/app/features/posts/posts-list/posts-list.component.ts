import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';

import { PostsService } from '../../../core/services/posts.service';
import { Post } from '../../../core/models/post.model';
import { PostModalComponent } from '../../../shared/components/post-modal/post-modal.component';

@Component({
  selector: 'app-posts-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, PostModalComponent],
  template: `
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-2xl font-bold">Posts</h2>

      <button
        class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        (click)="createNewPost()"
      >
        Novo Post
      </button>
    </div>

    <input
      type="text"
      class="w-full p-2 border rounded mb-4"
      placeholder="Buscar por título ou conteúdo..."
      [(ngModel)]="searchTerm"
      (ngModelChange)="applyFilters()"
    />

    <div *ngIf="(loading$ | async)"
      class="text-center py-6 text-blue-600 font-semibold">
      Carregando posts...
    </div>

    <div *ngIf="(error$ | async) as error" class="text-red-600 mb-4">
      {{ error }}
    </div>

    <table class="w-full border-collapse bg-white shadow rounded-lg overflow-hidden">
      <thead class="bg-gray-100">
        <tr>
          <th class="p-3 text-left cursor-pointer" (click)="sortBy('id')">ID</th>
          <th class="p-3 text-left cursor-pointer" (click)="sortBy('title')">Título</th>
          <th class="p-3 text-left cursor-pointer" (click)="sortBy('body')">Conteúdo</th>
          <th class="p-3 text-left">Ações</th>
        </tr>
      </thead>

      <tbody>
        <tr *ngFor="let post of paginatedPosts()"
          class="border-b hover:bg-gray-50">
          <td class="p-3">{{ post.id }}</td>
          <td class="p-3">{{ post.title }}</td>
          <td class="p-3">{{ post.body }}</td>

          <td class="p-3 space-x-2">
            <button
              class="px-2 py-1 text-sm bg-yellow-500 text-white rounded"
              (click)="edit(post)"
            >
              Editar
            </button>

            <button
              class="px-2 py-1 text-sm bg-red-600 text-white rounded"
              (click)="remove(post)"
            >
              Excluir
            </button>

            <button
              class="px-2 py-1 text-sm bg-blue-600 text-white rounded"
              [routerLink]="['/posts', post.id]"
            >
              Detalhes
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <div class="flex justify-between items-center mt-4">
      <button
        class="px-3 py-1 bg-gray-300 rounded"
        (click)="previousPage()"
        [disabled]="page === 1"
      >
        Anterior
      </button>

      <span>Página {{ page }} / {{ totalPages() }}</span>

      <button
        class="px-3 py-1 bg-gray-300 rounded"
        (click)="nextPage()"
        [disabled]="page >= totalPages()"
      >
        Próxima
      </button>
    </div>

    <!-- MODAL -->
    <app-post-modal
      *ngIf="showModal"
      [post]="editingPost"
      (saved)="savePost($event)"
      (closed)="closeModal()"
    ></app-post-modal>
  `
})
export class PostsListComponent implements OnInit {

  posts: Post[] = [];
  filteredPosts: Post[] = [];

  loading$!: Observable<boolean>;
  error$!: Observable<string | null>;

  searchTerm = '';

  page = 1;
  pageSize = 10;

  sortField: keyof Post = 'id';
  sortAsc = true;

  // Modal
  showModal = false;
  editingPost: Post | null = null;

  constructor(private postsService: PostsService) {}

  ngOnInit() {
    // aqui o postsService já está inicializado
    this.loading$ = this.postsService.loading$;
    this.error$ = this.postsService.error$;

    this.postsService.posts$.subscribe((posts) => {
      this.posts = posts;
      this.applyFilters();
    });

    this.postsService.loadPosts();
  }

  // ------------ MODAL ------------
  createNewPost() {
    this.editingPost = null;
    this.showModal = true;
  }

  edit(post: Post) {
    this.editingPost = post;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  savePost(data: Omit<Post, 'id'>) {
    if (this.editingPost) {
      // EDITAR
      this.postsService.updatePost(this.editingPost.id, data).subscribe({
        next: () => {
          this.showModal = false;
        },
        error: () => alert('Erro ao atualizar post.')
      });
    } else {
      // CRIAR
      this.postsService.createPost(data).subscribe({
        next: () => {
          this.showModal = false;
        },
        error: () => alert('Erro ao criar post.')
      });
    }
  }

  // ---------- FILTRO + BUSCA ----------
  applyFilters() {
    const term = this.searchTerm.toLowerCase();

    let result = [...this.posts];

    if (term) {
      result = result.filter(p =>
        p.title.toLowerCase().includes(term) ||
        p.body.toLowerCase().includes(term)
      );
    }

    result.sort((a, b) => {
      const A = a[this.sortField];
      const B = b[this.sortField];

      if (A < B) return this.sortAsc ? -1 : 1;
      if (A > B) return this.sortAsc ? 1 : -1;
      return 0;
    });

    this.filteredPosts = result;
    this.page = 1;
  }

  // ---------- ORDENAR ----------
  sortBy(field: keyof Post) {
    if (this.sortField === field) {
      this.sortAsc = !this.sortAsc;
    } else {
      this.sortField = field;
      this.sortAsc = true;
    }

    this.applyFilters();
  }

  // ---------- PAGINAÇÃO ----------
  totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredPosts.length / this.pageSize));
  }

  paginatedPosts(): Post[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filteredPosts.slice(start, start + this.pageSize);
  }

  nextPage() {
    if (this.page < this.totalPages()) {
      this.page++;
    }
  }

  previousPage() {
    if (this.page > 1) {
      this.page--;
    }
  }

  // ---------- DELETAR ----------
  remove(post: Post) {
    if (!confirm('Deseja excluir este post?')) return;

    this.postsService.deletePost(post.id).subscribe({
      error: () => alert('Erro ao excluir (rollback automático).'),
    });
  }
}
