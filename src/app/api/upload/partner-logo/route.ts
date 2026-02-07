import { NextRequest, NextResponse } from "next/server";
import { S3Storage } from "coze-coding-dev-sdk";

/**
 * POST /api/upload/partner-logo
 * 上传合作品牌logo图片
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: "请选择要上传的文件",
        },
        { status: 400 }
      );
    }

    // 验证文件类型
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          error: "只支持 JPG、PNG、WebP、GIF 格式的图片",
        },
        { status: 400 }
      );
    }

    // 验证文件大小（最大 2MB）
    const maxSize = 2 * 1024 * 1024; // 2MB
    if (file.size > maxSize) {
      return NextResponse.json(
        {
          success: false,
          error: "图片大小不能超过 2MB",
        },
        { status: 400 }
      );
    }

    // 初始化 S3Storage
    const storage = new S3Storage({
      endpointUrl: process.env.COZE_BUCKET_ENDPOINT_URL,
      accessKey: "",
      secretKey: "",
      bucketName: process.env.COZE_BUCKET_NAME,
      region: "cn-beijing",
    });

    // 读取文件内容
    const fileBuffer = Buffer.from(await file.arrayBuffer());

    // 生成文件名：partners/logo_原始名_UUID.扩展名
    const ext = file.name.split(".").pop() || "png";
    const timestamp = Date.now();
    const fileName = `partners/logo_${timestamp}_${Math.random().toString(36).substring(2, 9)}.${ext}`;

    // 上传文件
    const fileKey = await storage.uploadFile({
      fileContent: fileBuffer,
      fileName: fileName,
      contentType: file.type,
    });

    // 生成签名URL（有效期30天）
    const fileUrl = await storage.generatePresignedUrl({
      key: fileKey,
      expireTime: 30 * 24 * 60 * 60, // 30天
    });

    return NextResponse.json({
      success: true,
      data: {
        key: fileKey,
        url: fileUrl,
        originalName: file.name,
        size: file.size,
        type: file.type,
      },
    });
  } catch (error: any) {
    console.error("上传logo失败:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "上传失败，请稍后重试",
      },
      { status: 500 }
    );
  }
}
