import { Injectable, UnauthorizedException, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities';
import { AuthService } from '../auth/auth.service';
import { CreateUserDto, LoginUserDto, UpdateUserDto } from './dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly authService: AuthService,
  ) {}

  async register(createUserDto: CreateUserDto): Promise<{ user: UserResponse }> {
    const { username, email, password } = createUserDto.user;

    const existingUser = await this.userRepository.findOne({
      where: [{ username }, { email }],
    });

    if (existingUser) {
      const errors: Record<string, string[]> = {};
      if (existingUser.username === username) {
        errors['username'] = ['has already been taken'];
      }
      if (existingUser.email === email) {
        errors['email'] = ['has already been taken'];
      }
      throw new UnprocessableEntityException({ errors });
    }

    const hashedPassword = await this.authService.hashPassword(password);

    const user = this.userRepository.create({
      username,
      email,
      password: hashedPassword,
    });

    await this.userRepository.save(user);

    return {
      user: this.buildUserResponse(user, this.authService.generateToken(user)),
    };
  }

  async login(loginUserDto: LoginUserDto): Promise<{ user: UserResponse }> {
    const { email, password } = loginUserDto.user;

    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      throw new UnprocessableEntityException({
        errors: { 'email or password': ['is invalid'] },
      });
    }

    const isPasswordValid = await this.authService.comparePasswords(password, user.password);

    if (!isPasswordValid) {
      throw new UnprocessableEntityException({
        errors: { 'email or password': ['is invalid'] },
      });
    }

    return {
      user: this.buildUserResponse(user, this.authService.generateToken(user)),
    };
  }

  async getCurrentUser(user: User): Promise<{ user: UserResponse }> {
    return {
      user: this.buildUserResponse(user, this.authService.generateToken(user)),
    };
  }

  async updateUser(user: User, updateUserDto: UpdateUserDto): Promise<{ user: UserResponse }> {
    const { email, username, password, bio, image } = updateUserDto.user;

    if (email && email !== user.email) {
      const existing = await this.userRepository.findOne({ where: { email } });
      if (existing) {
        throw new UnprocessableEntityException({
          errors: { email: ['has already been taken'] },
        });
      }
      user.email = email;
    }

    if (username && username !== user.username) {
      const existing = await this.userRepository.findOne({ where: { username } });
      if (existing) {
        throw new UnprocessableEntityException({
          errors: { username: ['has already been taken'] },
        });
      }
      user.username = username;
    }

    if (password) {
      user.password = await this.authService.hashPassword(password);
    }

    if (bio !== undefined) {
      user.bio = bio;
    }

    if (image !== undefined) {
      user.image = image;
    }

    await this.userRepository.save(user);

    return {
      user: this.buildUserResponse(user, this.authService.generateToken(user)),
    };
  }

  private buildUserResponse(user: User, token: string): UserResponse {
    return {
      email: user.email,
      token,
      username: user.username,
      bio: user.bio || '',
      image: user.image || null,
    };
  }
}

interface UserResponse {
  email: string;
  token: string;
  username: string;
  bio: string;
  image: string | null;
}
