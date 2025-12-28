import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article, Comment, User } from '../entities';
import { CreateCommentDto } from './dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private readonly commentRepository: Repository<Comment>,
    @InjectRepository(Article)
    private readonly articleRepository: Repository<Article>,
  ) {}

  async getComments(slug: string): Promise<{ comments: CommentResponse[] }> {
    const article = await this.articleRepository.findOne({ where: { slug } });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const comments = await this.commentRepository.find({
      where: { articleId: article.id },
      relations: ['author'],
      order: { createdAt: 'DESC' },
    });

    return {
      comments: comments.map((comment) => this.buildCommentResponse(comment)),
    };
  }

  async addComment(
    slug: string,
    createCommentDto: CreateCommentDto,
    currentUser: User,
  ): Promise<{ comment: CommentResponse }> {
    const article = await this.articleRepository.findOne({ where: { slug } });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const comment = this.commentRepository.create({
      body: createCommentDto.comment.body,
      author: currentUser,
      authorId: currentUser.id,
      article,
      articleId: article.id,
    });

    await this.commentRepository.save(comment);

    return {
      comment: this.buildCommentResponse(comment),
    };
  }

  async deleteComment(slug: string, commentId: number, currentUser: User): Promise<void> {
    const article = await this.articleRepository.findOne({ where: { slug } });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const comment = await this.commentRepository.findOne({
      where: { id: commentId, articleId: article.id },
      relations: ['author'],
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.authorId !== currentUser.id) {
      throw new ForbiddenException('You are not the author of this comment');
    }

    await this.commentRepository.remove(comment);
  }

  private buildCommentResponse(comment: Comment): CommentResponse {
    return {
      id: comment.id,
      body: comment.body,
      createdAt: comment.createdAt.toISOString(),
      updatedAt: comment.updatedAt.toISOString(),
      author: {
        username: comment.author.username,
        bio: comment.author.bio || '',
        image: comment.author.image || null,
        following: false,
      },
    };
  }
}

interface CommentResponse {
  id: number;
  body: string;
  createdAt: string;
  updatedAt: string;
  author: {
    username: string;
    bio: string;
    image: string | null;
    following: boolean;
  };
}
