import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  BehaviorSubject,
  Observable,
  catchError,
  map,
  of,
  tap,
  throwError
} from 'rxjs';
import { Post, Comment } from '../models/post.model';

@Injectable({ providedIn: 'root' })
export class PostsService {

  private postsSubject = new BehaviorSubject<Post[]>([]);
  posts$ = this.postsSubject.asObservable();

  // Estados de loading e erro
  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  private errorSubject = new BehaviorSubject<string | null>(null);
  error$ = this.errorSubject.asObservable();

  private commentsCache = new Map<number, Comment[]>();

  constructor(private http: HttpClient) {}

  loadPosts(): void {
    if (this.postsSubject.value.length > 0) return;

    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    this.http.get<Post[]>('/posts').pipe(
      tap(posts => this.postsSubject.next(posts)),
      catchError(err => {
        this.errorSubject.next('Erro ao carregar posts.');
        return throwError(() => err);
      }),
      tap(() => this.loadingSubject.next(false))
    ).subscribe();
  }

  getPostById(id: number): Observable<Post | undefined> {
    if (this.postsSubject.value.length === 0) {
      return this.http.get<Post>(`/posts/${id}`).pipe(
        tap(post => {
          const current = this.postsSubject.value;
          this.postsSubject.next([...current, post]);
        }),
        map(post => post),
        catchError(() => of(undefined))
      );
    }

    return this.posts$.pipe(
      map(posts => posts.find(p => p.id === id))
    );
  }

  createPost(data: Omit<Post, 'id'>): Observable<Post> {
    const current = this.postsSubject.value;
    const tempId = Math.max(...current.map(p => p.id), 0) + 1000;

    const optimistic: Post = { ...data, id: tempId };
    this.postsSubject.next([optimistic, ...current]);

    return this.http.post<Post>('/posts', data).pipe(
      tap(real => {
        const updated = [real, ...current];
        this.postsSubject.next(updated);
      }),
      catchError(err => {
        this.postsSubject.next(current);
        return throwError(() => err);
      })
    );
  }

  updatePost(id: number, changes: Partial<Post>): Observable<Post> {
    const current = this.postsSubject.value;
    const previous = [...current];

    const updated = current.map(p =>
      p.id === id ? { ...p, ...changes } : p
    );
    this.postsSubject.next(updated);

    return this.http.patch<Post>(`/posts/${id}`, changes).pipe(
      catchError(err => {
        this.postsSubject.next(previous);
        return throwError(() => err);
      })
    );
  }

  deletePost(id: number): Observable<void> {
    const current = this.postsSubject.value;
    const previous = [...current];

    const filtered = current.filter(p => p.id !== id);
    this.postsSubject.next(filtered);

    return this.http.delete<void>(`/posts/${id}`).pipe(
      catchError(err => {
        this.postsSubject.next(previous);
        return throwError(() => err);
      })
    );
  }

  getComments(postId: number): Observable<Comment[]> {
    const cached = this.commentsCache.get(postId);
    if (cached) {
      return of(cached);
    }

    return this.http.get<Comment[]>(`/posts/${postId}/comments`).pipe(
      tap(comments => this.commentsCache.set(postId, comments))
    );
  }

  addComment(postId: number, data: Omit<Comment, 'id' | 'postId'>): Observable<Comment> {
    const current = this.commentsCache.get(postId) || [];
    const tempId = Math.max(...current.map(c => c.id), 0) + 1000;

    const optimistic: Comment = { ...data, id: tempId, postId };
    this.commentsCache.set(postId, [...current, optimistic]);

    return this.http.post<Comment>(`/posts/${postId}/comments`, { ...data, postId }).pipe(
      tap(real => {
        const updated = [...current, real];
        this.commentsCache.set(postId, updated);
      }),
      catchError(err => {
        this.commentsCache.set(postId, current);
        return throwError(() => err);
      })
    );
  }

  updateComment(postId: number, commentId: number, changes: Partial<Comment>): Observable<Comment> {
    const current = this.commentsCache.get(postId) || [];
    const previous = [...current];

    const updated = current.map(c =>
      c.id === commentId ? { ...c, ...changes } : c
    );
    this.commentsCache.set(postId, updated);

    return this.http.patch<Comment>(`/comments/${commentId}`, changes).pipe(
      catchError(err => {
        this.commentsCache.set(postId, previous);
        return throwError(() => err);
      })
    );
  }

  deleteComment(postId: number, commentId: number): Observable<void> {
    const current = this.commentsCache.get(postId) || [];
    const previous = [...current];

    const filtered = current.filter(c => c.id !== commentId);
    this.commentsCache.set(postId, filtered);

    return this.http.delete<void>(`/comments/${commentId}`).pipe(
      catchError(err => {
        this.commentsCache.set(postId, previous);
        return throwError(() => err);
      })
    );
  }
}
