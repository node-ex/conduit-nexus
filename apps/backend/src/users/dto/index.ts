import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class CreateUserData {
  @IsString()
  @IsNotEmpty()
  username: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}

export class CreateUserDto {
  @ValidateNested()
  @Type(() => CreateUserData)
  user: CreateUserData;
}

class LoginUserData {
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}

export class LoginUserDto {
  @ValidateNested()
  @Type(() => LoginUserData)
  user: LoginUserData;
}

class UpdateUserData {
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  username?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsString()
  image?: string;
}

export class UpdateUserDto {
  @ValidateNested()
  @Type(() => UpdateUserData)
  user: UpdateUserData;
}
