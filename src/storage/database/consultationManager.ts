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
    const collection = getCollection(this.collectionName);
    
    const now = new Date();
    const consultation: Consultation = {
      ...validated,
      id: generateId(),
      status: 'pending',
      remark: undefined,
      createdAt: now,
      updatedAt: undefined,
    };
    
    const result = await collection.add(consultation);
    consultation.id = result.id;
    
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
    const collection = getCollection(this.collectionName);
    
    // 构建查询条件
    let query = collection;
    
    if (filters.status) {
      query = query.where({
        status: filters.status
      });
    }
    
    if (filters.phone) {
      query = query.where({
        phone: new RegExp(filters.phone, 'i')
      });
    }
    
    if (filters.keyword) {
      const db = collection.db;
      const command = db.command;
      query = query.where(command.or([
        { name: new RegExp(filters.keyword, 'i') },
        { company: new RegExp(filters.keyword, 'i') },
        { requirement: new RegExp(filters.keyword, 'i') },
      ]));
    }
    
    const result = await query
      .orderBy('createdAt', 'desc')
      .skip(skip)
      .limit(limit)
      .get();
    
    return result.data.map((item: any) => this.normalizeData(item));
  }

  /**
   * 获取咨询总数
   */
  async getConsultationsCount(filters?: {
    status?: string;
    phone?: string;
    keyword?: string;
  }): Promise<number> {
    const collection = getCollection(this.collectionName);
    
    // 构建查询条件
    let query = collection;
    
    if (filters?.status) {
      query = query.where({
        status: filters.status
      });
    }
    
    if (filters?.phone) {
      query = query.where({
        phone: new RegExp(filters.phone, 'i')
      });
    }
    
    if (filters?.keyword) {
      const db = collection.db;
      const command = db.command;
      query = query.where(command.or([
        { name: new RegExp(filters.keyword, 'i') },
        { company: new RegExp(filters.keyword, 'i') },
        { requirement: new RegExp(filters.keyword, 'i') },
      ]));
    }
    
    const result = await query.count();
    return result.total;
  }

  /**
   * 根据 ID 获取咨询记录
   */
  async getConsultationById(id: string): Promise<Consultation | null> {
    const collection = getCollection(this.collectionName);
    const result = await collection.doc(id).get();
    
    if (result.data.length === 0) {
      return null;
    }
    
    return this.normalizeData(result.data[0]);
  }

  /**
   * 更新咨询记录
   */
  async updateConsultation(id: string, data: UpdateConsultation): Promise<Consultation | null> {
    const validated = updateConsultationSchema.parse(data);
    const collection = getCollection(this.collectionName);
    
    const updateData: Partial<Consultation> = {
      ...validated,
      updatedAt: new Date(),
    };
    
    const result = await collection.doc(id).update(updateData);
    
    if (result.updated === 0) {
      return null;
    }
    
    return this.getConsultationById(id);
  }

  /**
   * 删除咨询记录
   */
  async deleteConsultation(id: string): Promise<boolean> {
    const collection = getCollection(this.collectionName);
    const result = await collection.doc(id).remove();
    return result.deleted > 0;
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
    const collection = getCollection(this.collectionName);
    
    const [total, pending, processing, completed] = await Promise.all([
      collection.count(),
      collection.where({ status: 'pending' }).count(),
      collection.where({ status: 'processing' }).count(),
      collection.where({ status: 'completed' }).count(),
    ]);
    
    return { 
      total: total.total, 
      pending: pending.total, 
      processing: processing.total, 
      completed: completed.total 
    };
  }

  /**
   * 规范化数据（处理日期格式）
   */
  private normalizeData(data: any): Consultation {
    return {
      ...data,
      createdAt: data.createdAt ? new Date(data.createdAt) : new Date(),
      updatedAt: data.updatedAt ? new Date(data.updatedAt) : undefined,
    };
  }
}

export const consultationManager = new ConsultationManager();
