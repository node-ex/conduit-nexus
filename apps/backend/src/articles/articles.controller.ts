import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ArticlesService } from './articles.service';
import { CreateArticleDto, UpdateArticleDto } from './dto';
import { JwtAuthGuard, OptionalJwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../entities';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  async listArticles(
    @Query('tag') tag: string,
    @Query('author') author: string,
    @Query('favorited') favorited: string,
    @Query('limit') limit: string,
    @Query('offset') offset: string,
    @CurrentUser() currentUser: User | null,
  ) {
    return this.articlesService.listArticles(
      {
        tag,
        author,
        favorited,
        limit: limit ? parseInt(limit, 10) : undefined,
        offset: offset ? parseInt(offset, 10) : undefined,
      },
      currentUser,
    );
  }

  @Get('feed')
  @UseGuards(JwtAuthGuard)
  async getFeed(
    @Query('limit') limit: string,
    @Query('offset') offset: string,
    @CurrentUser() currentUser: User,
  ) {
    return this.articlesService.getFeed(
      {
        limit: limit ? parseInt(limit, 10) : undefined,
        offset: offset ? parseInt(offset, 10) : undefined,
      },
      currentUser,
    );
  }

  @Get(':slug')
  @UseGuards(OptionalJwtAuthGuard)
  async getArticle(@Param('slug') slug: string, @CurrentUser() currentUser: User | null) {
    return this.articlesService.getArticle(slug, currentUser);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async createArticle(
    @Body() createArticleDto: CreateArticleDto,
    @CurrentUser() currentUser: User,
  ) {
    return this.articlesService.createArticle(createArticleDto, currentUser);
  }

  @Put(':slug')
  @UseGuards(JwtAuthGuard)
  async updateArticle(
    @Param('slug') slug: string,
    @Body() updateArticleDto: UpdateArticleDto,
    @CurrentUser() currentUser: User,
  ) {
    return this.articlesService.updateArticle(slug, updateArticleDto, currentUser);
  }

  @Delete(':slug')
  @UseGuards(JwtAuthGuard)
  async deleteArticle(@Param('slug') slug: string, @CurrentUser() currentUser: User) {
    await this.articlesService.deleteArticle(slug, currentUser);
    return {};
  }

  @Post(':slug/favorite')
  @UseGuards(JwtAuthGuard)
  async favoriteArticle(@Param('slug') slug: string, @CurrentUser() currentUser: User) {
    return this.articlesService.favoriteArticle(slug, currentUser);
  }

  @Delete(':slug/favorite')
  @UseGuards(JwtAuthGuard)
  async unfavoriteArticle(@Param('slug') slug: string, @CurrentUser() currentUser: User) {
    return this.articlesService.unfavoriteArticle(slug, currentUser);
  }
}
