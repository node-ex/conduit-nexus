import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import slugify from 'slugify';
import { Article, Tag, User } from '../entities';
import { CreateArticleDto, UpdateArticleDto } from './dto';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectRepository(Article)
    private readonly articleRepository: Repository<Article>,
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async listArticles(
    query: {
      tag?: string;
      author?: string;
      favorited?: string;
      limit?: number;
      offset?: number;
    },
    currentUser: User | null,
  ): Promise<{ articles: ArticleResponse[]; articlesCount: number }> {
    const qb = this.articleRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.tagList', 'tags')
      .leftJoinAndSelect('article.favoritedBy', 'favoritedBy')
      .orderBy('article.createdAt', 'DESC');

    if (query.tag) {
      qb.andWhere('tags.name = :tag', { tag: query.tag });
    }

    if (query.author) {
      qb.andWhere('author.username = :author', { author: query.author });
    }

    if (query.favorited) {
      qb.andWhere('favoritedBy.username = :favorited', { favorited: query.favorited });
    }

    const articlesCount = await qb.getCount();

    qb.limit(query.limit || 20);
    qb.offset(query.offset || 0);

    const articles = await qb.getMany();

    return {
      articles: articles.map((article) => this.buildArticleResponse(article, currentUser)),
      articlesCount,
    };
  }

  async getFeed(
    query: { limit?: number; offset?: number },
    currentUser: User,
  ): Promise<{ articles: ArticleResponse[]; articlesCount: number }> {
    const user = await this.userRepository.findOne({
      where: { id: currentUser.id },
      relations: ['following'],
    });

    if (!user || user.following.length === 0) {
      return { articles: [], articlesCount: 0 };
    }

    const followingIds = user.following.map((f) => f.id);

    const qb = this.articleRepository
      .createQueryBuilder('article')
      .leftJoinAndSelect('article.author', 'author')
      .leftJoinAndSelect('article.tagList', 'tags')
      .leftJoinAndSelect('article.favoritedBy', 'favoritedBy')
      .where('author.id IN (:...followingIds)', { followingIds })
      .orderBy('article.createdAt', 'DESC');

    const articlesCount = await qb.getCount();

    qb.limit(query.limit || 20);
    qb.offset(query.offset || 0);

    const articles = await qb.getMany();

    return {
      articles: articles.map((article) => this.buildArticleResponse(article, currentUser)),
      articlesCount,
    };
  }

  async getArticle(slug: string, currentUser: User | null): Promise<{ article: ArticleResponse }> {
    const article = await this.articleRepository.findOne({
      where: { slug },
      relations: ['author', 'tagList', 'favoritedBy'],
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    return {
      article: this.buildArticleResponse(article, currentUser),
    };
  }

  async createArticle(
    createArticleDto: CreateArticleDto,
    currentUser: User,
  ): Promise<{ article: ArticleResponse }> {
    const { title, description, body, tagList } = createArticleDto.article;

    let slug = slugify(title, { lower: true, strict: true });
    const existingSlug = await this.articleRepository.findOne({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now()}`;
    }

    const article = this.articleRepository.create({
      slug,
      title,
      description,
      body,
      author: currentUser,
      authorId: currentUser.id,
    });

    if (tagList && tagList.length > 0) {
      const tags: Tag[] = [];
      for (const tagName of tagList) {
        let tag = await this.tagRepository.findOne({ where: { name: tagName } });
        if (!tag) {
          tag = this.tagRepository.create({ name: tagName });
          await this.tagRepository.save(tag);
        }
        tags.push(tag);
      }
      article.tagList = tags;
    }

    await this.articleRepository.save(article);

    return {
      article: this.buildArticleResponse(article, currentUser),
    };
  }

  async updateArticle(
    slug: string,
    updateArticleDto: UpdateArticleDto,
    currentUser: User,
  ): Promise<{ article: ArticleResponse }> {
    const article = await this.articleRepository.findOne({
      where: { slug },
      relations: ['author', 'tagList', 'favoritedBy'],
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    if (article.authorId !== currentUser.id) {
      throw new ForbiddenException('You are not the author of this article');
    }

    const { title, description, body } = updateArticleDto.article;

    if (title && title !== article.title) {
      article.title = title;
      article.slug = slugify(title, { lower: true, strict: true });
      const existingSlug = await this.articleRepository.findOne({
        where: { slug: article.slug },
      });
      if (existingSlug && existingSlug.id !== article.id) {
        article.slug = `${article.slug}-${Date.now()}`;
      }
    }

    if (description) {
      article.description = description;
    }

    if (body) {
      article.body = body;
    }

    await this.articleRepository.save(article);

    return {
      article: this.buildArticleResponse(article, currentUser),
    };
  }

  async deleteArticle(slug: string, currentUser: User): Promise<void> {
    const article = await this.articleRepository.findOne({
      where: { slug },
      relations: ['author'],
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    if (article.authorId !== currentUser.id) {
      throw new ForbiddenException('You are not the author of this article');
    }

    await this.articleRepository.remove(article);
  }

  async favoriteArticle(slug: string, currentUser: User): Promise<{ article: ArticleResponse }> {
    const article = await this.articleRepository.findOne({
      where: { slug },
      relations: ['author', 'tagList', 'favoritedBy'],
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    const isFavorited = article.favoritedBy.some((user) => user.id === currentUser.id);

    if (!isFavorited) {
      article.favoritedBy.push(currentUser);
      await this.articleRepository.save(article);
    }

    return {
      article: this.buildArticleResponse(article, currentUser),
    };
  }

  async unfavoriteArticle(slug: string, currentUser: User): Promise<{ article: ArticleResponse }> {
    const article = await this.articleRepository.findOne({
      where: { slug },
      relations: ['author', 'tagList', 'favoritedBy'],
    });

    if (!article) {
      throw new NotFoundException('Article not found');
    }

    article.favoritedBy = article.favoritedBy.filter((user) => user.id !== currentUser.id);
    await this.articleRepository.save(article);

    return {
      article: this.buildArticleResponse(article, currentUser),
    };
  }

  private buildArticleResponse(article: Article, currentUser: User | null): ArticleResponse {
    const favorited = currentUser
      ? article.favoritedBy?.some((user) => user.id === currentUser.id) || false
      : false;

    return {
      slug: article.slug,
      title: article.title,
      description: article.description,
      body: article.body,
      tagList: article.tagList?.map((tag) => tag.name) || [],
      createdAt: article.createdAt.toISOString(),
      updatedAt: article.updatedAt.toISOString(),
      favorited,
      favoritesCount: article.favoritedBy?.length || 0,
      author: {
        username: article.author.username,
        bio: article.author.bio || '',
        image: article.author.image || null,
        following: false,
      },
    };
  }
}

interface ArticleResponse {
  slug: string;
  title: string;
  description: string;
  body: string;
  tagList: string[];
  createdAt: string;
  updatedAt: string;
  favorited: boolean;
  favoritesCount: number;
  author: {
    username: string;
    bio: string;
    image: string | null;
    following: boolean;
  };
}
