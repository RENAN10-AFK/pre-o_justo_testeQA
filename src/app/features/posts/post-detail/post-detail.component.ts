import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { PostsService } from '../../../core/services/posts.service';
import { Post, Comment } from '../../../core/models/post.model';

@Component({
  selector: 'app-post-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="p-4">
      <button class="px-4 py-2 bg-gray-300 rounded mb-4"
        routerLink="/posts">
        ← Voltar
      </button>

      <div *ngIf="loadingPost" class="text-blue-600">Carregando post...</div>
      <div *ngIf="postError" class="text-red-600">{{ postError }}</div>

      <div *ngIf="post" class="mb-6">
        <h2 class="text-3xl font-bold">{{ post.title }}</h2>
        <p class="text-gray-700 mt-2">{{ post.body }}</p>
      </div>

      <!-- Comentários -->
      <h3 class="text-2xl font-semibold mt-6 mb-2">Comentários</h3>

      <div *ngIf="loadingComments" class="text-blue-600">Carregando comentários...</div>
      <div *ngIf="commentsError" class="text-red-600">{{ commentsError }}</div>

      <div *ngFor="let c of comments" class="border p-3 rounded mb-3">

        <!-- Comentário normal -->
        <div *ngIf="editingComment?.id !== c.id">
          <p class="font-bold">{{ c.name }}</p>
          <p class="text-sm text-gray-600">{{ c.email }}</p>
          <p class="mt-1">{{ c.body }}</p>

          <button class="px-2 py-1 text-sm bg-yellow-500 text-white rounded mt-2"
            (click)="startEdit(c)">
            Editar
          </button>
          <button class="px-2 py-1 text-sm bg-red-600 text-white rounded mt-2"
            (click)="deleteComment(c)">
            Excluir
          </button>
        </div>

        <!-- Modo edição -->
        <div *ngIf="editingComment?.id === c.id">
          <input class="border p-2 w-full mb-2"
            placeholder="Nome"
            [(ngModel)]="editingComment!.name">

          <input class="border p-2 w-full mb-2"
            placeholder="Email"
            [(ngModel)]="editingComment!.email">

          <textarea class="border p-2 w-full mb-2"
            rows="3"
            placeholder="Comentário"
            [(ngModel)]="editingComment!.body"></textarea>

          <button class="px-3 py-1 bg-green-600 text-white rounded mr-2"
            (click)="updateComment()">
            Salvar
          </button>

          <button class="px-3 py-1 bg-gray-500 text-white rounded"
            (click)="cancelEdit()">
            Cancelar
          </button>
        </div>

      </div>

      <!-- Adicionar comentário -->
      <h3 class="text-xl font-bold mt-5 mb-3">Adicionar Comentário</h3>

      <input class="border p-2 w-full mb-2"
        placeholder="Seu nome"
        [(ngModel)]="newComment.name">

      <input class="border p-2 w-full mb-2"
        placeholder="Seu email"
        [(ngModel)]="newComment.email">

      <textarea class="border p-2 w-full mb-2"
        rows="3"
        placeholder="Digite seu comentário..."
        [(ngModel)]="newComment.body"></textarea>

      <button class="px-4 py-2 bg-blue-600 text-white rounded"
        (click)="submitComment()">
        Enviar Comentário
      </button>
    </div>
  `,
})
export class PostDetailComponent implements OnInit {

  post?: Post;
  comments: Comment[] = [];

  loadingPost = true;
  postError: string | null = null;

  loadingComments = true;
  commentsError: string | null = null;

  newComment = {
    name: '',
    email: '',
    body: ''
  };

  editingComment: Comment | null = null;

  constructor(
    private route: ActivatedRoute,
    private postsService: PostsService
  ) {}

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadPost(id);
    this.loadComments(id);
  }

  loadPost(id: number) {
    this.postsService.getPostById(id).subscribe({
      next: (post) => {
        this.post = post;
        this.loadingPost = false;
      },
      error: () => {
        this.postError = "Erro ao carregar post.";
        this.loadingPost = false;
      }
    });
  }

  loadComments(postId: number) {
    this.postsService.getComments(postId).subscribe({
      next: (comments) => {
        this.comments = comments;
        this.loadingComments = false;
      },
      error: () => {
        this.commentsError = "Erro ao carregar comentários.";
        this.loadingComments = false;
      }
    });
  }

  submitComment() {
    if (!this.post) return;

    const commentData = {
      name: this.newComment.name,
      email: this.newComment.email,
      body: this.newComment.body
    };

    this.postsService.addComment(this.post.id, commentData).subscribe({
      next: (comment) => {
        this.comments.push(comment);
        this.newComment = { name: '', email: '', body: '' };
      },
      error: () => alert("Erro ao adicionar comentário.")
    });
  }

  startEdit(c: Comment) {
    this.editingComment = { ...c };
  }

  updateComment() {
    if (!this.post || !this.editingComment) return;

    this.postsService
      .updateComment(this.post.id, this.editingComment.id, this.editingComment)
      .subscribe({
        next: () => {
          const index = this.comments.findIndex(c => c.id === this.editingComment!.id);
          this.comments[index] = { ...this.editingComment! };
          this.editingComment = null;
        },
        error: () => alert("Erro ao atualizar comentário.")
      });
  }

  cancelEdit() {
    this.editingComment = null;
  }

  deleteComment(c: Comment) {
    if (!this.post) return;
    if (!confirm("Deseja excluir este comentário?")) return;

    this.postsService.deleteComment(this.post.id, c.id).subscribe({
      next: () => {
        this.comments = this.comments.filter(x => x.id !== c.id);
      },
      error: () => alert("Erro ao excluir comentário.")
    });
  }
}
