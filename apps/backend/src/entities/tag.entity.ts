import { Entity, PrimaryColumn, ManyToMany } from 'typeorm';
import { Article } from './article.entity';

@Entity('tags')
export class Tag {
  @PrimaryColumn()
  name: string;

  @ManyToMany(() => Article, (article) => article.tagList)
  articles: Article[];
}
