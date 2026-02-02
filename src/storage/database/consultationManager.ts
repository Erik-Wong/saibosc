import { Collection, Filter, Sort } from 'mongodb';
import { getCollection, generateId, normalizeDate } from './shared/mongo-client';
import {
  Consultation,
  InsertConsultation,
  UpdateConsultation,
  insertConsultationSchema,
  updateConsultationSchema,
} from './shared/mongo-schema';

export class ConsultationManager {
  private async getCollection(): Promise<Collection<Consultation>> {
    return getCollection<Consultation>('consultations');
  }

  /**
   * 创建咨询记录
   */
  async createConsultation(data: InsertConsultation): Promise<Consultation> {
    const validated = insertConsultationSchema.parse(data);
    const collection = await this.getCollection();
    
    const now = new Date();
    const consultation: Consultation = {
      ...validated,
      id: generateId(),
      status: 'pending',
      remark: undefined,
      createdAt: now,
      updatedAt: undefined,
    };
    
    await collection.insertOne(consultation);
    return consultation;
  }

  /**
   * 获取咨询列表（支持分页和过滤）
   */
  async getConsultations(options: {
    skip?: number;
    limit?: number;
    filters?: {
      status?: string;
      phone?: string;
      keyword?: string;
    };
  } = {}): Promise<Consultation[]> {
    const { skip = 0, limit = 10, filters = {} } = options;
    const collection = await this.getCollection();
    
    // 构建查询条件
    const query: Filter<Consultation> = {};
    
    if (filters.status) {
      query.status = filters.status as 'pending' | 'processing' | 'completed';
    }
    
    if (filters.phone) {
      query.phone = { $regex: filters.phone, $options: 'i' };
    }
    
    if (filters.keyword) {
      query.$or = [
        { name: { $regex: filters.keyword, $options: 'i' } },
        { company: { $regex: filters.keyword, $options: 'i' } },
        { requirement: { $regex: filters.keyword, $options: 'i' } },
      ];
    }
    
    const sort: Sort = { createdAt: -1 };
    
    return collection
      .find(query)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .toArray();
  }

  /**
   * 获取咨询总数
   */
  async getConsultationsCount(filters?: {
    status?: string;
    phone?: string;
    keyword?: string;
  }): Promise<number> {
    const collection = await this.getCollection();
    
    const query: Filter<Consultation> = {};
    
    if (filters?.status) {
      query.status = filters.status as 'pending' | 'processing' | 'completed';
    }
    
    if (filters?.phone) {
      query.phone = { $regex: filters.phone, $options: 'i' };
    }
    
    if (filters?.keyword) {
      query.$or = [
        { name: { $regex: filters.keyword, $options: 'i' } },
        { company: { $regex: filters.keyword, $options: 'i' } },
        { requirement: { $regex: filters.keyword, $options: 'i' } },
      ];
    }
    
    return collection.countDocuments(query);
  }

  /**
   * 根据 ID 获取咨询记录
   */
  async getConsultationById(id: string): Promise<Consultation | null> {
    const collection = await this.getCollection();
    const consultation = await collection.findOne({ id });
    return consultation || null;
  }

  /**
   * 更新咨询记录
   */
  async updateConsultation(id: string, data: UpdateConsultation): Promise<Consultation | null> {
    const validated = updateConsultationSchema.parse(data);
    const collection = await this.getCollection();
    
    const updateData: Partial<Consultation> = {
      ...validated,
      updatedAt: new Date(),
    };
    
    const result = await collection.findOneAndUpdate(
      { id },
      { $set: updateData },
      { returnDocument: 'after' }
    );
    
    return result || null;
  }

  /**
   * 删除咨询记录
   */
  async deleteConsultation(id: string): Promise<boolean> {
    const collection = await this.getCollection();
    const result = await collection.deleteOne({ id });
    return result.deletedCount > 0;
  }

  /**
   * 获取咨询统计信息
   */
  async getConsultationsStatistics(): Promise<{
    total: number;
    pending: number;
    processing: number;
    completed: number;
  }> {
    const collection = await this.getCollection();
    
    const [total, pending, processing, completed] = await Promise.all([
      collection.countDocuments({}),
      collection.countDocuments({ status: 'pending' }),
      collection.countDocuments({ status: 'processing' }),
      collection.countDocuments({ status: 'completed' }),
    ]);
    
    return { total, pending, processing, completed };
  }
}

export const consultationManager = new ConsultationManager();
