import { IsNotEmpty, IsOptional, IsString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class CreateArticleData {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsString()
  @IsNotEmpty()
  body: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagList?: string[];
}

export class CreateArticleDto {
  @ValidateNested()
  @Type(() => CreateArticleData)
  article: CreateArticleData;
}

class UpdateArticleData {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  body?: string;
}

export class UpdateArticleDto {
  @ValidateNested()
  @Type(() => UpdateArticleData)
  article: UpdateArticleData;
}

class CreateCommentData {
  @IsString()
  @IsNotEmpty()
  body: string;
}

export class CreateCommentDto {
  @ValidateNested()
  @Type(() => CreateCommentData)
  comment: CreateCommentData;
}
