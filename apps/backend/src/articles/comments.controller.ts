import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../entities';

@Controller('articles/:slug/comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  async getComments(@Param('slug') slug: string) {
    return this.commentsService.getComments(slug);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async addComment(
    @Param('slug') slug: string,
    @Body() createCommentDto: CreateCommentDto,
    @CurrentUser() currentUser: User,
  ) {
    return this.commentsService.addComment(slug, createCommentDto, currentUser);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteComment(
    @Param('slug') slug: string,
    @Param('id') id: string,
    @CurrentUser() currentUser: User,
  ) {
    await this.commentsService.deleteComment(slug, parseInt(id, 10), currentUser);
    return {};
  }
}
