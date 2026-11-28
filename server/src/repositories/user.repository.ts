import { FilterQuery } from 'mongoose';
import { IUser, UserModel } from '../models/User.model';
import { escapeRegex } from '../utils/escapeRegex';

export class UserRepository {
  async findById(id: string, includePassword = false): Promise<IUser | null> {
    const query = UserModel.findById(id);
    if (includePassword) query.select('+password');
    return query.exec();
  }

  async findByEmail(email: string, includePassword = false): Promise<IUser | null> {
    const query = UserModel.findOne({ email: email.toLowerCase() });
    if (includePassword) query.select('+password');
    return query.exec();
  }

  async create(data: {
    name: string;
    email: string;
    password: string;
  }): Promise<IUser> {
    const user = new UserModel(data);
    return user.save();
  }

  async updateById(id: string, data: Partial<Omit<IUser, '_id' | 'email' | 'password' | 'createdAt' | 'updatedAt'>>): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).exec();
  }

  async searchBySkill(
    query: string,
    page: number,
    limit: number,
    excludeUserId?: string
  ): Promise<{ users: IUser[]; total: number }> {
    const filter: FilterQuery<IUser> = {
      ...(excludeUserId ? { _id: { $ne: excludeUserId } } : {}),
    };

    if (query) {
      const safe = escapeRegex(query);
      filter.$or = [
        { name: { $regex: safe, $options: 'i' } },
        { bio: { $regex: safe, $options: 'i' } },
        { 'skillsOffered.skillName': { $regex: safe, $options: 'i' } },
        { 'skillsWanted.skillName': { $regex: safe, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      UserModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('-password')
        .lean()
        .exec() as unknown as Promise<IUser[]>,
      UserModel.countDocuments(filter),
    ]);

    return { users, total };
  }

  async findBySkillsOffered(skillNames: string[], excludeUserId?: string): Promise<IUser[]> {
    return UserModel.find({
      'skillsOffered.skillName': { $in: skillNames },
      ...(excludeUserId ? { _id: { $ne: excludeUserId } } : {}),
    })
      .select('-password')
      .lean()
      .exec() as unknown as Promise<IUser[]>;
  }

  async findBySkillsWanted(skillNames: string[], excludeUserId?: string): Promise<IUser[]> {
    return UserModel.find({
      'skillsWanted.skillName': { $in: skillNames },
      ...(excludeUserId ? { _id: { $ne: excludeUserId } } : {}),
    })
      .select('-password')
      .lean()
      .exec() as unknown as Promise<IUser[]>;
  }

  async existsByEmail(email: string): Promise<boolean> {
    return UserModel.exists({ email: email.toLowerCase() }).then(Boolean);
  }

  async addVerifiedSkill(
    userId: string,
    skillName: string,
    verifiedBy: 'quiz' | 'peer-endorsement'
  ): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(
      userId,
      {
        $addToSet: {
          verifiedSkills: {
            skillName,
            verifiedBy,
            verifiedAt: new Date(),
          },
        },
      },
      { new: true }
    ).exec();
  }

  async incrementPoints(userId: string, amount: number): Promise<IUser | null> {
    return UserModel.findByIdAndUpdate(
      userId,
      { $inc: { points: amount } },
      { new: true }
    ).exec();
  }
}

export const userRepository = new UserRepository();
