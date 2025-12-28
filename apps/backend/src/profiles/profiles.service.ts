import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities';

@Injectable()
export class ProfilesService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async getProfile(username: string, currentUser: User | null): Promise<{ profile: ProfileResponse }> {
    const user = await this.userRepository.findOne({
      where: { username },
      relations: ['followers'],
    });

    if (!user) {
      throw new NotFoundException('Profile not found');
    }

    const following = currentUser
      ? user.followers.some((follower) => follower.id === currentUser.id)
      : false;

    return {
      profile: this.buildProfileResponse(user, following),
    };
  }

  async followUser(username: string, currentUser: User): Promise<{ profile: ProfileResponse }> {
    const userToFollow = await this.userRepository.findOne({
      where: { username },
      relations: ['followers'],
    });

    if (!userToFollow) {
      throw new NotFoundException('Profile not found');
    }

    const isAlreadyFollowing = userToFollow.followers.some(
      (follower) => follower.id === currentUser.id,
    );

    if (!isAlreadyFollowing) {
      userToFollow.followers.push(currentUser);
      await this.userRepository.save(userToFollow);
    }

    return {
      profile: this.buildProfileResponse(userToFollow, true),
    };
  }

  async unfollowUser(username: string, currentUser: User): Promise<{ profile: ProfileResponse }> {
    const userToUnfollow = await this.userRepository.findOne({
      where: { username },
      relations: ['followers'],
    });

    if (!userToUnfollow) {
      throw new NotFoundException('Profile not found');
    }

    userToUnfollow.followers = userToUnfollow.followers.filter(
      (follower) => follower.id !== currentUser.id,
    );
    await this.userRepository.save(userToUnfollow);

    return {
      profile: this.buildProfileResponse(userToUnfollow, false),
    };
  }

  private buildProfileResponse(user: User, following: boolean): ProfileResponse {
    return {
      username: user.username,
      bio: user.bio || '',
      image: user.image || null,
      following,
    };
  }
}

interface ProfileResponse {
  username: string;
  bio: string;
  image: string | null;
  following: boolean;
}
