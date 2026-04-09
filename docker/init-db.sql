-- 启用 pg_trgm 扩展（拼音模糊搜索）
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 启用 uuid-ossp 扩展（UUID 生成）
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
