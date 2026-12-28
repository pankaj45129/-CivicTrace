import { v2 as cloudinary } from 'cloudinary'

function getCloudinaryCredentials() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() || ''
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() || ''
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() || ''

  return { cloudName, apiKey, apiSecret }
}

export function isCloudinaryConfigured() {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials()

  if (!cloudName || !apiKey || !apiSecret) {
    return false
  }

  // Reject unedited placeholder values copied directly from .env.example
  if (
    cloudName.startsWith('your-cloudinary-') ||
    apiKey.startsWith('your-cloudinary-') ||
    apiSecret.startsWith('your-cloudinary-')
  ) {
    return false
  }

  return true
}

function configureCloudinary() {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials()

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  })
}

export function uploadImageToCloudinary(buffer, folder = 'civictrace/issues') {
  configureCloudinary()

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      },
      (error, result) => {
        if (error) {
          reject(error)
          return
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        })
      },
    )

    uploadStream.end(buffer)
  })
}

export async function deleteImageFromCloudinary(publicId) {
  if (!publicId || !isCloudinaryConfigured()) {
    return
  }

  configureCloudinary()
  await cloudinary.uploader.destroy(publicId, { resource_type: 'image' })
}
