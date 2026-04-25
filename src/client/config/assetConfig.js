/**
 * Chức năng: Cấu hình và cung cấp URL cho các tài sản (ảnh, audio) từ GitHub hoặc fallback.
 * Input: path - string (đường dẫn tương đối của asset)
 * Output: string (URL tuyệt đối của asset)
 */
const ASSET_BASE_URL = 'https://raw.githubusercontent.com/manhtv/ChineseLearning/main/assets';

export const getAssetUrl = (path, fallbackType = 'image') => {
  if (!path) {
    return fallbackType === 'image' 
      ? 'https://via.placeholder.com/150?text=No+Image' 
      : '';
  }
  
  // Nếu path đã là URL tuyệt đối thì trả về luôn
  if (path.startsWith('http')) return path;
  
  // Xóa slash ở đầu nếu có
  const cleanPath = path.startsWith('/') ? path.substring(1) : path;
  return `${ASSET_BASE_URL}/${cleanPath}`;
};
