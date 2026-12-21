export const messages = {
  vi: {
    DB_UNAVAILABLE: "Chưa kết nối được cơ sở dữ liệu. Vui lòng thử lại sau.",
    SIGN_IN: "Vui lòng đăng nhập",
    FORBIDDEN: "Bạn không có quyền truy cập",
    RATE: "Thử lại sau một phút",
    INVALID: "Kiểm tra lại thông tin",
    DUPLICATE: "Tên đã được sử dụng",
    ERROR: "Không thể lưu. Hãy thử lại.",
    STORAGE_QUOTA_EXCEEDED: "Đã hết dung lượng",
  },
  en: {
    DB_UNAVAILABLE: "Database temporarily unavailable. Try again shortly.",
    SIGN_IN: "Please sign in",
    FORBIDDEN: "Access denied",
    RATE: "Try again in a minute",
    INVALID: "Check your input",
    DUPLICATE: "Name already in use",
    ERROR: "Unable to save. Try again.",
    STORAGE_QUOTA_EXCEEDED: "Storage limit reached",
  },
};
export type Locale = keyof typeof messages;
