import {
  Consultation,
  InsertConsultation,
  UpdateConsultation,
  insertConsultationSchema,
  updateConsultationSchema,
} from './shared/mongo-schema';
import { getCollection, generateId } from './shared/cloudbase-client';

export class ConsultationManager {
  private collectionName = 'consultations';

  /**
   * 创建咨询记录
   */
  async createConsultation(data: InsertConsultation): Promise<Consultation> {
    const validated = insertConsultationSchema.parse(data);
    const collection = await getCollection<any>(this.collectionName);
    
    const now = new Date();
    const consultation: Consultation = {
      ...validated,
      id: generateId(),
      status: 'pending',
      remark: undefined,
      createdAt: now,
      updatedAt: undefined,
    };
    
    const result = await collection.insertOne(consultation);
    consultation.id = result.insertedId.toString();
    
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
    const collection = await getCollection<any>(this.collectionName);
    
    // 构建查询条件
    const query: any = {};
    
    if (filters.status) {
      query.status = filters.status;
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
    
    return collection
      .find(query)
      .sort({ createdAt: -1 })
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
    const collection = await getCollection<any>(this.collectionName);
    
    const query: any = {};
    
    if (filters?.status) {
      query.status = filters.status;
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
    const collection = await getCollection<any>(this.collectionName);
    const consultation = await collection.findOne({ _id: id });
    return consultation || null;
  }

  /**
   * 更新咨询记录
   */
  async updateConsultation(id: string, data: UpdateConsultation): Promise<Consultation | null> {
    const validated = updateConsultationSchema.parse(data);
    const collection = await getCollection<any>(this.collectionName);
    
    const updateData: Partial<Consultation> = {
      ...validated,
      updatedAt: new Date(),
    };
    
    const result = await collection.findOneAndUpdate(
      { _id: id },
      { $set: updateData },
      { returnDocument: 'after' }
    );
    
    return result || null;
  }

  /**
   * 删除咨询记录
   */
  async deleteConsultation(id: string): Promise<boolean> {
    const collection = await getCollection<any>(this.collectionName);
    const result = await collection.deleteOne({ _id: id });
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
    const collection = await getCollection<any>(this.collectionName);
    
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
